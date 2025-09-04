import { Request, Response } from "express";
import {
  deleteIdValidation,
  getPartIdValidation,
  partNumberValidation,
  updatePartNumberValidation,
} from "../validation/partnumber-input";
import prisma from "../config/prisma";

const creatPartNumber = async (req: Request, res: Response) => {
  try {
    const body = partNumberValidation.parse(req.body);
    const { quality } = body;

    // const creatpartnumber = await prisma.partNumber.create({
    //   data: {  },
    // });
    res.status(200).json({ status: "Partnumber Created" });
    return;
  } catch (error) {
    console.error(error);
    res.status(400).json({ error });
  }
};

const listAllPartNumber = async (req: Request, res: Response) => {
  try {
    const listAll = await prisma.partNumber.findMany();
    res.status(200).json(listAll);
    return;
  } catch (error) {
    console.error(error);
    res.status(400).json({ error });
  }
};

const listPartNumberById = async (req: Request, res: Response) => {
  try {
    const listById = getPartIdValidation.parse(req.params);
    const { id } = listById;

    const listId = await prisma.partNumber.findUnique({
      where: { id: Number(id) },
    });
    if (!listId) {
      res.status(404).json({ error: "Invalid User Id" });
      return;
    }
    res.status(200).json({ listId });
    return;
  } catch (error) {
    console.error(error);
    res.status(400).json({ error });
  }
};

const updatePartNumber = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const body = updatePartNumberValidation.parse(req.body);
    const { partNumber, storage, assetId, vendor } = body;

    const findId = await prisma.partNumber.findUnique({
      where: { id: Number(id) },
    });
    if (!findId) {
      res.status(404).json({ error: "Invalid User Id" });
      return;
    }
    // const updateData = await prisma.partNumber.update({
    //   where: { id: Number(id) },
    //   data: { partNumber, storage, assetId, vendor },
    // });
    res.status(200).json({ message: "Part Number Updated" });
    return;
  } catch (error) {
    console.error(error);
    res.status(400).json({ error });
  }
};

const deletePartNumber = async (req: Request, res: Response) => {
  try {
    const validateId = deleteIdValidation.parse(req.params);
    const { id } = validateId;

    const deleteId = await prisma.partNumber.delete({
      where: { id: Number(id) },
    });
    if (!deleteId) {
      res.status(404).json({ error: "Invalid User Id" });
      return;
    }
    res.status(200).json({ message: `partNumber ${deleteId.id} removed` });
    return;
  } catch (error) {
    console.error(error);
    res.status(400).json({ error });
  }
};

// async function Testing() {
//   const test = await prisma.partNumber.findUnique({
//     where: { id: 1 },
//     include: { asset: true },
//   });
//   console.log("testing", test);
// }
// Testing().catch();

// async function Testing() {
//   const test = await prisma.asset.findUnique({
//     where: { id: 1 },
//     include: { data : true },
//   });
//   console.log("testing", test);
// }
// Testing().catch();

const part_number = {
  creatPartNumber,
  listAllPartNumber,
  listPartNumberById,
  updatePartNumber,
  deletePartNumber,
};

export default part_number;
