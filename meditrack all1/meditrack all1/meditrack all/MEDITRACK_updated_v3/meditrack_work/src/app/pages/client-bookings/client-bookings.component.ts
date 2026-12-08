import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { ProviderService } from '../../services/provider.service';
import { BookingApiService } from '../../services/booking-api.service';
import { DependentApiService } from '../../services/dependent-api.service';
import { Provider } from '../../models/provider.model';
import { Dependent } from '../../models/dependent.model';
import { ClientBooking } from '../../models/client-booking.model';

@Component({
  selector: 'app-client-bookings',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, MatIconModule],
  templateUrl: './client-bookings.component.html',
  styleUrls: ['./client-bookings.component.css']
})
export class ClientBookingsComponent implements OnInit {

  // ── Tabs ──────────────────────────────────────────
  activeTab: 'all' | 'pending' | 'accepted' | 'rejected' = 'all';

  // ── Dependents ────────────────────────────────────
  dependents: Dependent[] = [];

  // ── Bookings ──────────────────────────────────────
  bookings: ClientBooking[] = [];

  // ── New Booking Modal ─────────────────────────────
  showBookingModal  = false;
  modalStep: 1 | 2 | 3 = 1;   // 1=choose dependent, 2=choose slot+hours, 3=confirm

  selectedDependent: Dependent | null = null;
  allEmployees: Provider[] = [];
  selectedEmployee: Provider | null = null;

  availableSlots: { label: string; date: string; time: string }[] = [];
  selectedSlot: { label: string; date: string; time: string } | null = null;
  sessionHours = 1;

  // ── Add Dependent Modal ───────────────────────────
  showDependentModal = false;
  newDep: Partial<Dependent> = {};

  // ── Computed ──────────────────────────────────────
  get filteredBookings(): ClientBooking[] {
    if (this.activeTab === 'all') return this.bookings;
    return this.bookings.filter(b => b.status === this.activeTab);
  }
  get pendingCount()  { return this.bookings.filter(b => b.status === 'pending').length; }
  get acceptedCount() { return this.bookings.filter(b => b.status === 'accepted').length; }
  get rejectedCount() { return this.bookings.filter(b => b.status === 'rejected').length; }

  totalPrice(): number {
    return this.sessionHours * (this.selectedEmployee?.price ?? 0);
  }

  constructor(
    private providerService: ProviderService,
    private bookingApi: BookingApiService,
    private dependentApi: DependentApiService
  ) {}

  ngOnInit(): void {
    this.loadDependents();
    this.loadBookings();
    this.providerService.getProviders().subscribe(p => {
      this.allEmployees = p.filter(e => e.available);
    });
  }

  private loadDependents() {
    this.dependentApi.getAll().subscribe({
      next: deps => { this.dependents = deps; },
      error: () => {
        const saved = localStorage.getItem('clientDependents');
        this.dependents = saved ? JSON.parse(saved) : [];
      }
    });
  }

  private loadBookings() {
    this.bookingApi.getMyBookings().subscribe({
      next: bookings => { this.bookings = bookings; },
      error: () => {
        const saved = localStorage.getItem('clientBookings');
        this.bookings = saved ? JSON.parse(saved) : [];
      }
    });
  }

  // ── Open booking flow ─────────────────────────────
  openBookingModal(emp: Provider) {
    this.selectedEmployee  = emp;
    this.selectedDependent = null;
    this.selectedSlot      = null;
    this.sessionHours      = 1;
    this.modalStep         = 1;

    // Build available slots from employee's appointments
    this.availableSlots = emp.appointments
      .filter(a => a.available)
      .map(a => ({ label: `${a.date} — ${a.time}`, date: a.date, time: a.time }));

    this.showBookingModal = true;
  }

  closeBookingModal() {
    this.showBookingModal  = false;
    this.selectedEmployee  = null;
    this.selectedDependent = null;
    this.selectedSlot      = null;
  }

  nextStep() {
    if (this.modalStep === 1 && this.selectedDependent) this.modalStep = 2;
    else if (this.modalStep === 2 && this.selectedSlot)  this.modalStep = 3;
  }

  confirmBooking() {
    if (!this.selectedEmployee || !this.selectedDependent || !this.selectedSlot) return;

    const booking: Partial<ClientBooking> = {
      dependentId:        this.selectedDependent.id,
      dependentName:      this.selectedDependent.name,
      employeeId:         this.selectedEmployee.id,
      employeeName:       this.selectedEmployee.name,
      employeeSpecialty:  this.selectedEmployee.specialty,
      employeeImage:      this.selectedEmployee.image,
      date:               this.selectedSlot.date,
      time:               this.selectedSlot.time,
      hours:              this.sessionHours,
      pricePerHour:       this.selectedEmployee.price,
      status:             'pending',
      createdAt:          new Date().toISOString().split('T')[0]
    };

    this.bookingApi.createBooking(booking).subscribe({
      next: created => {
        this.bookings.unshift(created);
        this.closeBookingModal();
        this.activeTab = 'pending';
      },
      error: () => {
        const local: ClientBooking = { ...booking as ClientBooking, id: 'b' + Date.now() };
        this.bookings.unshift(local);
        localStorage.setItem('clientBookings', JSON.stringify(this.bookings));
        this.closeBookingModal();
        this.activeTab = 'pending';
      }
    });
  }

  // ── Dependent modal ───────────────────────────────
  openDependentModal() {
    this.newDep = { gender: 'Male' };
    this.showDependentModal = true;
  }

  saveDependent() {
    if (!this.newDep.name || !this.newDep.relation || !this.newDep.age) return;
    this.dependentApi.create({
      name: this.newDep.name!,
      relation: this.newDep.relation!,
      age: this.newDep.age!,
      gender: (this.newDep.gender as any) ?? 'Male'
    }).subscribe({
      next: dep => {
        this.dependents.push(dep);
        this.showDependentModal = false;
      },
      error: () => {
        const dep: Dependent = {
          id: Date.now(),
          name: this.newDep.name!,
          relation: this.newDep.relation!,
          age: this.newDep.age!,
          gender: (this.newDep.gender as any) ?? 'Male'
        };
        this.dependents.push(dep);
        localStorage.setItem('clientDependents', JSON.stringify(this.dependents));
        this.showDependentModal = false;
      }
    });
  }

  deleteDependent(id: number) {
    this.dependentApi.delete(id).subscribe({
      next: () => { this.dependents = this.dependents.filter(d => d.id !== id); },
      error: () => {
        this.dependents = this.dependents.filter(d => d.id !== id);
        localStorage.setItem('clientDependents', JSON.stringify(this.dependents));
      }
    });
  }

  // ── Status helpers ────────────────────────────────
  statusIcon(status: string): string {
    if (status === 'pending')  return 'hourglass_empty';
    if (status === 'accepted') return 'check_circle';
    return 'cancel';
  }
}
