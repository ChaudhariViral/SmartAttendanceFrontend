import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Api } from '../../services/api';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard implements OnInit {
  summary: any = {
    totalEmployees: 0,
    presentToday: 0,
    absentToday: 0,
    attendancePercentage: 0,
  };
  recentAttendance: any[] = [];
  registeredFacesCount: number = 0;
  employees: any[] = [];
  loading: boolean = true;

  constructor(private api: Api) {}

  ngOnInit() {
    this.loadDashboardData();
  }

  loadDashboardData() {
    this.loading = true;

    // Load Summary
    this.api.getDashboardSummary().subscribe({
      next: (res: any) => {
        this.summary = {
          totalEmployees: res.totalEmployees ?? 0,
          presentToday: res.presentToday ?? 0,
          absentToday: res.absentToday ?? 0,
          attendancePercentage: res.attendancePercentage ?? res.attandaceperecentage ?? 0,
        };
      },
      error: (err) => console.error('Error fetching summary:', err),
    });

    // Load Recent Attendance Logs
    this.api.getAttendance().subscribe({
      next: (res: any) => {
        this.recentAttendance = Array.isArray(res) ? res.slice(0, 7) : [];
      },
      error: (err) => console.error('Error fetching attendance logs:', err),
    });

    // Load Registered Employees & Face count
    this.api.getRegisteredEmployees().subscribe({
      next: (res: any) => {
        this.registeredFacesCount = Array.isArray(res) ? res.length : 0;
        this.loading = false;
      },
      error: (err) => {
        console.error('Error fetching registered employees:', err);
        this.loading = false;
      },
    });

    this.api.getEmployees().subscribe({
      next: (res: any) => {
        this.employees = Array.isArray(res) ? res : [];
      },
      error: (err) => console.error('Error fetching employees:', err),
    });
  }

  getEmployeeInitials(name: string): string {
    if (!name) return 'EM';
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .substring(0, 2)
      .toUpperCase();
  }
}
