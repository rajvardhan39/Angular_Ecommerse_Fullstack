import { Router } from "express";
import { login, logout, register,forgetPassword,resetPassword, getMe } from "../controllers/authController.js"
import { authMiddleware } from "../middlewares/authMiddleware.js";
const router=Router();

router.post("/register",register);
router.post("/login",login);
router.post("/logout",logout);
router.post("/forgot-password",forgetPassword);
router.post("/reset-password",resetPassword);
router.get("/me",authMiddleware,getMe);

export default router;
