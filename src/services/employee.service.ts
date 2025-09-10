/**
 * Professional Employee Dashboard
 * Author: Nayan Jyoti Baro
 */
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Employee, Department } from '../models/employee.model';

@Injectable({
  providedIn: 'root'
})
export class EmployeeService {
  private readonly STORAGE_KEY = 'employees';
  private employeesSubject = new BehaviorSubject<Employee[]>([]);
  public employees$ = this.employeesSubject.asObservable();

  constructor() {
    this.loadEmployees();
  }

  private loadEmployees(): void {
    const stored = localStorage.getItem(this.STORAGE_KEY);
    if (stored) {
      const employees = JSON.parse(stored).map((emp: any) => ({
        ...emp,
        dateOfJoining: new Date(emp.dateOfJoining)
      }));
      this.employeesSubject.next(employees);
    } else {
      // Initialize with sample data
      const sampleEmployees: Employee[] = [
        {
          id: '1',
          name: 'John Doe',
          email: 'john.doe@company.com',
          department: Department.ENGINEERING,
          dateOfJoining: new Date('2023-01-15')
        },
        {
          id: '2',
          name: 'Jane Smith',
          email: 'jane.smith@company.com',
          department: Department.HR,
          dateOfJoining: new Date('2023-03-20')
        },
        {
          id: '3',
          name: 'Mike Johnson',
          email: 'mike.johnson@company.com',
          department: Department.SALES,
          dateOfJoining: new Date('2023-02-10')
        }
      ];
      this.saveEmployees(sampleEmployees);
    }
  }

  private formatDateMDY(date: Date): string {
    const month = date.getMonth() + 1;
    const day = date.getDate();
    const year = date.getFullYear();
    return `${month}/${day}/${year}`;
  }

  private csvEscape(value: string): string {
    if (/[",\n]/.test(value)) {
      return '"' + value.replace(/"/g, '""') + '"';
    }
    return value;
  }

  private saveEmployees(employees: Employee[]): void {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(employees));
    this.employeesSubject.next(employees);
  }

  getEmployees(): Observable<Employee[]> {
    return this.employees$;
  }

  getEmployee(id: string): Employee | undefined {
    return this.employeesSubject.value.find(emp => emp.id === id);
  }

  addEmployee(employee: Omit<Employee, 'id'>): void {
    const employees = this.employeesSubject.value;
    const newEmployee: Employee = {
      ...employee,
      id: this.generateId()
    };
    this.saveEmployees([...employees, newEmployee]);
  }

  updateEmployee(id: string, employee: Omit<Employee, 'id'>): void {
    const employees = this.employeesSubject.value;
    const index = employees.findIndex(emp => emp.id === id);
    if (index !== -1) {
      employees[index] = { ...employee, id };
      this.saveEmployees([...employees]);
    }
  }

  deleteEmployee(id: string): void {
    const employees = this.employeesSubject.value;
    const filtered = employees.filter(emp => emp.id !== id);
    this.saveEmployees(filtered);
  }

  private generateId(): string {
    return Date.now().toString() + Math.random().toString(36).substr(2, 9);
  }

  exportToCSV(sortBy: string = 'name'): string {
    const employees = [...this.employeesSubject.value];
    // Apply sorting consistent with UI options
    employees.sort((a, b) => {
      switch (sortBy) {
        case 'name':
          return a.name.localeCompare(b.name);
        case 'name-desc':
          return b.name.localeCompare(a.name);
        case 'date':
          return a.dateOfJoining.getTime() - b.dateOfJoining.getTime();
        case 'date-desc':
          return b.dateOfJoining.getTime() - a.dateOfJoining.getTime();
        default:
          return 0;
      }
    });
    const headers = ['Name', 'Email', 'Department', 'Date of Joining'];
    const csvContent = [
      headers.join(','),
      ...employees.map(emp => {
        const name = this.csvEscape(emp.name);
        const email = this.csvEscape(emp.email);
        const department = this.csvEscape(String(emp.department));
        // Force Excel to treat date as text to avoid ##### in narrow columns
        const dateText = '="' + this.formatDateMDY(emp.dateOfJoining) + '"';
        return [name, email, department, dateText].join(',');
      })
    ].join('\n');
    
    return csvContent;
  }
}