import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { ApiResponse, ForgotPasswordRequest, LoginRequest, RegisterRequest, ResetPasswordRequest } from '../models/auth.model';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { Router } from '@angular/router';
@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private baseUrl = "http://localhost:3000/api/auth";
  
  router=inject(Router);
  isUserLoggedIn: boolean = false; 
  currentUser:any=null;

  constructor(private http: HttpClient) { }

login(data: LoginRequest): Observable<ApiResponse<any>> {
  return this.http.post<ApiResponse<any>>(
    `${this.baseUrl}/login`,
    data,
    { withCredentials: true }
  ).pipe(
    tap({
      next: (res) => {
       
        if (res && res.data) {
         
          const userRole = res.data.role; // Adjust based on your API response structure

    if (userRole === 'ADMIN') {
      this.router.navigate(['/admin/products']);
    } else {
      this.router.navigate(['/products']);
    }
          this.isUserLoggedIn = true;
          this.userSubject.next(res.data); 
          
        
       
        }
      },
      error: (err) => {
      
        console.error("Login Failed!", err);
      }
    })
  );
}

  logout(): Observable<ApiResponse<null>> {
    return this.http.post<ApiResponse<null>>(
      `${this.baseUrl}/logout`,
      {},
      { withCredentials: true }
    ).pipe(
      tap(() => {
      
        this.isUserLoggedIn = false;
        
      })
    );
  }

  getMe(): Observable<ApiResponse<any>> {
    return this.http.get<ApiResponse<any>>(
      `${this.baseUrl}/me`, 
      { withCredentials: true }
    ).pipe(
      tap({
        next: (res) => this.isUserLoggedIn = !!(res && res.data),
        error: () => this.isUserLoggedIn = false
      })
    );
  }

 


   register(data:RegisterRequest)
   {
      return this.http.post<ApiResponse<null>>(
        `${this.baseUrl}/register`,
        data,
        {withCredentials:true}
      );
   }





   private userSubject = new BehaviorSubject<any>(null);
currentUser$ = this.userSubject.asObservable();






   forgotPassword(data:ForgotPasswordRequest):Observable<ApiResponse<null>>{
     return this.http.post<ApiResponse<null>>(
      `${this.baseUrl}/forgot-password`,
      data,
      {withCredentials:true}
     ); 
   }



   resetPassword(data:ResetPasswordRequest)
   {
    return this.http.post<ApiResponse<null>>(
       `${this.baseUrl}/reset-password`,
      data,
      {withCredentials:true}
    )
   }

  
setUser(user: any) {
  this.currentUser = user;          
  this.userSubject.next(user);      
}


   getRole():string
   {
    console.log(this.currentUser);
    return this.currentUser?.role || '';
   }

   isAdmin():boolean
   {
    return this.getRole()==='admin'
   }

   isUser():boolean
   {
    return this.getRole()==='customer'
   }
}
