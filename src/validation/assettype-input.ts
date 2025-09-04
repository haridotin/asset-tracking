import {z} from "zod"

export const assetTypeinput = z.object({
    assetType : z.string().min(1,"assetType cannot be empty"),
    isActive : z.boolean(),
    data : z.array(z.string().min(1,"Please Enter Asset Type Fields")).min(1,"Please Enter Asset Type Fields")

    
})

export const getIdValidation = z.object({
    id : z.string()
})

export const updateValidation = z.object({
    isActive : z.boolean().optional(),
    data : z.array( z.object({
        id : z.number().min(1,"id cannot be empty").positive().optional(), // field id in fields table
        key : z.string().min(1,"key cannot be empty"),
        action: z.enum(["update","create"])
    }))
})

export const deleteValidation = z.object({
    id : z.string()
})