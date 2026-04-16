import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { User } from '@core/models/user.model';
import { ApiResponse } from '@core/models/auth.model';
import { Observable } from 'rxjs';
import { dashboard } from '@core/models/dashboard.model';
@Injectable({
  providedIn: 'root'
})
export class AdminService {
  private baseUrl = "http://localhost:3000/api/admin"

  constructor(private http: HttpClient) { }

  getUsers(): Observable<ApiResponse<User[]>> {
    return this.http.get<ApiResponse<User[]>>(`${this.baseUrl}/users`, { withCredentials: true });
  }

  lockUser(userId: number) {
    return this.http.post(`${this.baseUrl}/lock`, { userId }, { withCredentials: true });
  }

  unlockUser(userId: number) {
    return this.http.post(`${this.baseUrl}/unlock`, { userId }, { withCredentials: true });
  }

  getAllOrders() {
    return this.http.get(`${this.baseUrl}/orders`, { withCredentials: true });
  }

  // --- Type Methods ---
  addType(data: any) {
    return this.http.post(`${this.baseUrl}/type`, data, { withCredentials: true });
  }

  getTypes() {
    return this.http.get(`${this.baseUrl}/types`, { withCredentials: true });
  }

  // --- Category Methods ---
  addCategory(data: any) {
    return this.http.post(`${this.baseUrl}/category`, data, { withCredentials: true });
  }

  getCategories() {
    return this.http.get(`${this.baseUrl}/categories`, { withCredentials: true });
  }

  // --- SubCategory Methods ---
  addSubCategory(data: any) {
    return this.http.post(`${this.baseUrl}/subcategory`, data, { withCredentials: true });
  }

  getSubCategories() {
    return this.http.get(`${this.baseUrl}/subcategories`, { withCredentials: true });
  }

  getStat():Observable<dashboard>
  {
     return this.http.get<dashboard>(`${this.baseUrl}/getstat`,{
      withCredentials:true
     })
  }

  updateOrderStatus(orderId:string,status:string)
  {
    return this.http.patch(`${this.baseUrl}/order/${orderId}/status`,{status},{
      withCredentials:true
    })
  }


 
}