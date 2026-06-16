import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-notifications',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page-container">
      <h2 class="page-title">Notifications</h2>
      <p class="page-subtitle">Stay up to date with account warnings, billing alerts, and subscription details.</p>

      <div *ngIf="loading" class="loading-state">
        <div class="spinner"></div> Loading alerts...
      </div>

      <div *ngIf="!loading && notifications.length === 0" class="card empty-state text-center">
        <p>You're all caught up! No notifications to display.</p>
      </div>

      <div *ngIf="!loading && notifications.length > 0" class="notifications-layout">
        <div 
          class="card notification-card" 
          [class.unread]="!n.isRead" 
          *ngFor="let n of notifications">
          <div class="n-header">
            <h3 class="n-title">{{ n.title }}</h3>
            <span class="n-date">{{ n.createdAt | date:'medium' }}</span>
          </div>
          <p class="n-body">{{ n.message }}</p>
          <div class="n-actions" *ngIf="!n.isRead">
            <button (click)="markAsRead(n.id)" class="btn btn-secondary btn-sm read-btn">
              Mark as Read
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .notifications-layout {
      display: flex;
      flex-direction: column;
      gap: 1rem;
      margin-top: 1.5rem;
    }
    
    .notification-card {
      transition: border-color 0.2s, background-color 0.2s;
    }
    .notification-card.unread {
      border-left: 4px solid var(--color-primary);
      background-color: rgba(56, 189, 248, 0.02);
    }
    
    .n-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 0.75rem;
    }
    .n-title {
      font-family: var(--font-heading);
      font-size: 1.05rem;
      font-weight: 700;
    }
    .n-date {
      font-size: 0.78rem;
      color: var(--text-muted);
    }
    .n-body {
      font-size: 0.88rem;
      color: var(--text-secondary);
      line-height: 1.4;
    }
    
    .n-actions {
      display: flex;
      justify-content: flex-end;
      margin-top: 1rem;
      padding-top: 0.75rem;
      border-top: 1px solid var(--border-color);
    }
    .btn-sm {
      padding: 0.4rem 0.8rem;
      font-size: 0.8rem;
      border-radius: var(--radius-sm);
    }
    
    .loading-state {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.75rem;
      min-height: 200px;
      color: var(--text-secondary);
    }
    .spinner {
      border: 3px solid rgba(255,255,255,0.1);
      border-radius: 50%;
      border-top: 3px solid var(--color-primary);
      width: 24px;
      height: 24px;
      animation: spin 1s linear infinite;
    }
    @keyframes spin {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }
    .empty-state {
      padding: 3rem;
      color: var(--text-secondary);
    }
  `]
})
export class NotificationsComponent implements OnInit {
  loading = true;
  notifications: any[] = [];

  private apiService = inject(ApiService);

  ngOnInit(): void {
    this.loadNotifications();
  }

  loadNotifications(): void {
    const userId = this.apiService.getUserId();
    if (userId) {
      this.apiService.getUserNotifications(userId).subscribe({
        next: (res) => {
          this.notifications = res || [];
          this.loading = false;
        },
        error: () => {
          this.loading = false;
        }
      });
    }
  }

  markAsRead(notificationId: number): void {
    this.apiService.markNotificationAsRead(notificationId).subscribe({
      next: () => {
        // Find notification in local list and update state
        const notif = this.notifications.find((n) => n.id === notificationId);
        if (notif) {
          notif.isRead = true;
        }
      }
    });
  }
}
