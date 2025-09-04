import { Request,Response } from "express";
import { transactionIdValidation, validateUpdateInput, validateTransactionInput, adminValidation } from "../validation/transaction-input";
import prisma from "../config/prisma";
import { Role, TransactionStatus } from "@prisma/client";
import jwt from 'jsonwebtoken'



const createTransaction = async (req:Request,res:Response) => {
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
        
            if (decode.role !== Role.ADMIN && decode.role !== Role.USER) {
              res.status(403).json({ error: "Forbidden, Access Denied" });
              return;
            }
        const {assetId,partNumberId,locationId,} = validateTransactionInput.parse(req.body)
        await prisma.transaction.create({
            data : {assetId,partNumberId,locationId,userId : decode.id,status : TransactionStatus.pending,},
        })

        await prisma.partNumber.update({
            where : {id : partNumberId},
            data : {availableQuantity : {decrement : 1},inuseQuantity : {increment : 1}}
        })
        res.status(200).json({ message : "Request Initiated"})
        return
    } catch (error) {
        console.error(error);
        res.status(400).json({error})
    }
    
}

const returnAsset = async (req:Request,res:Response) => {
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
    
        if (decode.role !== Role.ADMIN && decode.role !== Role.USER) {
          res.status(403).json({ error: "Forbidden, Access Denied" });
          return;
        }
        const {id}=transactionIdValidation.parse(req.params)
        const checkTransaction = await prisma.transaction.findUnique({
            where : {id : Number(id)}
        })

        if(!checkTransaction){
            res.status(400).json({ error : "Invalid Transcation ID "})
            return
        }

        await prisma.transaction.update({
            where : {id : Number(id)},
            data : {status : TransactionStatus.returnPending,partNumber : {update : {availableQuantity : {increment : 1},inuseQuantity : {decrement : 1}}}}
        })
        res.status(200).json({ message : "Return Request Initiated"})
        return
    } catch (error) {
        console.error(error);
        res.status(400).json({error})
        
    }
    
}

const listAllTransaction = async (req:Request,res:Response) => {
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
        const listAll = await prisma.transaction.findMany({
          include: {
              asset: true,
              partNumber: true,
              location: true,
              user: { select: { id: true, name: true, email: true } }
          }
      })
        res.status(200).json({listAll})
        return
    } catch (error) {
        console.error(error);
        res.status(400).json({error})   
    }
}
const approvedByAdmin = async (req:Request,res:Response) => {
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
        const {id}=transactionIdValidation.parse(req.params)
        const{status}=adminValidation.parse(req.body)
        const checkTransaction = await prisma.transaction.findUnique({
            where : {id : Number(id)}
        })

        if(!checkTransaction){
            res.status(400).json({ error : "Invalid Transcation ID "})
            return
        }
        await prisma.transaction.update({
           where : {id : Number(id)},
           data : {status : status}
        })
        res.status(200).json({ message : `Asset ${status}`})
        return
    } catch (error) {
        console.error(error);
        res.status(400).json({error})
    }
} 

const deleteTransaction = async (req:Request,res:Response) => {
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
      const {id} = transactionIdValidation.parse(req.params)

      const checkTransaction = await prisma.transaction.findUnique({
        where : {id : Number(id)}
    })

    if(!checkTransaction){
        res.status(400).json({ error : "Invalid Transcation ID "})
        return
    }

        await prisma.transaction.delete({
            where : { id : Number(id)}
        })
        res.status(200).json({message : "PartNumberId Removed"})
        return
    } catch (error) {
        console.error(error);
        res.status(400).json({error})
    }
}




// const listTransactionById = async (req:Request,res:Response) => {
//     try {
//         const {id} = partIdvalidation.parse(req.params)
        

//         const viewList = await prisma.transaction.findUnique({
//             where : { id : Number(id)},
//         })
//         if(!viewList){
//             res.status(404).json({error : "Invalid Id"})
//             return
//         }
//         res.status(200).json({viewList})
//         return
//     } catch (error) {
//         console.error(error);
//         res.status(400).json({error})  
//     }
// }

// const updateTransaction = async (req:Request,res:Response) => {
//     try {
//         const {id} = partIdvalidation.parse(req.params)  

//         const findId = await prisma.transaction.findUnique({
//             where : { id : Number(id)}
//         })
//         if(!findId){
//             res.status(404).json({error : "Invalid Id"})
//             return
//         }

//         const body = validateUpdateInput.parse(req.body)
//         const {assetId,partNumberId,locationId,userId,status}=body


//         const updateList = await prisma.transaction.update({
//             where : { id : Number(id)},
//             data :  {assetId,partNumberId,locationId,userId,status}
//         })
//         await prisma.partNumber.update({
//             where : {id : partNumberId},
//             data : {availableQuantity : {increment : 1},inuseQuantity : {decrement : 1}}
//         })
//         res.status(200).json({message : "Update "})
//         return
//     } catch (error) {
//         console.error(error);
//         res.status(400).json({error})  
//     }
    
// }




const transaction_controller = {
    createTransaction,
    returnAsset,
    listAllTransaction,
    approvedByAdmin,
    // listTransactionById,
    // updateTransaction,
    deleteTransaction
}

export default transaction_controller