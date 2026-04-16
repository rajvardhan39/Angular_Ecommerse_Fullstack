import type { Request, Response } from "express";
import { AppDataSource } from "../config/data-source.js";
import { User,UserRole } from "../entities/User.js";
import bcrypt from "bcrypt";
import {v4 as uuidv4} from "uuid";
import { sessionStore } from "../session/sessionStore.js";


const userRepo = AppDataSource.getRepository(User);


export const register=async(req:Request,res:Response)=>{

    try{
        const name=req.body.name;
        const email=req.body.email;
        const password=req.body.password;
        if(!name || !email || !password)
        {
            return res.status(400).json({message:"All fields Requires"});
        }

        if(!email.includes("@")){
            return res.status(400).json({
                success:false,
                message:"Invalid email"
            })
        }

        const existing = await userRepo.findOne({where :{email}});

        if(existing)
        {
            return res.status(400).json({message:"Email ALready Regestered"});
        }

        const hashedPassword= await bcrypt.hash(password,10);

        const user=userRepo.create({
            name,
            email,
            password:hashedPassword,
            role:UserRole.CUSTOMER
        });

        await userRepo.save(user);

        res.json({message:"Registered Successfuly"});

    }

    catch{
        res.status(500).json({message:"Server error"});
    }

    

};



export const login =async(req:Request,res:Response)=>
{
    try{
              const email=req.body.email;
              const password=req.body.password;
             const user=await userRepo.findOne({where:{email}});
             if(!user)
             {
                return res.status(400).json({message:"Invalid credentials"});

             }

             if(user.isLocked)
             {
                return res.status(403).json({message:"Account Locked"});

             }

             const match= await bcrypt.compare(password,user.password);
             if(!match)
             {
                return res.status(400).json({message:"Invalid credentials"});
             }

             const sessionId= uuidv4();

             sessionStore.set(sessionId,{
                userId:user.id,
                role:user.role
             });

             res.cookie("sessionId",sessionId,{
                httpOnly:true,
                secure:false
             });

             res.json({
  success: true,
  message: "Login Successful",
  data: {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role  
  }
});
    }

    catch{
        res.status(500).json({message:"server error"});
    }
    
};


export const logout= (req:Request,res:Response)=>{
    const sessionId=req.cookies.sessionId;
    if(sessionId)
    {
        sessionStore.delete(sessionId);
    }

    res.clearCookie("sessionId");

    res.json({message:"Logged out.."});
}

export const forgetPassword= async (req:Request,res:Response)=>{
    try{
        const {email}=req.body;
        const user=await userRepo.findOne({where:{email}});
        if(!user)
        {
            return res.status(400).json({message:"User not found"});

        }

        const code=Math.floor(100000+Math.random()*900000).toString();
        const expiry=new Date (Date.now() +5 *60 *1000);

        user.resetCode=code;
        user.resetCodeExpiry=expiry;
        await userRepo.save(user);

        res.json({
            message:"Reset code generated",
            code:code
        })
    }
    catch{
        res.status(500).json({message:"Server error"});
    }
};

export const resetPassword = async(req:Request,res:Response)=>{
    try{
        const {email,code ,newPassword}=req.body;
        const user=await userRepo.findOne({where:{email}});
        if(!user || !user.resetCode)
        {
            return res.status(400).json({message:"Invalid Request"});
        }

        if(user.resetCode!==code)
        {
             return res.status(400).json({message:"Invalid Code"});
        }

        if(new Date()> user.resetCodeExpiry!)
        {
             return res.status(400).json({message:"Code Expired"});
        }

        const hashed=await bcrypt.hash(newPassword,10);
        user.password=hashed;

        user.resetCode=null;
        user.resetCodeExpiry=null;

        await userRepo.save(user);

        res.json({message:"Password reset successfully"});


    }
    catch{
        res.status(500).json({message:"Server Error"});
    }
}

export const getMe = (req: any, res: any) => {
    if (!req.user) {
        return res.status(401).json({
            success: false,
            message: "Unauthorized"
        });
    }
    
    res.status(200).json({
        success: true,
        data: req.user
    });
};
