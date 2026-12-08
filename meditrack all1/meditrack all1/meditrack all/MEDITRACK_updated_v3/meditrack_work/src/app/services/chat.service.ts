import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { ChatMessage } from '../models/chat-message.model';

@Injectable({
    providedIn: 'root'
})
export class ChatService {
    private messagesSubject = new BehaviorSubject<ChatMessage[]>([]);
    messages$ = this.messagesSubject.asObservable();

    constructor() { }

    sendMessage(text: string) {
        const currentMessages = this.messagesSubject.value;
        const newMessage: ChatMessage = { sender: 'me', text: text };
        this.messagesSubject.next([...currentMessages, newMessage]);

        // Simulate reply
        setTimeout(() => {
            const updatedMessages = this.messagesSubject.value;
            const reply: ChatMessage = {
                sender: 'provider',
                text: `Thanks for your message: "${text}". How can I help?`
            };
            this.messagesSubject.next([...updatedMessages, reply]);
        }, 1000);
    }

    clearMessages() {
        this.messagesSubject.next([]);
    }
}
