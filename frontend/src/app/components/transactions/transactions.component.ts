import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-transactions',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page-container">
      <h2 class="page-title">Transaction History</h2>
      <p class="page-subtitle">Detailed audit log of all account payments, plan upgrades, and top-up transactions.</p>

      <div class="filter-bar card">
        <div class="filter-group">
          <label class="form-label inline-label">Filter by Type:</label>
          <select [(ngModel)]="selectedType" (change)="applyFilter()" class="form-control filter-select">
            <option value="ALL">All Transactions</option>
            <option value="BILL_PAYMENT">Bill Payments</option>
            <option value="PLAN_PURCHASE">Plan Purchases</option>
            <option value="TOP_UP">Wallet Top-ups</option>
          </select>
        </div>
      </div>

      <div *ngIf="loading" class="loading-state">
        <div class="spinner"></div> Loading transactions...
      </div>

      <div *ngIf="!loading && filteredTransactions.length === 0" class="card empty-state text-center">
        <p>No transactions match the selected filter.</p>
      </div>

      <div *ngIf="!loading && filteredTransactions.length > 0" class="card transactions-card">
        <div class="table-responsive">
          <table class="transactions-table">
            <thead>
              <tr>
                <th>Transaction ID</th>
                <th>Date & Time</th>
                <th>Type</th>
                <th>Amount</th>
                <th>Payment Method</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let tx of filteredTransactions">
                <td><strong>TXN-{{ tx.id }}</strong></td>
                <td>{{ tx.transactionDate | date:'medium' }}</td>
                <td>
                  <span class="tx-type-tag" [ngClass]="tx.type.toLowerCase()">
                    {{ tx.type.replace('_', ' ') }}
                  </span>
                </td>
                <td class="amount-cell text-primary">\${{ tx.amount }}</td>
                <td>{{ tx.payment ? tx.payment.paymentMethod.replace('_', ' ') : 'N/A' }}</td>
                <td>
                  <span class="badge badge-success">{{ tx.status }}</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .filter-bar {
      margin-bottom: 1.5rem;
      padding: 1rem 1.5rem;
    }
    .filter-group {
      display: flex;
      align-items: center;
      gap: 1rem;
    }
    .inline-label {
      margin-bottom: 0;
      white-space: nowrap;
    }
    .filter-select {
      max-width: 200px;
    }

    .transactions-card {
      padding: 0;
      overflow: hidden;
    }
    .table-responsive {
      width: 100%;
      overflow-x: auto;
    }
    .transactions-table {
      width: 100%;
      border-collapse: collapse;
      text-align: left;
      font-size: 0.92rem;
    }
    .transactions-table th, .transactions-table td {
      padding: 1.25rem 1.5rem;
      border-bottom: 1px solid var(--border-color);
    }
    .transactions-table th {
      font-family: var(--font-heading);
      font-weight: 600;
      color: var(--text-secondary);
      background-color: rgba(255, 255, 255, 0.01);
    }
    .transactions-table tbody tr:hover {
      background-color: rgba(255, 255, 255, 0.01);
    }
    
    .tx-type-tag {
      font-size: 0.78rem;
      font-weight: 600;
      padding: 0.25rem 0.5rem;
      border-radius: var(--radius-sm);
      text-transform: uppercase;
    }
    .tx-type-tag.bill_payment {
      background-color: rgba(167, 139, 250, 0.12);
      color: var(--color-secondary);
    }
    .tx-type-tag.plan_purchase {
      background-color: rgba(244, 114, 182, 0.12);
      color: var(--color-accent);
    }
    .tx-type-tag.top_up {
      background-color: rgba(56, 189, 248, 0.12);
      color: var(--color-primary);
    }

    .amount-cell {
      font-weight: 700;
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
export class TransactionsComponent implements OnInit {
  loading = true;
  transactions: any[] = [];
  filteredTransactions: any[] = [];
  selectedType = 'ALL';

  private apiService = inject(ApiService);

  ngOnInit(): void {
    const userId = this.apiService.getUserId();
    if (userId) {
      this.apiService.getUserTransactions(userId).subscribe({
        next: (res) => {
          this.transactions = res || [];
          this.filteredTransactions = [...this.transactions];
          this.loading = false;
        },
        error: () => {
          this.loading = false;
        }
      });
    }
  }

  applyFilter(): void {
    if (this.selectedType === 'ALL') {
      this.filteredTransactions = [...this.transactions];
    } else {
      this.filteredTransactions = this.transactions.filter(
        (tx) => tx.type === this.selectedType
      );
    }
  }
}
