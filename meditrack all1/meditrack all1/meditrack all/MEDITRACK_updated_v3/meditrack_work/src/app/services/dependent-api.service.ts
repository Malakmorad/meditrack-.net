import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Dependent } from '../models/dependent.model';

@Injectable({ providedIn: 'root' })
export class DependentApiService {
  private baseUrl = `${environment.apiUrl}/Dependents`;

  constructor(private http: HttpClient) {}

  private authHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    return new HttpHeaders(token ? { Authorization: `Bearer ${token}` } : {});
  }

  getAll(): Observable<Dependent[]> {
    return this.http.get<Dependent[]>(this.baseUrl, { headers: this.authHeaders() });
  }

  create(dep: Partial<Dependent>): Observable<Dependent> {
    return this.http.post<Dependent>(this.baseUrl, {
      name: dep.name,
      relation: dep.relation,
      age: dep.age,
      gender: dep.gender
    }, { headers: this.authHeaders() });
  }

  delete(id: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/${id}`, { headers: this.authHeaders() });
  }
}
