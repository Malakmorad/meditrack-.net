import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css']
})
export class HomeComponent {
  selectedRole: string = '';

  constructor(private router: Router) {}

  selectRole(role: string) {
    this.selectedRole = role;
    localStorage.setItem('userRole', role);
  }

  go(path: string, event: Event) {
    event.stopPropagation();
    this.router.navigate([path]);
  }

  handleContinue() {
    if (this.selectedRole === 'Client') {
      this.router.navigate(['/register']);
    } else if (this.selectedRole === 'Employee') {
      this.router.navigate(['/employee-register']);
    }
  }
}
