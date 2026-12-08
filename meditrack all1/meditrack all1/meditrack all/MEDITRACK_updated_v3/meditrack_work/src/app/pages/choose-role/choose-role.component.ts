import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-choose-role',
  imports: [CommonModule, MatIconModule, MatButtonModule],
  templateUrl: './choose-role.component.html',
  styleUrl: './choose-role.component.css'
})
export class ChooseRoleComponent implements OnInit {
  firstName: string = '';
  selectedRole: string = '';

  constructor(private router: Router) {}

  ngOnInit() {
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
      const userData = JSON.parse(savedUser);
      this.firstName = userData.firstName || 'Guest';
    } else {
      this.firstName = 'Guest';
    }
  }

  selectRole(role: string) {
    this.selectedRole = role;
  }

  // Client: go to Register
  goToRegister(event: Event) {
    event.stopPropagation();
    localStorage.setItem('userRole', 'Client');
    this.router.navigate(['/register']);
  }

  // Client: go to Login
  goToLogin(event: Event) {
    event.stopPropagation();
    localStorage.setItem('userRole', 'Client');
    this.router.navigate(['/login']);
  }

  // Employee: go to Register
  goToEmployeeRegister(event: Event) {
    event.stopPropagation();
    localStorage.setItem('userRole', 'Employee');
    this.router.navigate(['/employee-register']);
  }

  // Employee: go to Login only
  goToEmployeeLogin(event: Event) {
    event.stopPropagation();
    localStorage.setItem('userRole', 'Employee');
    this.router.navigate(['/login']);
  }
}
