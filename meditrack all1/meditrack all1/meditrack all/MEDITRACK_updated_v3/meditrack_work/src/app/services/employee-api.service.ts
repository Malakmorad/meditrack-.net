import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { environment } from '../../environments/environment';

export interface EmployeeProfileDto {
  id?: number | null;
  fullName: string | null;
  address: string | null;
  phoneNumber: string | null;
  profileImage: string | null;
  gender: string | null;
  dateOfBirth: string | null;
  bio: string | null;
  experienceYears: number | null;
  rating: number | null;
  isAvailable: boolean | null;
  hasFaceEnrolled?: boolean;
}

export interface UpdateEmployeeProfileDto {
  fullName: string | null;
  address: string | null;
  phoneNumber: string | null;
  profileImage: string | null;
  gender: string | null;
  dateOfBirth: string | null;
}

@Injectable({ providedIn: 'root' })
export class EmployeeApiService {
  private baseUrl = `${environment.apiUrl}/Employee`;

  constructor(private http: HttpClient) {}

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    return new HttpHeaders({
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    });
  }

  getMyProfile(): Observable<EmployeeProfileDto> {
    return this.http.get<EmployeeProfileDto>(`${this.baseUrl}/my-profile`, {
      headers: this.getHeaders()
    }).pipe(tap(p => {
      if (p?.id) localStorage.setItem('employeeId', String(p.id));
    }));
  }

  updateMyProfile(dto: UpdateEmployeeProfileDto): Observable<any> {
    return this.http.put(`${this.baseUrl}/update-my-profile`, dto, {
      headers: this.getHeaders(),
      responseType: 'text'
    });
  }
}
