import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface EmployeeApplication {
  id: number;
  fullName: string;
  email: string;
  phoneNumber: string;
  address: string;
  cvFile: string;
  personalImage: string;
  nationalIdImage: string;
  isAccepted: boolean;
  isRejected: boolean;
  appliedAt: string;
}

@Injectable({ providedIn: 'root' })
export class AdminApiService {
  private baseUrl = `${environment.apiUrl}/admin/employees`;

  constructor(private http: HttpClient) {}

  getPending(): Observable<EmployeeApplication[]> {
    return this.http.get<EmployeeApplication[]>(`${this.baseUrl}/pending`);
  }

  accept(id: number): Observable<{ success: boolean; employeeId?: number; message?: string }> {
    return this.http.post<{ success: boolean; employeeId?: number; message?: string }>(`${this.baseUrl}/accept/${id}`, {});
  }

  reject(id: number): Observable<any> {
    return this.http.post(`${this.baseUrl}/reject/${id}`, {});
  }
}
