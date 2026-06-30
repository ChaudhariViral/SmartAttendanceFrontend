import { Component, OnInit } from '@angular/core';
import { WebcamModule } from 'ngx-webcam';
import { FaceRecognitionService } from '../../services/face-recognition';

@Component({
  selector: 'app-face-recognition',
  standalone: true,
  imports: [WebcamModule],
  templateUrl: './face-recognition.html',
  styleUrl: './face-recognition.css',
})
export class FaceRecognitionComponent implements OnInit {

  status = "Loading AI Models...";

  constructor(
    private faceservice: FaceRecognitionService
  ){}

  async ngOnInit() {
    await this.faceservice.loadModels();

    this.status = "AI Models Loaded";
  }
}
