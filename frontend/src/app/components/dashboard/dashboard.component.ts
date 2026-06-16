import { Component, OnInit, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="page-container">
      <div class="dashboard-header">
        <div>
          <h2 class="page-title">Dashboard</h2>
          <p class="page-subtitle">Overview of your telecom subscription, billings, and usage.</p>
        </div>
      </div>

      <div *ngIf="loading" class="loading-state">
        <div class="spinner"></div> Loading Dashboard...
      </div>

      <div *ngIf="!loading" class="dashboard-grid">
        <!-- Widget 1: Account Profile Details -->
        <div class="card widget-profile">
          <div class="widget-header">
            <h3>👤 Account Profile</h3>
          </div>
          <div class="profile-details" *ngIf="user">
            <div class="detail-row">
              <span class="label">Name:</span>
              <span class="value">{{ user.firstName }} {{ user.lastName }}</span>
            </div>
            <div class="detail-row">
              <span class="label">Username:</span>
              <span class="value">{{ user.username }}</span>
            </div>
            <div class="detail-row">
              <span class="label">Phone:</span>
              <span class="value">{{ user.phoneNumber }}</span>
            </div>
            <div class="detail-row">
              <span class="label">Email:</span>
              <span class="value">{{ user.email }}</span>
            </div>
            <div class="detail-row">
              <span class="label">Account ID:</span>
              <span class="value text-primary">AUR-00{{ user.id }}</span>
            </div>
          </div>
        </div>

        <!-- Widget 2: Active Plan Details -->
        <div class="card widget-plan">
          <div class="widget-header">
            <h3>🎟️ Active Plan</h3>
            <span *ngIf="userPlan" class="badge badge-success">Active</span>
          </div>
          <div class="plan-details" *ngIf="userPlan">
            <h4 class="plan-name">{{ userPlan.plan.name }}</h4>
            <p class="plan-price">\${{ userPlan.plan.price }} <span class="plan-type">/ {{ userPlan.plan.type }}</span></p>
            <div class="plan-specs">
              <div class="spec-item">
                <span class="spec-label">Data:</span>
                <span class="spec-val">{{ userPlan.plan.dataGb }} GB</span>
              </div>
              <div class="spec-item">
                <span class="spec-label">Talktime:</span>
                <span class="spec-val">{{ userPlan.plan.talktime }}</span>
              </div>
              <div class="spec-item">
                <span class="spec-label">Validity:</span>
                <span class="spec-val">{{ userPlan.plan.validityDays }} Days</span>
              </div>
            </div>
            <p class="expiry-date">Expires: {{ userPlan.expiresAt | date:'mediumDate' }}</p>
            <button routerLink="/plans" class="btn btn-secondary change-plan-btn">Upgrade / Change Plan</button>
          </div>
          <div class="plan-empty" *ngIf="!userPlan">
            <p>No active plan subscription found.</p>
            <button routerLink="/plans" class="btn btn-primary">Purchase Plan</button>
          </div>
        </div>

        <!-- Widget 3: Current Bill Status -->
        <div class="card widget-bill">
          <div class="widget-header">
            <h3>🧾 Current Bill</h3>
          </div>
          <div class="bill-details" *ngIf="currentBill">
            <p class="bill-amount">\${{ currentBill.billAmount }}</p>
            <p class="bill-period">Cycle: {{ currentBill.billingPeriodStart | date:'shortDate' }} - {{ currentBill.billingPeriodEnd | date:'shortDate' }}</p>
            <div class="bill-meta">
              <span class="label">Due Date:</span>
              <span class="value text-warning">{{ currentBill.dueDate | date:'mediumDate' }}</span>
            </div>
            <div class="bill-meta">
              <span class="label">Status:</span>
              <span class="badge" [ngClass]="currentBill.status === 'UNPAID' ? 'badge-error' : 'badge-success'">
                {{ currentBill.status }}
              </span>
            </div>
            <button 
              *ngIf="currentBill.status === 'UNPAID'" 
              (click)="payBill(currentBill)" 
              class="btn btn-primary pay-bill-btn">
              Pay Bill Now
            </button>
          </div>
          <div class="bill-empty" *ngIf="!currentBill">
            <p>No billing statement generated yet.</p>
          </div>
        </div>

        <!-- Widget 4: Data Usage Tracker -->
        <div class="card widget-usage">
          <div class="widget-header">
            <h3>📶 Data Usage</h3>
          </div>
          <div class="usage-details" *ngIf="userPlan">
            <div class="usage-header-row">
              <span class="usage-total">Used: <strong>{{ totalUsedData }} MB</strong></span>
              <span class="usage-limit">Limit: <strong>{{ userPlan.plan.dataGb }} GB</strong></span>
            </div>
            <div class="progress-bar-container">
              <div 
                class="progress-bar-fill" 
                [style.width.%]="usagePercentage"
                [style.background]="'linear-gradient(90deg, var(--color-primary), var(--color-secondary))'">
              </div>
            </div>
            <p class="usage-pct">{{ usagePercentage }}% Consumed</p>
            <p class="usage-footer">Historical logs are visualised on the Data Usage page.</p>
            <button routerLink="/data-usage" class="btn btn-secondary usage-details-btn">View Detailed Stats</button>
          </div>
          <div class="usage-empty" *ngIf="!userPlan">
            <p>Purchase a plan to track data usage.</p>
          </div>
        </div>

        <!-- Widget 5: Recent Transactions -->
        <div class="card widget-transactions">
          <div class="widget-header">
            <h3>💸 Recent Transactions</h3>
            <a routerLink="/transactions" class="view-all-link">View All</a>
          </div>
          <div class="transaction-list" *ngIf="transactions.length > 0">
            <div class="transaction-item" *ngFor="let tx of transactions.slice(0, 3)">
              <div class="tx-info">
                <span class="tx-type">{{ tx.type }}</span>
                <span class="tx-date">{{ tx.transactionDate | date:'shortDate' }}</span>
              </div>
              <div class="tx-amount-status">
                <span class="tx-amount">\${{ tx.amount }}</span>
                <span class="badge badge-success">{{ tx.status }}</span>
              </div>
            </div>
          </div>
          <div class="tx-empty text-center" *ngIf="transactions.length === 0">
            <p>No transactions found.</p>
          </div>
        </div>

        <!-- Widget 6: Recent Notifications -->
        <div class="card widget-notifications">
          <div class="widget-header">
            <h3>🔔 Alerts & Notifications</h3>
            <a routerLink="/notifications" class="view-all-link">Manage</a>
          </div>
          <div class="notification-list" *ngIf="notifications.length > 0">
            <div 
              class="notification-item" 
              [ngClass]="{'unread': !n.isRead}" 
              *ngFor="let n of notifications.slice(0, 2)">
              <h4 class="n-title">{{ n.title }}</h4>
              <p class="n-desc">{{ n.message }}</p>
              <span class="n-date">{{ n.createdAt | date:'shortDate' }}</span>
            </div>
          </div>
          <div class="n-empty text-center" *ngIf="notifications.length === 0">
            <p>No notifications found.</p>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .loading-state {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.75rem;
      min-height: 200px;
      font-size: 1.1rem;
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

    .dashboard-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 1.5rem;
    }
    @media (max-width: 1200px) {
      .dashboard-grid {
        grid-template-columns: repeat(2, 1fr);
      }
    }
    @media (max-width: 768px) {
      .dashboard-grid {
        grid-template-columns: 1fr;
      }
    }

    .widget-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1.25rem;
      border-bottom: 1px solid var(--border-color);
      padding-bottom: 0.75rem;
    }
    .widget-header h3 {
      font-family: var(--font-heading);
      font-size: 1.15rem;
      font-weight: 700;
      color: var(--text-primary);
    }

    /* Profile Widget */
    .profile-details {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }
    .detail-row {
      display: flex;
      justify-content: space-between;
      font-size: 0.9rem;
    }
    .detail-row .label {
      color: var(--text-secondary);
    }
    .detail-row .value {
      font-weight: 500;
    }

    /* Plan Widget */
    .plan-name {
      font-family: var(--font-heading);
      font-size: 1.25rem;
      font-weight: 700;
      margin-bottom: 0.25rem;
    }
    .plan-price {
      font-size: 1.5rem;
      font-weight: 800;
      color: var(--color-primary);
      margin-bottom: 1rem;
    }
    .plan-price .plan-type {
      font-size: 0.85rem;
      color: var(--text-secondary);
      font-weight: 400;
    }
    .plan-specs {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      background-color: rgba(255,255,255,0.02);
      border-radius: var(--radius-md);
      padding: 0.75rem;
      margin-bottom: 1rem;
    }
    .spec-item {
      display: flex;
      justify-content: space-between;
      font-size: 0.88rem;
    }
    .spec-label {
      color: var(--text-secondary);
    }
    .spec-val {
      font-weight: 600;
    }
    .expiry-date {
      font-size: 0.8rem;
      color: var(--text-muted);
      margin-bottom: 1rem;
    }
    .change-plan-btn, .pay-bill-btn, .usage-details-btn {
      width: 100%;
    }

    /* Bill Widget */
    .bill-amount {
      font-size: 2.25rem;
      font-weight: 800;
      color: var(--color-accent);
      margin-bottom: 0.5rem;
    }
    .bill-period {
      font-size: 0.8rem;
      color: var(--text-muted);
      margin-bottom: 1rem;
    }
    .bill-meta {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 0.75rem;
      font-size: 0.9rem;
    }
    .bill-meta .label {
      color: var(--text-secondary);
    }
    .bill-meta .value {
      font-weight: 600;
    }
    .bill-empty, .plan-empty, .usage-empty {
      padding: 2rem 0;
      text-align: center;
      color: var(--text-secondary);
    }

    /* Data Usage Widget */
    .usage-header-row {
      display: flex;
      justify-content: space-between;
      font-size: 0.88rem;
      margin-bottom: 0.5rem;
    }
    .progress-bar-container {
      margin-bottom: 0.5rem;
    }
    .usage-pct {
      font-size: 0.85rem;
      color: var(--text-secondary);
      text-align: right;
      font-weight: 600;
      margin-bottom: 1rem;
    }
    .usage-footer {
      font-size: 0.78rem;
      color: var(--text-muted);
      margin-bottom: 1rem;
    }

    /* Transactions Widget */
    .view-all-link {
      font-size: 0.8rem;
      color: var(--color-primary);
      text-decoration: none;
    }
    .view-all-link:hover {
      text-decoration: underline;
    }
    .transaction-list {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }
    .transaction-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0.65rem 0.75rem;
      background-color: rgba(255,255,255,0.02);
      border-radius: var(--radius-md);
      font-size: 0.88rem;
    }
    .tx-info {
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
    }
    .tx-type {
      font-weight: 600;
    }
    .tx-date {
      font-size: 0.75rem;
      color: var(--text-muted);
    }
    .tx-amount-status {
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      gap: 0.25rem;
    }
    .tx-amount {
      font-weight: 700;
      color: var(--text-primary);
    }

    /* Notifications Widget */
    .notification-list {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }
    .notification-item {
      padding: 0.75rem;
      border-radius: var(--radius-md);
      background-color: rgba(255,255,255,0.02);
      position: relative;
    }
    .notification-item.unread {
      background-color: rgba(56, 189, 248, 0.03);
      border-left: 2px solid var(--color-primary);
    }
    .n-title {
      font-size: 0.88rem;
      font-weight: 600;
      margin-bottom: 0.25rem;
    }
    .n-desc {
      font-size: 0.8rem;
      color: var(--text-secondary);
      line-height: 1.3;
      margin-bottom: 0.4rem;
    }
    .n-date {
      font-size: 0.7rem;
      color: var(--text-muted);
    }
  `]
})
export class DashboardComponent implements OnInit {
  loading = true;
  user: any = null;
  userPlan: any = null;
  currentBill: any = null;
  transactions: any[] = [];
  notifications: any[] = [];
  
  // Usage calculations
  totalUsedData = 0;
  usagePercentage = 0;

  private apiService = inject(ApiService);
  private router = inject(Router);

  ngOnInit(): void {
    const userId = this.apiService.getUserId();
    if (!userId) {
      this.router.navigate(['/login']);
      return;
    }

    // Load account profile details
    this.apiService.getProfile(userId).subscribe({
      next: (profile) => {
        this.user = profile;
        this.loadDashboardData(userId);
      },
      error: () => {
        this.loading = false;
        this.apiService.logout();
        this.router.navigate(['/login']);
      }
    });
  }

  loadDashboardData(userId: number): void {
    // Load Active Plan
    this.apiService.getActiveUserPlan(userId).subscribe({
      next: (plan) => {
        if (plan && plan.plan) {
          this.userPlan = plan;
          this.calculateUsage(userId, plan.plan.dataGb);
        }
      }
    });

    // Load Bills and pick current Bill (usually unpaid or the latest)
    this.apiService.getUserBills(userId).subscribe({
      next: (bills) => {
        if (bills && bills.length > 0) {
          // Sort by due date desc to find the current bill
          bills.sort((a, b) => new Date(b.dueDate).getTime() - new Date(a.dueDate).getTime());
          this.currentBill = bills[0];
        }
      }
    });

    // Load Recent Transactions
    this.apiService.getUserTransactions(userId).subscribe({
      next: (txs) => {
        this.transactions = txs || [];
      }
    });

    // Load Notifications
    this.apiService.getUserNotifications(userId).subscribe({
      next: (notifs) => {
        this.notifications = notifs || [];
        // End loading spinner after critical details load
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      }
    });
  }

  calculateUsage(userId: number, totalGbLimit: number): void {
    this.apiService.getUserDataUsage(userId).subscribe({
      next: (usageLogs) => {
        if (usageLogs && usageLogs.length > 0) {
          // Sum usage in MB
          const sumMb = usageLogs.reduce((acc, log) => acc + log.dataUsedMb, 0);
          this.totalUsedData = Math.round(sumMb);
          
          // Calculate usage percentage
          const totalMbLimit = totalGbLimit * 1024;
          const pct = (sumMb / totalMbLimit) * 100;
          this.usagePercentage = Math.round(Math.min(pct, 100));
        }
      }
    });
  }

  payBill(bill: any): void {
    // Navigate to payment page and pass billing parameters in route state
    this.router.navigate(['/payments'], { 
      state: { 
        billId: bill.id, 
        amount: bill.billAmount,
        type: 'BILL_PAYMENT'
      } 
    });
  }
}
