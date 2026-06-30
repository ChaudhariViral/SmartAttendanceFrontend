import { Injectable } from '@angular/core';
import * as Faceapi from 'face-api.js';

@Injectable({
  providedIn: 'root',
})
export class FaceRecognitionService {

  async loadModels(){

    const MODEL_URL = '/models';

    await Faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL);

    await Faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL);

    await Faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL);

    console.log('Face API Models Loaded Successfully');
  }

  async detectFace(video: HTMLVideoElement){

    const detection = await Faceapi
    .detectSingleFace(
      video,
      new Faceapi.TinyFaceDetectorOptions()
    );
    return detection;
  }
}
