import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { JobTypeService } from '../../services/job-type.service';
import { JobType } from '../../models/job-type.model';
import { EmployeeApiService } from '../../services/employee-api.service';

@Component({
  selector: 'app-update-profile',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatSelectModule,
    MatCheckboxModule
  ],
  templateUrl: './update-profile.component.html',
  styleUrl: './update-profile.component.css'
})
export class UpdateProfileComponent implements OnInit {
  profileForm: FormGroup;
  currentStep: number = 1;

  photoPreview: string | null = null;
  photoFile: File | null = null;
  cvFile: File | null = null;
  certificates: File[] = [];

  jobTypes: JobType[] = [];
  selectedJobTypes: string[] = [];

  isLoading = false;
  saveSuccess = false;
  saveError = '';

  egyptGovernorates: string[] = [
    'Cairo', 'Alexandria', 'Giza', 'Qalyubia', 'Sharqia', 'Dakahlia',
    'Beheira', 'Kafr El Sheikh', 'Gharbia', 'Monufia', 'Damietta',
    'Port Said', 'Ismailia', 'Suez', 'South Sinai', 'North Sinai',
    'Matrouh', 'Faiyum', 'Beni Suef', 'Minya', 'Asyut', 'Sohag',
    'Qena', 'Luxor', 'Aswan', 'Red Sea', 'New Valley'
  ];

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private jobTypeService: JobTypeService,
    private employeeApi: EmployeeApiService
  ) {
    this.profileForm = this.fb.group({
      // Step 1: Personal Info
      fullName:    ['', [Validators.required, Validators.minLength(3)]],
      email:       ['', [Validators.required, Validators.email]],
      phoneNumber: ['', [Validators.required, Validators.pattern(/^[0-9+\s\-]{7,15}$/)]],
      gender:      ['', Validators.required],
      dateOfBirth: ['', Validators.required],
      governorate: ['', Validators.required],
      postalCode:  ['', [Validators.required, Validators.pattern(/^\d{5}$/)]],
      houseNumber: ['', Validators.required],

      // Step 3: Job Types & Links
      jobTypes:     [[], Validators.required],
      linkedinUrl:  ['', Validators.pattern(/^(https?:\/\/)?(www\.)?linkedin\.com\/.+$/)],
      portfolioUrl: [''],

      // Step 5: About Me
      yearsOfExperience:   ['', Validators.required],
      aboutMe:             ['', [Validators.required, Validators.minLength(50), Validators.maxLength(500)]],
      skills:              [''],
      availableWeekdays:   [false],
      availableWeekends:   [false],
      availableNightShift: [false]
    });
  }

  ngOnInit() {
    this.jobTypeService.getJobTypes().subscribe(jobTypes => {
      this.jobTypes = jobTypes;
    });

    // Pre-fill from localStorage (user registered data)
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
      const user = JSON.parse(savedUser);
      if (user.email) this.profileForm.patchValue({ email: user.email });
      if (user.firstName && user.lastName) {
        this.profileForm.patchValue({ fullName: user.firstName + ' ' + user.lastName });
      }
    }

    // Try to pre-fill from API if token exists
    const token = localStorage.getItem('token');
    if (token) {
      this.employeeApi.getMyProfile().subscribe({
        next: (profile) => {
          this.profileForm.patchValue({
            fullName:    profile.fullName    || '',
            phoneNumber: profile.phoneNumber || '',
            gender:      profile.gender      || '',
            dateOfBirth: profile.dateOfBirth
              ? new Date(profile.dateOfBirth).toISOString().split('T')[0]
              : '',
            houseNumber: profile.address    || '',
            aboutMe:     profile.bio        || '',
            yearsOfExperience: profile.experienceYears?.toString() || ''
          });
          if (profile.profileImage) {
            this.photoPreview = profile.profileImage;
          }
        },
        error: () => { /* no profile yet, form stays empty */ }
      });
    }
  }

  // ── Photo ──
  onPhotoSelected(event: any) {
    const file = event.target.files[0];
    if (file && file.size <= 5 * 1024 * 1024) {
      this.photoFile = file;
      const reader = new FileReader();
      reader.onload = (e: any) => { this.photoPreview = e.target.result; };
      reader.readAsDataURL(file);
    } else {
      alert('Photo size must be less than 5MB');
    }
  }

  // ── Job Types ──
  onJobTypeChange(event: any) {
    const value = event.target.value;
    if (event.target.checked) {
      this.selectedJobTypes.push(value);
    } else {
      const index = this.selectedJobTypes.indexOf(value);
      if (index > -1) this.selectedJobTypes.splice(index, 1);
    }
    this.profileForm.patchValue({ jobTypes: this.selectedJobTypes });
  }

  isJobSelected(jobValue: string): boolean {
    return this.selectedJobTypes.includes(jobValue);
  }

  // ── CV ──
  onCvSelected(event: any) {
    const file = event.target.files[0];
    if (file && file.size <= 10 * 1024 * 1024) {
      this.cvFile = file;
    } else {
      alert('CV size must be less than 10MB');
    }
  }

  onCertificatesSelected(event: any) {
    const files = Array.from(event.target.files) as File[];
    for (const file of files) {
      if (file.size <= 5 * 1024 * 1024) {
        this.certificates.push(file);
      } else {
        alert(`${file.name} is too large. Max 5MB per file.`);
      }
    }
  }

  removeCertificate(index: number) {
    this.certificates.splice(index, 1);
  }

  // ── Step Validation ──
  isStepValid(): boolean {
    switch (this.currentStep) {
      case 1:
        return !!this.profileForm.get('fullName')?.valid &&
               !!this.profileForm.get('email')?.valid &&
               !!this.profileForm.get('phoneNumber')?.valid &&
               !!this.profileForm.get('gender')?.valid &&
               !!this.profileForm.get('dateOfBirth')?.valid &&
               !!this.profileForm.get('governorate')?.valid &&
               !!this.profileForm.get('postalCode')?.valid &&
               !!this.profileForm.get('houseNumber')?.valid;
      case 2: return this.photoFile !== null || this.photoPreview !== null;
      case 3: return this.selectedJobTypes.length > 0;
      case 4: return this.cvFile !== null;
      case 5:
        return !!this.profileForm.get('yearsOfExperience')?.valid &&
               !!this.profileForm.get('aboutMe')?.valid;
      default: return false;
    }
  }

  nextStep() {
    if (this.isStepValid() && this.currentStep < 5) this.currentStep++;
  }

  previousStep() {
    if (this.currentStep > 1) this.currentStep--;
  }

  onSubmit() {
    if (!this.profileForm.get('yearsOfExperience')?.valid ||
        !this.profileForm.get('aboutMe')?.valid) {
      alert('Please complete all required fields');
      return;
    }

    const v = this.profileForm.value;

    // Save to localStorage (for offline/fallback display)
    const profileData = {
      ...v,
      photo: this.photoPreview || (this.photoFile ? this.photoFile.name : null),
      cv: this.cvFile ? this.cvFile.name : null,
      certificates: this.certificates.map(f => f.name),
      jobTypes: this.selectedJobTypes,
      isAvailable: true
    };
    localStorage.setItem('employeeProfile', JSON.stringify(profileData));

    // Send to backend API
    const token = localStorage.getItem('token');
    if (token) {
      this.isLoading = true;
      this.saveError = '';

      const dto = {
        fullName:     v.fullName    || null,
        address:      v.houseNumber || null,
        phoneNumber:  v.phoneNumber || null,
        profileImage: this.photoPreview || null,
        gender:       v.gender      || null,
        dateOfBirth:  v.dateOfBirth ? new Date(v.dateOfBirth).toISOString() : null
      };

      this.employeeApi.updateMyProfile(dto).subscribe({
        next: () => {
          this.isLoading = false;
          this.saveSuccess = true;
          setTimeout(() => this.router.navigate(['/employee']), 1200);
        },
        error: (err) => {
          this.isLoading = false;
          this.saveError = 'Saved locally. API sync failed — check your connection.';
          setTimeout(() => this.router.navigate(['/employee']), 1500);
        }
      });
    } else {
      // No token — save locally only and continue
      this.router.navigate(['/employee']);
    }
  }
}
