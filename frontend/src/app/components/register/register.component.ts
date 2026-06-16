import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="auth-card card">
      <div class="auth-header">
        <span class="logo-badge">▲</span>
        <h2>Create Account</h2>
        <p>Sign up to manage your telecom dashboard and statement downloads</p>
      </div>

      <div *ngIf="errorMessage" class="error-banner">
        <span>⚠️</span> {{ errorMessage }}
      </div>
      
      <div *ngIf="successMessage" class="success-banner">
        <span>✅</span> {{ successMessage }}
      </div>

      <form (ngSubmit)="onRegister()">
        <div class="grid-2">
          <div class="form-group">
            <label class="form-label">First Name</label>
            <input type="text" [(ngModel)]="firstName" name="firstName" class="form-control" required>
          </div>
          <div class="form-group">
            <label class="form-label">Last Name</label>
            <input type="text" [(ngModel)]="lastName" name="lastName" class="form-control" required>
          </div>
        </div>

        <div class="form-group">
          <label class="form-label">Username</label>
          <input type="text" [(ngModel)]="username" name="username" class="form-control" required>
        </div>

        <div class="form-group">
          <label class="form-label">Email</label>
          <input type="email" [(ngModel)]="email" name="email" class="form-control" required>
        </div>

        <div class="form-group">
          <label class="form-label">Phone Number</label>
          <input type="tel" [(ngModel)]="phoneNumber" name="phoneNumber" class="form-control" placeholder="e.g. 9876543210" required>
        </div>

        <div class="form-group">
          <label class="form-label">Password</label>
          <input type="password" [(ngModel)]="password" name="password" class="form-control" placeholder="At least 6 characters" required>
        </div>

        <button type="submit" [disabled]="loading" class="btn btn-primary auth-submit-btn">
          {{ loading ? 'Creating account...' : 'Sign Up' }}
        </button>
      </form>

      <div class="auth-links">
        <span class="muted-text">Already have an account? </span>
        <a routerLink="/login" class="auth-link">Sign In</a>
      </div>
    </div>
  `,
  styles: [`
    .auth-card {
      width: 100%;
      max-width: 500px;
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
    .success-banner {
      background-color: rgba(16, 185, 129, 0.1);
      border: 1px solid rgba(16, 185, 129, 0.2);
      color: var(--color-success);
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
      margin-top: 1rem;
      padding: 0.85rem;
    }
    .auth-links {
      text-align: center;
      margin-top: 1.75rem;
      font-size: 0.88rem;
    }
    .muted-text {
      color: var(--text-secondary);
    }
    .auth-link {
      color: var(--color-primary);
      text-decoration: none;
      font-weight: 600;
    }
    .auth-link:hover {
      text-decoration: underline;
    }
  `]
})
export class RegisterComponent {
  firstName = '';
  lastName = '';
  username = '';
  email = '';
  phoneNumber = '';
  password = '';
  loading = false;
  errorMessage = '';
  successMessage = '';

  private apiService = inject(ApiService);
  private router = inject(Router);

  onRegister(): void {
    if (!this.firstName || !this.lastName || !this.username || !this.email || !this.phoneNumber || !this.password) {
      this.errorMessage = 'All fields are required';
      return;
    }

    if (this.password.length < 6) {
      this.errorMessage = 'Password must be at least 6 characters';
      return;
    }

    this.loading = true;
    this.errorMessage = '';
    this.successMessage = '';

    const payload = {
      firstName: this.firstName,
      lastName: this.lastName,
      username: this.username,
      email: this.email,
      phoneNumber: this.phoneNumber,
      password: this.password
    };

    this.apiService.register(payload).subscribe({
      next: (user) => {
        this.successMessage = 'Registration successful! Auto-logging in...';
        // Auto-login
        this.apiService.login({ username: this.username, password: this.password }).subscribe({
          next: () => {
            this.loading = false;
            this.router.navigate(['/dashboard']);
          },
          error: () => {
            this.loading = false;
            this.router.navigate(['/login']);
          }
        });
      },
      error: (err) => {
        this.loading = false;
        this.errorMessage = err.error || 'Registration failed. Check if username, email, or phone number already exists.';
      }
    });
  }
}
