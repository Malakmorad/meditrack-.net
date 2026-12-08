import { Component } from '@angular/core';
import { RouterOutlet, Router, NavigationEnd, Event } from '@angular/router';
import { HeaderComponent } from './shared/header/header.component';
import { FooterComponent } from './shared/footer/footer.component';
import { AiChatWidgetComponent } from './features/ai-chat/ai-chat-widget.component';
import { NgIf } from '@angular/common';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    RouterOutlet,
    HeaderComponent,
    FooterComponent,
    AiChatWidgetComponent,
    NgIf
  ],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent {
  title = 'Midibridge - Home Care Platform';
  showFooter = true;
  showHeader = true;
  showChat = false;

  constructor(private router: Router) {
    this.router.events.subscribe((event: Event) => {
      if (event instanceof NavigationEnd) {
        const url = event.url;
        const isDashboard = url.startsWith('/employee') || url.startsWith('/client');
        const isAdmin = url.startsWith('/admin');
        this.showHeader = !isDashboard && !isAdmin;
        this.showFooter = !isDashboard && !isAdmin && url !== '/';
        this.showChat = isDashboard;
      }
    });
  }
}
