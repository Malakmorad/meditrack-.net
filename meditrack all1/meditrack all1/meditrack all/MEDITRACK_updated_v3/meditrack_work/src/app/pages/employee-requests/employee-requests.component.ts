import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { Router } from '@angular/router';
import { FaceVerifyComponent } from '../../features/face-verify/face-verify.component';
import { BookingApiService } from '../../services/booking-api.service';
import { AuthService } from '../../services/auth.service';
import { ClientBooking } from '../../models/client-booking.model';

export interface BookingRequest {
  id: string | number;
  clientName: string;
  clientInitials: string;
  location: string;
  date: string;
  hours: number;
  pricePerHour: number;
  status: 'pending' | 'accepted' | 'rejected' | 'in_progress';
  faceVerified?: boolean;
}

@Component({
  selector: 'app-employee-requests',
  standalone: true,
  imports: [CommonModule, MatIconModule, MatButtonModule, FaceVerifyComponent],
  templateUrl: './employee-requests.component.html',
  styleUrls: ['./employee-requests.component.css']
})
export class EmployeeRequestsComponent implements OnInit {
  activeTab: 'pending' | 'accepted' | 'rejected' = 'pending';
  requests: BookingRequest[] = [];
  showFaceVerify = false;
  selectedBookingId: number | null = null;
  employeeId: number | null = null;

  get pendingRequests()  { return this.requests.filter(r => r.status === 'pending'); }
  get acceptedRequests() { return this.requests.filter(r => r.status === 'accepted' || r.status === 'in_progress'); }
  get rejectedRequests() { return this.requests.filter(r => r.status === 'rejected'); }

  constructor(
    private bookingApi: BookingApiService,
    private auth: AuthService,
    private router: Router
  ) {}

  ngOnInit() {
    this.employeeId = this.auth.getEmployeeId();
    if (this.employeeId) this.loadFromApi();
    else this.loadFromLocal();
  }

  private loadFromApi() {
    this.bookingApi.getEmployeeBookings(this.employeeId!).subscribe({
      next: bookings => {
        this.requests = bookings.map(b => this.mapBooking(b));
      },
      error: () => this.loadFromLocal()
    });
  }

  private loadFromLocal() {
    const saved = localStorage.getItem('employeeRequests');
    this.requests = saved ? JSON.parse(saved) : [];
  }

  private mapBooking(b: ClientBooking): BookingRequest {
    const name = b.dependentName || 'Client';
    return {
      id: b.id,
      clientName: name,
      clientInitials: name.split(' ').map(w => w[0]).join('').toUpperCase(),
      location: '',
      date: b.date,
      hours: b.hours,
      pricePerHour: b.pricePerHour,
      status: b.status as any,
      faceVerified: b.faceVerified
    };
  }

  acceptRequest(req: BookingRequest) {
    const id = Number(req.id);
    this.bookingApi.updateStatus(id, 'accepted', this.employeeId ?? undefined).subscribe({
      next: () => { req.status = 'accepted'; },
      error: () => { req.status = 'accepted'; this.saveLocal(); }
    });
  }

  rejectRequest(req: BookingRequest) {
    const id = Number(req.id);
    this.bookingApi.updateStatus(id, 'rejected', this.employeeId ?? undefined).subscribe({
      next: () => { req.status = 'rejected'; },
      error: () => { req.status = 'rejected'; this.saveLocal(); }
    });
  }

  changeHours(req: BookingRequest, delta: number) {
    req.hours = Math.max(1, Math.min(12, req.hours + delta));
  }

  startSession(req: BookingRequest) {
    this.selectedBookingId = Number(req.id);
    this.showFaceVerify = true;
  }

  onFaceVerified(success: boolean) {
    if (!success || !this.selectedBookingId || !this.employeeId) return;
    this.bookingApi.confirmSession(this.selectedBookingId, this.employeeId, true).subscribe({
      next: () => {
        const req = this.requests.find(r => Number(r.id) === this.selectedBookingId);
        if (req) { req.status = 'in_progress'; req.faceVerified = true; }
        this.showFaceVerify = false;
      }
    });
  }

  private saveLocal() {
    localStorage.setItem('employeeRequests', JSON.stringify(this.requests));
  }
}
