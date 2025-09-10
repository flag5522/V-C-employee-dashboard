export interface Employee {
  id: string;
  name: string;
  email: string;
  department: Department;
  dateOfJoining: Date;
}

export enum Department {
  HR = 'HR',
  ENGINEERING = 'Engineering',
  SALES = 'Sales',
  MARKETING = 'Marketing'
}

export interface EmployeeFormData {
  name: string;
  email: string;
  department: Department;
  dateOfJoining: string;
}