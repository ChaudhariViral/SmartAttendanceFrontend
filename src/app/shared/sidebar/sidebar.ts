import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, CommonModule],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.css',
})
export class Sidebar {
  navItems = [
    { label: 'Dashboard', path: '/', icon: 'bi-grid-1x2-fill', exact: true },
    { label: 'Employees', path: '/employees', icon: 'bi-people-fill', exact: false },
    { label: 'Attendance Logs', path: '/attendance', icon: 'bi-calendar-check-fill', exact: false },
    { label: 'Reports & Analytics', path: '/reports', icon: 'bi-bar-chart-fill', exact: false },
    { label: 'Face Enrollment', path: '/face-registration', icon: 'bi-person-bounding-box', exact: false },
    { label: 'Live Face Scanner', path: '/face-recognition', icon: 'bi-camera-video-fill', exact: false },
  ];
}
