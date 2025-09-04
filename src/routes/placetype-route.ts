import express from "express"
import place_type_controller from "../controllers/placetype-controller"
const router = express.Router()

router
    .post('/create',place_type_controller.createPlaceType)
    .get('/list-all',place_type_controller.listAllPlaceType)
    // .get('/list/:id',place_type_controller.listById)
    .put('/update/:id',place_type_controller.UpdatePlaceType)
    .delete('/delete/:id',place_type_controller.deletePlaceType)


export default router 