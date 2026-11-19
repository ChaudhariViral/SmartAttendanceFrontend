import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Api } from '../../services/api';

interface DepartmentStat {
  name: string;
  totalEmployees: number;
  presentCount: number;
  percentage: number;
}

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './reports.html',
  styleUrl: './reports.css',
})
export class Reports implements OnInit {
  attendanceRecords: any[] = [];
  employees: any[] = [];
  filteredRecords: any[] = [];

  dateRangeFilter: 'today' | '7days' | '30days' | 'all' = '7days';
  selectedDepartment: string = 'All';
  departments: string[] = ['All', 'Engineering', 'Human Resources', 'Marketing', 'Sales', 'Finance', 'Operations', 'Design'];

  departmentStats: DepartmentStat[] = [];
  topEmployees: { name: string; department: string; count: number }[] = [];

  totalPunches: number = 0;
  uniqueAttendees: number = 0;
  overallCompliance: number = 0;

  constructor(private api: Api) {}

  ngOnInit(): void {
    this.loadData();
  }

  loadData() {
    this.api.getEmployees().subscribe({
      next: (emps: any) => {
        this.employees = Array.isArray(emps) ? emps : [];

        this.api.getAttendance().subscribe({
          next: (records: any) => {
            this.attendanceRecords = Array.isArray(records) ? records : [];
            this.processAnalytics();
          },
          error: (err) => console.error('Error fetching attendance records:', err),
        });
      },
      error: (err) => console.error('Error fetching employees:', err),
    });
  }

  processAnalytics() {
    const now = new Date();
    const todayStr = now.toISOString().split('T')[0];

    // 1. Filter records by selected date range
    let rangeStartDate: Date | null = null;
    if (this.dateRangeFilter === 'today') {
      rangeStartDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    } else if (this.dateRangeFilter === '7days') {
      rangeStartDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    } else if (this.dateRangeFilter === '30days') {
      rangeStartDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    }

    this.filteredRecords = this.attendanceRecords.filter((record) => {
      const recordDate = new Date(record.date);
      const inDateRange = !rangeStartDate || recordDate >= rangeStartDate;

      // Find employee to check department
      const emp = this.employees.find(
        (e) => e.fullname?.toLowerCase() === record.employeeName?.toLowerCase()
      );
      const matchesDept =
        this.selectedDepartment === 'All' ||
        (emp && emp.department?.toLowerCase() === this.selectedDepartment.toLowerCase());

      return inDateRange && matchesDept;
    });

    // 2. Summary stats
    this.totalPunches = this.filteredRecords.length;
    const attendeeSet = new Set(this.filteredRecords.map((r) => r.employeeName));
    this.uniqueAttendees = attendeeSet.size;

    const totalStaff = this.employees.length;
    this.overallCompliance =
      totalStaff > 0 ? Math.min(100, Math.round((this.uniqueAttendees / totalStaff) * 100)) : 0;

    // 3. Department-wise breakdown
    const deptMap = new Map<string, { total: number; present: Set<string> }>();
    this.employees.forEach((emp) => {
      const dept = emp.department || 'General';
      if (!deptMap.has(dept)) {
        deptMap.set(dept, { total: 0, present: new Set() });
      }
      deptMap.get(dept)!.total += 1;
    });

    this.filteredRecords.forEach((rec) => {
      const emp = this.employees.find(
        (e) => e.fullname?.toLowerCase() === rec.employeeName?.toLowerCase()
      );
      const dept = emp?.department || 'General';
      if (deptMap.has(dept)) {
        deptMap.get(dept)!.present.add(rec.employeeName);
      }
    });

    this.departmentStats = Array.from(deptMap.entries()).map(([name, data]) => {
      const presentCount = data.present.size;
      const percentage =
        data.total > 0 ? Math.round((presentCount / data.total) * 100) : 0;
      return {
        name,
        totalEmployees: data.total,
        presentCount,
        percentage,
      };
    });

    // 4. Top active attendees
    const freqMap = new Map<string, number>();
    this.filteredRecords.forEach((r) => {
      freqMap.set(r.employeeName, (freqMap.get(r.employeeName) || 0) + 1);
    });

    this.topEmployees = Array.from(freqMap.entries())
      .map(([name, count]) => {
        const emp = this.employees.find(
          (e) => e.fullname?.toLowerCase() === name.toLowerCase()
        );
        return {
          name,
          department: emp?.department || 'General',
          count,
        };
      })
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
  }

  setFilter(range: 'today' | '7days' | '30days' | 'all') {
    this.dateRangeFilter = range;
    this.processAnalytics();
  }

  exportCSV() {
    if (this.filteredRecords.length === 0) {
      alert('No data available for export.');
      return;
    }

    const headers = ['Record ID', 'Employee Name', 'Department', 'Date', 'Time', 'Status'];
    const rows = this.filteredRecords.map((r) => {
      const emp = this.employees.find(
        (e) => e.fullname?.toLowerCase() === r.employeeName?.toLowerCase()
      );
      return [
        r.attendanceId,
        `"${(r.employeeName || '').replace(/"/g, '""')}"`,
        `"${(emp?.department || 'General').replace(/"/g, '""')}"`,
        new Date(r.date).toLocaleDateString(),
        new Date(r.date).toLocaleTimeString(),
        r.status || 'Present',
      ];
    });

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Attendance_Analytics_Report_${this.dateRangeFilter}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  printReport() {
    window.print();
  }
}
