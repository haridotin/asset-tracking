import { Request,Response } from "express";
import { loactionIdValidation, locationInputValidation, locationUpdateValidation } from "../validation/location-input";
import prisma from "../config/prisma";
import jwt from 'jsonwebtoken'
import { Role } from "@prisma/client";

const creatLocation = async (req:Request,res:Response) => {
    try {
        const token = req.headers.authorization?.split(" ")[1];
            if (!token) {
              res.status(401).json({ error: "Unauthorized,Missing Token in Headers" });
              return;
            }
            const decode = jwt.verify(token, process.env.MY_SECRETKEY ?? "");
        
            if (typeof decode !== "object") {
              res.status(401).json({ error: "Invalid Token Format" });
              return
            }
        
            if (decode.role === Role.ADMIN){
                const {placeName,placeTypeId} = locationInputValidation.parse(req.body)

                const checkPlaceType = await prisma.placeType.findUnique({
                    where : {id :placeTypeId }
                })
                if(!checkPlaceType){
                    res.status(400).json({ error : "Place Type Not Found"})
                    return
                }
                 await prisma.location.create({
                    data : {placeName,placeTypeId}
                })
                res.status(200).json({message : "Location Created"})
                return
            }
            res.status(403).json({ error : "Forbidden, Access Denied"})
            return
    } catch (error) {
        console.error(error);
        res.status(400).json({error})
    }
    
}

const listAllLocation = async (req:Request,res:Response) => {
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
    
        if (decode.role === Role.ADMIN){

            const listLAll = await prisma.location.findMany({
                include : {placeType : true}
            })
            res.status(200).json({listLAll})
            return
        }
        res.status(403).json({ error : "Forbidden, Access Denied"})
        return
    } catch (error) {
        console.error(error);
        res.status(400).json({error})   
    }
}

const listLocationById = async (req:Request,res:Response) => {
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
        const {id} = loactionIdValidation.parse(req.params)

        const listById = await prisma.location.findUnique({
            where : { id : Number(id)},include : {placeType : true}
            
        })
        if(!listById){
            res.status(404).json({error : "Invalid Id"})
            return
        }
        res.status(200).json({listById})
        return
    } catch (error) {
        console.error(error);
        res.status(400).json({error})
    }
}

const updateLocation = async (req:Request,res:Response) =>{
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
    
        if (decode.role === Role.ADMIN){

            const {id} = loactionIdValidation.parse(req.params)
    
            const findId = await prisma.location.findUnique({
                where : { id : Number(id)}
            })
            if(!findId){
                res.status(400).json({ error : "Invalid Id"})
                return
            }
            const {placeTypeId,placeName} = locationUpdateValidation.parse(req.body)
    
            await prisma.location.update({
                where : { id : Number(id)},
                data : {placeTypeId,placeName}
            })
            res.status(201).json({message : "Location Updated"})
            return
        }
        res.status(403).json({ error : "Forbidden, Access Denied"})
        return
    } catch (error) {
        console.error(error);
        res.status(400).json({error}) 
    }
}

const deleteLocation = async (req:Request,res:Response) => {
    try {
        const validateId = loactionIdValidation.parse(req.params)
        const {id}=validateId

        const deletelocation = await prisma.location.delete({
            where : { id : Number(id)}
        })
        if(!deletelocation){
            res.status(404).json({ error : "Invalid Id"})
            return
        }
        res.status(200).json({message : "Loaction Removed"})
        return
    } catch (error) {
        console.error(error);
        res.status(400).json({error}) 
    }
}

const location_controller = {
    creatLocation,
    listAllLocation,
    listLocationById,
    updateLocation,
    deleteLocation

}

export default location_controller