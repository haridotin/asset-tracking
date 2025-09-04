import expres from "express"
import auth_controllers from "../controllers/user-controller"
const router = expres.Router()

router
    .post('/create',auth_controllers.createUser)
    .get('/list/:id',auth_controllers.listUser)
    .put('/update/:id',auth_controllers.updateUser)
    .delete('/delete/:id',auth_controllers.deleteUser)
    .post('/login',auth_controllers.loginUser)

export default router 