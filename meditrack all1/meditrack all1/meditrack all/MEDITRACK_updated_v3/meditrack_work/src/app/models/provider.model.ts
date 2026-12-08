import { Review } from './review.model';
import { Appointment } from './appointment.model';
import { Person } from './person.model';

export interface Provider extends Person {
    serviceId: string;
    rating: number;
    price: number;
    available: boolean;
    specialty: string;
    experienceYears: number;
    about: string;
    appointments: Appointment[];
    reviews: Review[];
}
