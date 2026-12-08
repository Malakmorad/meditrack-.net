import { Injectable, signal, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { catchError, finalize, of, timeout } from 'rxjs';
import { environment } from '../../environments/environment';

export interface AiMessage {
  id: string;
  role: 'user' | 'bot';
  content: string;
  timestamp: Date;
}

const STORAGE_KEY = 'meditrack_ai_chat_history';

@Injectable({ providedIn: 'root' })
export class AiChatService {
  messages = signal<AiMessage[]>([]);
  isTyping = signal(false);
  isOpen = signal(false);

  private http = inject(HttpClient);

  constructor() {
    this.loadFromStorage();
  }

  toggle(): void {
    this.isOpen.update(v => !v);
  }

  sendMessage(content: string): void {
    const text = content.trim();
    if (!text) return;

    const userMsg: AiMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      content: text,
      timestamp: new Date()
    };
    this.messages.update(msgs => [...msgs, userMsg]);
    this.saveToStorage();
    this.fetchReply(text);
  }

  clearHistory(): void {
    localStorage.removeItem(STORAGE_KEY);
    this.messages.set([this.welcomeMessage()]);
  }

  private fetchReply(content: string): void {
    this.isTyping.set(true);
    this.http.post<{ reply: string }>(`${environment.chatApiUrl}/message`, { message: content })
      .pipe(
        timeout(45000),
        catchError(() => of({ reply: 'Chatbot unavailable. Start FastAPI on port 8010.' })),
        finalize(() => this.isTyping.set(false))
      )
      .subscribe(res => {
        const botMsg: AiMessage = {
          id: crypto.randomUUID(),
          role: 'bot',
          content: res.reply,
          timestamp: new Date()
        };
        this.messages.update(msgs => [...msgs, botMsg]);
        this.saveToStorage();
      });
  }

  private welcomeMessage(): AiMessage {
    return {
      id: crypto.randomUUID(),
      role: 'bot',
      content: '👋 أهلاً! أنا المساعد الذكي لـ MediTrack. اسألني عن الرعاية الصحية أو المربيات.',
      timestamp: new Date()
    };
  }

  private loadFromStorage(): void {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed: AiMessage[] = JSON.parse(raw);
        parsed.forEach(m => (m.timestamp = new Date(m.timestamp)));
        this.messages.set(parsed);
      } else {
        this.messages.set([this.welcomeMessage()]);
      }
    } catch {
      this.messages.set([this.welcomeMessage()]);
    }
  }

  private saveToStorage(): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.messages()));
    } catch {}
  }
}
