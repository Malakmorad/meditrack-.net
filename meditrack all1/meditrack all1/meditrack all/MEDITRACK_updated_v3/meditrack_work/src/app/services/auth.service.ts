import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private baseUrl = `${environment.apiUrl}/Auth`;

  constructor(private http: HttpClient) {}

  registerEmployee(userData: any): Observable<any> {
    const dto = {
      fullName: `${userData.firstName} ${userData.lastName}`,
      email: userData.email,
      password: userData.password
    };
    return this.http.post<any>(`${this.baseUrl}/register?role=Employee`, dto).pipe(
      tap(res => this.persistAuth(res, userData, 'Employee'))
    );
  }

  registerClient(userData: any): Observable<any> {
    const dto = {
      fullName: `${userData.firstName} ${userData.lastName}`,
      email: userData.email,
      password: userData.password
    };
    return this.http.post<any>(`${this.baseUrl}/register?role=Client`, dto).pipe(
      tap(res => this.persistAuth(res, userData, 'Client')),
      catchError(err => {
        console.error('Client register failed', err);
        throw err;
      })
    );
  }

  /** @deprecated use registerClient */
  register(userData: any): Observable<void> {
    return new Observable(observer => {
      this.registerClient(userData).subscribe({
        next: () => { observer.next(undefined); observer.complete(); },
        error: e => observer.error(e)
      });
    });
  }

  login(credentials: any): Observable<any | null> {
    const dto = { email: credentials.email, password: credentials.password };
    return this.http.post<any>(`${this.baseUrl}/login`, dto).pipe(
      tap(res => {
        if (res?.token) {
          localStorage.setItem('token', res.token);
          localStorage.setItem('userRole', res.role || 'Client');
          if (res.employeeId) localStorage.setItem('employeeId', String(res.employeeId));
        }
      }),
      catchError(() => of(null))
    );
  }

  getSavedUser(): any | null {
    const savedUser = localStorage.getItem('user');
    return savedUser ? JSON.parse(savedUser) : null;
  }

  getEmployeeId(): number | null {
    const id = localStorage.getItem('employeeId');
    return id ? Number(id) : null;
  }

  private persistAuth(res: any, userData: any, role: string) {
    if (res?.token) localStorage.setItem('token', res.token);
    localStorage.setItem('userRole', res?.role || role);
    if (res?.employeeId) localStorage.setItem('employeeId', String(res.employeeId));
    localStorage.setItem('user', JSON.stringify({
      firstName: userData.firstName,
      lastName: userData.lastName,
      email: res?.email || userData.email
    }));
  }
}
