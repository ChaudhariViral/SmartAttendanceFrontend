import { Component, OnInit } from '@angular/core';
import { email } from '@angular/forms/signals';
import { CommonModule } from '@angular/common';
import { Api } from '../../services/api';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-employees',
  imports: [CommonModule,FormsModule],
  templateUrl: './employees.html',
  styleUrl: './employees.css',
})
export class Employees implements OnInit{

  employees: any[] = [];

  employee ={
    fullname :'',
    email :'',
    phone :'',
    department :'',
    faceImage :''
  }

  constructor (private api:Api){}

  ngOnInit(): void {
    this.getEmployees();
  }

  getEmployees(){
    this.api.getEmployees().subscribe((res: any) =>{
      this.employees = res;
    });
  }

  addEmployee(){
    this.api.addEmployee(this.employee).subscribe(() =>{
      alert('employee added');

      this.getEmployees();

      this.employee ={
        fullname :'',
        email :'',
        phone :'',
        department :'',
        faceImage :''
      }
    });
  }
}
