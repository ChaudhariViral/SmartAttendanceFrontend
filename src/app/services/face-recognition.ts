import { Injectable } from '@angular/core';
import * as Faceapi from 'face-api.js';

@Injectable({
  providedIn: 'root',
})
export class FaceRecognitionService {
  private modelsLoaded = false;

  async loadModels() {
    if (this.modelsLoaded) return;

    const MODEL_URL = '/models';

    await Promise.all([
      Faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
      Faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
      Faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL),
    ]);

    this.modelsLoaded = true;
    console.log('Face API Models Loaded Successfully');
  }

  async detectFace(video: HTMLVideoElement) {
    if (!this.modelsLoaded) {
      await this.loadModels();
    }

    const detection = await Faceapi
      .detectSingleFace(
        video,
        new Faceapi.TinyFaceDetectorOptions({
          scoreThreshold: 0.5,
          inputSize: 320,
        })
      )
      .withFaceLandmarks()
      .withFaceDescriptor();

    return detection;
  }

  recognizeFace(liveDescriptor: Float32Array, employees: any[]) {
    const validEmployees = employees.filter(
      (emp) => emp.faceDescriptor && emp.faceDescriptor.trim().length > 0
    );

    if (validEmployees.length === 0) {
      return { label: 'unknown', distance: 1.0 };
    }

    const labeledDescriptors = validEmployees.map((emp: any) => {
      const name = emp.fullname || emp.fullName || `Employee #${emp.employeeId}`;
      const descriptorData = JSON.parse(emp.faceDescriptor);

      return new Faceapi.LabeledFaceDescriptors(name, [
        new Float32Array(descriptorData),
      ]);
    });

    const matcher = new Faceapi.FaceMatcher(labeledDescriptors, 0.6);
    return matcher.findBestMatch(liveDescriptor);
  }
}
