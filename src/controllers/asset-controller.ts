import { Request, Response } from "express";
import {
  assetValidation,
  deleteIdValidation,
  getIdValidation,
  updateAssetValidation,
} from "../validation/asset-input";
import prisma from "../config/prisma";
import jwt from "jsonwebtoken";
import { Role } from "@prisma/client";
import { number, string } from "zod";

// const creatAsset = async (req: Request, res: Response) => {
//   try {
//     const createAssetValidate = assetValidation.parse(req.body);
//     const { assetType,UniqPartNumber, data } = createAssetValidate;

//     const checkAssetType = await prisma.assetTypes.findUnique({
//         where: { assetType: assetType },
//         include: { Fields: true },
//     });
//     console.log('checkAssetType :', checkAssetType);

//     if (!checkAssetType) {
//       res.status(400).json({ error: "Given asset Type is Invalid" });
//       return;
//     }

//     const checkPartNumber = await prisma.partNumber.upsert({
//         where: { UniqPartNumber: UniqPartNumber },
//         update: {},
//         create: { UniqPartNumber: UniqPartNumber},
//     });
//     console.log('checkPartNumber :', checkPartNumber);

//     await prisma.asset.create({
//       data: {
//         assetTypesId: checkAssetType.id,
//         partNumberId: checkPartNumber.id,
//     },
//     });
//     const dataEntries = checkAssetType.Fields.map((field) => {

//       const matchedData = data.find((itms) => itms.key === field.key);
//       console.log('matchedData :', matchedData);

//       if (!matchedData?.value) return null; // Return null if no matching value

//       return {
//         FieldId: field.id,
//         value: matchedData.value,
//         partNumberId: checkPartNumber.id,
//       };
//     }).filter((items): items is { FieldId: number; value: string; partNumberId: number } => items !== null
//     );
//     // Insert only if dataEntries is not empty
//     if (dataEntries.length > 0) {
//     console.log('dataEntries :', dataEntries);
//       await prisma.data.createMany({ data: dataEntries });
//     }

//     res.status(200).json({ message: "Asset Created" });
//     return;
//   } catch (error) {
//     console.error(error);
//     res.status(400).json({ error });
//   }
// };

const createAsset = async (req: Request, res: Response) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];

    if (!token) {
      res.status(401).json({ error: "Unauthorized, Missing Token in Headers" });
      return;
    }
    const decode = jwt.verify(token, process.env.MY_SECRETKEY ?? "");

    if (typeof decode !== "object") {
      res.status(401).json({ error: "Invalid Token Format" });
      return;
    }

    if (decode.role !== Role.ADMIN) {
      res.status(403).json({ error: "Forbidden, Access Denied" });
      return;
    }

    const { partNumberId, assetTypeId, data } = assetValidation.parse(req.body);

    const checkAssetType = await prisma.assetTypes.findUnique({
      where: { id: assetTypeId },
      include: { Fields: true },
    });

    if (!checkAssetType) {
      res.status(400).json({ error: "Invalid Asset Type" });
      return;
    }

    const isValidData = data.every((itms) =>
      checkAssetType.Fields.some((field) => field.key === itms.key)
    );

    if (!isValidData) {
      res.status(400).json({ error: "Invalid keys" });
      return;
    }

    const checkPartNumber = await prisma.partNumber.findUnique({
      where: { id: partNumberId },
    });

    if (checkPartNumber && checkPartNumber.assetTypeId !== assetTypeId) {
      res
        .status(400)
        .json({ error: "Part Number already assigned to another Asset Type" });
      return;
    }

    const partNumberData = await prisma.partNumber.upsert({
      where: { id: partNumberId },
      update: {
        totalQuantity: { increment: 1 },
        availableQuantity: { increment: 1 },
      },
      create: {
        id: partNumberId,
        assetTypeId: assetTypeId,
        UniqPartNumber: `P${partNumberId}`,
      },
    });

    const createEntries = data
      .map((item) => {
        const field = checkAssetType.Fields.find(
          (fields) => fields.key === item.key
        );
        if (!field) return null;
        return {
          FieldId: field.id,
          value: item.value,
          partNumberId: partNumberData.id,
        };
      })
      .filter(
        (
          item
        ): item is { FieldId: number; value: string; partNumberId: number } =>
          item !== null
      );

    for (const entry of createEntries) {
      await prisma.data.upsert({
        where: {
          FieldId_partNumberId: {
            FieldId: entry.FieldId,
            partNumberId: entry.partNumberId,
          },
        },
        update: { value: entry.value },
        create: entry,
      });
    }

    await prisma.asset.create({
      data: {
        assetTypesId: checkAssetType.id,
        partNumberId: partNumberData.id,
      },
    });

    res.status(201).json({ message: "Asset Created" });
  } catch (error) {
    console.error(error);
    res.status(400).json({ error });
  }
};

