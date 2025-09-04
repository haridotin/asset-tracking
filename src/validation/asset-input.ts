import { z } from "zod";

export const assetValidation = z.object({
  // UniqPartNumber: z.string().min(1,"Part Number cannot be empty"),
  // assetType: z.string().min(1,"Asset Type cannot be empty"),
  partNumberId : z.number().min(1, "ID cannot be empty").positive(),
  assetTypeId : z.number().min(1,"assetType cannot be empty").positive(),
  data: z.array(
            z.object({
            key: z.string().min(1, "Key cannot be empty"),
            value: z.string().min(1, "Value cannot be empty")
      })
    )
    .refine(
      (data) => {
        const keys = data?.map((item) => item.key);

        // console.log("keys", keys);
        // console.log("new Set(keys)", new Set(keys));

        return new Set(keys).size === keys.length;
      },
      { message: "Duplicate keys found in data array" }
    ),
});

export const getIdValidation = z.object({
  id: z.string(),
});


export const updateAssetValidation = z.object({
  assetTypesId: z.number().positive(),
  partNumberId: z.number().positive(),
  data: z.array(
    z.object({
      key: z.string().min(1, "Key cannot be empty"),
      value: z.string().min(1, "Value cannot be empty"),
    })
  )
});


export const deleteIdValidation = z.object({
  id: z.string(),
});
