import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Api } from '../../services/api';

@Component({
  selector: 'app-attendance',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './attendance.html',
  styleUrl: './attendance.css',
})
export class Attendance implements OnInit {
  attendanceList: any[] = [];
  filteredList: any[] = [];

  searchTerm: string = '';
  dateFilter: string = 'all'; // 'all', 'today', 'custom'
  customDate: string = '';

  todayCount: number = 0;
  totalLogsCount: number = 0;

  constructor(private api: Api) {}

  ngOnInit(): void {
    this.loadAttendance();
  }

  loadAttendance() {
    this.api.getAttendance().subscribe({
      next: (res: any) => {
        this.attendanceList = Array.isArray(res) ? res : [];
        this.totalLogsCount = this.attendanceList.length;
        this.calculateTodayCount();
        this.applyFilters();
      },
      error: (err) => console.error('Error fetching attendance:', err),
    });
  }

  calculateTodayCount() {
    const todayStr = new Date().toISOString().split('T')[0];
    this.todayCount = this.attendanceList.filter((item) => {
      if (!item.date) return false;
      return item.date.startsWith(todayStr);
    }).length;
  }

  applyFilters() {
    const todayStr = new Date().toISOString().split('T')[0];

    this.filteredList = this.attendanceList.filter((item) => {
      // Search term filter
      const matchesSearch =
        !this.searchTerm ||
        (item.employeeName &&
          item.employeeName.toLowerCase().includes(this.searchTerm.toLowerCase())) ||
        (item.status &&
          item.status.toLowerCase().includes(this.searchTerm.toLowerCase()));

      // Date filter
      let matchesDate = true;
      if (this.dateFilter === 'today') {
        matchesDate = item.date && item.date.startsWith(todayStr);
      } else if (this.dateFilter === 'custom' && this.customDate) {
        matchesDate = item.date && item.date.startsWith(this.customDate);
      }

      return matchesSearch && matchesDate;
    });
  }

  exportToCSV() {
    if (this.filteredList.length === 0) {
      alert('No attendance data available to export.');
      return;
    }

    const headers = ['Attendance ID', 'Employee Name', 'Date', 'Time', 'Status'];
    const rows = this.filteredList.map((item) => [
      item.attendanceId || '',
      `"${(item.employeeName || '').replace(/"/g, '""')}"`,
      new Date(item.date).toLocaleDateString(),
      new Date(item.date).toLocaleTimeString(),
      item.status || 'Present',
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute(
      'download',
      `Attendance_Log_${new Date().toISOString().split('T')[0]}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  getInitials(name: string): string {
    if (!name) return 'EM';
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .substring(0, 2)
      .toUpperCase();
  }
}
