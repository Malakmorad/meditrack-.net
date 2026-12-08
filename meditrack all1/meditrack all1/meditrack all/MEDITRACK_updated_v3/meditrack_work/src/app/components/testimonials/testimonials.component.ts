import { Component, OnInit } from '@angular/core';
import { CommonModule, NgFor } from '@angular/common';
import { Testimonial } from '../../models/testimonial.model';
import { TestimonialService } from '../../services/testimonial.service';

@Component({
  selector: 'app-testimonials',
  standalone: true,
  imports: [CommonModule, NgFor],
  templateUrl: './testimonials.component.html',
  styleUrl: './testimonials.component.css'
})
export class TestimonialsComponent implements OnInit {
  testimonials: Testimonial[] = [];

  constructor(private testimonialService: TestimonialService) { }

  ngOnInit(): void {
    this.testimonialService.getTestimonials().subscribe(data => {
      this.testimonials = data;
    });
  }
}
