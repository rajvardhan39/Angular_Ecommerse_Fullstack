import type { Request, Response } from "express";
import { AppDataSource } from "../config/data-source.js";
import { User, UserRole } from "../entities/User.js";
import { Order } from "../entities/Order.js";
import { Product } from "../entities/Product.js";

const userRepo = AppDataSource.getRepository(User);
const orderRepo = AppDataSource.getRepository(Order);

export const getAllUsers = async (req: Request, res: Response) => {
    try {
        const users = await userRepo.find();
        res.json({
            success: true,
            data: users
        });
    } catch (error) {
        console.error("GetAllUsers Error:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

export const getAllOrders = async (req: Request, res: Response) => {
    try {
        const orders = await orderRepo.find({
            relations: ["items", "user"],
            order: { date: "DESC" }
        });

        res.json({
            success: true,
            data: orders
        });
    } catch (error) {
        console.error("GetAllOrders Error:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

export const lockUser = async (req: Request, res: Response) => {
    try {
        const { userId } = req.body;

        if (!userId) {
            return res.status(400).json({ success: false, message: "userId is required" });
        }

        const user = await userRepo.findOne({ where: { id: userId } });
        if (!user) {
            return res.status(404).json({ success: false, message: "User not found" });
        }

        user.isLocked = true;
        await userRepo.save(user);

        res.json({ 
            success: true, 
            message: "User account has been locked" 
        });
    } catch (error) {
        console.error("LockUser Error:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

export const unlockUser = async (req: Request, res: Response) => {
    try {
        const { userId } = req.body;

        if (!userId) {
            return res.status(400).json({ success: false, message: "userId is required" });
        }

        const user = await userRepo.findOne({ where: { id: userId } });
        if (!user) {
            return res.status(404).json({ success: false, message: "User not found" });
        }

        user.isLocked = false;
        await userRepo.save(user);

        res.json({ 
            success: true, 
            message: "User account has been unlocked" 
        });
    } catch (error) {
        console.error("UnlockUser Error:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }



};


export const unlockAdmin = async (req: Request, res: Response) => {
    try {
        
        const adminEmail = 'admin@gmail.com';
        const admin = await userRepo.findOne({ 
            where: { 
                email: adminEmail, 
                role: UserRole.ADMIN 
            } 
        });

        
        if (!admin) {
            return res.status(404).json({ 
                success: false, 
                message: "Admin account with email admin@gmail.com not found" 
            });
        }

        
        admin.isLocked = false;
        await userRepo.save(admin);

        res.json({ 
            success: true, 
            message: "Admin account (admin@gmail.com) has been unlocked successfully" 
        });

    } catch (err) {
        console.error("UnlockAdmin Error:", err);
        res.status(500).json({ 
            success: false, 
            message: "Internal server error" 
        });
    }
};

export const getDashboardStat = async(req:Request,res:Response)=>{
    try{
         const totalUsers=await userRepo.count();
         const totalOrders=await orderRepo.count();


         const orders=await orderRepo.find();
         const totalRevenew = orders.reduce((sum,order)=> sum+(Number(order.totalAmount) || 0),0);

         const topProducts = await AppDataSource.getRepository(Product).find({
            take:5,
            order:{stock:"DESC"}
         });

         res.json({
            success:true,
            data:{
                totalUsers,
                totalOrders,
                totalRevenew,
                topProducts
            }
         })
    }

    catch(error)
    {
         console.error("Stats Error:", error);
        res.status(500).json({ success: false, message: "Failed to fetch stats" });
    }
}