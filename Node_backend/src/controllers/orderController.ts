import type { Request, Response } from "express";
import type{ DeepPartial } from "typeorm";
import { AppDataSource } from "../config/data-source.js";
import { Order } from "../entities/Order.js";
import { OrderItem } from "../entities/OrderItem.js";
import { CartItem } from "../entities/CartItem.js";
import { Product } from "../entities/Product.js";
import { stat } from "fs";

const orderRepo = AppDataSource.getRepository(Order);
const cartRepo = AppDataSource.getRepository(CartItem);

export const placeOrder = async (req: any, res: Response) => {
    // 1. Grab data from the request
    const { paymentMethod } = req.body;
    const userId = req.user.userId;

    // Clean up the string so it's exactly what our DB expects
    const sanitizedMethod = String(paymentMethod || "").trim().toUpperCase();
    const validMethods = ['COD', 'CARD', 'UPI', 'BANK'];

    if (!sanitizedMethod || !validMethods.includes(sanitizedMethod)) {
        return res.status(400).json({ 
            success: false, 
            message: `Invalid Payment Method. Received: ${paymentMethod}` 
        });
    }

    // Start a transaction so we don't end up with partial data if the server crashes
    const queryRunner = AppDataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
        // 2. Get the items in the user's cart
        const cartItems = await queryRunner.manager.find(CartItem, {
            where: { user: { id: userId } },
            relations: ["product"]
        });

        if (!cartItems || cartItems.length === 0) {
            await queryRunner.rollbackTransaction();
            return res.status(400).json({ success: false, message: "Your cart is empty" });
        }

        // 3. Check stock levels and calculate the final bill
        let totalAmount = 0;
        for (const item of cartItems) {
            if (item.quantity > item.product.stock) {
                await queryRunner.rollbackTransaction();
                return res.status(400).json({
                    success: false,
                    message: `Not enough stock for ${item.product.name}. Only ${item.product.stock} left.`
                });
            }
            totalAmount += Number(item.product.price) * item.quantity;
        }

        // 4. Create the Order
       
        const orderData: DeepPartial<Order> = {
            user: { id: userId } as any,
            paymentMethod: sanitizedMethod as any, 
            totalAmount: totalAmount,
            status: "PLACED"
        };

        const order = queryRunner.manager.create(Order, orderData);
        const savedOrder = await queryRunner.manager.save(order);

        // 5. Save items to OrderItem table and update Product inventory
        for (const item of cartItems) {
            const orderItem = queryRunner.manager.create(OrderItem, {
                productName: item.product.name,
                price: item.product.price,
                quantity: item.quantity,
                order: savedOrder
            });
            await queryRunner.manager.save(orderItem);

            // Deduct the bought quantity from the store stock
            item.product.stock -= item.quantity;
            await queryRunner.manager.save(Product, item.product);
        }

        // 6. Clear the cart since the purchase is complete
        await queryRunner.manager.remove(CartItem, cartItems);

        // Success! Finalize the database changes
        await queryRunner.commitTransaction();

        res.status(201).json({
            success: true,
            message: "Order placed successfully!",
            orderId: savedOrder.id
        });

    } catch (error) {
        // If anything failed, undo everything we did in this block
        if (queryRunner.isTransactionActive) {
            await queryRunner.rollbackTransaction();
        }
        console.error("Order error:", error);
        res.status(500).json({ success: false, message: "Internal Server Error" });
    } finally {
        // Always release the connection
        await queryRunner.release();
    }
};

export const getOrders = async (req: any, res: Response) => {
    try {
        const userId = req.user.userId;
        const orders = await orderRepo.find({
            where: { user: { id: userId } },
            order: { date: "DESC" }
        });
        res.status(200).json(orders);
    } catch (error) {
        res.status(500).json({ error: "Internal Server Error" });
    }
};

export const getOrderDetails = async (req: any, res: Response) => {
    try {
        const { orderId } = req.params; 
        const userId = req.user.userId;

        const parsedId = parseInt(orderId);
        if (isNaN(parsedId)) {
            return res.status(400).json({ success: false, message: "Invalid ID" });
        }

        const order = await orderRepo.findOne({
            where: { id: parsedId, user: { id: userId } },
            relations: { items: true }
        });

        if (!order) {
            return res.status(404).json({ success: false, message: "Order not found" });
        }

        res.status(200).json({ success: true, data: order });
    } catch (error) {
        res.status(500).json({ success: false, error: "Internal Server Error" });
    }
};


export const changeorderstatus = async(req:Request,res:Response)=>{
  try{

     const{orderId} = req.params;
     const {status}=req.body;
     const validStatuses=['PLACED','SHIPPED','DELIVERED','CANCELLED'];
     const converttoupper=String(status ||"").toUpperCase();
     if(!validStatuses.includes(converttoupper)){
         return res.status(400).json({
             success:false,
             message:"Invalid status"
         })
     }

     const order= await orderRepo.findOne({
        where:{id:Number(orderId)}
     });

     if(!order)
     {
        return res.status(404).json({
            success:false,
            message:"Order not found"
        });
     }

     if (converttoupper === 'CANCELLED' && order.status !== 'CANCELLED') {
            const orderWithItems = await orderRepo.findOne({
                where: { id: order.id },
                relations: ["items"]
            });
            
            if (orderWithItems) {
                for (const item of orderWithItems.items) {
                  
                    await AppDataSource.getRepository(Product).increment(
                        { name: item.productName }, 
                        "stock", 
                        item.quantity
                    );
                }
            }
        }

        order.status=converttoupper as any
        await orderRepo.save(order)

        res.status(200).json({
            success: true,
            message: `Order status updated to ${converttoupper}`,
            data: order
        });
     
  }

  catch (error) {
        console.error("Change status error:", error);
        res.status(500).json({ success: false, message: "Internal Server Error" });
    }
  
}

