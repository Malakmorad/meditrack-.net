import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-admin-register',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-register.component.html',
  styleUrl: './admin-register.component.css'
})
export class AdminRegisterComponent {
  form = {
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  };

  showPassword = false;
  showConfirm = false;
  successMsg = '';
  errorMsg = '';

  submit() {
    this.errorMsg = '';
    this.successMsg = '';

    if (!this.form.name || !this.form.email || !this.form.password || !this.form.confirmPassword) {
      this.errorMsg = 'Please fill in all fields.';
      return;
    }
    if (this.form.password !== this.form.confirmPassword) {
      this.errorMsg = 'Passwords do not match.';
      return;
    }
    if (this.form.password.length < 6) {
      this.errorMsg = 'Password must be at least 6 characters.';
      return;
    }

    // Mock save
    this.successMsg = `Admin "${this.form.name}" registered successfully!`;
    this.form = { name: '', email: '', password: '', confirmPassword: '' };
  }
}
