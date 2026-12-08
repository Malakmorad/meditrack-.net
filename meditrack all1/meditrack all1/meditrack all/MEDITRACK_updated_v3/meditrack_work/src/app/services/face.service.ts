import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface FaceVerifyResult {
  status: string;
  message: string;
  name?: string;
  id?: string;
  distance?: number;
}

@Injectable({ providedIn: 'root' })
export class FaceService {
  private baseUrl = environment.faceApiUrl;

  constructor(private http: HttpClient) {}

  enroll(employeeId: number, image: Blob, name?: string) {
    const fd = new FormData();
    fd.append('id', String(employeeId));
    if (name) fd.append('name', name);
    fd.append('image', image, 'face.jpg');
    return this.http.post(`${this.baseUrl}/enroll`, fd, { responseType: 'json' });
  }

  verify(employeeId: number, image: Blob): Observable<FaceVerifyResult> {
    const fd = new FormData();
    fd.append('id', String(employeeId));
    fd.append('image', image, 'face.jpg');
    return this.http.post<FaceVerifyResult>(`${this.baseUrl}/verify`, fd);
  }

  healthCheck() {
    return this.http.get(`${this.baseUrl}/health`, { responseType: 'json' });
  }
}
