import {
  Component,
  OnInit,
  AfterViewInit,
  OnDestroy,
  ViewChild,
  ElementRef,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Api } from '../../services/api';
import { FaceRecognitionService } from '../../services/face-recognition';

@Component({
  selector: 'app-face-registration',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './face-registration.html',
  styleUrl: './face-registration.css',
})
export class FaceRegistration implements OnInit, AfterViewInit, OnDestroy {
  employees: any[] = [];
  selectEmployeeId: number = 0;
  selectedEmployee: any = null;

  @ViewChild('video') video!: ElementRef<HTMLVideoElement>;
  @ViewChild('canvas') canvas!: ElementRef<HTMLCanvasElement>;

  status: string = 'Initializing AI Biometric Engine...';
  isModelLoaded: boolean = false;
  isCapturing: boolean = false;
  mediaStream: MediaStream | null = null;

  alertMessage: string | null = null;
  alertType: 'success' | 'danger' = 'success';
  capturedThumbnail: string | null = null;

  constructor(
    private api: Api,
    private faceService: FaceRecognitionService,
    private route: ActivatedRoute
  ) {}

  async ngOnInit() {
    this.loadEmployees();

    try {
      await this.faceService.loadModels();
      this.isModelLoaded = true;
      this.status = 'AI Engine Ready. Position face within the oval guide.';
    } catch (err) {
      console.error('Model loading error:', err);
      this.status = 'Error loading Face API neural network weights.';
    }
  }

  loadEmployees() {
    this.api.getEmployees().subscribe({
      next: (res: any) => {
        this.employees = Array.isArray(res) ? res : [];

        // Check if query param passed
        this.route.queryParams.subscribe((params) => {
          if (params['employeeId']) {
            this.selectEmployeeId = Number(params['employeeId']);
            this.onEmployeeSelect();
          }
        });
      },
      error: (err) => console.error('Error fetching employees:', err),
    });
  }

  onEmployeeSelect() {
    this.selectedEmployee =
      this.employees.find((e) => e.employeeId === Number(this.selectEmployeeId)) ||
      null;
  }

  async startCamera() {
    try {
      this.mediaStream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 640 },
          height: { ideal: 480 },
          facingMode: 'user',
        },
      });

      if (this.video && this.video.nativeElement) {
        this.video.nativeElement.srcObject = this.mediaStream;
        this.video.nativeElement.onloadedmetadata = () => {
          this.video.nativeElement.play();
        };
      }
    } catch (err: any) {
      console.error('Camera access error:', err);
      this.showAlert(
        'Could not access camera. Please allow webcam permissions.',
        'danger'
      );
    }
  }

  async ngAfterViewInit() {
    await this.startCamera();
  }

  async registerFace() {
    if (!this.selectEmployeeId || this.selectEmployeeId === 0) {
      this.showAlert('Please choose an employee from the dropdown first.', 'danger');
      return;
    }

    if (!this.video || !this.video.nativeElement) {
      this.showAlert('Camera is not ready.', 'danger');
      return;
    }

    this.isCapturing = true;
    this.status = 'Scanning biometric landmarks... Hold still.';

    try {
      const videoEl = this.video.nativeElement;
      const detection = await this.faceService.detectFace(videoEl);

      if (!detection) {
        this.isCapturing = false;
        this.status = 'No clear face detected. Ensure good lighting and look directly at camera.';
        this.showAlert(
          'No face detected. Please center your face in the oval guide.',
          'danger'
        );
        return;
      }

      // Capture frame snapshot for avatar/preview
      if (this.canvas && this.canvas.nativeElement) {
        const canvasEl = this.canvas.nativeElement;
        canvasEl.width = videoEl.videoWidth || 640;
        canvasEl.height = videoEl.videoHeight || 480;
        const ctx = canvasEl.getContext('2d');
        if (ctx) {
          ctx.drawImage(videoEl, 0, 0, canvasEl.width, canvasEl.height);
          this.capturedThumbnail = canvasEl.toDataURL('image/jpeg', 0.85);
        }
      }

      const payload = {
        employeeId: Number(this.selectEmployeeId),
        faceDescriptor: JSON.stringify(Array.from(detection.descriptor)),
      };

      this.api.registerFace(payload).subscribe({
        next: (res: any) => {
          this.isCapturing = false;
          this.status = `Face successfully registered for ${this.selectedEmployee?.fullname || 'Employee'}!`;
          this.showAlert(
            `Face ID enrolled successfully for ${this.selectedEmployee?.fullname || 'employee'}!`,
            'success'
          );

          // Update local status in employees list
          if (this.selectedEmployee) {
            this.selectedEmployee.faceDescriptor = payload.faceDescriptor;
          }
        },
        error: (err: any) => {
          this.isCapturing = false;
          this.status = 'Failed to save biometric data to server.';
          this.showAlert(
            'Registration failed: ' + (err.message || 'Server error'),
            'danger'
          );
        },
      });
    } catch (err: any) {
      this.isCapturing = false;
      this.showAlert('Biometric capture error: ' + err.message, 'danger');
    }
  }

  showAlert(msg: string, type: 'success' | 'danger') {
    this.alertMessage = msg;
    this.alertType = type;
    setTimeout(() => {
      this.alertMessage = null;
    }, 4500);
  }

  ngOnDestroy() {
    // Crucial: Stop media stream tracks so webcam turns off
    if (this.mediaStream) {
      this.mediaStream.getTracks().forEach((track) => track.stop());
    }
  }
}
