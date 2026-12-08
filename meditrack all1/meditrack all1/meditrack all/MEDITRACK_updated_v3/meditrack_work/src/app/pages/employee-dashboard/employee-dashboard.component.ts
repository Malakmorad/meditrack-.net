import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterOutlet } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-employee-dashboard',
  standalone: true,
  imports: [CommonModule, RouterOutlet, MatIconModule],
  templateUrl: './employee-dashboard.component.html',
  styleUrls: ['./employee-dashboard.component.css']
})
export class EmployeeDashboardComponent implements OnInit {
  employeeName = 'Employee';
  initials = 'EM';
  jobTitle = 'Healthcare Provider';
  isAvailable = true;
  profilePhoto: string | null = null;
  pendingCount = 0;
  activeSection = 'view-profile';

  constructor(private router: Router) {}

  ngOnInit() {
    const user = localStorage.getItem('user');
    const profile = localStorage.getItem('employeeProfile');

    if (user) {
      const u = JSON.parse(user);
      this.employeeName = (u.firstName || '') + ' ' + (u.lastName || '');
      this.initials = ((u.firstName?.[0] || '') + (u.lastName?.[0] || '')).toUpperCase() || 'EM';
    }

    if (profile) {
      const p = JSON.parse(profile);
      if (p.fullName) {
        this.employeeName = p.fullName;
        const parts = p.fullName.split(' ');
        this.initials = (parts[0]?.[0] || '') + (parts[1]?.[0] || '');
        this.initials = this.initials.toUpperCase() || 'EM';
      }
      if (p.jobTypes?.length) this.jobTitle = p.jobTypes[0];
      if (p.isAvailable !== undefined) this.isAvailable = p.isAvailable;
    }

    // Count pending requests
    const requests = JSON.parse(localStorage.getItem('employeeRequests') || '[]');
    this.pendingCount = requests.filter((r: any) => r.status === 'pending').length;

    // Detect active section from URL
    const url = this.router.url;
    if (url.includes('requests')) this.activeSection = 'requests';
    else if (url.includes('ratings')) this.activeSection = 'ratings';
    else if (url.includes('reservations')) this.activeSection = 'reservations';
    else if (url.includes('update-profile') || url.includes('update')) this.activeSection = 'update-profile';
    else this.activeSection = 'view-profile';
  }

  navigate(section: string) {
    this.activeSection = section;
    const routes: Record<string, string> = {
      'view-profile':   '/employee/view-profile',
      'update-profile': '/employee/edit-profile',
      'requests':       '/employee/requests',
      'ratings':        '/employee/ratings',
      'reservations':   '/employee/reservations'
    };
    this.router.navigate([routes[section]]);
  }

  logout() {
    localStorage.removeItem('userRole');
    this.router.navigate(['/']);
  }
}
