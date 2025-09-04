import { Request, Response } from "express";
import {
  deleteIdInputValidation,
  getIdInputValidation,
  placeNameValidation,
  updatePlaceNameValidation,
} from "../validation/placetype-input";
import prisma from "../config/prisma";
import jwt from "jsonwebtoken";
import { Role } from "@prisma/client";

const createPlaceType = async (req: Request, res: Response) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) {
      res.status(401).json({ error: "Unauthorized,Missing Token in Header" });
      return;
    }
    const decode = jwt.verify(token, process.env.MY_SECRETKEY ?? "");

    if (typeof decode !== "object") {
      res.status(401).json({ error: "Invalid Token Format" });
      return;
    }
    if (decode.role === Role.ADMIN) {
      const validateBody = placeNameValidation.parse(req.body);
      const { placeType } = validateBody;
      const checkPlaceType = await prisma.placeType.findUnique({
        where: { placeType: placeType },
      });
      if (checkPlaceType) {
        res.status(409).json({ error: "Conflict, Place Type Alredy Exists" });
        return;
      }
      await prisma.placeType.create({
        data: { placeType },
      });
      res.status(200).json({ message: "Place Type Created" });
      return;
    }
    res.status(403).json({ error: "Forbidden,Access Denied" });
    return;
  } catch (error) {
    console.error(error);
    res.status(400).json({ error });
  }
};

const listAllPlaceType = async (req: Request, res: Response) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) {
      res.status(401).json({ error: "Unauthorized,Missing Token in Headers" });
      return;
    }
    const decode = jwt.verify(token, process.env.MY_SECRETKEY ?? "");
    if (typeof decode !== "object") {
      res.status(401).json({ error: "Invalid Token Format" });
      return;
    }
    if (decode.role === Role.ADMIN) {
      const listAll = await prisma.placeType.findMany();
      res.status(200).json({ listAll });
      return;
    }
    res.status(403).json({ error: "Forbidden, Acces Denied" });
    return;
  } catch (error) {
    console.error(error);
    res.status(400).json({ error });
  }
};

// const listById = async (req:Request,res:Response) => {
//     try {
//         const validateId = getIdInputValidation.parse(req.params)
//         const {id}=validateId

//         const viewId = await prisma.placeType.findUnique({
//             where : { id : Number(id)}
//         })
//         if(!viewId){
//             res.status(404).json({error : "Invalid Id"})
//             return
//         }
//         res.status(200).json({viewId})
//         return
//     } catch (error) {
//         console.error(error);
//         res.status(400).json({error})
//     }
// }

const UpdatePlaceType = async (req: Request, res: Response) => {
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
      const idInputValidation = getIdInputValidation.parse(req.params);
      const { id } = idInputValidation;

      const findId = await prisma.placeType.findUnique({
        where: { id: Number(id) },
      });
      if (!findId) {
        res.status(400).json({ error: "Invalid Field Id" });
        return;
      }
      const validateBody = updatePlaceNameValidation.parse(req.body);
      const { placeType } = validateBody;

      await prisma.placeType.update({
        where: { id: Number(id) },
        data: { placeType },
      });
      res.status(200).json({ message: "Place Type Updated" });
      return;
    }
    res.status(403).json({ error: "Forbidden, Access Denied" });
    return;
  } catch (error) {
    console.error(error);
    res.status(400).json({ error });
  }
};

const deletePlaceType = async (req: Request, res: Response) => {
  try {
    const idValidation = deleteIdInputValidation.parse(req.params);
    const { id } = idValidation;

    await prisma.placeType.delete({
      where: { id: Number(id) },
    });
    res.status(200).json({ message: "Place Remvoed" });
    return;
  } catch (error) {
    console.error(error);
    res.status(400).json({ error });
  }
};

const place_type_controller = {
  createPlaceType,
  listAllPlaceType,
  // listById,
  UpdatePlaceType,
  deletePlaceType,
};

export default place_type_controller;
