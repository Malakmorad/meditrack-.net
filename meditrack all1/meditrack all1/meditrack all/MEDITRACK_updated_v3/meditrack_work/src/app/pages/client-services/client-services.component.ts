import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MedicalServiceService } from '../../services/medical-service.service';
import { MedicalService } from '../../models/medical-service.model';

@Component({
  selector: 'app-client-services',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, MatIconModule],
  templateUrl: './client-services.component.html',
  styleUrls: ['./client-services.component.css']
})
export class ClientServicesComponent implements OnInit {
  allServices: MedicalService[] = [];
  filtered: MedicalService[] = [];
  searchQuery = '';
  activeFilter = 'All';

  categories = ['All', 'Nursing', 'Elderly', 'Child', 'Therapy', 'Support'];

  constructor(private medicalService: MedicalServiceService) {}

  ngOnInit() {
    this.medicalService.getServices().subscribe(services => {
      this.allServices = services;
      this.applyFilter();
    });
  }

  applyFilter() {
    let list = [...this.allServices];

    // Search filter
    if (this.searchQuery.trim()) {
      const q = this.searchQuery.toLowerCase();
      list = list.filter(s =>
        s.title.toLowerCase().includes(q) || s.desc.toLowerCase().includes(q)
      );
    }

    // Category filter
    if (this.activeFilter !== 'All') {
      list = list.filter(s =>
        s.title.toLowerCase().includes(this.activeFilter.toLowerCase())
      );
    }

    this.filtered = list;
  }

  setFilter(cat: string) {
    this.activeFilter = cat;
    this.applyFilter();
  }

  onSearch() {
    this.applyFilter();
  }
}
