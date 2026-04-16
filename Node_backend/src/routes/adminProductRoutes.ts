import { Router } from "express";
import {
    createType,
    getTypes,
    createCategory,
    getCategories,
    createSubCategory,
    getSubCategories,
    createProduct,
    updateProduct,
    deleteProduct,
    
} from "../controllers/adminProductController.js";

import { authMiddleware } from "../middlewares/authMiddleware.js";
import { roleMiddleware } from "../middlewares/roleMiddleware.js";
import { upload } from "../utils/upload.js";

const router = Router();

router.post("/type", authMiddleware, roleMiddleware("ADMIN"), createType);
router.get("/types", authMiddleware, roleMiddleware("ADMIN"), getTypes);

router.post("/category", authMiddleware, roleMiddleware("ADMIN"), createCategory);
router.get("/categories", authMiddleware, roleMiddleware("ADMIN"), getCategories);

router.post("/subcategory", authMiddleware, roleMiddleware("ADMIN"), createSubCategory);
router.get("/subcategories", authMiddleware, roleMiddleware("ADMIN"), getSubCategories);

router.post("/product", authMiddleware, roleMiddleware("ADMIN"), upload.single("image"), createProduct);
router.put("/product/:id", authMiddleware, roleMiddleware("ADMIN"), upload.single("image"), updateProduct);
router.delete("/product/:id", authMiddleware, roleMiddleware("ADMIN"), deleteProduct);


export default router;