import { Router } from "express";
import { getAllOrders, getAllUsers, lockUser,unlockUser ,unlockAdmin,getDashboardStat} from "../controllers/adminController.js";
import { authMiddleware } from "../middlewares/authMiddleware.js";
import { roleMiddleware } from "../middlewares/roleMiddleware.js";
import { changeorderstatus } from "../controllers/orderController.js";

const router=Router();

router.get("/users",authMiddleware,roleMiddleware("ADMIN"),getAllUsers);
router.get("/orders",authMiddleware,roleMiddleware("ADMIN"),getAllOrders);

router.post("/lock",authMiddleware,roleMiddleware("ADMIN"),lockUser);
router.post("/unlock",authMiddleware,roleMiddleware("ADMIN"),unlockUser);

router.get("/subcategory", authMiddleware);


router.get('/unlock-admin',unlockAdmin);
router.get('/getstat',authMiddleware,roleMiddleware("ADMIN"),getDashboardStat);

router.patch('/order/:orderId/status',authMiddleware,roleMiddleware('ADMIN'),changeorderstatus);

export default router;
