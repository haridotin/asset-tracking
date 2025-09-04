import {z} from 'zod'

// export const fieldInputValidation = z.object({
//     data : z.array(
//         z.object({
//             key : z.string().min(1),
//             assetTypesId : z.number().min(1),
//         })
//     )
// })


// export const fieldInputValidation = z.object({
//     assetTypesId : z.number().min(1),
//     data : z.array(
//         z.object({
//             key : z.string().min(1)
//         })
//     )
// })


export const fieldInputValidation = z.object({
    assetTypesId : z.number().min(1),
    data : z.array(z.string().min(1)).min(1)

})