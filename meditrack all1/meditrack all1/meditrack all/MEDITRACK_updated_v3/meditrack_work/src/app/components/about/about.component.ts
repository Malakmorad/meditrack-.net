import { Component, OnInit } from '@angular/core';
import { CommonModule, NgFor } from '@angular/common';
import { AboutItem } from '../../models/about-item.model';
import { AboutService } from '../../services/about.service';

@Component({
  selector: 'app-about',
  standalone: true,
  imports: [CommonModule, NgFor],
  templateUrl: './about.component.html',
  styleUrl: './about.component.css'
})
export class AboutComponent implements OnInit {
  aboutItems: AboutItem[] = [];

  constructor(private aboutService: AboutService) { }

  ngOnInit(): void {
    this.aboutService.getAboutItems().subscribe(data => {
      this.aboutItems = data;
    });
  }
}
