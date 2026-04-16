import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { AddtoCartRequest } from '../models/cart.model';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { ApiResponse } from '../models/auth.model';

@Injectable({
  providedIn: 'root'
})
export class CartService {
  constructor(private http: HttpClient) { }
  private MainUrl = "http://localhost:3000/api";
  private baseUrl = "http://localhost:3000/api/cart";
  private cartCountSubject = new BehaviorSubject<number>(0);
  cartCount$ = this.cartCountSubject.asObservable();

  updateCount(count: number) {
    this.cartCountSubject.next(count);
  }

  addTocart(data: AddtoCartRequest): Observable<ApiResponse<null>> {
    return this.http.post<ApiResponse<null>>(
      `${this.baseUrl}/add`,
      data,
      { withCredentials: true }
    ).pipe(
      tap(res => {
        if (res.success && res.totalCount !== undefined) {
          this.updateCount(res.totalCount);
        }
      })
    );
  }

  getCart() {
    return this.http.get<ApiResponse<null>>(`${this.baseUrl}`, {
      withCredentials: true
    }).pipe(
      tap(res => {
        if (res.totalCount !== undefined) {
          this.updateCount(res.totalCount);
        }
      })
    );
  }

  updateCart(itemId: number, quantity: number) {
  return this.http.put(`${this.baseUrl}/update`, {
    itemId: itemId, 
    quantity: quantity
  }, { withCredentials: true });
}


removeItem(itemId: number): Observable<ApiResponse<null>> {
  return this.http.delete<ApiResponse<null>>(`${this.baseUrl}/remove`, {
    body: { cartItemId: itemId }, 
    withCredentials: true
  }).pipe(
    tap(res => {
      if (res.success && res.totalCount !== undefined) {
        this.updateCount(res.totalCount);
      }
    })
  );
}


 placeOrder(paymentMethod:string)
 {
  return this.http.post(`${this.MainUrl}/orders/checkout`,
    {
      paymentMethod
    },{
      withCredentials:true
    }
  );
 }
}