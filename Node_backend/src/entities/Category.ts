import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, OneToMany } from "typeorm";
import { Type } from "./Type.js";
import { SubCategory } from "./SubCategory.js";

@Entity()
export class Category {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column({ type: "varchar" })
    name!: string;

    @ManyToOne(() => Type, (type) => type.categories)
    type!: Type;

    @OneToMany(() => SubCategory, (sub) => sub.category)
    subCategories!: SubCategory[];
}