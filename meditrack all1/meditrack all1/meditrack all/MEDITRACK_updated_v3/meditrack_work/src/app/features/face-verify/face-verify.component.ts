import { Component, Input, Output, EventEmitter, ElementRef, ViewChild, AfterViewInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FaceService } from '../../services/face.service';

@Component({
  selector: 'app-face-verify',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './face-verify.component.html',
  styleUrl: './face-verify.component.css'
})
export class FaceVerifyComponent implements AfterViewInit, OnDestroy {
  @Input() employeeId!: number;
  @Input() bookingId?: number;
  @Output() verified = new EventEmitter<boolean>();

  private faceService = inject(FaceService);
  private router = inject(Router);
  private cameraStream: MediaStream | null = null;

  mode: 'enroll' | 'verify' = 'verify';
  message = '';
  status: 'idle' | 'loading' | 'success' | 'error' = 'idle';
  cameraReady = false;
  imageBlob: Blob | null = null;
  capturedDataUrl = '';

  @ViewChild('video') video!: ElementRef<HTMLVideoElement>;
  @ViewChild('canvas') canvas!: ElementRef<HTMLCanvasElement>;

  async ngAfterViewInit() {
    this.mode = this.router.url.includes('face-enroll') ? 'enroll' : 'verify';

    if (!this.employeeId) {
      const stored = localStorage.getItem('employeeId') || localStorage.getItem('pendingFaceEnrollId');
      if (stored) this.employeeId = Number(stored);
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false });
      this.cameraStream = stream;
      const v = this.video.nativeElement;
      v.srcObject = stream;
      await v.play();
      this.cameraReady = true;
    } catch {
      this.message = 'الكاميرا غير متاحة';
      this.status = 'error';
    }
  }

  ngOnDestroy() {
    this.cameraStream?.getTracks().forEach(t => t.stop());
  }

  capture() {
    const video = this.video.nativeElement;
    const canvas = this.canvas.nativeElement;
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    canvas.getContext('2d')?.drawImage(video, 0, 0);
    this.capturedDataUrl = canvas.toDataURL('image/jpeg');
    canvas.toBlob(blob => { this.imageBlob = blob; }, 'image/jpeg', 0.9);
  }

  submit() {
    if (!this.imageBlob || !this.employeeId) return;
    if (this.mode === 'enroll') {
      this.enroll();
    } else {
      this.verify();
    }
  }

  enroll() {
    if (!this.imageBlob || !this.employeeId) return;
    this.status = 'loading';
    this.message = 'جاري تسجيل الوجه...';

    this.faceService.enroll(this.employeeId, this.imageBlob).subscribe({
      next: (res: any) => {
        if (res?.status === 'success') {
          this.status = 'success';
          this.message = res.message || 'تم تسجيل الوجه بنجاح';
          localStorage.removeItem('pendingFaceEnrollId');
          this.verified.emit(true);
        } else {
          this.status = 'error';
          this.message = res?.message || 'فشل تسجيل الوجه';
          this.verified.emit(false);
        }
      },
      error: err => {
        this.status = 'error';
        const body = err?.error;
        this.message = typeof body === 'string'
          ? 'خدمة Face Recognition غير متاحة'
          : (body?.message || 'خطأ في الاتصال بخدمة Face Recognition');
        this.verified.emit(false);
      }
    });
  }

  verify() {
    if (!this.imageBlob || !this.employeeId) return;
    this.status = 'loading';
    this.message = 'جاري التحقق...';

    this.faceService.verify(this.employeeId, this.imageBlob).subscribe({
      next: res => {
        if (res.status === 'success') {
          this.status = 'success';
          this.message = res.message;
          this.verified.emit(true);
        } else {
          this.status = 'error';
          this.message = res.message || 'الوجه غير متطابق';
          this.verified.emit(false);
        }
      },
      error: err => {
        this.status = 'error';
        const body = err?.error;
        this.message = body?.message || 'خطأ في الاتصال بخدمة Face Recognition';
        this.verified.emit(false);
      }
    });
  }
}
