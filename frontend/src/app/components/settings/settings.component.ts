import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page-container">
      <h2 class="page-title">Account Settings</h2>
      <p class="page-subtitle">Manage system alerts, auto-renewals, security settings, and password updates.</p>

      <div *ngIf="settingsMessage" class="success-banner">
        <span>✅</span> {{ settingsMessage }}
      </div>
      
      <div *ngIf="passwordErrorMessage" class="error-banner">
        <span>⚠️</span> {{ passwordErrorMessage }}
      </div>

      <div *ngIf="passwordSuccessMessage" class="success-banner">
        <span>✅</span> {{ passwordSuccessMessage }}
      </div>

      <div class="settings-grid grid-2">
        <!-- Preferences Card -->
        <div class="card settings-card" *ngIf="settings">
          <h3>⚙️ Account Preferences</h3>
          
          <div class="toggle-group">
            <div class="toggle-row">
              <div class="toggle-desc">
                <span class="toggle-title">Email Notifications</span>
                <span class="toggle-subtitle">Receive invoices and alerts on your registered email.</span>
              </div>
              <label class="switch">
                <input type="checkbox" [(ngModel)]="settings.emailNotifications" (change)="saveSettings()">
                <span class="slider round"></span>
              </label>
            </div>

            <div class="toggle-row">
              <div class="toggle-desc">
                <span class="toggle-title">SMS Alerts</span>
                <span class="toggle-subtitle">Receive data limits and due-date warnings on your phone.</span>
              </div>
              <label class="switch">
                <input type="checkbox" [(ngModel)]="settings.smsNotifications" (change)="saveSettings()">
                <span class="slider round"></span>
              </label>
            </div>

            <div class="toggle-row">
              <div class="toggle-desc">
                <span class="toggle-title">Simulate Two-Factor Authentication</span>
                <span class="toggle-subtitle">Require OTP verification upon signing in.</span>
              </div>
              <label class="switch">
                <input type="checkbox" [(ngModel)]="settings.twoFactorAuth" (change)="saveSettings()">
                <span class="slider round"></span>
              </label>
            </div>

            <div class="toggle-row">
              <div class="toggle-desc">
                <span class="toggle-title">Auto-Renewal</span>
                <span class="toggle-subtitle">Automatically renew your active plan using saved cards.</span>
              </div>
              <label class="switch">
                <input type="checkbox" [(ngModel)]="settings.autoRenewal" (change)="saveSettings()">
                <span class="slider round"></span>
              </label>
            </div>
          </div>
        </div>

        <!-- Security Card -->
        <div class="card security-card">
          <h3>🔒 Update Password</h3>
          <form (ngSubmit)="changePassword()">
            <div class="form-group">
              <label class="form-label">New Password</label>
              <input type="password" [(ngModel)]="newPassword" name="newPassword" class="form-control" placeholder="Enter new password" required>
            </div>
            <div class="form-group">
              <label class="form-label">Confirm New Password</label>
              <input type="password" [(ngModel)]="confirmPassword" name="confirmPassword" class="form-control" placeholder="Re-enter new password" required>
            </div>
            <button type="submit" [disabled]="updatingPassword" class="btn btn-secondary update-password-btn">
              {{ updatingPassword ? 'Updating...' : 'Change Password' }}
            </button>
          </form>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .settings-card h3, .security-card h3 {
      font-family: var(--font-heading);
      font-size: 1.15rem;
      margin-bottom: 1.5rem;
      border-bottom: 1px solid var(--border-color);
      padding-bottom: 0.75rem;
    }
    
    .toggle-group {
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
    }
    .toggle-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .toggle-desc {
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
      max-width: 80%;
    }
    .toggle-title {
      font-weight: 600;
      font-size: 0.95rem;
      color: var(--text-primary);
    }
    .toggle-subtitle {
      font-size: 0.8rem;
      color: var(--text-secondary);
      line-height: 1.3;
    }
    
    .update-password-btn {
      width: 100%;
      margin-top: 1rem;
    }
    
    /* Toggle Switch CSS */
    .switch {
      position: relative;
      display: inline-block;
      width: 46px;
      height: 24px;
      flex-shrink: 0;
    }
    .switch input { 
      opacity: 0;
      width: 0;
      height: 0;
    }
    .slider {
      position: absolute;
      cursor: pointer;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background-color: rgba(255, 255, 255, 0.1);
      transition: .3s;
      border: 1px solid var(--border-color);
    }
    .slider:before {
      position: absolute;
      content: "";
      height: 16px;
      width: 16px;
      left: 3px;
      bottom: 3px;
      background-color: var(--text-secondary);
      transition: .3s;
    }
    input:checked + .slider {
      background-color: rgba(56, 189, 248, 0.15);
      border-color: var(--color-primary);
    }
    input:focus + .slider {
      box-shadow: 0 0 1px var(--color-primary);
    }
    input:checked + .slider:before {
      transform: translateX(22px);
      background-color: var(--color-primary);
    }
    .slider.round {
      border-radius: 34px;
    }
    .slider.round:before {
      border-radius: 50%;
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
  `]
})
export class SettingsComponent implements OnInit {
  settings: any = null;
  settingsMessage = '';
  
  // Password change fields
  newPassword = '';
  confirmPassword = '';
  updatingPassword = false;
  passwordSuccessMessage = '';
  passwordErrorMessage = '';

  private apiService = inject(ApiService);

  ngOnInit(): void {
    const userId = this.apiService.getUserId();
    if (userId) {
      this.apiService.getUserSettings(userId).subscribe({
        next: (res) => {
          this.settings = res;
        }
      });
    }
  }

  saveSettings(): void {
    const userId = this.apiService.getUserId();
    if (!userId || !this.settings) return;

    this.settingsMessage = '';

    this.apiService.updateUserSettings(userId, this.settings).subscribe({
      next: (res) => {
        this.settings = res;
        this.settingsMessage = 'Preferences saved successfully!';
        // Auto fadeout success message
        setTimeout(() => this.settingsMessage = '', 3000);
      }
    });
  }

  changePassword(): void {
    const userId = this.apiService.getUserId();
    const currentUser = this.apiService.getCurrentUser();
    if (!userId || !currentUser) return;

    this.passwordErrorMessage = '';
    this.passwordSuccessMessage = '';

    if (this.newPassword !== this.confirmPassword) {
      this.passwordErrorMessage = 'Passwords do not match';
      return;
    }

    if (this.newPassword.length < 6) {
      this.passwordErrorMessage = 'Password must be at least 6 characters';
      return;
    }

    this.updatingPassword = true;

    const payload = {
      username: currentUser.username,
      email: currentUser.email,
      newPassword: this.newPassword
    };

    this.apiService.resetPassword(payload).subscribe({
      next: () => {
        this.updatingPassword = false;
        this.passwordSuccessMessage = 'Password updated successfully!';
        this.newPassword = '';
        this.confirmPassword = '';
      },
      error: (err) => {
        this.updatingPassword = false;
        this.passwordErrorMessage = err.error || 'Password update failed.';
      }
    });
  }
}
