import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from "typeorm";
import { SubCategory } from "./SubCategory.js";

@Entity()
export class Product {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column({ type: "varchar" })
    name!: string;

    @Column({ type: "text", nullable: true })
    description!: string;

    @Column({ type: "decimal", precision: 10, scale: 2 })
    price!: number;

    @Column({ type: "int", default: 0 })
    stock!: number;

    @Column({ type: "varchar", nullable: true })
    image!: string;

    @ManyToOne(() => SubCategory, (subCategory) => subCategory.products)
    subCategory!: SubCategory;
}