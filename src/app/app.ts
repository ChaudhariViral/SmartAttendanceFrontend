import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { FaceRecognitionComponent } from './pages/face-recognition/face-recognition';
import { Sidebar } from './shared/sidebar/sidebar';
import { Navbar } from './shared/navbar/navbar';
@Component({
  selector: 'app-root',
  imports: [
    RouterOutlet,
    Sidebar,
    Navbar,
  ],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('smart-attendance-ui');
}
