import { Router } from "express";
import { 
    addToCart, 
    getCart, 
    updateCart, 
    removeFromCart 
} from "../controllers/cartController.js";
import { authMiddleware } from "../middlewares/authMiddleware.js";

const router = Router();


router.get("/",authMiddleware, getCart);
router.post("/add", authMiddleware,addToCart);
router.put("/update",authMiddleware, updateCart);
router.delete("/remove",authMiddleware ,removeFromCart);

export default router;