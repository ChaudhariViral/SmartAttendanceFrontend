import { Injectable } from '@angular/core';

import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})

export class Api {

  baseUrl = 'https://localhost:7168/api';

  constructor(private http: HttpClient) { }

  getEmployees() {
    return this.http.get(`${this.baseUrl}/Employee`);
  }

  addEmployee(data: any) {
    return this.http.post(`${this.baseUrl}/Employee`, data);
  }

}