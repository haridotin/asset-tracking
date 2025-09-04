import { z } from "zod";

export const placeNameValidation = z.object({
  placeType: z.string().min(1, "placeType cannot be empty"),
});

export const getIdInputValidation = z.object({
  id: z.string().min(1, "id cannot be empty"),
});

export const updatePlaceNameValidation = z.object({
  placeType: z.string().min(1,"placeType cannot be empty"),
});

export const deleteIdInputValidation = z.object({
  id: z.string(),
});
