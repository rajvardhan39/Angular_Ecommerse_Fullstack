import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { catchError, map, retry, shareReplay } from 'rxjs/operators';
import { Order } from '../models/order.model';

@Injectable({
  providedIn: 'root'
})
export class OrderService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = 'http://localhost:3000/api/orders';

  private readonly httpOptions = {
    withCredentials: true
  };

  getOrders(): Observable<Order[]> {
    return this.http.get<Order[]>(this.baseUrl, this.httpOptions).pipe(
      retry(1),
      catchError(this.handleError)
    );
  }

  getOrderDetails(orderId: number): Observable<Order> {
    if (!orderId || orderId <= 0) {
      return throwError(() => new Error('Invalid Order ID'));
    }

return this.http.get<{success: boolean, data: Order}>(`${this.baseUrl}/${orderId}`, this.httpOptions)
    .pipe(
      map(response => response.data), 
      catchError(this.handleError)
    );
  }

  private handleError(error: HttpErrorResponse) {
    let errorMessage = 'An unexpected error occurred';
    
    if (error.status === 0) {
      errorMessage = 'Network error: Please check your internet connection.';
    } else if (error.status === 401) {
      errorMessage = 'Unauthorized: Please log in again.';
    } else if (error.status === 404) {
      errorMessage = 'The requested order was not found.';
    } else {
      errorMessage = `Server Error: ${error.status}. ${error.message}`;
    }

    return throwError(() => new Error(errorMessage));
  }
}