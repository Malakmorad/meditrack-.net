import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, RouterOutlet],
  templateUrl: './admin-dashboard.component.html',
  styleUrl: './admin-dashboard.component.css'
})
export class AdminDashboardComponent {
  activeSection = 'overview';
  adminName = 'Admin';

  constructor(private router: Router) {
    const user = localStorage.getItem('adminUser');
    if (user) {
      const parsed = JSON.parse(user);
      this.adminName = parsed.name || 'Admin';
    }
    const url = this.router.url;
    if (url.includes('employee-requests')) this.activeSection = 'employee-requests';
    else if (url.includes('add-role')) this.activeSection = 'add-role';
    else if (url.includes('register')) this.activeSection = 'register';
    else this.activeSection = 'overview';
  }

  navigate(section: string) {
    this.activeSection = section;
    this.router.navigate(['/admin', section]);
  }

  logout() {
    localStorage.removeItem('adminUser');
    this.router.navigate(['/admin-login']);
  }
}
