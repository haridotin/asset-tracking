import { Request, Response } from "express";
import prisma from "../config/prisma";

export const Listfield = async (req: Request, res: Response) => {
  try {
    // const listAsset = await prisma.data.findUnique({
    //   where: { id: 1 },
    //   include: { partNumber: true },
    // });
    // console.log("listAsset",listAsset);

    const assetList = await prisma.asset.findMany({
      where: {},
      include: {
        assetTypes: true,
        partNumber: { include: { Data: { include: { fields: true } } } },
      },
    });
    // console.log('assetList :', assetList);

    const testlist = await prisma.asset.findMany({
      include: {
        partNumber: true,
        assetTypes: { include: { Fields: { include: { Data: true } } } },
      },
    });
    console.log("testlist", testlist);

    // const listAll = await prisma.asset.findMany({
    //   where : {assetTypesId : 1},
    //   omit : { partNumberId : true},
    //   include : {assetTypes : {include : {Fields : true}}, partNumber : {include : {Data : true}}}
    // })
    // res.status(200).json({listAll})
    // console.log('listAll :', listAll);

    const listOne = await prisma.asset.findMany({
      where: { assetTypesId: 1 },
      omit: { partNumberId: true },
      include: {
        assetTypes: { select: { Fields: true } },
        partNumber: { select: { Data: true } },
      },
    });

    res.status(200).json({ listOne });
    console.log("listOne :", listOne);

    const asset1 = assetList?.at(0);
    const assetType = asset1?.assetTypes;
    const partNumber = asset1?.partNumber;
    const partNumber1 = asset1?.partNumber.UniqPartNumber;
    const keyValue: any[] = [];
    //
    partNumber?.Data.map((item) => {
      return keyValue.push({ [item.fields.key]: item.value });
    });
    // console.log(keyValue);

    // res
    //   .status(200)
    //   .json({ ...asset1, ...assetType, partNumber: partNumber1, ...keyValue });
    // console.log("listAsset", listAsset);
    return;
  } catch (error) {
    console.error(error);
    res.status(400).json({ error: error });
  }
};
