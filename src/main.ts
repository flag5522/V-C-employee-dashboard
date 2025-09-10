import { Component } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { EmployeeListComponent } from './components/employee-list/employee-list.component';
import { EmployeeFormComponent } from './components/employee-form/employee-form.component';

const routes = [
  { path: '', component: EmployeeListComponent },
  { path: 'employee-form', component: EmployeeFormComponent },
  { path: 'employee-form/:id', component: EmployeeFormComponent },
  { path: '**', redirectTo: '' }
];

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet],
  template: `
    <div class="app-container">
      <router-outlet></router-outlet>
    </div>
  `,
  styles: [`
    .app-container {
      min-height: 100vh;
      background-color: var(--bg-secondary);
      transition: background-color var(--transition-slow);
    }
    
    :host {
      display: block;
      width: 100%;
    }
    
    /* Professional loading states */
    .loading-overlay {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background-color: rgba(255, 255, 255, 0.8);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 9999;
      backdrop-filter: blur(4px);
    }
    
    .loading-spinner {
      width: 3rem;
      height: 3rem;
      border: 0.25rem solid var(--border-color);
      border-top: 0.25rem solid var(--primary-color);
      border-radius: 50%;
      animation: spin 1s linear infinite;
    }
    
    @keyframes spin {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }
    
    /* Smooth page transitions */
    router-outlet + * {
      animation: fadeIn var(--transition-slow) ease-out;
    }
    
    /* Professional focus indicators */
    *:focus {
      outline: none;
    }
    
    *:focus-visible {
      outline: 2px solid var(--primary-color);
      outline-offset: 2px;
    }
  `]
})
export class App {}

bootstrapApplication(App, {
  providers: [
    provideRouter(routes)
  ]
});

// Author Watermark: Nayan Jyoti Baro
try {
  const banner = `\n%cProfessional Employee Dashboard%c — Crafted by %cNayan Jyoti Baro%c`;
  console.log(
    banner,
    'background:#2563eb;color:#fff;padding:2px 6px;border-radius:4px;',
    'color:inherit;',
    'color:#2563eb;font-weight:700;',
    'color:inherit;'
  );
} catch {}