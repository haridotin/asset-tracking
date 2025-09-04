import { z } from "zod";

export const partNumberValidation = z.object({
  // partNumber: z.string(),
  // model: z.string(),
  // storage: z.string(),
  // manufacture: z.string(),
  // vendor: z.string(),
  // assetId: z.number().optional(),
  quality : z.number()
});

export const getPartIdValidation = z.object({
  id: z.string(),
});

export const updatePartNumberValidation = z.object({
  partNumber: z.string().optional(),
  model: z.string().optional(),
  storage: z.string().optional(),
  manufacture: z.string().optional(),
  vendor: z.string().optional(),
  assetId: z.number().optional(),
});

export const deleteIdValidation = z.object({
  id: z.string(),
});
