import type { Response } from "express";
import { AppDataSource } from "../config/data-source.js";
import { CartItem } from "../entities/CartItem.js";
import { Product } from "../entities/Product.js";

const cartRepo = AppDataSource.getRepository(CartItem);
const productRepo = AppDataSource.getRepository(Product);


const getCartTotalCount = async (userId: number): Promise<number> => {
    const items = await cartRepo.find({
        where: { user: { id: userId } }
    });
    return items.reduce((total, item) => total + item.quantity, 0);
};

export const addToCart = async (req: any, res: Response) => {
    try {
        const { productId, quantity } = req.body;
        const userId = req.user.userId;
        

        if (!productId || quantity <= 0) {
            return res.status(400).json({ 
                success: false, 
                message: "Valid Product ID and Quantity (> 0) are required" 
            });
        }

        const product = await productRepo.findOne({ where: { id: productId } });
        if (!product) {
            return res.status(404).json({ success: false, message: "Product not found" });
        }

     
        let cartItem = await cartRepo.findOne({
            where: { user: { id: userId }, product: { id: productId } }
        });

        if (cartItem) {
            cartItem.quantity += Number(quantity);
        } else {
            cartItem = cartRepo.create({
                user: { id: userId },
                product: { id: productId },
                quantity: Number(quantity)
            });
        }

        await cartRepo.save(cartItem);

    
        const totalCount = await getCartTotalCount(userId);

        res.status(200).json({ 
            success: true,
            message: "Cart updated successfully", 
            totalCount, 
            cartItem 
        });
    } catch (error) {
        console.error("Add to Cart Error:", error);
        res.status(500).json({ success: false, error: "Internal Server Error" });
    }
};

export const getCart = async (req: any, res: Response) => {
    try {
        const userId = req.user.userId;
        const cartItems = await cartRepo.find({
            where: { user: { id: userId } },
            relations: ["product"]
        });

        const totalCount = cartItems.reduce((total, item) => total + item.quantity, 0);

        res.status(200).json({
            success: true,
            totalCount,
            data: cartItems
        });
    } catch (error) {
        res.status(500).json({ success: false, error: "Internal Server Error" });
    }
};
export const updateCart = async (req: any, res: Response) => {
    try {
       
        const { itemId, quantity } = req.body; 
        const userId = req.user.userId;

        if (quantity <= 0) {
            return res.status(400).json({ success: false, message: "Quantity must be at least 1" });
        }

      
        const cartItem = await cartRepo.findOne({
            where: { 
                id: Number(itemId), 
                user: { id: userId } 
            }
        });

        if (!cartItem) {
            return res.status(404).json({ success: false, message: "Cart item not found" });
        }

        cartItem.quantity = Number(quantity);
        await cartRepo.save(cartItem);

        const totalCount = await getCartTotalCount(userId);

        res.status(200).json({ 
            success: true,
            totalCount,
            cartItem 
        });
    } catch (error) {
        res.status(500).json({ success: false, error: "Internal Server Error" });
    }
};

export const removeFromCart = async (req: any, res: Response) => {
    try {
        const { cartItemId } = req.body; 
        const userId = req.user.userId;

        if (!cartItemId) {
            return res.status(400).json({ success: false, message: "cartItemId is required" });
        }

        const result = await cartRepo.delete({ 
            id: Number(cartItemId), 
            user: { id: userId } 
        });

        if (result.affected === 0) {
            return res.status(404).json({ success: false, message: "Item not found in cart" });
        }

        const totalCount = await getCartTotalCount(userId);

        res.status(200).json({ 
            success: true,
            message: "Item removed from cart",
            totalCount 
        });
    } catch (error) {
        res.status(500).json({ success: false, error: "Internal Server Error" });
    }
};