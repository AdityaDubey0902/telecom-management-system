import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page-container">
      <h2 class="page-title">Profile Management</h2>
      <p class="page-subtitle">Update your personal account credentials and profile details.</p>

      <div *ngIf="errorMessage" class="error-banner">
        <span>⚠️</span> {{ errorMessage }}
      </div>

      <div *ngIf="successMessage" class="success-banner">
        <span>✅</span> {{ successMessage }}
      </div>

      <div class="card profile-card" *ngIf="user">
        <form (ngSubmit)="onSave()">
          <div class="grid-2">
            <div class="form-group">
              <label class="form-label">First Name</label>
              <input type="text" [(ngModel)]="user.firstName" name="firstName" class="form-control" required>
            </div>
            <div class="form-group">
              <label class="form-label">Last Name</label>
              <input type="text" [(ngModel)]="user.lastName" name="lastName" class="form-control" required>
            </div>
          </div>

          <div class="form-group">
            <label class="form-label">Username (Immutable)</label>
            <input type="text" [value]="user.username" class="form-control" disabled>
          </div>

          <div class="form-group">
            <label class="form-label">Email Address</label>
            <input type="email" [(ngModel)]="user.email" name="email" class="form-control" required>
          </div>

          <div class="form-group">
            <label class="form-label">Phone Number</label>
            <input type="tel" [(ngModel)]="user.phoneNumber" name="phoneNumber" class="form-control" required>
          </div>

          <div class="form-actions">
            <button type="submit" [disabled]="saving" class="btn btn-primary">
              {{ saving ? 'Saving Changes...' : 'Save Profile' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .profile-card {
      max-width: 600px;
      margin-top: 1.5rem;
    }
    .form-actions {
      display: flex;
      justify-content: flex-end;
      margin-top: 2rem;
      border-top: 1px solid var(--border-color);
      padding-top: 1.25rem;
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
      max-width: 600px;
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
      max-width: 600px;
    }
  `]
})
export class ProfileComponent implements OnInit {
  user: any = null;
  saving = false;
  errorMessage = '';
  successMessage = '';

  private apiService = inject(ApiService);

  ngOnInit(): void {
    const userId = this.apiService.getUserId();
    if (userId) {
      this.apiService.getProfile(userId).subscribe({
        next: (profile) => {
          this.user = { ...profile };
        }
      });
    }
  }

  onSave(): void {
    const userId = this.apiService.getUserId();
    if (!userId || !this.user) return;

    this.saving = true;
    this.errorMessage = '';
    this.successMessage = '';

    this.apiService.updateProfile(userId, this.user).subscribe({
      next: (updated) => {
        this.saving = false;
        this.successMessage = 'Profile updated successfully!';
        this.user = { ...updated };
      },
      error: (err) => {
        this.saving = false;
        this.errorMessage = err.error || 'Failed to update profile. Email or phone number might already be in use.';
      }
    });
  }
}
