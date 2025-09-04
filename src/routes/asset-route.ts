import express from "express";
import asset_controller from "../controllers/asset-controller";
import { Listfield } from "../controllers/data-controller";
const router = express.Router();

router
  .post("/create", asset_controller.createAsset)
  .get("/list-all", asset_controller.listAllAsset)
  .get("/list/:id", asset_controller.listAssetwithFieldAndData)
  .put("/update/:id", asset_controller.updateAsset);

router.get("/listasset", Listfield);
export default router;
