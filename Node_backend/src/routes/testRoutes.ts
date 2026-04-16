import { Router } from "express";
import { authMiddleware } from "../middlewares/authMiddleware.js";
import { roleMiddleware } from "../middlewares/roleMiddleware.js";

const router=Router();

router.get(
    "/customer",
    authMiddleware,
    roleMiddleware("CUSTOMER"),
    (req,res)=>{
    res.json({message:"Customer access granted"});

});


router.get("/admin",
    authMiddleware,
    roleMiddleware("ADMIN"),
    (req,res)=>{
        res.json({messsage:"Admin access granted"});
    }
);

export default router;