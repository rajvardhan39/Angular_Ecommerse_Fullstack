import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from "typeorm";
import { CartItem } from "./CartItem.js";

export enum UserRole {
    ADMIN = "ADMIN",
    CUSTOMER = "CUSTOMER"
}

@Entity()
export class User {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column({ type: "varchar" })
    name!: string;

    @Column({ type: "varchar", unique: true })
    email!: string;

    @Column({ type: "varchar" })
    password!: string;

    @Column({
        type: "varchar",
        default: UserRole.CUSTOMER
    })
    role!: UserRole;

    @Column({ type: "boolean", default: false })
    isLocked!: boolean;

    @Column({ type: "varchar", nullable: true })
    resetCode!: string | null;

    @Column({ type: "datetime", nullable: true })
    resetCodeExpiry!: Date | null;

   
    @OneToMany(() => CartItem, (cartItem) => cartItem.user)
    cartItems!: CartItem[];
}