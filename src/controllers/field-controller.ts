import { Request,Response } from "express";
import prisma from "../config/prisma";
import { fieldInputValidation } from "../validation/field-input";

const createFields = async (req:Request,res:Response) => {
    try {
    const {data,assetTypesId} = fieldInputValidation.parse(req.body)


        // for ( const checkAssetType of data ){
        //     const checkAssetId = await prisma.assetTypes.findUnique({
        //         where : {id : checkAssetType.assetTypesId}
        //     })
        //     if(!checkAssetId){
        //         res.status(400).json({ error : "Invalid Id"})
        //         return
        //     }
        // }


        await prisma.fields.createMany({
            data : data.map((key)=>({ key,assetTypesId})),skipDuplicates : true
        })
        res.status(200).json({message : "Fields Created"})
        return
    } catch (error) {
        console.error(error);
        res.status(400).json({error : error})
    }
}

const fiedls_controller ={
    createFields,
}

export default fiedls_controller