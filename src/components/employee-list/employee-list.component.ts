/**
 * Professional Employee Dashboard
 * Author: Nayan Jyoti Baro
 */
import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Subject, takeUntil, combineLatest, map, BehaviorSubject } from 'rxjs';
import { EmployeeService } from '../../services/employee.service';
import { ThemeService } from '../../services/theme.service';
import { Employee, Department } from '../../models/employee.model';

@Component({
  selector: 'app-employee-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="container-fluid">
      <!-- Professional Header Section -->
      <div class="header-section">
        <div class="container-fluid">
          <div class="d-flex justify-content-between align-items-center">
            <div>
              <h1 class="header-title">Employee Dashboard</h1>
              <p class="header-subtitle">Manage your team members with ease</p>
            </div>
            <div class="d-flex gap-3">
              <button 
                class="btn btn-outline-secondary"
                (click)="toggleTheme()"
                title="Toggle theme">
                <i class="fas" [class.fa-moon]="!(isDarkMode$ | async)" [class.fa-sun]="isDarkMode$ | async"></i>
              </button>
              <button 
                class="btn btn-success"
                (click)="addEmployee()">
                <i class="fas fa-plus me-2"></i>Add Employee
              </button>
              <button 
                class="btn btn-outline-primary"
                (click)="exportCSV()"
                [disabled]="(filteredEmployees$ | async)?.length === 0">
                <i class="fas fa-download me-2"></i>Export CSV
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Shared empty state template accessible to all views -->
      <ng-template #noEmployees>
        <div class="empty-state">
          <i class="fas fa-users empty-state-icon"></i>
          <h5 class="empty-state-title">No employees found</h5>
          <p class="empty-state-description">
            <span *ngIf="searchTerm || selectedDepartment; else noEmployeesAtAll">
              Try adjusting your search or filter criteria.
            </span>
            <ng-template #noEmployeesAtAll>
              Get started by adding your first employee.
            </ng-template>
          </p>
          <button class="btn btn-primary" (click)="addEmployee()">
            <i class="fas fa-plus me-2"></i>Add First Employee
          </button>
        </div>
      </ng-template>

      <!-- Stats Cards (based on current filters) -->
      <div class="container-fluid mb-4">
        <div class="row g-3" *ngIf="(departmentStats$ | async) as stats">
          <div class="col-12 col-md-3">
            <div class="card stat-card">
              <div class="card-body d-flex align-items-center justify-content-between">
                <div>
                  <div class="stat-label">Total Employees</div>
                  <div class="stat-value">{{ (filteredEmployees$ | async)?.length || 0 }}</div>
                </div>
                <i class="fas fa-users stat-icon text-primary"></i>
              </div>
            </div>
          </div>
          <div class="col-6 col-md-2" *ngFor="let s of stats">
            <div class="card stat-card">
              <div class="card-body d-flex align-items-center justify-content-between">
                <div>
                  <div class="stat-label">{{ s.department }}</div>
                  <div class="stat-value">{{ s.count }}</div>
                </div>
                <i class="fas stat-icon" [ngClass]="s.iconClass"></i>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Professional Filters Section -->
      <div class="container-fluid">
        <div class="filter-card">
          <div class="card-body">
            <div class="row g-4">
              <div class="col-md-6">
                <label class="form-label">
                  <i class="fas fa-search me-2"></i>Search by Name or Email
                </label>
                <div class="input-group">
                  <span class="input-group-text">
                    <i class="fas fa-search"></i>
                  </span>
                  <input 
                    type="text" 
                    class="form-control" 
                    placeholder="Search employees..."
                    [(ngModel)]="searchTerm"
                    (input)="onSearchChange()">
                </div>
              </div>
              <div class="col-md-3">
                <label class="form-label">
                  <i class="fas fa-building me-2"></i>Department
                </label>
                <select 
                  class="form-select" 
                  [(ngModel)]="selectedDepartment"
                  (change)="onFilterChange()">
                  <option value="">All Departments</option>
                  <option *ngFor="let dept of departments" [value]="dept">{{dept}}</option>
                </select>
              </div>
              <div class="col-md-3">
                <label class="form-label">
                  <i class="fas fa-sort me-2"></i>Sort by
                </label>
                <select 
                  class="form-select" 
                  [(ngModel)]="sortBy"
                  (change)="onSortChange()">
                  <option value="name">Name (A-Z)</option>
                  <option value="name-desc">Name (Z-A)</option>
                  <option value="date">Date (Oldest)</option>
                  <option value="date-desc">Date (Newest)</option>
                </select>
              </div>
              <div class="col-12 d-flex justify-content-end">
                <div class="btn-group" role="group" aria-label="View toggle">
                  <button type="button" class="btn" [class.btn-primary]="viewMode==='list'" [class.btn-outline-primary]="viewMode!=='list'" (click)="setViewMode('list')">
                    <i class="fas fa-list me-2"></i>List
                  </button>
                  <button type="button" class="btn" [class.btn-primary]="viewMode==='cards'" [class.btn-outline-primary]="viewMode!=='cards'" (click)="setViewMode('cards')">
                    <i class="fas fa-th-large me-2"></i>Cards
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Professional Employee List -->
      <div class="container-fluid">
        <div class="table-card">
          <div class="table-header">
            <h5 class="table-title">
              <i class="fas fa-users me-2"></i>Employees
              <span class="employee-count">{{(filteredEmployees$ | async)?.length || 0}}</span>
            </h5>
          </div>
          <div class="table-responsive" *ngIf="viewMode==='list'">
            <table class="table table-hover mb-0" *ngIf="(filteredEmployees$ | async)?.length; else noEmployees">
              <thead>
                <tr>
                  <th scope="col" class="sortable" (click)="setSortBy('name')">
                    <i class="fas fa-user me-2"></i>Name
                    <i class="fas fa-sort ms-1" 
                       [class.fa-sort-up]="sortBy === 'name'"
                       [class.fa-sort-down]="sortBy === 'name-desc'"></i>
                  </th>
                  <th scope="col">
                    <i class="fas fa-envelope me-2"></i>Email
                  </th>
                  <th scope="col">
                    <i class="fas fa-building me-2"></i>Department
                  </th>
                  <th scope="col" class="sortable" (click)="setSortBy('date')">
                    <i class="fas fa-calendar me-2"></i>Date of Joining
                    <i class="fas fa-sort ms-1"
                       [class.fa-sort-up]="sortBy === 'date'"
                       [class.fa-sort-down]="sortBy === 'date-desc'"></i>
                  </th>
                  <th scope="col" class="text-center">
                    <i class="fas fa-cog me-2"></i>Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let employee of filteredEmployees$ | async; trackBy: trackByEmployeeId" 
                    class="employee-row">
                  <td>
                    <div class="d-flex align-items-center">
                      <div class="avatar me-3">
                        {{getInitials(employee.name)}}
                      </div>
                      <span class="employee-name">{{employee.name}}</span>
                    </div>
                  </td>
                  <td>
                    <a [href]="'mailto:' + employee.email" class="employee-email">
                      {{employee.email}}
                    </a>
                  </td>
                  <td>
                    <span class="badge" [class]="getDepartmentBadgeClass(employee.department)">
                      {{employee.department}}
                    </span>
                  </td>
                  <td>{{employee.dateOfJoining | date:'mediumDate'}}</td>
                  <td class="text-center">
                    <div class="btn-group" role="group">
                      <button 
                        class="btn btn-sm btn-outline-primary"
                        (click)="editEmployee(employee.id)"
                        title="Edit employee">
                        <i class="fas fa-edit"></i>
                      </button>
                      <button 
                        class="btn btn-sm btn-outline-danger"
                        (click)="deleteEmployee(employee)"
                        title="Delete employee">
                        <i class="fas fa-trash"></i>
                      </button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
            
            
          </div>
          <div *ngIf="viewMode==='cards'" class="p-3">
            <div class="row g-3" *ngIf="(filteredEmployees$ | async) as list; else noEmployees">
              <div class="col-12 col-sm-6 col-lg-4 col-xl-3" *ngFor="let employee of list; trackBy: trackByEmployeeId">
                <div class="card h-100 employee-card">
                  <div class="card-body d-flex flex-column">
                    <div class="d-flex align-items-center mb-3">
                      <div class="avatar me-3">{{getInitials(employee.name)}}</div>
                      <div>
                        <div class="employee-name">{{employee.name}}</div>
                        <a [href]="'mailto:' + employee.email" class="employee-email">{{employee.email}}</a>
                      </div>
                    </div>
                    <div class="d-flex align-items-center justify-content-between mt-auto">
                      <span class="badge" [class]="getDepartmentBadgeClass(employee.department)">{{employee.department}}</span>
                      <small class="text-muted">{{employee.dateOfJoining | date:'mediumDate'}}</small>
                    </div>
                  </div>
                  <div class="card-footer bg-transparent border-top-0 pt-0">
                    <div class="btn-group w-100">
                      <button class="btn btn-sm btn-outline-primary" (click)="editEmployee(employee.id)"><i class="fas fa-edit me-1"></i>Edit</button>
                      <button class="btn btn-sm btn-outline-danger" (click)="deleteEmployee(employee)"><i class="fas fa-trash me-1"></i>Delete</button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .sortable {
      cursor: pointer;
      user-select: none;
      position: relative;
      transition: all var(--transition);
    }
    
    .sortable:hover {
      background-color: var(--bg-tertiary);
      color: var(--text-primary);
    }
    
    .sortable i {
      opacity: 0.5;
      transition: opacity var(--transition);
    }
    
    .sortable:hover i {
      opacity: 1;
    }
    
    .avatar {
      width: 40px;
      height: 40px;
      border-radius: 50%;
      background: linear-gradient(135deg, var(--primary-color) 0%, var(--info-color) 100%);
      display: flex;
      align-items: center;
      justify-content: center;
      color: var(--text-inverse);
      font-weight: 600;
      font-size: 0.875rem;
      letter-spacing: 0.025em;
      box-shadow: var(--shadow-sm);
      transition: all var(--transition);
    }
    
    .avatar:hover {
      transform: scale(1.05);
      box-shadow: var(--shadow);
    }
    
    .employee-row {
      transition: all var(--transition);
      border-left: 3px solid transparent;
    }
    
    .employee-row:hover {
      background-color: var(--bg-tertiary) !important;
      border-left-color: var(--primary-color);
      transform: translateX(2px);
    }
    
    .employee-name {
      font-weight: 600;
      color: var(--text-primary);
      transition: color var(--transition);
    }
    
    .employee-email {
      color: var(--text-secondary);
      text-decoration: none;
      transition: color var(--transition);
    }
    
    .employee-email:hover {
      color: var(--primary-color);
    }
    
    .btn-group .btn {
      border-radius: var(--radius) !important;
      margin: 0 1px;
      transition: all var(--transition);
    }
    
    .btn-group .btn:hover {
      transform: translateY(-1px);
    }
    
    .btn-outline-primary {
      border-color: var(--primary-color);
      color: var(--primary-color);
    }
    
    .btn-outline-primary:hover {
      background-color: var(--primary-color);
      border-color: var(--primary-color);
      color: var(--text-inverse);
    }
    
    .btn-outline-danger {
      border-color: var(--danger-color);
      color: var(--danger-color);
    }
    
    .btn-outline-danger:hover {
      background-color: var(--danger-color);
      border-color: var(--danger-color);
      color: var(--text-inverse);
    }
    
    .header-section {
      background: linear-gradient(135deg, var(--bg-primary) 0%, var(--bg-secondary) 100%);
      border-bottom: 1px solid var(--border-color);
      padding: var(--space-8) 0;
      margin-bottom: var(--space-6);
    }
    
    .header-title {
      font-size: 2rem;
      font-weight: 700;
      color: var(--text-primary);
      margin-bottom: var(--space-2);
      letter-spacing: -0.025em;
    }
    
    .header-subtitle {
      color: var(--text-secondary);
      font-size: 1rem;
      font-weight: 400;
    }
    
    .filter-card {
      background-color: var(--bg-elevated);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-xl);
      box-shadow: var(--shadow-sm);
      overflow: hidden; /* ensure rounded corners clip inner content */
      margin-bottom: var(--space-6);
    }
    
    .table-card {
      background-color: var(--bg-elevated);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-xl);
      box-shadow: var(--shadow-sm);
      overflow: hidden;
    }
    
    .table-header {
      background-color: var(--bg-primary);
      border-bottom: 1px solid var(--border-color);
      padding: var(--space-6);
    }
    
    .table-title {
      font-size: 1.125rem;
      font-weight: 600;
      color: var(--text-primary);
      margin: 0;
    }
    
    .employee-count {
      background-color: var(--primary-color);
      color: var(--text-inverse);
      font-size: 0.75rem;
      font-weight: 600;
      padding: 0.25rem 0.5rem;
      border-radius: var(--radius);
      margin-left: var(--space-2);
    }

    .stat-card .stat-label {
      font-size: 0.75rem;
      color: var(--text-secondary);
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }
    .stat-card .stat-value {
      font-size: 1.5rem;
      font-weight: 700;
      color: var(--text-primary);
      letter-spacing: -0.02em;
    }
    .stat-icon { font-size: 1.5rem; opacity: 0.9; }
    .employee-card .employee-name { font-weight: 600; }
    
    .empty-state {
      padding: var(--space-16) var(--space-8);
      text-align: center;
    }
    
    .empty-state-icon {
      font-size: 3rem;
      color: var(--text-tertiary);
      margin-bottom: var(--space-4);
    }
    
    .empty-state-title {
      font-size: 1.25rem;
      font-weight: 600;
      color: var(--text-secondary);
      margin-bottom: var(--space-2);
    }
    
    .empty-state-description {
      color: var(--text-tertiary);
      margin-bottom: var(--space-6);
    }
    
    .input-group-text {
      background-color: var(--bg-primary);
      border-color: var(--border-color);
      color: var(--text-secondary);
    }
    
    .form-control:focus {
      border-color: var(--border-focus);
      box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1);
    }
    
    .form-select:focus {
      border-color: var(--border-focus);
      box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1);
    }
  `]
})
export class EmployeeListComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  
  employees$ = this.employeeService.getEmployees();
  isDarkMode$ = this.themeService.isDarkMode$;
  viewMode: 'list' | 'cards' = 'list';
  
  // Reactive subjects for filters
  private searchTermSubject = new BehaviorSubject<string>('');
  private selectedDepartmentSubject = new BehaviorSubject<string>('');
  private sortBySubject = new BehaviorSubject<string>('name');
  
  // Properties bound to template
  searchTerm = '';
  selectedDepartment = '';
  sortBy = 'name';
  
  departments = Object.values(Department);
  
  // Build department stats from the same inputs as filteredEmployees$ to avoid init order issues
  departmentStats$ = combineLatest([
    this.employees$,
    this.searchTermSubject,
    this.selectedDepartmentSubject,
    this.sortBySubject
  ]).pipe(
    map(([employees, searchTerm, department]) => {
      let list = [...employees];
      if (searchTerm) {
        const term = searchTerm.toLowerCase();
        list = list.filter(emp => emp.name.toLowerCase().includes(term) || emp.email.toLowerCase().includes(term));
      }
      if (department) {
        list = list.filter(emp => emp.department === department);
      }
      const counts: Record<string, number> = {};
      for (const emp of list) {
        counts[emp.department] = (counts[emp.department] || 0) + 1;
      }
      const iconClassMap: Record<string, string> = {
        [Department.HR]: 'fa-building text-info',
        [Department.ENGINEERING]: 'fa-microchip text-primary',
        [Department.SALES]: 'fa-chart-line text-success',
        [Department.MARKETING]: 'fa-bullhorn text-warning'
      };
      return Object.entries(counts).map(([department, count]) => ({
        department,
        count,
        iconClass: iconClassMap[department] || 'fa-building'
      }));
    })
  );

  filteredEmployees$ = combineLatest([
    this.employees$,
    this.searchTermSubject,
    this.selectedDepartmentSubject,
    this.sortBySubject
  ]).pipe(
    map(([employees, searchTerm, department, sortBy]) => {
      let filtered = [...employees];
      
      // Apply search filter
      if (searchTerm) {
        const term = searchTerm.toLowerCase();
        filtered = filtered.filter(emp => 
          emp.name.toLowerCase().includes(term) || 
          emp.email.toLowerCase().includes(term)
        );
      }
      
      // Apply department filter
      if (department) {
        filtered = filtered.filter(emp => emp.department === department);
      }
      
      // Apply sorting
      filtered.sort((a, b) => {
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
      
      return filtered;
    }),
    takeUntil(this.destroy$)
  );

  constructor(
    private employeeService: EmployeeService,
    private themeService: ThemeService,
    private router: Router
  ) {}

  ngOnInit(): void {}

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  setViewMode(mode: 'list' | 'cards'): void {
    this.viewMode = mode;
  }

  onSearchChange(): void {
    this.searchTermSubject.next(this.searchTerm);
  }

  onFilterChange(): void {
    this.selectedDepartmentSubject.next(this.selectedDepartment);
  }

  onSortChange(): void {
    this.sortBySubject.next(this.sortBy);
  }

  setSortBy(field: string): void {
    if (this.sortBy === field) {
      this.sortBy = field + '-desc';
    } else if (this.sortBy === field + '-desc') {
      this.sortBy = field;
    } else {
      this.sortBy = field;
    }
    this.sortBySubject.next(this.sortBy);
  }

  addEmployee(): void {
    this.router.navigate(['/employee-form']);
  }

  editEmployee(id: string): void {
    this.router.navigate(['/employee-form', id]);
  }

  deleteEmployee(employee: Employee): void {
    if (confirm(`Are you sure you want to delete ${employee.name}?`)) {
      this.employeeService.deleteEmployee(employee.id);
    }
  }

  exportCSV(): void {
    const csvContent = this.employeeService.exportToCSV(this.sortBy);
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `employees_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    window.URL.revokeObjectURL(url);
  }

  toggleTheme(): void {
    this.themeService.toggleTheme();
  }

  getInitials(name: string): string {
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  }

  getDepartmentBadgeClass(department: Department): string {
    const classes = {
      [Department.HR]: 'bg-info',
      [Department.ENGINEERING]: 'bg-primary',
      [Department.SALES]: 'bg-success',
      [Department.MARKETING]: 'bg-warning'
    };
    return classes[department] || 'bg-secondary';
  }

  trackByEmployeeId(index: number, employee: Employee): string {
    return employee.id;
  }
}