import { Component, OnInit, inject } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-plans',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page-container">
      <h2 class="page-title">Telecom Plans</h2>
      <p class="page-subtitle">Select and subscribe to our range of high-speed prepaid and postpaid plans.</p>

      <div class="filter-tabs card">
        <button 
          (click)="filterPlans('ALL')" 
          class="filter-btn" 
          [class.active]="activeFilter === 'ALL'">
          All Plans
        </button>
        <button 
          (click)="filterPlans('PREPAID')" 
          class="filter-btn" 
          [class.active]="activeFilter === 'PREPAID'">
          Prepaid
        </button>
        <button 
          (click)="filterPlans('POSTPAID')" 
          class="filter-btn" 
          [class.active]="activeFilter === 'POSTPAID'">
          Postpaid
        </button>
      </div>

      <div *ngIf="loading" class="loading-state">
        <div class="spinner"></div> Loading plans...
      </div>

      <div *ngIf="!loading" class="plans-grid">
        <div class="card plan-card" *ngFor="let plan of filteredPlans" [class.current-active]="isCurrentPlan(plan.id)">
          <div class="plan-badge-row">
            <span class="type-badge" [ngClass]="plan.type.toLowerCase()">{{ plan.type }}</span>
            <span *ngIf="isCurrentPlan(plan.id)" class="current-badge">Active Plan</span>
          </div>

          <h3 class="plan-title">{{ plan.name }}</h3>
          <div class="price-container">
            <span class="price-val">\${{ plan.price }}</span>
            <span class="price-cycle">/{{ plan.validityDays }} Days</span>
          </div>

          <p class="plan-desc">{{ plan.description }}</p>

          <div class="plan-features">
            <div class="feature-item">
              <span class="feature-label">Data Allowance:</span>
              <strong class="feature-value">{{ plan.dataGb }} GB</strong>
            </div>
            <div class="feature-item">
              <span class="feature-label">Voice Talktime:</span>
              <strong class="feature-value">{{ plan.talktime }}</strong>
            </div>
            <div class="feature-item">
              <span class="feature-label">SMS Limits:</span>
              <strong class="feature-value">{{ plan.sms }} SMS</strong>
            </div>
          </div>

          <button 
            [disabled]="isCurrentPlan(plan.id)" 
            (click)="selectPlan(plan)" 
            class="btn plan-action-btn"
            [class.btn-primary]="!isCurrentPlan(plan.id)"
            [class.btn-secondary]="isCurrentPlan(plan.id)">
            {{ isCurrentPlan(plan.id) ? 'Your Active Plan' : 'Subscribe & Pay' }}
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .filter-tabs {
      display: inline-flex;
      gap: 0.5rem;
      padding: 0.25rem;
      border-radius: var(--radius-md);
      margin-bottom: 2rem;
    }
    .filter-btn {
      padding: 0.5rem 1.25rem;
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
    .filter-btn:hover {
      color: var(--text-primary);
    }
    .filter-btn.active {
      background-color: rgba(255, 255, 255, 0.06);
      color: var(--color-primary);
    }

    .plans-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 1.5rem;
    }
    @media (max-width: 1200px) {
      .plans-grid {
        grid-template-columns: repeat(2, 1fr);
      }
    }
    @media (max-width: 768px) {
      .plans-grid {
        grid-template-columns: 1fr;
      }
    }

    .plan-card {
      display: flex;
      flex-direction: column;
      height: 100%;
      position: relative;
    }
    .plan-card.current-active {
      border-color: var(--color-success);
      box-shadow: 0 10px 25px -5px rgba(16, 185, 129, 0.12);
    }
    .plan-badge-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1.25rem;
    }
    .type-badge {
      font-size: 0.72rem;
      font-weight: 700;
      padding: 0.25rem 0.6rem;
      border-radius: 50px;
      text-transform: uppercase;
    }
    .type-badge.prepaid {
      background-color: rgba(56, 189, 248, 0.1);
      color: var(--color-primary);
      border: 1px solid rgba(56, 189, 248, 0.25);
    }
    .type-badge.postpaid {
      background-color: rgba(167, 139, 250, 0.1);
      color: var(--color-secondary);
      border: 1px solid rgba(167, 139, 250, 0.25);
    }
    .current-badge {
      font-size: 0.72rem;
      font-weight: 700;
      background-color: rgba(16, 185, 129, 0.1);
      color: var(--color-success);
      border: 1px solid rgba(16, 185, 129, 0.25);
      padding: 0.25rem 0.6rem;
      border-radius: 50px;
    }

    .plan-title {
      font-family: var(--font-heading);
      font-size: 1.25rem;
      font-weight: 700;
      margin-bottom: 0.5rem;
    }
    .price-container {
      margin-bottom: 1rem;
    }
    .price-val {
      font-size: 2rem;
      font-weight: 800;
      color: var(--text-primary);
    }
    .price-cycle {
      font-size: 0.85rem;
      color: var(--text-secondary);
    }

    .plan-desc {
      font-size: 0.85rem;
      color: var(--text-secondary);
      line-height: 1.4;
      margin-bottom: 1.5rem;
      flex-grow: 1;
    }

    .plan-features {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      background-color: rgba(255, 255, 255, 0.02);
      border-radius: var(--radius-md);
      padding: 0.75rem 1rem;
      margin-bottom: 1.5rem;
    }
    .feature-item {
      display: flex;
      justify-content: space-between;
      font-size: 0.85rem;
    }
    .feature-label {
      color: var(--text-secondary);
    }
    .feature-value {
      color: var(--text-primary);
    }

    .plan-action-btn {
      width: 100%;
      padding: 0.75rem;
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
  `]
})
export class PlansComponent implements OnInit {
  loading = true;
  plans: any[] = [];
  filteredPlans: any[] = [];
  activeFilter = 'ALL';
  activePlanId: number | null = null;

  private apiService = inject(ApiService);
  private router = inject(Router);

  ngOnInit(): void {
    const userId = this.apiService.getUserId();
    if (userId) {
      // 1. Get active user plan
      this.apiService.getActiveUserPlan(userId).subscribe({
        next: (userPlan) => {
          if (userPlan && userPlan.plan) {
            this.activePlanId = userPlan.plan.id;
          }
          this.loadPlans();
        },
        error: () => {
          this.loadPlans();
        }
      });
    }
  }

  loadPlans(): void {
    // 2. Get all plans
    this.apiService.getAllPlans().subscribe({
      next: (res) => {
        this.plans = res || [];
        this.filteredPlans = [...this.plans];
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      }
    });
  }

  filterPlans(type: string): void {
    this.activeFilter = type;
    if (type === 'ALL') {
      this.filteredPlans = [...this.plans];
    } else {
      this.filteredPlans = this.plans.filter((p) => p.type === type);
    }
  }

  isCurrentPlan(planId: number): boolean {
    return this.activePlanId === planId;
  }

  selectPlan(plan: any): void {
    // Route to payment page to simulate transaction
    this.router.navigate(['/payments'], {
      state: {
        planId: plan.id,
        planName: plan.name,
        amount: plan.price,
        type: 'PLAN_PURCHASE'
      }
    });
  }
}