const listAllAsset = async (req: Request, res: Response) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];

    if (!token) {
      res.status(401).json({ error: "Unauthorized, Missing Token in Headers" });
      return;
    }
    const decode = jwt.verify(token, process.env.MY_SECRETKEY ?? "");

    if (typeof decode !== "object") {
      res.status(401).json({ error: "Invalid Token Format" });
      return;
    }

    if (decode.role === Role.ADMIN) {
      const listAllAsset = await prisma.asset.findMany({
        select: { assetTypes: true, partNumber: true },
      });
      res.status(200).json({ listAllAsset });
      return;
    }
    res.status(403).json({ error: "Forbidden, Access Denied" });
    return;
  } catch (error) {
    console.error(error);
    res.status(400).json({ error });
  }
};

const listAssetwithFieldAndData = async (req: Request, res: Response) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) {
      res.status(401).json({ error: "Unauthorized, Missing Token in Headers" });
      return;
    }

    const decode = jwt.verify(token, process.env.MY_SECRETKEY ?? "");

    if (typeof decode !== "object") {
      res.status(401).json({ error: "Invalid Token Format" });
      return;
    }
    if (decode.role !== Role.ADMIN) {
      res.status(403).json({ error: "Forbidden, Access Denied" });
      return;
    }
    const { id } = req.params;

    const checkAsset = await prisma.asset.findUnique({
      where: { id: Number(id) },
    });
    if (!checkAsset) {
      res.status(400).json({ error: "Invalid Asset Type" });
      return;
    }
    const getList = await prisma.asset.findMany({
      where: { id: Number(id) },
      include: {
        partNumber: { include: { Data: true } },
        assetTypes: { include: { Fields: true } },
      },
    });
    res.status(200).json({ getList });
    return;
  } catch (error) {
    console.error(error);
    res.status(400).json({ error });
  }
};

// const updateAsset = async (req: Request, res: Response) => {
//   try {
//     const token = req.headers.authorization?.split(" ")[1];

//     if (!token) {
//       res.status(401).json({ error: "Unauthorized, Missing Token in Headers" });
//       return;
//     }
//     const decode = jwt.verify(token, process.env.MY_SECRETKEY ?? "");

//     if (typeof decode !== "object") {
//       res.status(401).json({ error: "Invalid Token Format" });
//       return;
//     }

//     if (decode.role === Role.ADMIN) {
//       const { id } = getIdValidation.parse(req.params);
//       const { assetTypesId, partNumberId } = updateAssetValidation.parse(
//         req.body
//       );

//       const findasset = await prisma.asset.findUnique({
//         where: { id: Number(id) },
//       });
//       if (!findasset) {
//         res.status(400).json({ error: "Invalid Asset" });
//         return;
//       }
//       await prisma.asset.update({
//         where: { id: Number(id) },
//         data: { assetTypesId, partNumberId },
//       });
//       res.status(200).json({ message: "Asset Updated" });
//       return;
//     }
//     res.status(403).json({ error: "Forbidden, Access Denied" });
//     return;
//   } catch (error) {
//     console.error(error);
//     res.status(400).json({ error });
//   }
// };

// const deleteAsset = async (req: Request, res: Response) => {
//   try {
//     const token = req.headers.authorization?.split(" ")[1];

