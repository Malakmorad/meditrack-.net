import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-client-profile',
  standalone: true,
  imports: [CommonModule, MatIconModule],
  templateUrl: './client-profile.component.html',
  styleUrls: ['./client-profile.component.css']
})
export class ClientProfileComponent implements OnInit {
  profile: any = null;
  initials = 'CL';
  totalBookings = 0;
  pendingBookings = 0;
  acceptedBookings = 0;

  constructor(private router: Router) {}

  ngOnInit() {
    const user = localStorage.getItem('user');
    if (user) {
      const u = JSON.parse(user);
      this.profile = {
        fullName: ((u.firstName || '') + ' ' + (u.lastName || '')).trim() || u.username || 'Client',
        username: u.username || '—',
        email:    u.email || '—',
        phone:    u.phone || '—',
        gender:   u.gender || '—',
        dob:      u.dob || '—',
      };
      this.initials = ((u.firstName?.[0] || '') + (u.lastName?.[0] || '')).toUpperCase() || 'CL';
    }

    const bookings = JSON.parse(localStorage.getItem('clientBookings') || '[]');
    this.totalBookings    = bookings.length;
    this.pendingBookings  = bookings.filter((b: any) => b.status === 'pending').length;
    this.acceptedBookings = bookings.filter((b: any) => b.status === 'accepted').length;
  }

  goEdit() {
    this.router.navigate(['/client/edit-profile']);
  }
}
