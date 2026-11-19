import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})

export class Api {

  baseUrl = 'https://localhost:7081/api';

  constructor(private http: HttpClient) { }

  getEmployees() {
    return this.http.get(`${this.baseUrl}/Employee`);
  }

  getEmployeeById(id: number) {
    return this.http.get(`${this.baseUrl}/Employee/${id}`);
  }

  addEmployee(data: any) {
    return this.http.post(`${this.baseUrl}/Employee`, data);
  }

  updateEmployee(id: number, data: any) {
    return this.http.put(`${this.baseUrl}/Employee/${id}`, data);
  }

  deleteEmployee(id: number) {
    return this.http.delete(`${this.baseUrl}/Employee/${id}`);
  }

  registerFace(data: any){
    return this.http.post(`${this.baseUrl}/FaceRecognition/RegisterFace`,data);
  }

  getRegisteredEmployees(){
    return this.http.get(
      `${this.baseUrl}/FaceRecognition/RegisteredEmployees`
    );
  }

  markAttendance(data:any){
    return this.http.post(
      `${this.baseUrl}/Attendance/MarkAttendance`,
      data
    );
  }

  getAttendance(){
    return this.http.get(
      `${this.baseUrl}/Attendance/GetAttendance`
    );
  }

  getDashboardSummary(){
    return this.http.get(
      `${this.baseUrl}/Dashboard/Summary`
    );
  }
}