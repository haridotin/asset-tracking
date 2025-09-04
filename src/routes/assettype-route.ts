import express from "express";
import asset_type_controller from "../controllers/assettype-controller";
const router = express.Router()

router
    .post('/create',asset_type_controller.creatAssetType)
    .get('/list-all',asset_type_controller.getAllAssetTypes)
    .get('/fields/:id',asset_type_controller.getAssetTypeWithFields)
    .get('/list-by-status',asset_type_controller.getAssetTypesByStatus)
    .put('/update/:id',asset_type_controller.updateAssetType)


export default router 