//     if (!token) {
//       res.status(401).json({ error: "Unauthorized" });
//       return;
//     }
//     const decode = jwt.verify(token, process.env.MY_SECRETKEY ?? "");

//     if (typeof decode !== "object") {
//       res.status(401).json({ error: "Invalid Token Format" });
//       return;
//     }

//     if (decode.role === Role.ADMIN) {
//       const { id } = deleteIdValidation.parse(req.params);

//       const deleteasset = await prisma.asset.delete({
//         where: { id: Number(id) },
//       });
//       if (!deleteasset) {
//         res.status(400).json({ message: "Invalid Asset" });
//         return;
//       }
//       res.status(200).json({ message: "Asset Removed" });
//       return;
//     }
//     res.status(403).json({ error: "Forbidden, Access Denied" });
//     return;
//   } catch (error) {
//     console.error(error);
//     res.status(400).json({ error });
//   }
// };
const updateAsset = async (req: Request, res: Response) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];

    if (!token) {
      res.status(401).json({ error: "Unauthorized, Missing Token in Headers" });
      return;
    }

    const decode = jwt.verify(token, process.env.MY_SECRETKEY ?? "");

    if (typeof decode !== "object") {
      res.status(401).json({ error: "Invalid Token Format" });
      return;
    }

    if (decode.role !== Role.ADMIN) {
      res.status(403).json({ error: "Forbidden, Access Denied" });
      return;
    }

    const { id } = getIdValidation.parse(req.params);
    const { assetTypesId, partNumberId, data } = updateAssetValidation.parse(
      req.body
    );

    const findAsset = await prisma.asset.findUnique({
      where: { id: Number(id) },
    });

    if (!findAsset) {
      res.status(400).json({ error: "Asset ID does not exist" });
      return;
    }

    const checkAssetType = await prisma.assetTypes.findUnique({
      where: { id: assetTypesId },
      include: { Fields: true },
    });

    if (!checkAssetType) {
      res.status(400).json({ error: "Provided assetTypesId is invalid" });
      return;
    }
    const isValidData = data.every((item) =>
      checkAssetType.Fields.some((field) => field.key === item.key)
    );

    if (!isValidData) {
      res.status(400).json({ error: "Invalid keys" });
      return;
    }

    await prisma.asset.update({
      where: { id: Number(id) },
      data: { assetTypesId, partNumberId },
    });

    for (const item of data) {
      const field = checkAssetType.Fields.find((f) => f.key === item.key);
      if (!field) continue;

      const existingEntry = await prisma.data.findFirst({
        where: { FieldId: field.id, partNumberId: partNumberId },
      });

      if (existingEntry) {
        await prisma.data.update({
          where: { id: existingEntry.id },
          data: { value: item.value },
        });
      } else {
        await prisma.data.create({
          data: {
            FieldId: field.id,
            value: item.value,
            partNumberId: partNumberId,
          },
        });
      }
    }

    res.status(200).json({ message: "Asset Updated" });
    return;
  } catch (error) {
    console.error(error);
    res.status(400).json({ error });
  }
};

const asset_controller = {
  createAsset,
  listAllAsset,
  listAssetwithFieldAndData,
  updateAsset,
  // deleteAsset,
};

export default asset_controller;

// const createEntries = data
//   .map((itms) => {
//     const field = checkAssetType.Fields.find(
//       (field) => field.key === itms.key
//     );
//     if (!field) return null;

//     return {
//       FieldId: field.id,
//       value: itms.value,
//       partNumberId: checkPartNumber.id,
//     };
//   })
//   .filter(
//     (
//       items
//     ): items is {
//       FieldId: number;
//       value: string;
//       partNumberId: number;
//     } => {
//       return items !== null;
//     }
//   );

// if (createEntries.length > 0) {
//   await prisma.data.createMany({ data: createEntries });
// }

// if(checkPartNumber){
//   await prisma.partNumber.update({
//     where : {UniqPartNumber :UniqPartNumber },
//     data : {totalQuantity :{increment : 1}}
//   })
//   res.status(201).json({ message : "Asset Created"})
//   return
//  }

//  const createPartNumber = await prisma.partNumber.create({
//   data : {UniqPartNumber :UniqPartNumber}
//  })

