import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { NgFor, NgIf, CommonModule, NgClass } from '@angular/common'; // added NgClass
import { FormsModule } from '@angular/forms';
import { ProviderService } from '../../services/provider.service';
import { FilterService } from '../../services/filter.service';
import { Provider } from '../../models/provider.model';

import { ProviderFilter } from '../../models/provider-filter.model';

@Component({
    selector: 'app-service-detail',
    standalone: true,
    imports: [CommonModule, FormsModule, NgClass], // Added NgClass explicitly
    templateUrl: './service-detail.component.html',
    styleUrls: ['./service-detail.component.css']
})
export class ServiceDetailComponent implements OnInit {
    serviceId: string | null = null;
    serviceTitle: string = '';

    allProviders: Provider[] = [];
    filteredProviders: Provider[] = [];
    bookingList: number[] = [];

    // Filters
    filters: ProviderFilter = {
        selectedGender: 'All',
        minAge: 20,
        maxAge: 60,
        maxPrice: 500,
        selectedLocation: 'All',
        minRating: 0,
        availableOnly: false
    };

    locations: string[] = [];

    constructor(
        private route: ActivatedRoute,
        private providerService: ProviderService,
        private filterService: FilterService,
        private router: Router
    ) { }

    ngOnInit(): void {
        this.route.paramMap.subscribe(params => {
            this.serviceId = params.get('id');
            this.setServiceTitle();

            this.providerService.getProviders().subscribe(providers => {
                if (this.serviceId) {
                    this.allProviders = providers.filter(p => p.serviceId === this.serviceId);
                } else {
                    this.allProviders = providers;
                }
                this.extractLocations();
                this.applyFilters();
            });
        });
    }

    setServiceTitle() {
        if (this.serviceId) {
            this.serviceTitle = this.serviceId.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
        }
    }

    extractLocations() {
        this.locations = [...new Set(this.allProviders.map(p => p.location))];
    }

    applyFilters() {
        this.filteredProviders = this.filterService.applyFilters(this.allProviders, this.filters);
    }

    toggleBooking(providerId: number) {
        if (this.bookingList.includes(providerId)) {
            this.bookingList = this.bookingList.filter(id => id !== providerId);
        } else {
            this.bookingList.push(providerId);
        }
    }

    viewProfile(providerId: number) {
        this.router.navigate(['/provider', providerId]);
    }

    isInBooking(providerId: number): boolean {
        return this.bookingList.includes(providerId);
    }
}
