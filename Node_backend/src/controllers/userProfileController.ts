import type{ Request, Response } from 'express';
import { User } from '../entities/User.js';
import { Order } from '../entities/Order.js';
import bcrypt from 'bcrypt';
import { AppDataSource } from '../config/data-source.js';

interface AuthRequest extends Request {
  user?: { userId: number };
}

export const getUserProfile = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.userId;
    if (!userId) return res.status(401).json({ message: 'Unauthorized' });

    const userRepo = AppDataSource.getRepository(User);
    const orderRepo = AppDataSource.getRepository(Order);

    const user = await userRepo.findOne({
      where: { id: userId },
      select: ['name', 'email']
    });

    if (!user) return res.status(404).json({ message: 'User not found' });

    const orders = await orderRepo.find({ where: { user: { id: userId } } });
    
    const totalOrders = orders.length;
    const totalSpending = orders.reduce((sum, order) => {
      return sum + (Number(order.totalAmount) || 0);
    }, 0);

    return res.json({
      name: user.name,
      email: user.email,
      totalOrders,
      totalSpending
    });
  } catch (err) {
    return res.status(500).json({ message: 'Server error' });
  }
};

export const updateUserProfile = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.userId;
    if (!userId) return res.status(401).json({ message: 'Unauthorized' });

    const { name, password } = req.body;
    const userRepo = AppDataSource.getRepository(User);
    
    const user = await userRepo.findOneBy({ id: userId });
    if (!user) return res.status(404).json({ message: 'User not found' });

    if (name) user.name = name;
    if (password) user.password = await bcrypt.hash(password, 10);

    await userRepo.save(user);
    return res.json({ message: 'Profile updated successfully' });
  } catch (err) {
    return res.status(500).json({ message: 'Server error' });
  }
};