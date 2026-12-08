import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AdminApiService, EmployeeApplication } from '../../../services/admin-api.service';

interface EmployeeRequestView {
  id: number;
  name: string;
  email: string;
  phone: string;
  gender: string;
  dateOfBirth: string;
  governorate: string;
  address: string;
  postalCode: string;
  jobTypes: string[];
  linkedinUrl: string;
  portfolioUrl: string;
  yearsOfExperience: string;
  aboutMe: string;
  skills: string;
  availableWeekdays: boolean;
  availableWeekends: boolean;
  availableNightShift: boolean;
  photo: string;
  cvFile: string;
  certificates: string[];
  date: string;
  status: 'pending' | 'approved' | 'rejected';
  raw: EmployeeApplication;
}

@Component({
  selector: 'app-admin-employee-requests',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './admin-employee-requests.component.html',
  styleUrl: './admin-employee-requests.component.css'
})
export class AdminEmployeeRequestsComponent implements OnInit {
  requests: EmployeeRequestView[] = [];
  filter: 'all' | 'pending' | 'approved' | 'rejected' = 'pending';
  selectedRequest: EmployeeRequestView | null = null;
  loading = false;
  error = '';

  constructor(private adminApi: AdminApiService, private router: Router) {}

  ngOnInit() {
    this.loadRequests();
  }

  loadRequests() {
    this.loading = true;
    this.adminApi.getPending().subscribe({
      next: (data: EmployeeApplication[]) => {
        this.requests = data.map(r => this.mapRequest(r));
        this.loading = false;
      },
      error: () => {
        this.error = 'Failed to load employee requests. Is the backend running?';
        this.loading = false;
      }
    });
  }

  private mapRequest(r: EmployeeApplication): EmployeeRequestView {
    return {
      id: r.id,
      name: r.fullName,
      email: r.email,
      phone: r.phoneNumber,
      gender: '',
      dateOfBirth: '',
      governorate: '',
      address: r.address || '',
      postalCode: '',
      jobTypes: [],
      linkedinUrl: '',
      portfolioUrl: '',
      yearsOfExperience: '',
      aboutMe: '',
      skills: '',
      availableWeekdays: false,
      availableWeekends: false,
      availableNightShift: false,
      photo: r.personalImage || '',
      cvFile: r.cvFile || '',
      certificates: [],
      date: r.appliedAt ? new Date(r.appliedAt).toLocaleDateString() : '',
      status: r.isAccepted ? 'approved' : r.isRejected ? 'rejected' : 'pending',
      raw: r
    };
  }

  get filtered() {
    if (this.filter === 'all') return this.requests;
    return this.requests.filter(r => r.status === this.filter);
  }

  get pendingCount() {
    return this.requests.filter(r => r.status === 'pending').length;
  }

  setFilter(f: 'all' | 'pending' | 'approved' | 'rejected') {
    this.filter = f;
  }

  openModal(req: EmployeeRequestView) {
    this.selectedRequest = req;
  }

  closeModal() {
    this.selectedRequest = null;
  }

  approve(req: EmployeeRequestView) {
    this.adminApi.accept(req.id).subscribe({
      next: res => {
        if (res.success) {
          req.status = 'approved';
          req.raw.isAccepted = true;
          this.closeModal();
          if (res.employeeId) {
            localStorage.setItem('pendingFaceEnrollId', String(res.employeeId));
            alert(`Employee accepted! ID: ${res.employeeId}. Employee must enroll face at /face-enroll`);
          }
        } else {
          alert(res.message || 'Accept failed');
        }
      },
      error: () => alert('Accept request failed')
    });
  }

  reject(req: EmployeeRequestView) {
    this.adminApi.reject(req.id).subscribe({
      next: () => {
        req.status = 'rejected';
        req.raw.isRejected = true;
        this.closeModal();
      },
      error: () => alert('Reject request failed')
    });
  }

  viewCV(cvFile: string) {
    if (cvFile) window.open(`http://localhost:5160${cvFile}`, '_blank');
  }

  viewCertificate(cert: string) {
    if (cert) window.open(`http://localhost:5160${cert}`, '_blank');
  }
}
