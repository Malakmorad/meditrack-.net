import { Component, OnInit } from '@angular/core';
import { NgFor } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MedicalServiceService } from '../../services/medical-service.service';
import { MedicalService } from '../../models/medical-service.model';

@Component({
  selector: 'app-services-page',
  standalone: true,
  imports: [NgFor, RouterModule],
  templateUrl: './services-page.component.html',
  styleUrls: ['./services-page.component.css']
})
export class ServicesPageComponent {
  services: MedicalService[] = [];

  constructor(private medicalService: MedicalServiceService) { }

  ngOnInit(): void {
    this.medicalService.getServices().subscribe(services => {
      this.services = services;
    });
  }
}
