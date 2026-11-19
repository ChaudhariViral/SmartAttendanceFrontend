import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Api } from '../../services/api';

@Component({
  selector: 'app-employees',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './employees.html',
  styleUrl: './employees.css',
})
export class Employees implements OnInit {
  employees: any[] = [];
  filteredEmployees: any[] = [];
  searchTerm: string = '';
  selectedDepartment: string = 'All';
  departments: string[] = ['All', 'Engineering', 'Human Resources', 'Marketing', 'Sales', 'Finance', 'Operations', 'Design'];

  viewMode: 'table' | 'cards' = 'table';
  showModal: boolean = false;
  isEditMode: boolean = false;
  currentEmployeeId: number | null = null;

  employeeForm = {
    fullname: '',
    email: '',
    phone: '',
    department: 'Engineering',
    faceImage: '',
    faceDescriptor: null as any
  };

  alertMessage: string | null = null;
  alertType: 'success' | 'danger' = 'success';

  constructor(
    private api: Api,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.getEmployees();
  }

  getEmployees() {
    this.api.getEmployees().subscribe({
      next: (res: any) => {
        this.employees = Array.isArray(res) ? res : [];
        this.applyFilters();
      },
      error: (err) => {
        this.showAlert('Failed to load employees: ' + (err.message || 'Server error'), 'danger');
      }
    });
  }

  applyFilters() {
    this.filteredEmployees = this.employees.filter(emp => {
      const matchesSearch =
        !this.searchTerm ||
        (emp.fullname && emp.fullname.toLowerCase().includes(this.searchTerm.toLowerCase())) ||
        (emp.email && emp.email.toLowerCase().includes(this.searchTerm.toLowerCase())) ||
        (emp.phone && emp.phone.includes(this.searchTerm)) ||
        (emp.employeeId && emp.employeeId.toString().includes(this.searchTerm));

      const matchesDept =
        this.selectedDepartment === 'All' ||
        (emp.department && emp.department.toLowerCase() === this.selectedDepartment.toLowerCase());

      return matchesSearch && matchesDept;
    });
  }

  openAddModal() {
    this.isEditMode = false;
    this.currentEmployeeId = null;
    this.employeeForm = {
      fullname: '',
      email: '',
      phone: '',
      department: 'Engineering',
      faceImage: '',
      faceDescriptor: null
    };
    this.showModal = true;
  }

  openEditModal(emp: any) {
    this.isEditMode = true;
    this.currentEmployeeId = emp.employeeId;
    this.employeeForm = {
      fullname: emp.fullname || '',
      email: emp.email || '',
      phone: emp.phone || '',
      department: emp.department || 'Engineering',
      faceImage: emp.faceImage || '',
      faceDescriptor: emp.faceDescriptor || null
    };
    this.showModal = true;
  }

  closeModal() {
    this.showModal = false;
  }

  saveEmployee() {
    if (!this.employeeForm.fullname.trim() || !this.employeeForm.email.trim()) {
      this.showAlert('Please provide both employee name and email.', 'danger');
      return;
    }

    if (this.isEditMode && this.currentEmployeeId) {
      this.api.updateEmployee(this.currentEmployeeId, this.employeeForm).subscribe({
        next: () => {
          this.showAlert('Employee updated successfully.', 'success');
          this.closeModal();
          this.getEmployees();
        },
        error: (err) => {
          this.showAlert('Failed to update employee: ' + (err.message || 'Server error'), 'danger');
        }
      });
    } else {
      this.api.addEmployee(this.employeeForm).subscribe({
        next: () => {
          this.showAlert('Employee added successfully.', 'success');
          this.closeModal();
          this.getEmployees();
        },
        error: (err) => {
          this.showAlert('Failed to add employee: ' + (err.message || 'Server error'), 'danger');
        }
      });
    }
  }

  deleteEmployee(id: number, name: string) {
    if (confirm(`Are you sure you want to delete employee "${name}"? This action cannot be undone.`)) {
      this.api.deleteEmployee(id).subscribe({
        next: () => {
          this.showAlert(`Employee "${name}" has been deleted.`, 'success');
          this.getEmployees();
        },
        error: (err) => {
          this.showAlert('Failed to delete employee: ' + (err.message || 'Server error'), 'danger');
        }
      });
    }
  }

  navigateToFaceEnroll(employeeId: number) {
    this.router.navigate(['/face-registration'], { queryParams: { employeeId } });
  }

  showAlert(message: string, type: 'success' | 'danger') {
    this.alertMessage = message;
    this.alertType = type;
    setTimeout(() => {
      this.alertMessage = null;
    }, 4000);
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
