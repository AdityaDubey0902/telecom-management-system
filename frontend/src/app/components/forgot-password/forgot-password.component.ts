import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="auth-card card">
      <div class="auth-header">
        <span class="logo-badge">🔑</span>
        <h2>Reset Password</h2>
        <p>Enter your username and registered email to set a new password</p>
      </div>

      <div *ngIf="errorMessage" class="error-banner">
        <span>⚠️</span> {{ errorMessage }}
      </div>

      <div *ngIf="successMessage" class="success-banner">
        <span>✅</span> {{ successMessage }}
      </div>

      <form (ngSubmit)="onReset()">
        <div class="form-group">
          <label class="form-label">Username</label>
          <input type="text" [(ngModel)]="username" name="username" class="form-control" required>
        </div>

        <div class="form-group">
          <label class="form-label">Registered Email</label>
          <input type="email" [(ngModel)]="email" name="email" class="form-control" required>
        </div>

        <div class="form-group">
          <label class="form-label">New Password</label>
          <input type="password" [(ngModel)]="newPassword" name="newPassword" class="form-control" placeholder="At least 6 characters" required>
        </div>

        <button type="submit" [disabled]="loading" class="btn btn-primary auth-submit-btn">
          {{ loading ? 'Resetting password...' : 'Reset Password' }}
        </button>
      </form>

      <div class="auth-links">
        <a routerLink="/login" class="auth-link">Back to Sign In</a>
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
      border-radius: var(--radius-sm);
      margin-bottom: 1rem;
      box-shadow: 0 4px 15px rgba(244, 114, 182, 0.3);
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
export class ForgotPasswordComponent {
  username = '';
  email = '';
  newPassword = '';
  loading = false;
  errorMessage = '';
  successMessage = '';

  private apiService = inject(ApiService);

  onReset(): void {
    if (!this.username || !this.email || !this.newPassword) {
      this.errorMessage = 'All fields are required';
      return;
    }

    if (this.newPassword.length < 6) {
      this.errorMessage = 'Password must be at least 6 characters';
      return;
    }

    this.loading = true;
    this.errorMessage = '';
    this.successMessage = '';

    const payload = {
      username: this.username,
      email: this.email,
      newPassword: this.newPassword
    };

    this.apiService.resetPassword(payload).subscribe({
      next: (res) => {
        this.loading = false;
        this.successMessage = 'Password updated successfully! You can now sign in with your new password.';
        this.username = '';
        this.email = '';
        this.newPassword = '';
      },
      error: (err) => {
        this.loading = false;
        this.errorMessage = err.error || 'Password reset failed. Please check your username and email details.';
      }
    });
  }
}
