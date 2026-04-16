import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, OneToMany } from "typeorm";
import { User } from "./User.js";
import { OrderItem } from "./OrderItem.js";

export enum PaymentMethod {
    COD = "COD",
    CARD = "CARD",
    UPI="UPI",
    BANK="BANK"
}

@Entity()
export class Order {
    @PrimaryGeneratedColumn()
    id!: number;

    @CreateDateColumn()
    date!: Date;

    @Column({
        type: "varchar",
        length: 50,
        default: PaymentMethod.COD
    })
    paymentMethod!: PaymentMethod;

    @Column({ type: "float" })
    totalAmount!: number;

    @ManyToOne(() =>User)
    user!: User;


    @Column({type:"varchar",default:"PLACED"})
    status!:string

  
    @OneToMany(() => OrderItem, (item) => item.order, { cascade: true })
    items!: OrderItem[];
}