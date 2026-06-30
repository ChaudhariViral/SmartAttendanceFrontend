import { Routes } from '@angular/router';
import { Dashboard } from './pages/dashboard/dashboard';
import { Employees } from './pages/employees/employees';
import { Attendance } from './pages/attendance/attendance';
import { Reports } from './pages/reports/reports';
import { FaceRecognitionComponent } from './pages/face-recognition/face-recognition';

export const routes: Routes = [
    {
        path:'',
        component: Dashboard
    },
    {
        path: 'employees',
        component: Employees
    },
    {
        path: 'attendance',
        component: Attendance
    },
    {
        path: 'reports',
        component: Reports
    },
    {
        path: 'face-recognition',
        component: FaceRecognitionComponent
    }
];
