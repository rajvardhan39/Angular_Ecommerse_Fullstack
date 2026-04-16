export interface LoginRequest{
    email:string,
    password:string
}

export interface RegisterRequest{
    name:string,
    email:string,
    password:string
}

export interface ApiResponse<T>{
    success:boolean,
    message:string,
    totalCount:number,
    data:T;
}

export interface ForgotPasswordRequest{
    email:string
}

export interface ResetPasswordRequest{
    email:string,
    code:string,
    newPassword:string
}