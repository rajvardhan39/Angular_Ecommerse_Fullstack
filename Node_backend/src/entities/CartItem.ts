import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from "typeorm";
import { User } from "./User.js";
import { Product } from "./Product.js";

@Entity()
export class CartItem {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column({ type: "int" })
    quantity!: number;

    @ManyToOne(() => User)
    user!: User;

    @ManyToOne(() => Product)
    product!: Product;
}