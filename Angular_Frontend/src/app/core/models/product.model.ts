export interface Product{
    id:number;
    name:string;
    description:string;
    price:number;
    stock:number;
    image:string;

    subCategory?:{
        id:number,
        name:string,
        category?:{
            id:number,
            name:string,
            type?:{
                id:number,
                name:string
            }
        }
    }
}

export interface ProductResponse{
    success:boolean;
    total:number;
    page:number;
    totalPages:number;
    data:Product[];
}

