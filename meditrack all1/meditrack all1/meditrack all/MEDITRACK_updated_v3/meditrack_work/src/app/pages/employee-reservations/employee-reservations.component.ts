import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-employee-reservations',
  standalone: true,
  imports: [CommonModule, FormsModule, MatIconModule],
  templateUrl: './employee-reservations.component.html',
  styleUrls: ['./employee-reservations.component.css']
})
export class EmployeeReservationsComponent implements OnInit {
  monthNames = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  dayNames   = ['Su','Mo','Tu','We','Th','Fr','Sa'];
  weekDayNames = ['Su','Mo','Tu','We','Th','Fr','Sa'];

  currentMonth: number;
  currentYear:  number;
  today: Date;

  calendarCells: { day: number; empty: boolean; isToday: boolean; hasBooking: boolean }[] = [];
  reservations: any[] = [];

  selectedDay: number | null = null;
  daySlots: { time: string; booked: boolean; available: boolean }[] = [];
  dayBookings: any[] = [];

  availableDays: number[] = [];
  availableWeekdays: string[] = ['Mo','Tu','We','Th','Fr'];

  allHours = ['06:00','07:00','08:00','09:00','10:00','11:00','12:00','13:00','14:00','15:00','16:00','17:00','18:00','19:00','20:00','21:00'];
  dayStartHour = '08:00';
  dayEndHour   = '18:00';

  constructor() {
    this.today = new Date();
    this.currentMonth = this.today.getMonth();
    this.currentYear  = this.today.getFullYear();
  }

  ngOnInit() {
    const saved = localStorage.getItem('employeeReservations');
    this.reservations = saved ? JSON.parse(saved) : this.demoReservations();
    this.computeAvailableDays();
    this.buildCalendar();
  }

  private demoReservations() {
    return [
      { id: '3', clientName: 'Fatma Hassan', date: '25 May 2026', hours: 4, location: 'Mansoura' },
      { id: '4', clientName: 'Ali Mohamed',  date: '28 May 2026', hours: 3, location: 'Talkha' },
    ];
  }

  private computeAvailableDays() {
    const daysInMonth = new Date(this.currentYear, this.currentMonth + 1, 0).getDate();
    this.availableDays = [];
    for (let d = 1; d <= daysInMonth; d++) {
      const dow = new Date(this.currentYear, this.currentMonth, d).getDay();
      const dayAbbr = this.weekDayNames[dow];
      if (this.availableWeekdays.includes(dayAbbr)) {
        this.availableDays.push(d);
      }
    }
  }

  buildCalendar() {
    const firstDow  = new Date(this.currentYear, this.currentMonth, 1).getDay();
    const daysCount = new Date(this.currentYear, this.currentMonth + 1, 0).getDate();
    const todayDay  = this.today.getMonth() === this.currentMonth && this.today.getFullYear() === this.currentYear ? this.today.getDate() : -1;

    const bookedDays = this.reservations
      .filter(r => this.parseDate(r.date)?.month === this.currentMonth && this.parseDate(r.date)?.year === this.currentYear)
      .map(r => this.parseDate(r.date)?.day)
      .filter(Boolean) as number[];

    this.calendarCells = [];
    for (let i = 0; i < firstDow; i++) {
      this.calendarCells.push({ day: 0, empty: true, isToday: false, hasBooking: false });
    }
    for (let d = 1; d <= daysCount; d++) {
      this.calendarCells.push({
        day:        d,
        empty:      false,
        isToday:    d === todayDay,
        hasBooking: bookedDays.includes(d)
      });
    }
  }

  selectDay(day: number) {
    this.selectedDay = day;
    this.updateAvailHours();

    // Find bookings on this day
    this.dayBookings = this.reservations.filter(r => {
      const p = this.parseDate(r.date);
      return p?.day === day && p?.month === this.currentMonth && p?.year === this.currentYear;
    });
  }

  updateAvailHours() {
    const allSlotTimes = this.allHours.slice(
      this.allHours.indexOf('06:00'),
      this.allHours.indexOf('21:00') + 1
    );

    const startIdx = this.allHours.indexOf(this.dayStartHour);
    const endIdx   = this.allHours.indexOf(this.dayEndHour);

    const bookedTimes: string[] = [];
    if (this.selectedDay) {
      this.dayBookings.forEach(b => {
        // Demo: first N hours of the day are booked
        const startH = parseInt(this.dayStartHour.split(':')[0]);
        for (let i = 0; i < b.hours; i++) {
          const h = startH + i;
          if (h < 24) bookedTimes.push(`${h.toString().padStart(2,'0')}:00`);
        }
      });
    }

    this.daySlots = this.allHours.map((time, idx) => ({
      time,
      booked:    bookedTimes.includes(time),
      available: idx >= startIdx && idx < endIdx
    }));
  }

  toggleWeekday(d: string) {
    const idx = this.availableWeekdays.indexOf(d);
    if (idx > -1) {
      this.availableWeekdays.splice(idx, 1);
    } else {
      this.availableWeekdays.push(d);
    }
    this.computeAvailableDays();
    this.buildCalendar();
  }

  prevMonth() {
    if (this.currentMonth === 0) { this.currentMonth = 11; this.currentYear--; }
    else this.currentMonth--;
    this.selectedDay = null;
    this.computeAvailableDays();
    this.buildCalendar();
  }

  nextMonth() {
    if (this.currentMonth === 11) { this.currentMonth = 0; this.currentYear++; }
    else this.currentMonth++;
    this.selectedDay = null;
    this.computeAvailableDays();
    this.buildCalendar();
  }

  countFreeSlots(): number {
    return this.daySlots.filter(s => s.available && !s.booked).length;
  }

  private parseDate(dateStr: string): { day: number; month: number; year: number } | null {
    try {
      const d = new Date(dateStr);
      if (isNaN(d.getTime())) return null;
      return { day: d.getDate(), month: d.getMonth(), year: d.getFullYear() };
    } catch { return null; }
  }
}
