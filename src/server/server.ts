import express from "express";
const app = express();
import dotenv from "dotenv";
import swaggerUi from "swagger-ui-express";
import YAML from "yamljs";
dotenv.config();
import user_router from "../routes/user-route";
import assettype_router from "../routes/assettype-route";
import asset_router from "../routes/asset-route";
import part_router from "../routes/partnumber-route";
import placetype_router from "../routes/placetype-route";
import location_router from "../routes/location-route";
import transaction_router from "../routes/transaction-route";
import fields_router from "../routes/fields-router";

//middleware
app.use(express.json());

app.use("/user", user_router);
app.use("/asset-type", assettype_router);
app.use("/asset", asset_router);
app.use("/part-number", part_router);
app.use("/place-type", placetype_router);
app.use("/location", location_router);
app.use("/transaction", transaction_router);
app.use("/fields", fields_router);

// Swagger UI
const swaggerDocument = YAML.load("openapi.yaml");
app.use("/docs", swaggerUi.serve, swaggerUi.setup(swaggerDocument));

const PORT = process.env.PORT || 3500;

app.listen(PORT, () => {
  console.log(`server is running on port ${PORT}`);
});
