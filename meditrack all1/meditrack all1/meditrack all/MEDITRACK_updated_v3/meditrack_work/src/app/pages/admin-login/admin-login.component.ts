import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

@Component({
  selector: 'app-admin-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-login.component.html',
  styleUrl: './admin-login.component.css'
})
export class AdminLoginComponent {
  email = '';
  password = '';
  showPassword = false;
  errorMsg = '';

  constructor(private router: Router) {}

  login() {
    this.errorMsg = '';
    // Mock admin credentials
    if (this.email === 'admin@meditrack.com' && this.password === 'admin123') {
      localStorage.setItem('adminUser', JSON.stringify({ name: 'Super Admin', email: this.email }));
      this.router.navigate(['/admin']);
    } else {
      this.errorMsg = 'Invalid email or password.';
    }
  }
}

