import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { EmployeeApiService, EmployeeProfileDto } from '../../services/employee-api.service';

@Component({
  selector: 'app-employee-view-profile',
  standalone: true,
  imports: [CommonModule, MatIconModule, MatButtonModule],
  templateUrl: './employee-view-profile.component.html',
  styleUrls: ['./employee-view-profile.component.css']
})
export class EmployeeViewProfileComponent implements OnInit {
  profile: any = null;
  initials = 'EM';
  isLoading = true;

  constructor(private router: Router, private employeeApi: EmployeeApiService) {}

  ngOnInit() {
    const token = localStorage.getItem('token');

    if (token) {
      // Fetch from real API
      this.employeeApi.getMyProfile().subscribe({
        next: (data: EmployeeProfileDto) => {
          this.profile = {
            fullName:        data.fullName,
            phone:           data.phoneNumber,
            dob:             data.dateOfBirth ? new Date(data.dateOfBirth).toLocaleDateString('en-GB') : '—',
            gender:          data.gender,
            address:         data.address,
            photo:           data.profileImage,
            aboutMe:         data.bio,
            yearsOfExperience: data.experienceYears,
            rating:          data.rating,
            isAvailable:     data.isAvailable
          };
          this.setInitials(data.fullName);
          this.isLoading = false;
          // Update localStorage cache
          localStorage.setItem('employeeProfile', JSON.stringify(this.profile));
        },
        error: () => {
          // Fallback to localStorage
          this.loadFromLocalStorage();
        }
      });
    } else {
      this.loadFromLocalStorage();
    }
  }

  private loadFromLocalStorage() {
    const raw = localStorage.getItem('employeeProfile');
    if (raw) {
      this.profile = JSON.parse(raw);
      this.setInitials(this.profile?.fullName);
    }
    this.isLoading = false;
  }

  private setInitials(fullName: string | null | undefined) {
    if (fullName) {
      const parts = fullName.split(' ');
      this.initials = ((parts[0]?.[0] || '') + (parts[1]?.[0] || '')).toUpperCase() || 'EM';
    }
  }

  starsArray(rating: number): any[] {
    return Array(Math.floor(rating || 0)).fill(0);
  }

  emptyStars(rating: number): any[] {
    return Array(5 - Math.floor(rating || 0)).fill(0);
  }

  goToUpdate() {
    this.router.navigate(['/employee/edit-profile']);
  }
}
