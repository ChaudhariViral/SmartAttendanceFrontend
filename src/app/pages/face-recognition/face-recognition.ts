import {
  Component,
  OnInit,
  ViewChild,
  ElementRef,
  AfterViewInit,
  OnDestroy,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FaceRecognitionService } from '../../services/face-recognition';
import { Api } from '../../services/api';

interface SessionPunch {
  name: string;
  time: string;
  status: string;
  message: string;
}

@Component({
  selector: 'app-face-recognition',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './face-recognition.html',
  styleUrl: './face-recognition.css',
})
export class FaceRecognitionComponent
  implements OnInit, AfterViewInit, OnDestroy
{
  @ViewChild('video') video!: ElementRef<HTMLVideoElement>;

  status: string = 'Loading Neural Network Models...';
  statusState: 'idle' | 'scanning' | 'success' | 'unknown' | 'error' = 'idle';

  employees: any[] = [];
  attendanceMarked: boolean = false;
  verifiedEmployee: any = null;
  verifiedMessage: string = '';
  cooldownSeconds: number = 0;

  sessionPunches: SessionPunch[] = [];

  private isDestroyed: boolean = false;
  private mediaStream: MediaStream | null = null;
  private animFrameId: number | null = null;
  private cooldownInterval: any = null;

  constructor(
    private faceService: FaceRecognitionService,
    private api: Api
  ) {}

  async ngOnInit() {
    try {
      await this.faceService.loadModels();
      this.loadRegisteredEmployees();
      this.status = 'AI Biometric Models Ready. Align face with the scanner.';
      this.statusState = 'idle';
    } catch (err) {
      console.error('Failed to load Face-api models:', err);
      this.status = 'Failed to load AI models. Please refresh.';
      this.statusState = 'error';
    }
  }

  loadRegisteredEmployees() {
    this.api.getRegisteredEmployees().subscribe({
      next: (res: any) => {
        this.employees = Array.isArray(res) ? res : [];
      },
      error: (err) => console.error('Error fetching registered employees:', err),
    });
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
    } catch (err) {
      console.error('Camera access error:', err);
      this.status = 'Webcam permission denied or camera not found.';
      this.statusState = 'error';
    }
  }

  async ngAfterViewInit() {
    await this.startCamera();

    if (this.video && this.video.nativeElement) {
      this.video.nativeElement.onplay = () => {
        this.startFaceDetectionLoop();
      };
    }
  }

  startFaceDetectionLoop() {
    const detect = async () => {
      if (this.isDestroyed) return;

      // If in cooldown after marking attendance, pause face evaluation
      if (this.attendanceMarked) {
        this.animFrameId = requestAnimationFrame(detect);
        return;
      }

      if (
        this.video &&
        this.video.nativeElement &&
        this.video.nativeElement.readyState === 4
      ) {
        try {
          const detection = await this.faceService.detectFace(
            this.video.nativeElement
          );

          if (detection && !this.attendanceMarked) {
            this.statusState = 'scanning';
            const result = this.faceService.recognizeFace(
              detection.descriptor,
              this.employees
            );

            if (result.label === 'unknown') {
              this.status = 'Unknown / Unregistered Individual';
              this.statusState = 'unknown';
            } else {
              const matchedEmp = this.employees.find(
                (e: any) =>
                  (e.fullname && e.fullname === result.label) ||
                  (e.fullName && e.fullName === result.label)
              );

              if (matchedEmp) {
                this.markAttendanceForEmployee(matchedEmp);
              }
            }
          } else if (!this.attendanceMarked) {
            this.status = 'Position your face in front of the camera';
            this.statusState = 'idle';
          }
        } catch (err) {
          console.error('Detection loop error:', err);
        }
      }

      this.animFrameId = requestAnimationFrame(detect);
    };

    detect();
  }

  markAttendanceForEmployee(emp: any) {
    this.attendanceMarked = true;
    this.statusState = 'success';
    const empName = emp.fullname || emp.fullName;
    this.status = `Verified: ${empName}`;
    this.verifiedEmployee = emp;

    this.api
      .markAttendance({
        employeeId: emp.employeeId,
      })
      .subscribe({
        next: (res: any) => {
          this.playSuccessChime();
          this.verifiedMessage = res.message || 'Attendance logged successfully!';

          // Add to session punches
          this.sessionPunches.unshift({
            name: empName,
            time: new Date().toLocaleTimeString(),
            status: res.success !== false ? 'Present' : 'Already Marked',
            message: res.message || '',
          });

          this.startCooldown();
        },
        error: (err: any) => {
          this.verifiedMessage = 'Error logging attendance to database.';
          this.startCooldown();
        },
      });
  }

  startCooldown() {
    this.cooldownSeconds = 4;
    if (this.cooldownInterval) clearInterval(this.cooldownInterval);

    this.cooldownInterval = setInterval(() => {
      this.cooldownSeconds--;
      if (this.cooldownSeconds <= 0) {
        clearInterval(this.cooldownInterval);
        this.resetScannerForNextPerson();
      }
    }, 1000);
  }

  resetScannerForNextPerson() {
    this.attendanceMarked = false;
    this.verifiedEmployee = null;
    this.verifiedMessage = '';
    this.status = 'Ready for next employee...';
    this.statusState = 'idle';
  }

  playSuccessChime() {
    try {
      const AudioCtx =
        window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, ctx.currentTime); // D5
      osc.frequency.setValueAtTime(880.0, ctx.currentTime + 0.12); // A5

      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.45);
    } catch (e) {
      // Audio autoplay policy fallback
    }
  }

  ngOnDestroy() {
    this.isDestroyed = true;

    if (this.animFrameId) {
      cancelAnimationFrame(this.animFrameId);
    }

    if (this.cooldownInterval) {
      clearInterval(this.cooldownInterval);
    }

    if (this.mediaStream) {
      this.mediaStream.getTracks().forEach((track) => track.stop());
    }
  }
}
