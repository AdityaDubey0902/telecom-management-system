import { Component, OnInit, inject } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-payments',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page-container">
      <h2 class="page-title">Simulate Payment</h2>
      <p class="page-subtitle">Process instant payments on bills, purchase plans, or execute account top-ups.</p>

      <div class="payment-layout grid-2" *ngIf="!paymentSuccess">
        <!-- Billing Details Panel -->
        <div class="card payment-summary-card">
          <h3>🛒 Payment Summary</h3>
          <div class="summary-details">
            <div class="summary-row" *ngIf="billId">
              <span class="label">Paying for Invoice:</span>
              <span class="value">BILL-{{ billId }}</span>
            </div>
            <div class="summary-row" *ngIf="planId">
              <span class="label">Buying/Upgrading Plan:</span>
              <span class="value">{{ planName || 'Plan ID: ' + planId }}</span>
            </div>
            <div class="summary-row" *ngIf="!billId && !planId">
              <span class="label">Transaction Type:</span>
              <span class="value">Wallet Top-up</span>
            </div>
            
            <div class="summary-row amount-row">
              <span class="label">Amount to Pay:</span>
              <div class="value-amount-container">
                <span class="currency-symbol">$</span>
                <input 
                  type="number" 
                  [(ngModel)]="amount" 
                  [disabled]="billId !== null || planId !== null" 
                  class="form-control amount-input"
                  min="1">
              </div>
            </div>
          </div>

          <div class="billing-note">
            <p>💡 <em>Note: This is a secure payment simulator. No real money will be charged to your card or UPI account.</em></p>
          </div>
        </div>

        <!-- Payment Method Panel -->
        <div class="card payment-methods-card">
          <div class="method-tabs">
            <button 
              type="button" 
              class="tab-btn" 
              [class.active]="selectedMethod === 'CARD'" 
              (click)="selectedMethod = 'CARD'">
              💳 Credit / Debit Card
            </button>
            <button 
              type="button" 
              class="tab-btn" 
              [class.active]="selectedMethod === 'UPI'" 
              (click)="selectedMethod = 'UPI'">
              📱 UPI QR Code
            </button>
          </div>

          <!-- Card Payment Form -->
          <form *ngIf="selectedMethod === 'CARD'" (ngSubmit)="submitPayment()">
            <div class="form-group">
              <label class="form-label">Cardholder Name</label>
              <input type="text" [(ngModel)]="cardName" name="cardName" class="form-control" placeholder="John Doe" required>
            </div>
            <div class="form-group">
              <label class="form-label">Card Number</label>
              <input type="text" [(ngModel)]="cardNumber" name="cardNumber" class="form-control" placeholder="4111 2222 3333 4444" maxlength="19" required>
            </div>
            <div class="grid-2">
              <div class="form-group">
                <label class="form-label">Expiry Date</label>
                <input type="text" [(ngModel)]="cardExpiry" name="cardExpiry" class="form-control" placeholder="MM/YY" maxlength="5" required>
              </div>
              <div class="form-group">
                <label class="form-label">CVV</label>
                <input type="password" [(ngModel)]="cardCvv" name="cardCvv" class="form-control" placeholder="123" maxlength="4" required>
              </div>
            </div>
            <button type="submit" [disabled]="processing || amount <= 0" class="btn btn-primary pay-submit-btn">
              {{ processing ? 'Simulating Card Transaction...' : 'Confirm Card Payment' }}
            </button>
          </form>

          <!-- UPI Payment -->
          <div *ngIf="selectedMethod === 'UPI'" class="upi-container text-center">
            <p class="upi-instruction">Scan this simulated QR Code using any UPI App (GPay, PhonePe, Paytm) or enter your UPI ID.</p>
            
            <div class="qr-code-box">
              <!-- Inline SVG placeholder for QR Code -->
              <svg width="150" height="150" viewBox="0 0 100 100" style="background:#fff; padding:10px; border-radius:8px;">
                <rect x="5" y="5" width="20" height="20" fill="#000"/>
                <rect x="10" y="10" width="10" height="10" fill="#fff"/>
                <rect x="75" y="5" width="20" height="20" fill="#000"/>
                <rect x="80" y="10" width="10" height="10" fill="#fff"/>
                <rect x="5" y="75" width="20" height="20" fill="#000"/>
                <rect x="10" y="80" width="10" height="10" fill="#fff"/>
                <!-- Simulated QR grid -->
                <rect x="35" y="15" width="10" height="5" fill="#000"/>
                <rect x="50" y="5" width="5" height="15" fill="#000"/>
                <rect x="60" y="25" width="15" height="10" fill="#000"/>
                <rect x="30" y="45" width="20" height="15" fill="#000"/>
                <rect x="15" y="40" width="5" height="20" fill="#000"/>
                <rect x="65" y="50" width="15" height="5" fill="#000"/>
                <rect x="75" y="60" width="10" height="25" fill="#000"/>
                <rect x="40" y="75" width="15" height="15" fill="#000"/>
                <rect x="50" y="65" width="20" height="5" fill="#000"/>
              </svg>
              <div class="qr-timer">Scan expires in 3:00</div>
            </div>

            <div class="form-group upi-id-group">
              <label class="form-label">Or Enter UPI ID</label>
              <input type="text" [(ngModel)]="upiId" class="form-control text-center" placeholder="username@okaxis">
            </div>

            <button (click)="submitPayment()" [disabled]="processing || amount <= 0" class="btn btn-primary pay-submit-btn">
              {{ processing ? 'Simulating UPI Transaction...' : 'Approve Simulated UPI Payment' }}
            </button>
          </div>
        </div>
      </div>

      <!-- Success Screen -->
      <div class="card success-card text-center" *ngIf="paymentSuccess">
        <div class="success-icon">✓</div>
        <h2>Payment Successful!</h2>
        <p class="success-msg">Your transaction was processed successfully and your records have been updated.</p>
        
        <div class="receipt-box">
          <div class="receipt-row">
            <span>Transaction ID:</span>
            <strong>TXN-{{ receipt?.id || '9874523' }}</strong>
          </div>
          <div class="receipt-row" *ngIf="billId">
            <span>Settled Bill:</span>
            <strong>BILL-{{ billId }}</strong>
          </div>
          <div class="receipt-row" *ngIf="planId">
            <span>Purchased Plan:</span>
            <strong>{{ planName }}</strong>
          </div>
          <div class="receipt-row">
            <span>Amount Paid:</span>
            <strong class="text-success">\${{ amount }}</strong>
          </div>
          <div class="receipt-row">
            <span>Payment Method:</span>
            <strong>{{ selectedMethod === 'CARD' ? 'Credit/Debit Card' : 'UPI Scan' }}</strong>
          </div>
        </div>

        <button routerLink="/dashboard" class="btn btn-primary success-btn">Return to Dashboard</button>
      </div>
    </div>
  `,
  styles: [`
    .payment-layout {
      margin-top: 1.5rem;
    }
    
    .payment-summary-card h3, .payment-methods-card h3 {
      font-family: var(--font-heading);
      font-size: 1.15rem;
      margin-bottom: 1.5rem;
    }
    
    .summary-details {
      display: flex;
      flex-direction: column;
      gap: 1rem;
      background-color: rgba(255,255,255,0.02);
      padding: 1.25rem;
      border-radius: var(--radius-md);
      margin-bottom: 1.5rem;
    }
    .summary-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 0.92rem;
    }
    .summary-row .label {
      color: var(--text-secondary);
    }
    .summary-row .value {
      font-weight: 600;
    }
    
    .amount-row {
      border-top: 1px solid var(--border-color);
      padding-top: 1rem;
      margin-top: 0.5rem;
    }
    .amount-row .label {
      font-weight: 700;
      color: var(--text-primary);
    }
    .value-amount-container {
      display: flex;
      align-items: center;
      gap: 0.25rem;
    }
    .currency-symbol {
      font-size: 1.5rem;
      font-weight: 800;
      color: var(--color-primary);
    }
    .amount-input {
      width: 120px;
      font-size: 1.25rem;
      font-weight: 700;
      color: var(--color-primary);
      text-align: right;
      padding: 0.4rem 0.6rem;
    }
    
    .billing-note {
      font-size: 0.82rem;
      color: var(--text-muted);
      line-height: 1.4;
    }
    
    /* Tabs */
    .method-tabs {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 0.5rem;
      margin-bottom: 2rem;
      background-color: rgba(255,255,255,0.02);
      padding: 0.25rem;
      border-radius: var(--radius-md);
    }
    .tab-btn {
      padding: 0.65rem;
      background: none;
      border: none;
      color: var(--text-secondary);
      font-family: var(--font-heading);
      font-weight: 600;
      font-size: 0.88rem;
      cursor: pointer;
      border-radius: var(--radius-sm);
      transition: all 0.2s;
    }
    .tab-btn:hover {
      color: var(--text-primary);
    }
    .tab-btn.active {
      background-color: rgba(255,255,255,0.06);
      color: var(--color-primary);
    }
    
    .pay-submit-btn {
      width: 100%;
      margin-top: 1.5rem;
      padding: 0.85rem;
    }
    
    /* UPI styles */
    .upi-instruction {
      font-size: 0.85rem;
      color: var(--text-secondary);
      line-height: 1.4;
      margin-bottom: 1.25rem;
    }
    .qr-code-box {
      display: inline-flex;
      flex-direction: column;
      align-items: center;
      gap: 0.5rem;
      margin-bottom: 1.5rem;
    }
    .qr-timer {
      font-size: 0.75rem;
      color: var(--text-muted);
    }
    .upi-id-group {
      max-width: 280px;
      margin: 0 auto;
    }
    
    /* Success Card */
    .success-card {
      max-width: 550px;
      margin: 2rem auto 0;
      padding: 3rem 2rem;
    }
    .success-icon {
      width: 64px;
      height: 64px;
      border-radius: 50%;
      background-color: rgba(16, 185, 129, 0.1);
      color: var(--color-success);
      border: 2px solid var(--color-success);
      font-size: 2.25rem;
      font-weight: 800;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      margin-bottom: 1.5rem;
      box-shadow: 0 0 15px rgba(16, 185, 129, 0.2);
    }
    .success-card h2 {
      font-family: var(--font-heading);
      font-size: 1.85rem;
      font-weight: 800;
      margin-bottom: 0.5rem;
    }
    .success-msg {
      color: var(--text-secondary);
      font-size: 0.9rem;
      margin-bottom: 2rem;
    }
    .receipt-box {
      background-color: rgba(255,255,255,0.02);
      border-radius: var(--radius-md);
      padding: 1.25rem;
      text-align: left;
      margin-bottom: 2rem;
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }
    .receipt-row {
      display: flex;
      justify-content: space-between;
      font-size: 0.88rem;
    }
    .receipt-row span {
      color: var(--text-secondary);
    }
    .success-btn {
      width: 100%;
      padding: 0.85rem;
    }
  `]
})
export class PaymentsComponent implements OnInit {
  billId: number | null = null;
  planId: number | null = null;
  planName = '';
  amount = 0;
  
  selectedMethod: 'CARD' | 'UPI' = 'CARD';
  processing = false;
  paymentSuccess = false;
  receipt: any = null;

  // Card details
  cardName = '';
  cardNumber = '';
  cardExpiry = '';
  cardCvv = '';
  
  // UPI details
  upiId = '';

  private apiService = inject(ApiService);
  private router = inject(Router);

  ngOnInit(): void {
    const userId = this.apiService.getUserId();
    if (!userId) {
      this.router.navigate(['/login']);
      return;
    }

    // Read navigation history state parameters
    const navigation = this.router.getCurrentNavigation();
    const state = navigation?.extras?.state || window.history.state;
    
    if (state) {
      if (state.billId) this.billId = state.billId;
      if (state.planId) this.planId = state.planId;
      if (state.planName) this.planName = state.planName;
      if (state.amount) this.amount = state.amount;
    }
  }

  submitPayment(): void {
    const userId = this.apiService.getUserId();
    if (!userId) return;

    this.processing = true;

    const payload = {
      billId: this.billId,
      planId: this.planId,
      amount: this.amount,
      paymentMethod: this.selectedMethod === 'CARD' ? 'CREDIT_CARD' : 'UPI',
      cardNumber: this.cardNumber,
      expiryDate: this.cardExpiry,
      cvv: this.cardCvv,
      upiId: this.upiId
    };

    this.apiService.processPayment(userId, payload).subscribe({
      next: (res) => {
        this.processing = false;
        this.receipt = res;
        this.paymentSuccess = true;
      },
      error: () => {
        this.processing = false;
        alert('Simulated transaction failed. Please check payment validation details.');
      }
    });
  }
}
