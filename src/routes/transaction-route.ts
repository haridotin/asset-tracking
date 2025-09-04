import express from 'express'
import transaction_controller from '../controllers/transaction-controller'

const router = express.Router()

router
.post('/create',transaction_controller.createTransaction)
.get('/return-asset/:id',transaction_controller.returnAsset)
.get('/list-all',transaction_controller.listAllTransaction)
.put('/approved-by-admin/:id',transaction_controller.approvedByAdmin)
// .get('/list/:id',transaction_controller.listTransactionById)
// .put('/update/:id',transaction_controller.updateTransaction)
.delete('/delete/:id',transaction_controller.deleteTransaction)


export default router 