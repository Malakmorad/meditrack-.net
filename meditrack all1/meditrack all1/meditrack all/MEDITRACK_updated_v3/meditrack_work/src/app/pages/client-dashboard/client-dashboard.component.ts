import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterOutlet, RouterModule } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-client-dashboard',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterModule, MatIconModule],
  templateUrl: './client-dashboard.component.html',
  styleUrls: ['./client-dashboard.component.css']
})
export class ClientDashboardComponent implements OnInit {
  clientName = 'Client';
  initials = 'CL';
  profilePhoto: string | null = null;
  bookingsBadge = 0;
  activeSection = 'services';

  constructor(private router: Router) {}

  ngOnInit() {
    const user = localStorage.getItem('user');
    if (user) {
      const u = JSON.parse(user);
      this.clientName = ((u.firstName || '') + ' ' + (u.lastName || '')).trim() || u.username || 'Client';
      this.initials = ((u.firstName?.[0] || '') + (u.lastName?.[0] || '')).toUpperCase() || 'CL';
    }

    // Count pending bookings for badge
    const bookings = JSON.parse(localStorage.getItem('clientBookings') || '[]');
    this.bookingsBadge = bookings.filter((b: any) => b.status === 'pending').length;

    // Detect active section from URL
    const url = this.router.url;
    if (url.includes('my-bookings'))    this.activeSection = 'bookings';
    else if (url.includes('edit-profile')) this.activeSection = 'edit-profile';
    else if (url.includes('profile'))   this.activeSection = 'profile';
    else                                 this.activeSection = 'services';
  }

  navigate(section: string) {
    this.activeSection = section;
    const routes: Record<string, string> = {
      'services':    '/client/services',
      'bookings':    '/client/my-bookings',
      'profile':     '/client/profile',
      'edit-profile':'/client/edit-profile',
    };
    this.router.navigate([routes[section]]);
  }

  logout() {
    localStorage.removeItem('userRole');
    this.router.navigate(['/']);
  }
}
