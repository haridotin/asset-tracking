import express from 'express'
import fields_controller from '../controllers/field-controller'

const router = express.Router()

router.post('/create',fields_controller.createFields)


export default router 