import { Component, OnInit } from '@angular/core';
import { CommonModule, NgFor, NgIf } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { ProviderService } from '../../services/provider.service';
import { Provider } from '../../models/provider.model';
import { ChatMessage } from '../../models/chat-message.model';
import { ChatService } from '../../services/chat.service';

@Component({
    selector: 'app-provider-profile',
    standalone: true,
    imports: [CommonModule, NgFor, NgIf, FormsModule],
    templateUrl: './provider-profile.component.html',
    styleUrls: ['./provider-profile.component.css']
})
export class ProviderProfileComponent implements OnInit {
    provider: Provider | undefined;

    // Chat Logic
    chatOpen: boolean = false;
    chatMessage: string = '';
    messages: ChatMessage[] = [];

    constructor(
        private route: ActivatedRoute,
        private providerService: ProviderService,
        private chatService: ChatService
    ) { }

    ngOnInit(): void {
        this.route.paramMap.subscribe(params => {
            const id = Number(params.get('id'));
            this.providerService.getProviderById(id).subscribe(p => {
                this.provider = p;
            });
        });

        this.chatService.messages$.subscribe(msgs => {
            this.messages = msgs;
        });
    }

    bookAppointment(date: string, time: string) {
        alert(`Booking request sent for ${date} at ${time}`);
    }

    sendMessage() {
        if (this.chatMessage.trim()) {
            this.chatService.sendMessage(this.chatMessage);
            this.chatMessage = '';
        }
    }
}
