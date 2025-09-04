import {z} from 'zod'

export const validateTransactionInput = z.object({
    // partId : z.string().min(1),
    assetId :z.number().min(1,"assetId cannot be empty").positive(),
    partNumberId : z.number().min(1,"partNumberId cannot be empty").positive(),
    locationId : z.number().min(1,"locationId cannot be empty").positive(),
    // userId : z.number().min(1),
    // status : z.enum(["pending"])
   
})


export const adminValidation = z.object({
    status : z.enum(["approvedByAdmin","rejectedByAdmin","returnAprovedByAdmin","returnRejectedByAdmin"])
})

export const transactionIdValidation = z.object({
    id : z.string()
})

export const validateUpdateInput = z.object({
    partId : z.string().min(1).optional(),
    assetId : z.number().min(1).optional(),
    partNumberId : z.number().min(1).optional(),
    locationId : z.number().min(1).optional(),
    userId : z.number().min(1).optional(),
    status : z.enum(["pending","approvedByAdmin","rejectedByAdmin","returnPending","returnAprovedByAdmin","returnRejectedByAdmin"])
})