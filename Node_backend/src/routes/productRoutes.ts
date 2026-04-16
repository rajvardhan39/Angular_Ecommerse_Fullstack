import { Router } from "express";
import { getProducts, getProductById } from "../controllers/productController.js";
import { getCategories } from "../controllers/adminProductController.js";
import { getFullHierarchy } from "../controllers/adminProductController.js";
const router = Router();

router.get("/hierarchy", getFullHierarchy);
router.get("/", getProducts);
router.get("/categories", getCategories);
router.get("/:id", getProductById);


export default router;