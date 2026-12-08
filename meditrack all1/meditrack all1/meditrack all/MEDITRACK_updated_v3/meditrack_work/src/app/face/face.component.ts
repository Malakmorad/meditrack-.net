import {
  Component, ElementRef, ViewChild,
  AfterViewInit, OnDestroy
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpClientModule, HttpErrorResponse } from '@angular/common/http';

interface Employee {
  Id: number;
  FullName: string;
  IsAvailable: boolean;
  HasFace: number;
  FaceId: string | null;
}

type AppMode = 'enroll' | 'verify';
type StatusType = 'idle' | 'loading' | 'success' | 'error' | 'warning';

@Component({
  selector: 'app-face',
  standalone: true,
  imports: [CommonModule, FormsModule, HttpClientModule],
  templateUrl: './face.component.html',
  styleUrl: './face.component.css'
})
export class FaceComponent implements AfterViewInit, OnDestroy {

  mode: AppMode = 'enroll';

  // Enroll
  empIdEnroll = '';
  enrolledFaceId = '';   // بيتعرض بعد الـ enroll

  // Verify
  faceId         = '';
  searchQuery    = '';
  searchResults: Employee[] = [];
  selectedEmployee: Employee | null = null;

  // Camera & capture
  imageBlob: Blob | null = null;
  capturedDataUrl        = '';
  private cameraStream: MediaStream | null = null;

  // UI
  message     = '';
  statusType: StatusType = 'idle';
  isLoading   = false;
  cameraReady = false;

  @ViewChild('vid') video!: ElementRef<HTMLVideoElement>;
  @ViewChild('canvas')  canvas!: ElementRef<HTMLCanvasElement>;

  constructor(private http: HttpClient) {}

  async ngAfterViewInit() {
    await this.startCamera();
  }

  ngOnDestroy() {
    this.cameraStream?.getTracks().forEach(t => t.stop());
  }

  async startCamera() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: 640, height: 480 },
        audio: false
      });
      this.cameraStream = stream;
      const v = this.video.nativeElement;
      v.srcObject = stream;
      await v.play();
      this.cameraReady = true;
    } catch {
      this.setStatus('Camera blocked — please allow camera permission.', 'error');
    }
  }

  capture() {
    const video  = this.video.nativeElement;
    const canvas = this.canvas.nativeElement;
    canvas.width  = video.videoWidth  || 640;
    canvas.height = video.videoHeight || 480;
    const ctx = canvas.getContext('2d');
    if (!ctx) { this.setStatus('Canvas error.', 'error'); return; }
    ctx.drawImage(video, 0, 0);
    this.capturedDataUrl = canvas.toDataURL('image/jpeg');
    canvas.toBlob((blob) => {
      if (!blob) { this.setStatus('Capture failed.', 'error'); return; }
      this.imageBlob = blob;
      this.setStatus('📸 Photo captured — ready to submit.', 'warning');
    }, 'image/jpeg', 0.9);
  }

  retake() {
    this.imageBlob       = null;
    this.capturedDataUrl = '';
    this.setStatus('', 'idle');
  }

  // ── ENROLL ────────────────────────────────────────────
  enroll() {
    if (!this.empIdEnroll.trim()) {
      this.setStatus('Please enter the Employee ID.', 'error'); return;
    }
    if (!this.imageBlob) {
      this.setStatus('Please capture a photo first.', 'error'); return;
    }

    const fd = new FormData();
    fd.append('id',    this.empIdEnroll.trim());
    fd.append('image', this.imageBlob, 'face.jpg');

    this.isLoading = true;
    this.setStatus('Enrolling...', 'loading');

    this.http.post<any>('/api/face/enroll', fd).subscribe({
      next: (res) => {
        this.isLoading = false;
        if (res?.status === 'success') {
          this.enrolledFaceId = res.face_id;
          this.setStatus(`✅ Enrolled! Face ID: ${res.face_id} — احتفظ بيه عشان الـ Verify`, 'success');
          this.retake();
        } else {
          this.setStatus(res?.message || 'Enroll failed.', 'error');
        }
      },
      error: (err: HttpErrorResponse) => {
        this.isLoading = false;
        this.setStatus(err.error?.message || 'Cannot reach server.', 'error');
      }
    });
  }

  // ── SEARCH ────────────────────────────────────────────
  searchEmployees() {
    if (!this.searchQuery.trim()) { this.searchResults = []; return; }
    this.http.get<Employee[]>(`/api/face/employees/search?q=${this.searchQuery}`).subscribe({
      next: (res) => this.searchResults = res,
      error: ()  => this.searchResults = []
    });
  }

  selectEmployee(emp: Employee) {
    this.selectedEmployee = emp;
    this.faceId           = emp.FaceId || '';
    this.searchResults    = [];
    this.searchQuery      = emp.FullName;
  }

  // ── VERIFY ────────────────────────────────────────────
  verify() {
    if (!this.faceId.trim()) {
      this.setStatus('Please enter the Face ID.', 'error'); return;
    }
    if (!this.imageBlob) {
      this.setStatus('Please capture a photo first.', 'error'); return;
    }

    const fd = new FormData();
    fd.append('face_id', this.faceId.trim());
    fd.append('image',   this.imageBlob, 'face.jpg');

    this.isLoading = true;
    this.setStatus('Verifying...', 'loading');

    this.http.post<any>('/api/face/verify', fd).subscribe({
      next: (res) => {
        this.isLoading = false;
        if (res?.status === 'success') {
          this.setStatus(res.message, 'success');
        } else if (res?.status === 'not_found') {
          this.setStatus('Face ID not found in database.', 'error');
        } else {
          this.setStatus(res?.message || 'Verification failed.', 'error');
        }
      },
      error: () => {
        this.isLoading = false;
        this.setStatus('Server error during verification.', 'error');
      }
    });
  }

  // ── HELPERS ───────────────────────────────────────────
  setMode(m: AppMode) {
    this.mode             = m;
    this.message          = '';
    this.statusType       = 'idle';
    this.enrolledFaceId   = '';
    this.selectedEmployee = null;
    this.searchQuery      = '';
    this.searchResults    = [];
    this.retake();
  }

  setStatus(msg: string, type: StatusType) {
    this.message    = msg;
    this.statusType = type;
  }
}
