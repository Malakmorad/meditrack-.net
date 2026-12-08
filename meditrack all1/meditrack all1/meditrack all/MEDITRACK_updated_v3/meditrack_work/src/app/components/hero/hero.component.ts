import { Component, OnInit } from '@angular/core';
import { HeroService } from '../../services/hero.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-hero',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './hero.component.html',
  styleUrls: ['./hero.component.css']
})
export class HeroComponent implements OnInit {
  content: any;

  constructor(private heroService: HeroService) { }

  ngOnInit(): void {
    this.heroService.getHeroContent().subscribe(data => {
      this.content = data;
    });
  }

  scrollToNext() {
    const nextSection = document.getElementById('about-section');
    if (nextSection) {
      nextSection.scrollIntoView({ behavior: 'smooth' });
    }
  }
}
