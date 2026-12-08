import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterLink,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatCheckboxModule
  ],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})

export class LoginComponent {
  errorMessage: string = '';
  loginForm: FormGroup;
  hidePassword = true;

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private authService: AuthService
  ) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required]],
      password: ['', [Validators.required]],
      rememberMe: [false]
    });
  }

  onSubmit() {
    if (this.loginForm.invalid) {
      this.errorMessage = 'Please fill all fields correctly';
      return;
    }
    console.log(this.loginForm.value);
    this.authService.login(this.loginForm.value).subscribe(res => {
      
      if (res?.token || res?.email) {
        const role = res?.role || localStorage.getItem('userRole') || 'Client';
        localStorage.setItem('userRole', role);
        if (role === 'Employee') {
          const profile = localStorage.getItem('employeeProfile');
          this.router.navigate([profile ? '/employee' : '/update-profile']);
        } else if (role === 'Admin') {
          this.router.navigate(['/admin']);
        } else {
          this.router.navigate(['/client']);
        }
      } else {
        this.errorMessage = 'Incorrect emailor password';
      }
    });
  }

  loginWithGoogle() {}
  loginWithFacebook() {}
  loginWithTwitter() {}
}
