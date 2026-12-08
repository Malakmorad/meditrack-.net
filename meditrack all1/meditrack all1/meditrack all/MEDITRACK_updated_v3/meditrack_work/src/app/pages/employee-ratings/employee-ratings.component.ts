import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-employee-ratings',
  standalone: true,
  imports: [CommonModule, MatIconModule],
  templateUrl: './employee-ratings.component.html',
  styleUrls: ['./employee-ratings.component.css']
})
export class EmployeeRatingsComponent implements OnInit {
  reviews: any[] = [];
  avgRating = 0;
  fullStars: any[] = [];
  hasHalfStar = false;
  emptyStarsArr: any[] = [];
  ratingBars: { star: number; count: number; pct: number }[] = [];

  ngOnInit() {
    const saved = localStorage.getItem('employeeReviews');
    if (saved) {
      this.reviews = JSON.parse(saved);
    } else {
      this.reviews = [
        { clientName: 'Mohamed Ali',  initials: 'MA', rating: 5, date: '20 May 2026', comment: 'Very professional and caring. Arrived on time and handled everything perfectly.' },
        { clientName: 'Nour Ibrahim', initials: 'NI', rating: 4, date: '15 May 2026', comment: 'Good work overall, very patient with elderly patients.' },
        { clientName: 'Sara El-Din',  initials: 'SE', rating: 5, date: '10 May 2026', comment: 'Excellent service, highly recommended!' },
        { clientName: 'Ahmed Fathy',  initials: 'AF', rating: 3, date: '5 May 2026',  comment: 'Decent, could improve communication a bit.' },
      ];
    }
    this.computeStats();
  }

  private computeStats() {
    if (!this.reviews.length) return;
    const sum = this.reviews.reduce((a, r) => a + r.rating, 0);
    this.avgRating = sum / this.reviews.length;
    this.fullStars  = Array(Math.floor(this.avgRating)).fill(0);
    this.hasHalfStar = (this.avgRating % 1) >= 0.5;
    this.emptyStarsArr = Array(5 - Math.floor(this.avgRating) - (this.hasHalfStar ? 1 : 0)).fill(0);

    this.ratingBars = [5, 4, 3, 2, 1].map(star => {
      const count = this.reviews.filter(r => Math.round(r.rating) === star).length;
      return { star, count, pct: this.reviews.length ? (count / this.reviews.length) * 100 : 0 };
    });
  }

  starsArr(r: number) { return Array(Math.round(r)).fill(0); }
  emptyArr(r: number) { return Array(5 - Math.round(r)).fill(0); }
}
