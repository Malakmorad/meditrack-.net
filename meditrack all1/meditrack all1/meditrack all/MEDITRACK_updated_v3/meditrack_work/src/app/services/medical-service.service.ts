import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { MedicalService } from '../models/medical-service.model';

@Injectable({
    providedIn: 'root'
})
export class MedicalServiceService {
    private services: MedicalService[] = [
        { icon: '👩‍⚕️', title: 'Home Nursing', desc: 'Professional nursing care at the comfort of your home.', route: '/services/home-nursing' },
        { icon: '👴', title: 'Elderly Care', desc: 'Support and companionship for elderly loved ones.', route: '/services/elderly-care' },
        { icon: '👶', title: 'Child Care', desc: 'Trusted caregivers for your children at home.', route: '/services/child-care' },
        { icon: '💊', title: 'Medication Support', desc: 'Reminders and assistance with taking medications on time.', route: '/services/medication-support' },
        { icon: '🏋️‍♂️', title: 'Physical Therapy', desc: 'Professional physiotherapy sessions at home.', route: '/services/physical-therapy' },
        { icon: '❤️', title: 'Emotional Support', desc: 'Companionship and emotional care for your loved ones.', route: '/services/emotional-support' },
        { icon: '♿', title: 'Special Needs Care', desc: 'Raising quality care for people with disabilities.', route: '/services/special-needs-care' },
        { icon: '🍲', title: 'Meal Preparation', desc: 'Healthy meals prepared according to client needs.', route: '/services/meal-preparation' },
        { icon: '🧹', title: 'Housekeeping Assistance', desc: 'Simple household help to ease daily tasks.', route: '/services/housekeeping' }
    ];

    constructor() { }

    getServices(): Observable<MedicalService[]> {
        return of(this.services);
    }
}
