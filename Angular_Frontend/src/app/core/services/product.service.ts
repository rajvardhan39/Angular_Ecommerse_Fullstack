import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ProductService {
  private baseUrl = "http://localhost:3000/api/products";
  private adminURL = "http://localhost:3000/api/admin";

  constructor(private http: HttpClient) { }

  getHierarchy(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/hierarchy`);
  }

  getProducts(params?: any): Observable<any> {
    let httpParams = new HttpParams();
    if (params) {
      Object.keys(params).forEach(key => {
        if (params[key] !== undefined && params[key] !== null && params[key] !== '') {
          httpParams = httpParams.set(key, params[key].toString());
        }
      });
    }
    return this.http.get<any>(this.baseUrl, { params: httpParams });
  }

  getProductById(id: number): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/${id}`);
  }

  getTypes(): Observable<any[]> {
    return this.http.get<any[]>(`${this.adminURL}/types`, { withCredentials: true });
  }

  getCategories(): Observable<any[]> {
    return this.http.get<any[]>(`${this.adminURL}/categories`, { withCredentials: true });
  }

  getSubCategories(categoryId?: number): Observable<any[]> {
    let params = new HttpParams();
    if (categoryId) {
      params = params.set('categoryId', categoryId.toString());
    }
    return this.http.get<any[]>(`${this.adminURL}/subcategories`, { params, withCredentials: true });
  }

  addProduct(data: any, imageFile: File): Observable<any> {
    const formData = new FormData();
    formData.append('name', data.name);
    formData.append('description', data.description || '');
    formData.append('price', data.price.toString());
    formData.append('stock', data.stock.toString());
    formData.append('subCategoryId', data.subCategoryId.toString());

    if (imageFile) {
      formData.append('image', imageFile, imageFile.name);
    }

    return this.http.post(`${this.adminURL}/product`, formData, { withCredentials: true });
  }

  updateProduct(id: number, data: any, imageFile?: File): Observable<any> {
    const formData = new FormData();
    formData.append('name', data.name);
    formData.append('description', data.description || '');
    formData.append('price', data.price.toString());
    formData.append('stock', data.stock.toString());
    formData.append('subCategoryId', data.subCategoryId.toString());

    if (imageFile) {
      formData.append('image', imageFile, imageFile.name);
    }

    return this.http.put(`${this.adminURL}/product/${id}`, formData, { withCredentials: true });
  }

  deleteProduct(id: number): Observable<any> {
    return this.http.delete(`${this.adminURL}/product/${id}`, { withCredentials: true });
  }
}