import { AppDataSource } from "../config/data-source.js";
import { Type } from "../entities/Type.js";
import { Category } from "../entities/Category.js";
import { SubCategory } from "../entities/SubCategory.js";
import { Product } from "../entities/Product.js";
import type { Request, Response } from "express";

import { CartItem } from "../entities/CartItem.js";
const typeRepo=AppDataSource.getRepository(Type);
const categoryRepo = AppDataSource.getRepository(Category);
const subRepo= AppDataSource.getRepository(SubCategory);
const productRepo = AppDataSource.getRepository(Product);


export const createType = async (req: Request, res: Response) => {
    try {
        const { name } = req.body; 
        const type = typeRepo.create({ name });
        await typeRepo.save(type);
        res.status(201).json(type);
    } catch (error) {
        res.status(500).json({ message: "Error creating type" });
    }
}

export const createCategory = async (req:Request,res:Response)=>{
    const name=req.body.name
    const{typeId}=req.body;
    const type=await typeRepo.findOne({where:{id:typeId}});

    if(!type)
    {
        return res.status(404).json({message:"Type not found"});
    }

    const category=categoryRepo.create({name,type});
    await categoryRepo.save(category);

    res.json(category);

}


export const createSubCategory = async (req:Request,res:Response)=>{
    const name=req.body.name;
    const {categoryId} = req.body;
    const category = await categoryRepo.findOne({where:{id:categoryId}});

    if(!category)
     {
        return res.status(404).json({message:"Category not found"});

     }

     const sub=subRepo.create({name,category});
     await subRepo.save(sub);

     res.json(sub);
}

export const createProduct = async (req:any,res:Response)=>{
  try{
    const{name,description,price,stock,subCategoryId}=req.body;

    if(!name|| !description || !price || !stock || !subCategoryId)
    {
        return res.status(400).json({message:"All fields required"});
    }

    

    const parsedPrice = Number(price);
    const parsedStock = Number(stock);
    const parsedSubId= Number(subCategoryId);


    if(parsedPrice<=0)
    {
         return res.status(400).json({message:"Price should greater than 0"});
    }

     if(parsedStock<=0)
    {
         return res.status(400).json({message:"stock should greater than 0"});
    }

    if(isNaN(parsedPrice)|| isNaN(parsedStock) || isNaN(parsedSubId))
    {
        return res.status(400).json({message:"Invalid Numeric values"});
    }

    const sub= await subRepo.findOne({
         where:{id:parsedSubId}
    });

    if(!sub)
    {
        return res.status(404).json({message:"SubCategory not found"});

    }

    const imagePath = req.file? req.file.filename:null;

    const product = productRepo.create({
        name:name.trim(),
        description:description.trim(),
        price:parsedPrice,
        stock:parsedStock,
        image:imagePath,
        subCategory:sub
    });

    await productRepo.save(product);

    res.status(200).json({
        message:"Product created successfully",
        product
    });

    }
    catch(error)
    {
        console.error(error);
        res.status(500).json({message:"Server error"});
    }
  }
// UPDATE PRODUCT
export const updateProduct = async (req:Request, res:Response) => {
    try {
        const { id } = req.params;
        const { name, description, price, stock, subCategoryId } = req.body;

        const product = await productRepo.findOne({ where: { id: Number(id) } });
        if (!product) return res.status(404).json({ message: "Product not found" });

        // Update fields if provided
        if (name) product.name = name.trim();
        if (description) product.description = description.trim();
        if (price) product.price = Number(price);
        if (stock) product.stock = Number(stock);

        // Update SubCategory if ID changed
        if (subCategoryId) {
            const sub = await subRepo.findOne({ where: { id: Number(subCategoryId) } });
            if (sub) product.subCategory = sub;
        }

        // Handle New Image if uploaded
        if (req.file) {
            product.image = req.file.filename;
        }

        await productRepo.save(product);
        res.json({ message: "Product updated successfully", product });
    } catch (error) {
        res.status(500).json({ message: "Update failed", error: error });
    }
};

// DELETE PRODUCT
export const deleteProduct = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const productId = Number(id);

        const product = await productRepo.findOne({ where: { id: productId } });
        if (!product) return res.status(404).json({ message: "Product not found" });

        const cartItemRepo = AppDataSource.getRepository(CartItem);
        await cartItemRepo.delete({ product: { id: productId } });

        await productRepo.remove(product);

        res.json({ message: "Product deleted successfully" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Delete failed" });
    }
};

export const getSubCategories = async (req:Request, res:Response) => {
    try {
        const { categoryId } = req.query;
        let subcategories;

        if (categoryId) {
            // Fetch only subcategories belonging to a specific category
            subcategories = await subRepo.find({
                where: { category: { id: Number(categoryId) } },
                relations: ["category"]
            });
        } else {
            // Fetch all subcategories
            subcategories = await subRepo.find({ relations: ["category"] });
        }

        res.status(200).json(subcategories);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Failed to fetch subcategories" });
    }
};


export const getTypes = async (req: Request, res: Response) => {
    try {
        const types = await typeRepo.find();
        res.status(200).json(types);
    } catch (error) {
        res.status(500).json({ message: "Failed to fetch types" });
    }
};

// GET ALL CATEGORIES
export const getCategories = async (req: Request, res: Response) => {
    try {
        // We include "type" relation so the admin knows which group it belongs to
        const categories = await categoryRepo.find({ relations: ["type"] });
        res.status(200).json(categories);
    } catch (error) {
        res.status(500).json({ message: "Failed to fetch categories" });
    }
};

export const getFullHierarchy = async (req: Request, res: Response) => {
    try {
        const hierarchy = await typeRepo.createQueryBuilder("type")
            .leftJoinAndSelect("type.categories", "category")
            .leftJoinAndSelect("category.subCategories", "subCategory")
            .getMany();
        
        res.status(200).json(hierarchy);
    } catch (error:any) {
        console.error("DETAILED ERROR:", error); 
        res.status(500).json({ error: "Internal Server Error", message: error.message });
    }
};