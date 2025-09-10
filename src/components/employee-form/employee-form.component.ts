/**
 * Professional Employee Dashboard
 * Author: Nayan Jyoti Baro
 */
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { EmployeeService } from '../../services/employee.service';
import { Employee, Department } from '../../models/employee.model';

@Component({
  selector: 'app-employee-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="container py-5">
      <div class="row justify-content-center">
        <div class="col-md-8 col-lg-6">
          <div class="form-card">
            <div class="form-header">
              <div class="d-flex justify-content-between align-items-center">
                <h4 class="form-title">
                  <i class="fas" [class.fa-plus]="!isEditMode" [class.fa-edit]="isEditMode" class="me-3"></i>
                  {{isEditMode ? 'Edit Employee' : 'Add New Employee'}}
                </h4>
                <button 
                  type="button" 
                  class="btn btn-outline-secondary btn-sm"
                  (click)="goBack()">
                  <i class="fas fa-arrow-left me-2"></i>Back
                </button>
              </div>
            </div>
            
            <div class="form-body">
              <form [formGroup]="employeeForm" (ngSubmit)="onSubmit()" novalidate>
                <!-- Name Field -->
                <div class="field-group">
                  <label for="name" class="form-label">
                    <i class="fas fa-user"></i>
                    Full Name <span class="required-indicator">*</span>
                  </label>
                  <input 
                    type="text" 
                    id="name"
                    class="form-control"
                    [class.is-invalid]="isFieldInvalid('name')"
                    [class.is-valid]="isFieldValid('name')"
                    formControlName="name"
                    placeholder="Enter full name">
                  <div class="invalid-feedback" *ngIf="isFieldInvalid('name')">
                    <div *ngIf="employeeForm.get('name')?.errors?.['required']">
                      Name is required
                    </div>
                    <div *ngIf="employeeForm.get('name')?.errors?.['minlength']">
                      Name must be at least 3 characters long
                    </div>
                  </div>
                </div>

                <!-- Email Field -->
                <div class="field-group">
                  <label for="email" class="form-label">
                    <i class="fas fa-envelope"></i>
                    Email Address <span class="required-indicator">*</span>
                  </label>
                  <input 
                    type="email" 
                    id="email"
                    class="form-control"
                    [class.is-invalid]="isFieldInvalid('email')"
                    [class.is-valid]="isFieldValid('email')"
                    formControlName="email"
                    placeholder="Enter email address">
                  <div class="invalid-feedback" *ngIf="isFieldInvalid('email')">
                    <div *ngIf="employeeForm.get('email')?.errors?.['required']">
                      Email is required
                    </div>
                    <div *ngIf="employeeForm.get('email')?.errors?.['email']">
                      Please enter a valid email address
                    </div>
                  </div>
                </div>

                <!-- Department Field -->
                <div class="field-group">
                  <label for="department" class="form-label">
                    <i class="fas fa-building"></i>
                    Department <span class="required-indicator">*</span>
                  </label>
                  <select 
                    id="department"
                    class="form-select"
                    [class.is-invalid]="isFieldInvalid('department')"
                    [class.is-valid]="isFieldValid('department')"
                    formControlName="department">
                    <option value="">Select Department</option>
                    <option *ngFor="let dept of departments" [value]="dept">
                      {{dept}}
                    </option>
                  </select>
                  <div class="invalid-feedback" *ngIf="isFieldInvalid('department')">
                    Please select a department
                  </div>
                </div>

                <!-- Date of Joining Field -->
                <div class="field-group">
                  <label for="dateOfJoining" class="form-label">
                    <i class="fas fa-calendar"></i>
                    Date of Joining <span class="required-indicator">*</span>
                  </label>
                  <input 
                    type="date" 
                    id="dateOfJoining"
                    class="form-control"
                    [class.is-invalid]="isFieldInvalid('dateOfJoining')"
                    [class.is-valid]="isFieldValid('dateOfJoining')"
                    formControlName="dateOfJoining"
                    [max]="maxDate">
                  <div class="invalid-feedback" *ngIf="isFieldInvalid('dateOfJoining')">
                    <div *ngIf="employeeForm.get('dateOfJoining')?.errors?.['required']">
                      Date of joining is required
                    </div>
                    <div *ngIf="employeeForm.get('dateOfJoining')?.errors?.['futureDate']">
                      Date of joining cannot be in the future
                    </div>
                  </div>
                  <div class="form-text">
                    <i class="fas fa-info-circle"></i>
                    Date cannot be in the future
                  </div>
                </div>

                <!-- Form Actions -->
                <div class="form-actions">
                  <div class="d-flex gap-3 justify-content-end">
                    <button 
                      type="button" 
                      class="btn btn-outline-secondary"
                      (click)="goBack()">
                      <i class="fas fa-times me-2"></i>Cancel
                    </button>
                    <button 
                      type="submit" 
                      class="btn btn-primary"
                      [disabled]="employeeForm.invalid || isSubmitting">
                      <span *ngIf="isSubmitting" class="spinner-border spinner-border-sm me-2"></span>
                      <i *ngIf="!isSubmitting" class="fas" [class.fa-plus]="!isEditMode" [class.fa-save]="isEditMode" class="me-2"></i>
                      {{isEditMode ? 'Update Employee' : 'Add Employee'}}
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>

          <!-- Form Debug Info (Development Helper) -->
          <div class="form-debug" *ngIf="showFormDebug">
            <div class="form-debug-title">Form Debug Info</div>
            <div class="form-debug-content">
              <strong>Form Valid:</strong> {{employeeForm.valid}}<br>
              <strong>Form Value:</strong> {{employeeForm.value | json}}
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .form-card {
      border: 1px solid var(--border-color);
      border-radius: var(--radius-lg);
      box-shadow: var(--shadow-md);
      background-color: var(--bg-elevated);
      overflow: hidden;
    }
    
    .form-header {
      background: linear-gradient(135deg, var(--bg-primary) 0%, var(--bg-secondary) 100%);
      border-bottom: 1px solid var(--border-color);
      padding: var(--space-6);
    }
    
    .form-title {
      font-size: 1.5rem;
      font-weight: 700;
      color: var(--text-primary);
      margin: 0;
      letter-spacing: -0.025em;
    }
    
    .form-body {
      padding: var(--space-8);
    }
    
    .form-control:focus,
    .form-select:focus {
      border-color: var(--border-focus);
      box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1);
    }
    
    .form-control:hover,
    .form-select:hover {
      border-color: var(--border-hover);
    }
    
    .is-valid {
      border-color: var(--success-color);
      background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 8 8'%3e%3cpath fill='%23059669' d='m2.3 6.73.94-.94 1.89-1.89 1.89 1.89.94.94-2.83 2.83z'/%3e%3c/svg%3e");
      background-repeat: no-repeat;
      background-position: right 0.75rem center;
      background-size: 1rem 1rem;
    }
    
    .is-invalid {
      border-color: var(--danger-color);
      background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 12' width='12' height='12' fill='none' stroke='%23dc2626'%3e%3ccircle cx='6' cy='6' r='4.5'/%3e%3cpath d='m5.8 4.6 1.4 1.4 1.4-1.4'/%3e%3c/svg%3e");
      background-repeat: no-repeat;
      background-position: right 0.75rem center;
      background-size: 1rem 1rem;
    }
    
    .form-label {
      font-weight: 500;
      color: var(--text-primary);
      margin-bottom: var(--space-2);
      display: flex;
      align-items: center;
      gap: var(--space-2);
    }
    
    .form-label i {
      color: var(--text-secondary);
      width: 16px;
    }
    
    .form-text {
      font-size: 0.8125rem;
      color: var(--text-tertiary);
      margin-top: var(--space-1);
      display: flex;
      align-items: center;
      gap: var(--space-1);
    }
    
    .form-text i {
      color: var(--info-color);
    }
    
    .invalid-feedback {
      display: block;
      width: 100%;
      margin-top: var(--space-1);
      font-size: 0.8125rem;
      color: var(--danger-color);
      font-weight: 500;
    }
    
    .valid-feedback {
      display: block;
      width: 100%;
      margin-top: var(--space-1);
      font-size: 0.8125rem;
      color: var(--success-color);
      font-weight: 500;
    }
    
    .btn {
      border-radius: var(--radius);
      font-weight: 500;
      transition: all var(--transition);
    }
    
    .btn:hover {
      transform: translateY(-1px);
    }
    
    .btn:active {
      transform: translateY(0);
    }
    
    .spinner-border-sm {
      width: 1rem;
      height: 1rem;
    }
    
    .form-actions {
      padding-top: var(--space-6);
      border-top: 1px solid var(--border-color);
      margin-top: var(--space-6);
    }
    
    .field-group {
      margin-bottom: var(--space-6);
    }
    
    .field-group:last-child {
      margin-bottom: 0;
    }
    
    .required-indicator {
      color: var(--danger-color);
      font-weight: 600;
    }
    
    .form-debug {
      background-color: var(--bg-tertiary);
      border: 1px solid var(--border-color);
      border-radius: var(--radius);
      padding: var(--space-4);
      margin-top: var(--space-6);
    }
    
    .form-debug-title {
      font-size: 0.8125rem;
      font-weight: 600;
      color: var(--text-secondary);
      margin-bottom: var(--space-2);
      text-transform: uppercase;
      letter-spacing: 0.025em;
    }
    
    .form-debug-content {
      font-size: 0.8125rem;
      color: var(--text-tertiary);
      font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
    }
  `]
})
export class EmployeeFormComponent implements OnInit {
  employeeForm: FormGroup;
  isEditMode = false;
  isSubmitting = false;
  showFormDebug = false; // Set to true for development
  employeeId: string | null = null;
  departments = Object.values(Department);
  maxDate: string;

  constructor(
    private fb: FormBuilder,
    private employeeService: EmployeeService,
    private router: Router,
    private route: ActivatedRoute
  ) {
    this.maxDate = new Date().toISOString().split('T')[0];
    this.employeeForm = this.createForm();
  }

  ngOnInit(): void {
    this.employeeId = this.route.snapshot.paramMap.get('id');
    this.isEditMode = !!this.employeeId;

    if (this.isEditMode && this.employeeId) {
      this.loadEmployee(this.employeeId);
    }
  }

  private createForm(): FormGroup {
    return this.fb.group({
      name: ['', [Validators.required, Validators.minLength(3)]],
      email: ['', [Validators.required, Validators.email]],
      department: ['', Validators.required],
      dateOfJoining: ['', [Validators.required, this.futureDateValidator]]
    });
  }

  private futureDateValidator(control: any) {
    if (!control.value) return null;
    
    const selectedDate = new Date(control.value);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    return selectedDate > today ? { futureDate: true } : null;
  }

  private loadEmployee(id: string): void {
    const employee = this.employeeService.getEmployee(id);
    if (employee) {
      this.employeeForm.patchValue({
        name: employee.name,
        email: employee.email,
        department: employee.department,
        dateOfJoining: employee.dateOfJoining.toISOString().split('T')[0]
      });
    } else {
      // Employee not found, redirect to list
      this.router.navigate(['/']);
    }
  }

  onSubmit(): void {
    if (this.employeeForm.valid) {
      this.isSubmitting = true;
      
      const formValue = this.employeeForm.value;
      const employeeData = {
        name: formValue.name.trim(),
        email: formValue.email.trim().toLowerCase(),
        department: formValue.department,
        dateOfJoining: new Date(formValue.dateOfJoining)
      };

      // Simulate API delay
      setTimeout(() => {
        try {
          if (this.isEditMode && this.employeeId) {
            this.employeeService.updateEmployee(this.employeeId, employeeData);
          } else {
            this.employeeService.addEmployee(employeeData);
          }
          
          this.router.navigate(['/']);
        } catch (error) {
          console.error('Error saving employee:', error);
          // In a real app, show error message to user
        } finally {
          this.isSubmitting = false;
        }
      }, 500);
    } else {
      // Mark all fields as touched to show validation errors
      Object.keys(this.employeeForm.controls).forEach(key => {
        this.employeeForm.get(key)?.markAsTouched();
      });
    }
  }

  goBack(): void {
    this.router.navigate(['/']);
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.employeeForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  isFieldValid(fieldName: string): boolean {
    const field = this.employeeForm.get(fieldName);
    return !!(field && field.valid && (field.dirty || field.touched));
  }
}