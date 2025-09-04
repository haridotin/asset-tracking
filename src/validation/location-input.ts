import {z} from 'zod'

export const locationInputValidation = z.object({
    placeTypeId : z.number().min(1,"placeTypeId cannot be empty").positive(),
    placeName : z.string().min(1,"placeName cannot be empty")
})

export const loactionIdValidation = z.object({
    id : z.string()
}) 

export const locationUpdateValidation = z.object({
    placeTypeId : z.number().min(1,"placeTypeId cannot be empty").positive().optional(),
    placeName : z.string().min(1,"placeName cannot be empty").optional()
})