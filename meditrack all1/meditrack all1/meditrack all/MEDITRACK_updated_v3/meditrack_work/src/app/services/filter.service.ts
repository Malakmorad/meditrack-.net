import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { Provider } from '../models/provider.model';
import { ProviderFilter } from '../models/provider-filter.model';

@Injectable({
    providedIn: 'root'
})
export class FilterService {
    constructor() { }

    applyFilters(providers: Provider[], filters: ProviderFilter): Provider[] {
        return providers.filter(p => {
            const matchGender = filters.selectedGender === 'All' || p.gender === filters.selectedGender;
            const matchLocation = filters.selectedLocation === 'All' || p.location === filters.selectedLocation;
            const matchAge = p.age >= filters.minAge && p.age <= filters.maxAge;
            const matchPrice = p.price <= filters.maxPrice;
            const matchRating = p.rating >= filters.minRating;
            const matchAvailability = !filters.availableOnly || p.available;

            return matchGender && matchLocation && matchAge && matchPrice && matchRating && matchAvailability;
        });
    }
}
