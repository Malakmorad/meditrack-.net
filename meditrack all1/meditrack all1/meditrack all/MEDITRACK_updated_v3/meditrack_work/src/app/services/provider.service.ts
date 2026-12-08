import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, of } from 'rxjs';

import { Provider } from '../models/provider.model';

@Injectable({
    providedIn: 'root'
})
export class ProviderService {

    private providers: Provider[] = [
        // Home Nursing
        {
            id: 1,
            serviceId: 'home-nursing',
            name: 'Sarah Ahmed',
            age: 28,
            gender: 'Female',
            rating: 4.8,
            image: 'https://randomuser.me/api/portraits/women/44.jpg',
            price: 150,
            location: 'Cairo',
            available: true,
            specialty: 'Home Nursing',
            experienceYears: 5,
            about: 'Dedicated nurse with 5 years of experience in elderly care and post-operative recovery.',
            appointments: [
                { date: '2023-11-20', time: '10:00 AM', available: true },
                { date: '2023-11-20', time: '02:00 PM', available: true },
            ],
            reviews: [
                { user: 'Mona L.', rating: 5, comment: 'Sarah is amazing! Very patient and kind.', date: '2023-10-15' }
            ]
        },
        {
            id: 101,
            serviceId: 'home-nursing',
            name: 'Fatima Youssef',
            age: 32,
            gender: 'Female',
            rating: 4.6,
            image: 'https://randomuser.me/api/portraits/women/68.jpg',
            price: 160,
            location: 'Nasr City',
            available: true,
            specialty: 'Critical Care',
            experienceYears: 7,
            about: 'Expert in critical care and IV administration.',
            appointments: [
                { date: '2023-11-21', time: '09:00 AM', available: true }
            ],
            reviews: []
        },

        // Physical Therapy
        {
            id: 2,
            serviceId: 'physical-therapy',
            name: 'Mohamed Ali',
            age: 35,
            gender: 'Male',
            rating: 4.5,
            image: 'https://randomuser.me/api/portraits/men/32.jpg',
            price: 200,
            location: 'Giza',
            available: true,
            specialty: 'Physical Therapy',
            experienceYears: 8,
            about: 'Certified physical therapist specializing in sports injuries and rehabilitation.',
            appointments: [
                { date: '2023-11-22', time: '04:00 PM', available: true }
            ],
            reviews: [
                { user: 'Hassan M.', rating: 4, comment: 'Professional and knowledgeable.', date: '2023-10-01' }
            ]
        },

        // Elderly Care
        {
            id: 3,
            serviceId: 'elderly-care',
            name: 'Layla Hassan',
            age: 42,
            gender: 'Female',
            rating: 4.9,
            image: 'https://randomuser.me/api/portraits/women/50.jpg',
            price: 250,
            location: 'Alexandria',
            available: false,
            specialty: 'Elderly Care',
            experienceYears: 15,
            about: 'Compassionate caregiver with over a decade of experience supporting seniors.',
            appointments: [],
            reviews: [
                { user: 'Nadia S.', rating: 5, comment: 'My mother loves her!', date: '2023-11-05' }
            ]
        },

        // Child Care
        {
            id: 4,
            serviceId: 'child-care',
            name: 'Omar Khaled',
            age: 30,
            gender: 'Male',
            rating: 4.2,
            image: 'https://randomuser.me/api/portraits/men/45.jpg',
            price: 180,
            location: 'Cairo',
            available: true,
            specialty: 'Child Care',
            experienceYears: 4,
            about: 'Energetic and responsible male nanny, great with kids of all ages.',
            appointments: [
                { date: '2023-11-20', time: '08:00 AM', available: true }
            ],
            reviews: []
        },
        {
            id: 401,
            serviceId: 'child-care',
            name: 'Hana Mostafa',
            age: 22,
            gender: 'Female',
            rating: 4.7,
            image: 'https://randomuser.me/api/portraits/women/65.jpg',
            price: 100,
            location: 'Maadi',
            available: true,
            specialty: 'Babysitting',
            experienceYears: 2,
            about: 'Patient university student offering evening babysitting.',
            appointments: [],
            reviews: []
        },

        // Medication Support
        {
            id: 5,
            serviceId: 'medication-support',
            name: 'Noura Youssef',
            age: 50,
            gender: 'Female',
            rating: 5.0,
            image: 'https://randomuser.me/api/portraits/women/90.jpg',
            price: 300,
            location: 'Nasr City',
            available: true,
            specialty: 'Medical Support',
            experienceYears: 20,
            about: 'Senior nurse offering specialized medical support and medication management.',
            appointments: [
                { date: '2023-11-21', time: '10:00 AM', available: true }
            ],
            reviews: []
        },

        // Housekeeping
        {
            id: 6,
            serviceId: 'housekeeping',
            name: 'Ahmed Ibrahim',
            age: 25,
            gender: 'Male',
            rating: 4.0,
            image: 'https://randomuser.me/api/portraits/men/91.jpg',
            price: 120,
            location: 'Giza',
            available: false,
            specialty: 'Housekeeping',
            experienceYears: 2,
            about: 'Hardworking and detail-oriented housekeeper.',
            appointments: [],
            reviews: []
        }
    ];

    constructor() { }

    getProviders(): Observable<Provider[]> {
        return of(this.providers);
    }

    getProviderById(id: number): Observable<Provider | undefined> {
        return of(this.providers.find(p => p.id === id));
    }
}
