import express from "express"
import part_number from "../controllers/partnumber-controller"
const router = express.Router()

router
    .post('/create',part_number.creatPartNumber)
    .get('/list-all',part_number.listAllPartNumber)
    .get('/list/:id',part_number.listPartNumberById)
    .put('/update/:id',part_number.updatePartNumber)
    .delete('/delete/:id',part_number.deletePartNumber)


export default router 