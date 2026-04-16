import type { Request, Response } from "express";
import { AppDataSource } from "../config/data-source.js";
import { Product } from "../entities/Product.js";

const productRepo = AppDataSource.getRepository(Product);

export const getProducts = async (req: Request, res: Response) => {
    try {
        let {
            search,
            minPrice,
            maxPrice,
            minprice,
            maxprice,
            subCategory,
            categoryId,
            typeId,
            page = 1,
            limit = 10
        } = req.query as any;

        const finalMin = minPrice || minprice;
        const finalMax = maxPrice || maxprice;

        page = Number(page);
        limit = Number(limit);

        const query = productRepo.createQueryBuilder("product")
            .leftJoinAndSelect("product.subCategory", "subCategory")
            .leftJoinAndSelect("subCategory.category", "category")
            .leftJoinAndSelect("category.type", "type");

        if (search && search.trim() !== "") {
            query.andWhere(
                "(product.name LIKE :search OR product.description LIKE :search)",
                { search: `%${search}%` }
            );
        }

        if (finalMin !== undefined && finalMin !== "") {
            query.andWhere("product.price >= :minPrice", { minPrice: Number(finalMin) });
        }

        if (finalMax !== undefined && finalMax !== "") {
            query.andWhere("product.price <= :maxPrice", { maxPrice: Number(finalMax) });
        }

        if (subCategory && subCategory !== "") {
            query.andWhere("subCategory.id = :subId", { subId: Number(subCategory) });
        }

        if (categoryId && categoryId !== "") {
            query.andWhere("category.id = :catId", { catId: Number(categoryId) });
        }

        if (typeId && typeId !== "") {
            query.andWhere("type.id = :typeId", { typeId: Number(typeId) });
        }

        const skipValue = (page - 1) * limit;

        const [Products, total] = await query
            .skip(skipValue)
            .take(limit)
            .getManyAndCount();

        res.json({
            total,
            page,
            totalpages: Math.ceil(total / limit),
            Products
        });

    } catch (error) {
        res.status(500).json({ error: "Internal Server Error" });
    }
};

export const getProductById = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;

        const product = await productRepo.createQueryBuilder("product")
            .leftJoinAndSelect("product.subCategory", "subCategory")
            .leftJoinAndSelect("subCategory.category", "category")
            .leftJoinAndSelect("category.type", "type")
            .where("product.id = :id", { id: Number(id) })
            .getOne();

        if (!product) {
            return res.status(404).json({ message: "Product not found" });
        }

        res.json(product);

    } catch (error) {
        res.status(500).json({ error: "Internal Server Error" });
    }
};