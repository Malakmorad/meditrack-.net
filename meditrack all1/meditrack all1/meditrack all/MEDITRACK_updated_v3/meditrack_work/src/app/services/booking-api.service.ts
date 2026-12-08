import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../environments/environment';
import { ClientBooking } from '../models/client-booking.model';

@Injectable({ providedIn: 'root' })
export class BookingApiService {
  private baseUrl = `${environment.apiUrl}/Bookings`;

  constructor(private http: HttpClient) {}

  private authHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    return new HttpHeaders(token ? { Authorization: `Bearer ${token}` } : {});
  }

  private mapFromApi(b: any): ClientBooking {
    return {
      id: b.id,
      dependentId: b.dependentId,
      dependentName: b.dependentName || '',
      employeeId: b.employeeId,
      employeeName: b.employeeName || '',
      employeeSpecialty: b.employeeSpecialty || '',
      employeeImage: b.employeeImage || '',
      date: b.bookingDate || b.date,
      time: b.bookingTime || b.time || '',
      hours: b.hours,
      pricePerHour: b.pricePerHour,
      status: b.status,
      faceVerified: b.faceVerified,
      createdAt: b.createdAt
    };
  }

  getMyBookings(): Observable<ClientBooking[]> {
    return this.http.get<any[]>(`${this.baseUrl}/my`, { headers: this.authHeaders() })
      .pipe(map(list => list.map(b => this.mapFromApi(b))));
  }

  getEmployeeBookings(employeeId: number): Observable<ClientBooking[]> {
    return this.http.get<any[]>(`${this.baseUrl}/employee?employeeId=${employeeId}`, { headers: this.authHeaders() })
      .pipe(map(list => list.map(b => this.mapFromApi(b))));
  }

  createBooking(booking: Partial<ClientBooking>): Observable<ClientBooking> {
    return this.http.post<any>(this.baseUrl, {
      employeeId: booking.employeeId,
      dependentId: booking.dependentId,
      dependentName: booking.dependentName,
      employeeName: booking.employeeName,
      employeeSpecialty: booking.employeeSpecialty,
      employeeImage: booking.employeeImage,
      bookingDate: booking.date,
      bookingTime: booking.time,
      hours: booking.hours,
      pricePerHour: booking.pricePerHour
    }, { headers: this.authHeaders() }).pipe(map(b => this.mapFromApi(b)));
  }

  updateStatus(id: number, status: string, employeeId?: number): Observable<any> {
    const q = employeeId ? `?employeeId=${employeeId}` : '';
    return this.http.put(`${this.baseUrl}/${id}/status${q}`, { status }, { headers: this.authHeaders() });
  }

  confirmSession(id: number, employeeId: number, faceVerified: boolean): Observable<any> {
    return this.http.post(`${this.baseUrl}/${id}/confirm-session?employeeId=${employeeId}`,
      { faceVerified }, { headers: this.authHeaders() });
  }
}
