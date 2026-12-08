import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { JobType } from '../models/job-type.model';

@Injectable({
    providedIn: 'root'
})
export class JobTypeService {
    private jobTypes: JobType[] = [
        { value: 'home-nursing', label: 'Home Nursing', icon: 'medical_services' },
        { value: 'elderly-care', label: 'Elderly Care', icon: 'elderly' },
        { value: 'child-care', label: 'Child Care', icon: 'child_care' },
        { value: 'medication-support', label: 'Medication Support', icon: 'medication' },
        { value: 'physical-therapy', label: 'Physical Therapy', icon: 'accessibility' },
        { value: 'emotional-support', label: 'Emotional Support', icon: 'favorite' },
        { value: 'special-needs', label: 'Special Needs Care', icon: 'accessible' },
        { value: 'meal-preparation', label: 'Meal Preparation', icon: 'restaurant' },
        { value: 'housekeeping', label: 'Housekeeping', icon: 'cleaning_services' }
    ];

    constructor() { }

    getJobTypes(): Observable<JobType[]> {
        return of(this.jobTypes);
    }
}
