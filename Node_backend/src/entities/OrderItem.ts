import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from "typeorm";
import { Order } from "./Order.js";

@Entity()
export class OrderItem {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column({ type: "varchar", length: 255 })
    productName!: string;

    @Column({ type: "float" })
    price!: number;

    @Column({ type: "int" })
    quantity!: number;

    @ManyToOne(() => Order, (order) => order.items, { onDelete: "CASCADE" })
    order!: Order;
}