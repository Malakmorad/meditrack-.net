import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

interface User {
  id: number;
  name: string;
  email: string;
  currentRole: string;
}

@Component({
  selector: 'app-admin-add-role',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-add-role.component.html',
  styleUrl: './admin-add-role.component.css'
})
export class AdminAddRoleComponent {
  searchQuery = '';
  selectedUser: User | null = null;
  selectedRole = '';
  successMsg = '';

  users: User[] = [
    { id: 1, name: 'Ahmed Ali', email: 'ahmed@email.com', currentRole: 'Client' },
    { id: 2, name: 'Sara Hassan', email: 'sara@email.com', currentRole: 'Employee' },
    { id: 3, name: 'Omar Khaled', email: 'omar@email.com', currentRole: 'Client' },
    { id: 4, name: 'Nour Mohamed', email: 'nour@email.com', currentRole: 'Client' },
    { id: 5, name: 'Youssef Adel', email: 'youssef@email.com', currentRole: 'Employee' },
  ];

  get filteredUsers() {
    if (!this.searchQuery) return this.users;
    const q = this.searchQuery.toLowerCase();
    return this.users.filter(u =>
      u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)
    );
  }

  selectUser(user: User) {
    this.selectedUser = user;
    this.selectedRole = user.currentRole;
    this.successMsg = '';
  }

  saveRole() {
    if (!this.selectedUser || !this.selectedRole) return;
    const user = this.users.find(u => u.id === this.selectedUser!.id);
    if (user) user.currentRole = this.selectedRole;
    this.successMsg = `Role updated to "${this.selectedRole}" for ${this.selectedUser.name}`;
    this.selectedUser = null;
    this.searchQuery = '';
  }

  cancel() {
    this.selectedUser = null;
    this.selectedRole = '';
  }
}
