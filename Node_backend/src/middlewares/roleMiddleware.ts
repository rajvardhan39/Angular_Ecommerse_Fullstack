import type { Request,NextFunction, Response } from "express"

export const roleMiddleware =(requireRole:string)=>
{
     return (req:any,res:Response,next:NextFunction)=>{
         if(!req.user || req.user.role!=requireRole)
         {
            return res.status(403).json({message:"Forbidden"});
         }
         next();
     }
}