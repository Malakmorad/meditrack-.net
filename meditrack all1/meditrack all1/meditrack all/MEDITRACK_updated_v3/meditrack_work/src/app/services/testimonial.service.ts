import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { Testimonial } from '../models/testimonial.model';

@Injectable({
    providedIn: 'root'
})
export class TestimonialService {
    private testimonials: Testimonial[] = [
        { text: '"Excellent home care service! Highly recommended."', author: 'Sarah A.' },
        { text: '"The caregivers are professional and compassionate."', author: 'Ahmed M.' },
        { text: '"My family feels safe and cared for at home."', author: 'Mona K.' }
    ];

    constructor() { }

    getTestimonials(): Observable<Testimonial[]> {
        return of(this.testimonials);
    }
}
