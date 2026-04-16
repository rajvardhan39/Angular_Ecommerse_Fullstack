import { Product } from "./product.model"

export interface dashboard{
    success:boolean,
    data:{
           totalUsers:number,
            totalOrders:number,
            totalRevenew:number,
             topProducts:Product[]
    }
}