import { Request, Response } from "express";
import {
  getIdValidation,
  userDeleteIdValidation,
  userInputvalidation,
  userLoginValidation,
  userUpdateValidation,
} from "../validation/user-input";
import prisma from "../config/prisma";
import jwt from "jsonwebtoken";
import { Role } from "@prisma/client";

const createUser = async (req: Request, res: Response) => {
  try {
    const body = userInputvalidation.parse(req.body);
    const { email, password, role, name } = body;

    const checkExistingUser = await prisma.user.findUnique({
      where: { email },
    });
    if (checkExistingUser) {
      res.status(409).json({ error: "Conflict,Email Alredy Exists" });
      return;
    }
    const newUser = await prisma.user.create({
      data: { name, email, password, role },
    });
    res.status(201).json({ status: `${newUser.name} Created` });
    return;
  } catch (error) {
    console.error(error);
    res.status(400).json({ error });
  }
};

const listUser = async (req: Request, res: Response) => {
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
      try {
        const body = req.body;
        const { id } = body;

        if (!id) {
          const getALL = await prisma.user.findMany({});
          res.status(200).json({ getALL });
          return;
        }
        const getById = await prisma.user.findUnique({
          where: { id: Number(id) },
        });
        if (!getById) {
          res.status(400).json({ error: "Invalid User" });
          return;
        }
        res.status(200).json({ getById });
        return;
      } catch (error) {
        console.error(error);
        res.status(400).json({ error });
      }
    } else if (decode.role === Role.USER) {
      const viewList = await prisma.user.findUnique({
        where: { id: decode.id },
      });
      if (!viewList) {
        res.status(404).json({ error: "User Not Found" });
        return;
      }
      res.status(200).json({ viewList });
      return;
    }
    res.status(403).json({ error: "Forbidden, Access Denied" });
    return;
  } catch (error) {
    console.error(error);
    res.status(400).json({ error });
  }
};

const updateUser = async (req: Request, res: Response) => {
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
      const { id } = req.params;

      const updateValidation = userUpdateValidation.parse(req.body);
      const { name, email, password, role } = updateValidation;

      const finduser = await prisma.user.findUnique({
        where: { id: Number(id) },
      });
      if (!finduser) {
        res.status(404).json({ error: "Invalid User Id" });
        return;
      }

      await prisma.user.update({
        where: { id: Number(id) },
        data: { name, email, password, role },
      });
      res.status(201).json({ message: "User Updated" });
      return;
    }
    res.status(403).json({ error: "Forbidden, Access Denied" });
    return;
  } catch (error) {
    console.error(error);
    res.status(400).json({ error });
  }
};

const deleteUser = async (req: Request, res: Response) => {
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

    if (decode.role === Role.USER){
      res.status(403).json({ error : "Forbidden, Access Denied"})
      return
    }
    const idValidation = userDeleteIdValidation.parse(req.params);
    const { id } = idValidation;

    const deleteUser = await prisma.user.delete({
      where: { id: Number(id) },
    });
    if (!deleteUser) {
      res.status(404).json({ error: "Invalid User Id" });
      return;
    }
    res.status(200).json({ status: `User ${deleteUser.id} removed` });
    return
  } catch (error) {
    console.error(error);
    res.status(400).json({ error });
  }
};

const loginUser = async (req: Request, res: Response) => {
  try {
    const userValidation = userLoginValidation.parse(req.body);
    const { email, password } = userValidation;

    const checkExistingUser = await prisma.user.findUnique({
      where: { email },
    });
    if (!checkExistingUser) {
      res.status(400).json({ error: "User Does Not Exist. Please Register first" });
      return;
    }
    if (checkExistingUser.password !== password) {
      res.status(400).json({ error: "Invalid email or password. Please try again" });
      return;
    }
    if (checkExistingUser.password === password) {
      const token = jwt.sign(
        { id: checkExistingUser.id, role: checkExistingUser.role },
        process.env.MY_SECRETKEY ?? "",
        { expiresIn: "1h" }
      );
      res.status(200).json({ status: "Login Success", token: token });
      return;
    }
  } catch (error) {
    console.error(error);
    res.status(400).json({ error });
  }
};

 

const auth_controllers = {
  createUser,
  listUser,
  updateUser,
  deleteUser,
  loginUser,
  
};

export default auth_controllers;