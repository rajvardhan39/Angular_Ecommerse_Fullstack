import { Router } from "express";
import{
   placeOrder,
   getOrders,
   getOrderDetails
} from "../controllers/orderController.js"

import { authMiddleware } from "../middlewares/authMiddleware.js";



const router=Router();

router.post("/checkout",authMiddleware,placeOrder);
router.get("/",authMiddleware,getOrders);
router.get("/:orderId",authMiddleware,getOrderDetails);

export default router;
