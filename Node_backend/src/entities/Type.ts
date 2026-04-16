import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from "typeorm";
import { Category } from "./Category.js";

@Entity()
export class Type {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column({ type: "varchar" })
    name!: string;

    @OneToMany(() => Category, (category) => category.type)
    categories!: Category[];
}