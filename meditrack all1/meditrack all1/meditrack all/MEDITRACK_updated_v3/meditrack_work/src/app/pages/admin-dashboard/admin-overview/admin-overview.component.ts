import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-admin-overview',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './admin-overview.component.html',
  styleUrl: './admin-overview.component.css'
})
export class AdminOverviewComponent {
  stats = [
    { label: 'Total Users', value: 128, icon: '👥', color: '#667eea' },
    { label: 'Employees', value: 34, icon: '👷', color: '#764ba2' },
    { label: 'Pending Requests', value: 3, icon: '⏳', color: '#f59e0b' },
    { label: 'Clients', value: 91, icon: '🙋', color: '#10b981' },
  ];

  recentActivity = [
    { text: 'Ahmed Ali requested Employee role', time: '2 mins ago', type: 'request' },
    { text: 'Sara Hassan was approved as Employee', time: '1 hour ago', type: 'approved' },
    { text: 'New Admin registered: Omar Admin', time: '3 hours ago', type: 'admin' },
    { text: 'Role updated for Mohamed Kamal → Client', time: 'Yesterday', type: 'role' },
  ];
}
