import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { AboutItem } from '../models/about-item.model';

@Injectable({
    providedIn: 'root'
})
export class AboutService {
    private aboutItems: AboutItem[] = [
        { title: 'Easy Booking', description: 'Schedule a caregiver in just a few clicks. Simple and fast.' },
        { title: 'Trusted Professionals', description: 'All caregivers are verified and highly experienced.' },
        { title: '24/7 Support', description: 'Our team is always available to assist you whenever needed.' }
    ];

    constructor() { }

    getAboutItems(): Observable<AboutItem[]> {
        return of(this.aboutItems);
    }
}
