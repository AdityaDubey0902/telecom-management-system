import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-data-usage',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page-container">
      <h2 class="page-title">Data Usage Tracker</h2>
      <p class="page-subtitle">Track your high-speed internet consumption and daily usage trends.</p>

      <div *ngIf="loading" class="loading-state">
        <div class="spinner"></div> Loading usage stats...
      </div>

      <div *ngIf="!loading && usageLogs.length === 0" class="card empty-state text-center">
        <p>No usage logs recorded yet.</p>
      </div>

      <div *ngIf="!loading && usageLogs.length > 0" class="usage-layout">
        <!-- Visual Bar Chart -->
        <div class="card chart-card">
          <h3>📊 Daily Consumption Trends (Last 7 Days)</h3>
          <div class="bar-chart">
            <div class="bar-container" *ngFor="let log of usageLogs">
              <div class="bar-value-label">{{ log.dataUsedMb }} MB</div>
              <div class="bar-wrapper">
                <div 
                  class="bar-fill" 
                  [style.height.%]="getBarHeight(log.dataUsedMb)">
                </div>
              </div>
              <div class="bar-date-label">{{ log.usageDate | date:'E dd' }}</div>
            </div>
          </div>
        </div>

        <!-- Details List -->
        <div class="card details-card">
          <h3>📋 Detailed Logs</h3>
          <div class="logs-list">
            <div class="log-item" *ngFor="let log of usageLogs.slice().reverse()">
              <div class="log-date">
                <span>📅</span> {{ log.usageDate | date:'EEEE, MMMM d, yyyy' }}
              </div>
              <div class="log-value">
                <strong>{{ log.dataUsedMb }} MB</strong> consumed
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .usage-layout {
      display: grid;
      grid-template-columns: 3fr 2fr;
      gap: 1.5rem;
      margin-top: 1.5rem;
    }
    @media (max-width: 992px) {
      .usage-layout {
        grid-template-columns: 1fr;
      }
    }
    
    .chart-card h3, .details-card h3 {
      font-family: var(--font-heading);
      font-size: 1.1rem;
      margin-bottom: 2rem;
    }

    /* Bar Chart styles */
    .bar-chart {
      display: flex;
      justify-content: space-around;
      align-items: flex-end;
      height: 250px;
      padding-top: 2rem;
      border-bottom: 1px solid var(--border-color);
      margin-bottom: 1rem;
    }
    .bar-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      width: 60px;
    }
    .bar-value-label {
      font-size: 0.72rem;
      color: var(--color-primary);
      font-weight: 700;
      margin-bottom: 0.5rem;
    }
    .bar-wrapper {
      width: 24px;
      height: 160px;
      background-color: rgba(255, 255, 255, 0.03);
      border-radius: 50px;
      overflow: hidden;
      display: flex;
      align-items: flex-end;
    }
    .bar-fill {
      width: 100%;
      background: linear-gradient(to top, var(--color-primary), var(--color-secondary));
      border-radius: 50px;
      animation: growUp 0.8s cubic-bezier(0.17, 0.67, 0.83, 0.67) forwards;
      transform-origin: bottom;
    }
    .bar-date-label {
      font-size: 0.75rem;
      color: var(--text-secondary);
      margin-top: 0.75rem;
      text-transform: uppercase;
      font-weight: 500;
    }
    
    @keyframes growUp {
      from { transform: scaleY(0); }
      to { transform: scaleY(1); }
    }

    /* Details List */
    .logs-list {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
      max-height: 280px;
      overflow-y: auto;
      padding-right: 0.5rem;
    }
    .log-item {
      display: flex;
      justify-content: space-between;
      padding: 0.75rem 1rem;
      background-color: rgba(255, 255, 255, 0.02);
      border-radius: var(--radius-md);
      font-size: 0.88rem;
    }
    .log-date {
      color: var(--text-secondary);
    }
    .log-value strong {
      color: var(--color-primary);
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
export class DataUsageComponent implements OnInit {
  loading = true;
  usageLogs: any[] = [];
  maxUsage = 100;

  private apiService = inject(ApiService);

  ngOnInit(): void {
    const userId = this.apiService.getUserId();
    if (userId) {
      this.apiService.getUserDataUsage(userId).subscribe({
        next: (res) => {
          this.usageLogs = res || [];
          if (this.usageLogs.length > 0) {
            // Find max usage to scale the bars correctly
            const maxVal = Math.max(...this.usageLogs.map((log) => log.dataUsedMb));
            this.maxUsage = maxVal > 0 ? maxVal : 100;
          }
          this.loading = false;
        },
        error: () => {
          this.loading = false;
        }
      });
    }
  }

  getBarHeight(value: number): number {
    return (value / this.maxUsage) * 100;
  }
}
