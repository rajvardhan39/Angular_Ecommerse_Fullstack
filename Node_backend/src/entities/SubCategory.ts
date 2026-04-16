import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, OneToMany } from "typeorm";
import { Category } from "./Category.js";
import { Product } from "./Product.js";

@Entity()
export class SubCategory {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column({ type: "varchar" })
    name!: string;

    @ManyToOne(() => Category, (category) => category.subCategories)
    category!: Category;

    @OneToMany(() => Product, (product) => product.subCategory)
    products!: Product[];
}