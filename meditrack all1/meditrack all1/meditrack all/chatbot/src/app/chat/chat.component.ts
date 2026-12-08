import {
  Component,
  inject,
  signal,
  ElementRef,
  ViewChild,
  AfterViewChecked,
  computed,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ChatService, Message } from '../services/chat.service';
import { MarkdownPipe } from '../pipes/markdown.pipe';

@Component({
  selector: 'app-chat',
  standalone: true,
  imports: [CommonModule, FormsModule, MarkdownPipe],
  templateUrl: './chat.component.html',
  styleUrl: './chat.component.scss',
})
export class ChatComponent implements AfterViewChecked {
  @ViewChild('messagesEnd') private messagesEnd!: ElementRef;
  @ViewChild('fileInput') private fileInput!: ElementRef<HTMLInputElement>;
  @ViewChild('textarea') private textarea!: ElementRef<HTMLTextAreaElement>;

  chat = inject(ChatService);

  inputText = signal('');
  pendingFile = signal<File | null>(null);
  pendingFilePreview = signal<string | null>(null);
  sidebarOpen = signal(false);
  uiLang = signal<'ar' | 'en'>(this.detectInitialUiLang());
  private shouldScroll = false;

  private suggestionsEn = [
    'What can you help me with?',
    'What should I do if a child has fever?',
    'What if a child is choking?',
    'Give me a daily nanny checklist',
  ];

  private suggestionsAr = [
    'ممكن تساعدني في إيه؟',
    'أعمل إيه لو الطفل عنده حرارة؟',
    'إيه التصرف لو الطفل بيشرق؟',
    'اديني قائمة مهام يومية للمربية',
  ];

  messageCount = computed(() => this.chat.messages().filter(m => m.role === 'user').length);
  suggestions = computed(() => (this.uiLang() === 'ar' ? this.suggestionsAr : this.suggestionsEn));

  ngAfterViewChecked(): void {
    if (this.shouldScroll) {
      this.scrollToBottom();
      this.shouldScroll = false;
    }
  }

  send(): void {
    const text = this.inputText().trim();
    const file = this.pendingFile();
    if (!text && !file) return;

    if (this.containsArabic(text)) this.uiLang.set('ar');
    else if (text) this.uiLang.set('en');

    this.chat.sendMessage(text || (this.uiLang() === 'ar' ? '📎 تم إرسال ملف' : '📎 Sent a file'), file ?? undefined);
    this.inputText.set('');
    this.clearFile();
    this.shouldScroll = true;
    this.resetTextarea();
  }

  onKeydown(event: KeyboardEvent): void {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      this.send();
    }
  }

  onInput(event: Event): void {
    const el = event.target as HTMLTextAreaElement;
    this.inputText.set(el.value);
    el.style.height = 'auto';
    el.style.height = Math.min(el.scrollHeight, 120) + 'px';
  }

  useSuggestion(s: string): void {
    if (this.containsArabic(s)) this.uiLang.set('ar');
    this.inputText.set(s);
    this.send();
  }

  onFileSelected(event: Event): void {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) return;
    this.pendingFile.set(file);
    if (file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = e => this.pendingFilePreview.set(e.target?.result as string);
      reader.readAsDataURL(file);
    } else {
      this.pendingFilePreview.set(null);
    }
  }

  clearFile(): void {
    this.pendingFile.set(null);
    this.pendingFilePreview.set(null);
    if (this.fileInput) this.fileInput.nativeElement.value = '';
  }

  clearHistory(): void {
    this.chat.clearHistory();
    this.sidebarOpen.set(false);
  }

  toggleSidebar(): void {
    this.sidebarOpen.update(v => !v);
  }

  formatTime(date: Date): string {
    return new Date(date).toLocaleTimeString(this.uiLang() === 'ar' ? 'ar-EG' : 'en-US', { hour: '2-digit', minute: '2-digit' });
  }

  formatDay(date: Date): string {
    const d = new Date(date);
    const today = new Date();
    const diff = today.getDate() - d.getDate();
    if (diff === 0) return 'Today';
    if (diff === 1) return 'Yesterday';
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }

  isImage(file: Message['file']): boolean {
    return !!file?.type?.startsWith('image/');
  }

  trackById(_: number, msg: Message): string {
    return msg.id;
  }

  private scrollToBottom(): void {
    try {
      this.messagesEnd?.nativeElement?.scrollIntoView({ behavior: 'smooth' });
    } catch {}
  }

  private resetTextarea(): void {
    if (this.textarea) {
      this.textarea.nativeElement.style.height = 'auto';
    }
  }

  get showSuggestions(): boolean {
    return this.messageCount() === 0;
  }

  get isArabicUi(): boolean {
    return this.uiLang() === 'ar';
  }

  get t() {
    if (this.uiLang() === 'ar') {
      return {
        history: 'سجل المحادثة',
        close: 'إغلاق',
        messagesSent: 'رسائل مرسلة',
        totalMessages: 'إجمالي الرسائل',
        historyNote: 'سجل المحادثة محفوظ محليًا في المتصفح.',
        clearHistory: 'مسح السجل',
        assistantTitle: 'المساعد الذكي',
        typing: 'يكتب الآن…',
        online: 'متصل',
        tryAsking: 'جرّب تسألني:',
        attachFile: 'إرفاق ملف',
        inputPlaceholder: 'اكتب رسالتك…',
        send: 'إرسال',
        hint: 'اضغط Enter للإرسال · Shift+Enter لسطر جديد',
        you: 'أنت',
      };
    }
    return {
      history: 'Chat History',
      close: 'Close',
      messagesSent: 'Messages sent',
      totalMessages: 'Total messages',
      historyNote: 'Conversation history is saved locally in your browser.',
      clearHistory: 'Clear all history',
      assistantTitle: 'AI Assistant',
      typing: 'Typing…',
      online: 'Online',
      tryAsking: 'Try asking me:',
      attachFile: 'Attach file',
      inputPlaceholder: 'Message AI Assistant…',
      send: 'Send',
      hint: 'Press Enter to send · Shift+Enter for new line',
      you: 'You',
    };
  }

  private detectInitialUiLang(): 'ar' | 'en' {
    try {
      const lang = (navigator.language || 'en').toLowerCase();
      return lang.startsWith('ar') ? 'ar' : 'en';
    } catch {
      return 'en';
    }
  }

  private containsArabic(text: string): boolean {
    return /[\u0600-\u06FF]/.test(text || '');
  }
}
