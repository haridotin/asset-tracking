import { z } from "zod";

export const userInputvalidation = z.object({
  name: z.string().min(1, "name cannot be empty"),
  role: z.enum(["USER", "ADMIN"]).default("USER"),
  email: z.string().min(1,"email cannot be empty"),
  password: z.string().min(1,"password cannot be empty"),
});

export const getIdValidation = z.object({
  id: z.string(),
});

export const userUpdateValidation = z.object({
  name: z.string().min(1,"name cannot be empty").optional(),
  role: z.enum(["USER", "ADMIN"]).optional(),
  email: z.string().min(1,"email cannot be empty").optional(),
  password: z.string().min(1,"password cannot be empty").optional(),
});


export const userDeleteIdValidation = z.object({
    id : z.string()
})

export const userLoginValidation = z.object({
    // name: z.string().optional(),
    // role: z.enum(["USER", "ADMIN"]),
    email: z.string().min(1,"email cannot be empty"),
    password: z.string().min(1,"password cannot be empty"),
})

