import { Component, OnInit, inject } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-billing',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page-container">
      <h2 class="page-title">Billing & Invoices</h2>
      <p class="page-subtitle">View invoices, track payment status, and download statements.</p>

      <div *ngIf="loading" class="loading-state">
        <div class="spinner"></div> Loading invoices...
      </div>

      <div *ngIf="!loading && bills.length === 0" class="card empty-state">
        <p>No bills found for this account.</p>
      </div>

      <div *ngIf="!loading && bills.length > 0" class="card billing-card">
        <div class="table-responsive">
          <table class="billing-table">
            <thead>
              <tr>
                <th>Invoice Reference</th>
                <th>Billing Cycle</th>
                <th>Due Date</th>
                <th>Total Amount</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let bill of bills">
                <td><strong>BILL-{{ bill.id }}</strong></td>
                <td>{{ bill.billingPeriodStart | date:'mediumDate' }} - {{ bill.billingPeriodEnd | date:'mediumDate' }}</td>
                <td>{{ bill.dueDate | date:'mediumDate' }}</td>
                <td class="amount-cell">\${{ bill.billAmount }}</td>
                <td>
                  <span class="badge" [ngClass]="{
                    'badge-success': bill.status === 'PAID',
                    'badge-error': bill.status === 'UNPAID',
                    'badge-warning': bill.status === 'OVERDUE'
                  }">{{ bill.status }}</span>
                </td>
                <td class="actions-cell">
                  <button 
                    *ngIf="bill.status === 'UNPAID'" 
                    (click)="payBill(bill)" 
                    class="btn btn-primary btn-sm pay-action-btn">
                    Pay Now
                  </button>
                  <button 
                    (click)="downloadStatement(bill.id)" 
                    class="btn btn-secondary btn-sm statement-btn"
                    [disabled]="downloadingBillId === bill.id">
                    {{ downloadingBillId === bill.id ? 'Downloading...' : '📥 Statement' }}
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .billing-card {
      padding: 0;
      overflow: hidden;
    }
    .table-responsive {
      width: 100%;
      overflow-x: auto;
    }
    .billing-table {
      width: 100%;
      border-collapse: collapse;
      text-align: left;
      font-size: 0.92rem;
    }
    .billing-table th, .billing-table td {
      padding: 1.25rem 1.5rem;
      border-bottom: 1px solid var(--border-color);
    }
    .billing-table th {
      font-family: var(--font-heading);
      font-weight: 600;
      color: var(--text-secondary);
      background-color: rgba(255, 255, 255, 0.01);
    }
    .billing-table tbody tr:hover {
      background-color: rgba(255, 255, 255, 0.01);
    }
    .amount-cell {
      font-weight: 700;
      color: var(--text-primary);
    }
    .actions-cell {
      display: flex;
      gap: 0.5rem;
      align-items: center;
    }
    .btn-sm {
      padding: 0.45rem 0.9rem;
      font-size: 0.82rem;
      border-radius: var(--radius-sm);
    }
    .pay-action-btn {
      min-width: 85px;
    }
    .statement-btn {
      min-width: 105px;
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
      text-align: center;
      padding: 3rem;
      color: var(--text-secondary);
    }
  `]
})
export class BillingComponent implements OnInit {
  loading = true;
  bills: any[] = [];
  downloadingBillId: number | null = null;

  private apiService = inject(ApiService);
  private router = inject(Router);

  ngOnInit(): void {
    const userId = this.apiService.getUserId();
    if (userId) {
      this.apiService.getUserBills(userId).subscribe({
        next: (res) => {
          // Sort bills: unpaid first, then by date descending
          this.bills = res.sort((a, b) => {
            if (a.status === 'UNPAID' && b.status !== 'UNPAID') return -1;
            if (a.status !== 'UNPAID' && b.status === 'UNPAID') return 1;
            return new Date(b.dueDate).getTime() - new Date(a.dueDate).getTime();
          });
          this.loading = false;
        },
        error: () => {
          this.loading = false;
        }
      });
    }
  }

  payBill(bill: any): void {
    this.router.navigate(['/payments'], { 
      state: { 
        billId: bill.id, 
        amount: bill.billAmount,
        type: 'BILL_PAYMENT'
      } 
    });
  }

  downloadStatement(billId: number): void {
    this.downloadingBillId = billId;
    this.apiService.getStatementBlob(billId).subscribe({
      next: (blob) => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `aura-invoice-bill-${billId}.pdf`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
        this.downloadingBillId = null;
      },
      error: () => {
        this.downloadingBillId = null;
      }
    });
  }
}
