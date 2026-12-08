import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';

@Injectable({
    providedIn: 'root'
})
export class HeroService {
    constructor() { }

    getHeroContent(): Observable<any> {
        return of({
            title: 'Your Trusted Home Healthcare Partner',
            subtitle: 'Professional care delivered with compassion, right at your doorstep.',
            buttonText: 'Get Started'
        });
    }
}