//   const createEntries = data.map((item)=>{
//     const fields = checkAssetType.Fields.find((field)=>field.key === item.key)
//     if(!fields) return null
//     return{
//       FieldId : fields.id,
//       value :item.value,
//       partNumberId : createPartNumber.id
//     }
//   }).filter((item) : item is {FieldId :number,value :string,partNumberId : number} => { return item ! == null})

//   if(createEntries.length>0){
//     await prisma.data.createMany({ data : createEntries})
//   }

// await prisma.asset.create({
//   data: {
//     assetTypesId: checkAssetType.id,
//     partNumberId: createPartNumber.id,
//   },
// });

// res.status(200).json({ message: "Asset Created" });
// return;

// const createAsset = async (req: Request, res: Response) => {
//   try {
//     const token = req.headers.authorization?.split(" ")[1];

//     if (!token) {
//       res.status(401).json({ error: "Unauthorized, Missing Token in Headers" });
//       return;
//     }
//     const decode = jwt.verify(token, process.env.MY_SECRETKEY ?? "");

//     if (typeof decode !== "object") {
//       res.status(401).json({ error: "Invalid Token Format" });
//       return;
//     }

//     if (decode.role !== Role.ADMIN) {
//       res.status(403).json({ error: "Forbidden, Access Denied" });
//       return;
//     }

//     const { assetType, UniqPartNumber, data } = assetValidation.parse(req.body);

//     const checkAssetType = await prisma.assetTypes.findUnique({
//       where: { assetType },
//       include: { Fields: true },
//     });

//     if (!checkAssetType) {
//       res.status(400).json({ error: "Invalid Asset Type" });
//       return;
//     }

//     const isValidData = data.every((itms) =>
//       checkAssetType.Fields.some((field) => field.key === itms.key)
//     );

//     if (!isValidData) {
//       res.status(400).json({ error: "Invalid keys" });
//       return;
//     }

//     const checkPartNumber = await prisma.partNumber.findUnique({
//       where: { UniqPartNumber: UniqPartNumber},
//     });

//     // const checkPartNumberIdAndAssetTypeId = await prisma.partNumber.findUnique({
//     //   where : {assetTypeId_id : {assetTypeId : checkAssetType.id, id :Number(checkPartNumber?.id)}}
//     // })

//     // if(!checkPartNumberIdAndAssetTypeId){
//     //   res.status(400).json({ error : "Invalid Part Number"})
//     //   return
//     // }

//     let partNumber: number;
//     if (checkPartNumber) {
//       const updatePart = await prisma.partNumber.update({
//         where: {id: checkPartNumber.id,assetTypeId :checkAssetType.id },
//         data: { totalQuantity: { increment: 1 },availableQuantity : {increment : 1} },
//       });
//       partNumber = updatePart.id;
//     } else {
//       const createPartNumber = await prisma.partNumber.create({
//         data: { UniqPartNumber: UniqPartNumber,assetTypeId :checkAssetType.id },
//       });
//       partNumber = createPartNumber.id;
//     }

//     const createEntries = data
//       .map((item) => {
//         const fields = checkAssetType.Fields.find(
//           (field) => field.key === item.key
//         );
//         if (!fields) return null;
//         return {
//           FieldId: fields.id,
//           value: item.value,
//           partNumberId: partNumber,
//         };
//       })
//       .filter(
//         (
//           item
//         ): item is { FieldId: number; value: string; partNumberId: number } => {
//           return item !== null;
//         }
//       );

//       for (const entry of createEntries) {
//         await prisma.data.upsert({
//           where: {
//             FieldId_partNumberId: { FieldId: entry.FieldId, partNumberId: entry.partNumberId },
//           },
//           update: { value: entry.value },
//           create: entry,
//         });
//       }

//     await prisma.asset.create({
//       data: {
//         assetTypesId: checkAssetType.id,
//         partNumberId: partNumber,
//       },
//     });
//     res.status(201).json({ message: "Asset Created" });
//     return;
//   } catch (error) {
//     console.error(error);
//     res.status(400).json({ error });
//   }
// };
