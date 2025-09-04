import express from 'express'
import location_controller from '../controllers/location-controller'
const router = express.Router()

router
    .post('/create',location_controller.creatLocation)
    .get('/list-all',location_controller.listAllLocation)
    .get('/list/:id',location_controller.listLocationById)
    .put('/update/:id',location_controller.updateLocation)
    .delete('/delete/:id',location_controller.deleteLocation)


export default router 

