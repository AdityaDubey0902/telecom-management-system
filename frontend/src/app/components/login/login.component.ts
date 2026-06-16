import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="auth-card card">
      <div class="auth-header">
        <span class="logo-badge">▲</span>
        <h2>AURA Telecom</h2>
        <p>Manage your account statement, data, plans, and payments</p>
      </div>

      <div *ngIf="errorMessage" class="error-banner">
        <span>⚠️</span> {{ errorMessage }}
      </div>

      <form (ngSubmit)="onLogin()">
        <div class="form-group">
          <label class="form-label">Username</label>
          <input 
            type="text" 
            [(ngModel)]="username" 
            name="username" 
            class="form-control" 
            placeholder="Enter your username" 
            required>
        </div>

        <div class="form-group">
          <label class="form-label">Password</label>
          <input 
            type="password" 
            [(ngModel)]="password" 
            name="password" 
            class="form-control" 
            placeholder="Enter your password" 
            required>
        </div>

        <button type="submit" [disabled]="loading" class="btn btn-primary auth-submit-btn">
          {{ loading ? 'Signing in...' : 'Sign In' }}
        </button>
      </form>

      <div class="auth-links">
        <a routerLink="/forgot-password" class="auth-link">Forgot Password?</a>
        <span class="divider">|</span>
        <a routerLink="/register" class="auth-link">Create Account</a>
      </div>
    </div>
  `,
  styles: [`
    .auth-card {
      width: 100%;
      max-width: 440px;
      padding: 2.5rem;
    }
    .auth-header {
      text-align: center;
      margin-bottom: 2rem;
    }
    .logo-badge {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 44px;
      height: 44px;
      background: linear-gradient(135deg, var(--color-primary), var(--color-secondary));
      color: #0b0f19;
      font-size: 1.5rem;
      font-weight: 800;
      border-radius: var(--radius-sm);
      margin-bottom: 1rem;
      box-shadow: 0 4px 15px rgba(56, 189, 248, 0.3);
    }
    .auth-header h2 {
      font-family: var(--font-heading);
      font-size: 1.75rem;
      font-weight: 800;
      margin-bottom: 0.5rem;
    }
    .auth-header p {
      color: var(--text-secondary);
      font-size: 0.88rem;
      line-height: 1.4;
    }
    .error-banner {
      background-color: rgba(239, 68, 68, 0.1);
      border: 1px solid rgba(239, 68, 68, 0.2);
      color: var(--color-error);
      padding: 0.75rem 1rem;
      border-radius: var(--radius-md);
      font-size: 0.88rem;
      margin-bottom: 1.5rem;
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }
    .auth-submit-btn {
      width: 100%;
      margin-top: 0.5rem;
      padding: 0.85rem;
    }
    .auth-links {
      display: flex;
      justify-content: center;
      align-items: center;
      margin-top: 1.75rem;
      font-size: 0.88rem;
    }
    .auth-link {
      color: var(--color-primary);
      text-decoration: none;
      transition: opacity 0.2s;
    }
    .auth-link:hover {
      text-decoration: underline;
    }
    .divider {
      color: var(--text-muted);
      margin: 0 0.75rem;
    }
  `]
})
export class LoginComponent {
  username = '';
  password = '';
  loading = false;
  errorMessage = '';

  private apiService = inject(ApiService);
  private router = inject(Router);

  onLogin(): void {
    if (!this.username || !this.password) {
      this.errorMessage = 'Please enter both username and password';
      return;
    }

    this.loading = true;
    this.errorMessage = '';

    this.apiService.login({ username: this.username, password: this.password }).subscribe({
      next: (res) => {
        this.loading = false;
        this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        this.loading = false;
        this.errorMessage = err.error || 'Invalid credentials. Please try again.';
      }
    });
  }
}
