import { Component, OnInit } from '@angular/core';
import { NgFor } from '@angular/common';
import { MedicalServiceService } from '../../services/medical-service.service';
import { MedicalService } from '../../models/medical-service.model';

@Component({
  selector: 'app-services',
  standalone: true,
  imports: [NgFor],
  templateUrl: './services.component.html',
  styleUrls: ['./services.component.css']
})
export class ServicesComponent implements OnInit {
  services: MedicalService[] = [];

  constructor(private medicalService: MedicalServiceService) { }

  ngOnInit(): void {
    this.medicalService.getServices().subscribe(services => {
      this.services = services;
    });
  }
}
