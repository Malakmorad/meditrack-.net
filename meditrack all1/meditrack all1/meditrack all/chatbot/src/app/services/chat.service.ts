import { Injectable, signal, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { catchError, finalize, of, timeout } from 'rxjs';

export interface Message {
  id: string;
  role: 'user' | 'bot';
  content: string;
  timestamp: Date;
  file?: { name: string; url: string; type: string };
  isTyping?: boolean;
}

const STORAGE_KEY = 'ng_chatbot_history';

type ChatApiResponse = { reply: string; sources?: Array<{ dataset: string; id: string; score?: number; source?: string }> };

@Injectable({ providedIn: 'root' })
export class ChatService {
  messages = signal<Message[]>([]);
  isTyping = signal(false);

  private http = inject(HttpClient);
  // Use Angular dev-server proxy (see `proxy.conf.json`) so we can run frontend+backend together easily.
  private apiBase = '';
  private uiLang: 'ar' | 'en' = this.detectUiLang();

  constructor() {
    this.loadFromStorage();
  }

  private loadFromStorage(): void {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed: Message[] = JSON.parse(raw);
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

  private welcomeMessage(): Message {
    const welcome =
      this.uiLang === 'ar'
        ? `👋 **أهلًا!** أنا مساعدك الذكي.\n\nأقدر أساعدك في الأسئلة والمهام ومواقف رعاية الأطفال. وتقدري كمان ترفعي ملفات.\n\nتحبي نبدأ بإيه؟`
        : `👋 **Welcome!** I'm your AI assistant.\n\nI can help you with questions, tasks, or just a conversation. You can also **upload files** and I'll acknowledge them.\n\nHow can I help you today?`;
    return {
      id: crypto.randomUUID(),
      role: 'bot',
      content: welcome,
      timestamp: new Date(),
    };
  }

  sendMessage(content: string, file?: File): void {
    const userMsg: Message = {
      id: crypto.randomUUID(),
      role: 'user',
      content,
      timestamp: new Date(),
      file: file ? { name: file.name, url: URL.createObjectURL(file), type: file.type } : undefined,
    };

    this.messages.update(msgs => [...msgs, userMsg]);
    this.saveToStorage();
    this.fetchReply(content, file);
  }

  private fetchReply(content: string, file?: File): void {
    this.isTyping.set(true);

    // For now: send text only. File uploads remain UI-only until backend supports multipart.
    const messageText = (content || '').trim() || (file ? `Sent a file: ${file.name} (${this.formatSize(file.size)})` : '');

    this.http
      .post<ChatApiResponse>(`${this.apiBase}/api/chat/message`, { message: messageText })
      .pipe(
        timeout(45000),
        catchError(err => {
          const fallback =
            (err?.error?.detail && `Server error: ${err.error.detail}`) ||
            (this.uiLang === 'ar'
              ? 'تعذر الوصول إلى الخادم. شغّلي `npm run dev` أو شغّلي FastAPI على المنفذ 8010.'
              : 'Could not reach the backend. Run `npm run dev` (or start FastAPI on port 8010 with the dev proxy).');
          return of({ reply: fallback } as ChatApiResponse);
        }),
        finalize(() => this.isTyping.set(false)),
      )
      .subscribe(res => {
        const botMsg: Message = {
          id: crypto.randomUUID(),
          role: 'bot',
          content: res?.reply ?? 'No reply received.',
          timestamp: new Date(),
        };
        this.messages.update(msgs => [...msgs, botMsg]);
        this.saveToStorage();
      });
  }

  clearHistory(): void {
    localStorage.removeItem(STORAGE_KEY);
    this.messages.set([this.welcomeMessage()]);
  }

  private formatSize(bytes: number): string {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  }

  private detectUiLang(): 'ar' | 'en' {
    try {
      const lang = (navigator.language || 'en').toLowerCase();
      return lang.startsWith('ar') ? 'ar' : 'en';
    } catch {
      return 'en';
    }
  }
}
