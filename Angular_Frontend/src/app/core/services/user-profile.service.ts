import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class UserProfileService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:3000/api/users/profile';

  getUserProfile(): Observable<any> {
    return this.http.get<any>(this.apiUrl, { withCredentials: true });
  }

  updateUserProfile(data: any): Observable<any> {
    return this.http.put<any>(this.apiUrl, data, { withCredentials: true });
  }
}