import { Request, Response } from "express";
import {
  assetTypeinput,
  deleteValidation,
  updateValidation,
} from "../validation/assettype-input";
import prisma from "../config/prisma";
import { getIdValidation } from "../validation/user-input";
import jwt from "jsonwebtoken";
import { Role } from "@prisma/client";

const creatAssetType = async (req: Request, res: Response) => {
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
      const { assetType, isActive, data } = assetTypeinput.parse(req.body);

      const checkExisingAsset = await prisma.assetTypes.findUnique({
        where: { assetType },
      });
      if (checkExisingAsset) {
        res.status(409).json({ error: "Conflict, Asset Type Alredy Exists" });
        return;
      }

       await prisma.assetTypes.create({
        data: {
          assetType,
          isActive,
          Fields: {
            createMany: {
              data: data.map((key) => ({ key })),
              skipDuplicates: true,
            },
          },
        },
      });

      res.status(201).json({ message: "Asset Type Created"});
      return;
    }
    res.status(403).json({ error: "Forbidden, Access Denied" });
    return;
  } catch (error) {
    console.error(error);
    res.status(400).json({ error });
  }
};

const getAllAssetTypes = async (req: Request, res: Response) => {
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
      const allAssetTypes = await prisma.assetTypes.findMany({});
      res.status(200).json({ allAssetTypes });
      return;
    }
    res.status(403).json({ error: "Forbidden, Access Denied" });
;    return;
  } catch (error) {
    console.error(error);
    res.status(400).json({ error });
  }
}

const getAssetTypeWithFields = async (req: Request, res: Response) => {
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
      const { id } = getIdValidation.parse(req.params);
      const checkAssetType = await prisma.assetTypes.findUnique({
        where: { id: Number(id) },
      });
      if (!checkAssetType) {
        res.status(400).json({ error: "Invalid Asset Type" });
        return;
      }
      const getResult = await prisma.assetTypes.findMany({
        where: { id: Number(id) },
        include: { Fields: true },
      });
      res.status(200).json({ getResult });
      return;
    }
    res.status(403).json({ error: "Forbidden, Access Denied" });
    return;
  } catch (error) {
    console.error(error);
    res.status(400).json({ error });
  }
};

const getAssetTypesByStatus = async (req: Request, res: Response) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }
    const decode = jwt.verify(token, process.env.MY_SECRETKEY ?? "");

    if (typeof decode !== "object") {
      res.status(401).json({ error: "Invalid Token Format" });
      return;
    }

    if (decode.role === Role.ADMIN) {
      const { isActive } = req.body;
      const getlist = await prisma.assetTypes.findMany({
        where: { isActive }, //select : {Fields : true}
      });
      if (!getlist) {
        res.status(400).json({ error: "No Asset Found" });
        return;
      }
      res.status(200).json({ getlist });
      return;
    }
    res.status(403).json({ error: "Forbidden, Access Denied" });
    return;
  } catch (error) {
    console.error(error);
    res.status(400).json({ error: error });
  }
};

const updateAssetType = async (req: Request, res: Response) => {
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
    const { id } = req.params; // asset type id

    const updatevalidation = updateValidation.parse(req.body);
    const { isActive, data } = updatevalidation;

    const checkAssetType = await prisma.assetTypes.findUnique({
      where: { id: Number(id) },
      // include: { Fields: true },
    });

    if (!checkAssetType) {
      res.status(400).json({ error: "Invalid Asset Type" });
      return;
    }


    //  // using upsert

    // for (const updateAction of data) {
    //   await prisma.fields.upsert({
    //     where: { id: Number(updateAction.id) },
    //     update: { key: updateAction.key },
    //     create: {
    //       key: updateAction.key,
    //       assetTypesId: Number(id),
    //     },
    //   });
    // }


    for (const updateAction of data) {
      const action = updateAction.action;
      if (action === "update") {
        if (!updateAction.id) {
          res.status(400).json({ error: "Field Id Required For Update" });
          return;
        }
        await prisma.fields.update({
          where: { id: updateAction.id, assetTypesId: checkAssetType.id },
          data: { key: updateAction.key },
        });
      } else if (action === "create") {
        const checkExisingField = await prisma.fields.findFirst({
          where: { key: updateAction.key, assetTypesId: checkAssetType.id },
        });
        if (checkExisingField) {
          res.status(409).json({ error: "Conflict, Field Alredy Exists" });
          return;
        }
        await prisma.fields.create({
          data: {
            key: updateAction.key,
            assetTypesId: Number(id),
          },
        });
      }
    }
    await prisma.assetTypes.update({
      where: { id: Number(id) },
      data: { isActive },
    });
    res.status(201).json({ message: "Asset Type & Fields  Updated" });
    return;
  } catch (error) {
    console.error(error);
    res.status(400).json({ error });
  }
};

const deleteAssetType = async (req: Request, res: Response) => {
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
      const { id } = deleteValidation.parse(req.params);

      const checkForDelete = await prisma.assetTypes.findFirst({
        where: { id: Number(id) },
      });
      if (!checkForDelete) {
        res.status(400).json({ error: "Invalid Asset Type" });
        return;
      }
      await prisma.assetTypes.delete({
        where: { id: Number(id) },
      });
      res.status(200).json({ message: "Asset Type Deleted" });
      return;
    }
    res.status(403).json({ error: "Forbidden, Access Denied" });
    return;
  } catch (error) {
    console.error(error);
    res.status(400).json({ error });
  }
};

const asset_type_controller = {
  creatAssetType,
  getAllAssetTypes,
  getAssetTypeWithFields,
  getAssetTypesByStatus,
  updateAssetType,
  deleteAssetType,
};

export default asset_type_controller;
