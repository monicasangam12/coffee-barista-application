import { Component, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AudioService } from '../../services/audio.service';
import { CoffeeShopService } from '../../services/coffee-shop.service';

@Component({
  selector: 'app-analytics-dashboard',
  standalone: true,
  imports: [CommonModule],
   template: `
    <div class="analytics-container">
      <div class="analytics-header">
        <div>
          <h2>Analytics & Performance Hub</h2>
          <p class="subtitle">Real-time statistics, popular choices, and sales trends</p>
        </div>
        <button class="seed-data-btn" (click)="seedMockData()">📈 Simulate Sales Activity</button>
      </div>
      <!-- KPI Grid -->
      <div class="kpi-grid">
        <div class="kpi-card glow-bronze">
          <span class="kpi-title">Gross Revenue</span>
          <span class="kpi-value">\${{ stats().revenue.toFixed(2) }}</span>
          <div class="kpi-trend positive">↑ Live Sales</div>
        </div>
        <div class="kpi-card glow-green">
          <span class="kpi-title">Orders Served</span>
          <span class="kpi-value">{{ stats().ordersServed }}</span>
          <div class="kpi-trend positive">Success Rate: {{ getCompletionRate() }}%</div>
        </div>
        <div class="kpi-card glow-yellow">
          <span class="kpi-title">Average Speed</span>
          <span class="kpi-value">{{ stats().avgPrepTime }}s</span>
          <div class="kpi-trend neutral">Goal: Under 30s</div>
        </div>
        <div class="kpi-card glow-red">
          <span class="kpi-title">Cancelled Tickets</span>
          <span class="kpi-value">{{ stats().ordersCancelled }}</span>
          <div class="kpi-trend negative" *ngIf="stats().ordersCancelled > 0">Discard Rate: {{ getCancellationRate() }}%</div>
          <div class="kpi-trend neutral" *ngIf="stats().ordersCancelled === 0">Perfect record</div>
        </div>
      </div>
      <!-- Charts Section -->
      <div class="charts-layout">
        <!-- Left Column: Line Chart (Hourly Sales Trend) -->
        <div class="chart-card-full line-chart-card">
          <h3>Hourly Sales Trend ($)</h3>
          
          <div class="line-chart-container" *ngIf="hasSalesData(); else noSalesPlaceholder">
            <!-- Dynamic SVG Line Chart -->
            <svg viewBox="0 0 500 200" class="svg-line-chart">
              <defs>
                <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stop-color="#d5b263" stop-opacity="0.4"/>
                  <stop offset="100%" stop-color="#d5b263" stop-opacity="0.0"/>
                </linearGradient>
              </defs>
              
              <!-- Gridlines -->
              <line x1="40" y1="20" x2="480" y2="20" stroke="rgba(229, 229, 203, 0.08)" stroke-width="1"/>
              <line x1="40" y1="60" x2="480" y2="60" stroke="rgba(229, 229, 203, 0.08)" stroke-width="1"/>
              <line x1="40" y1="100" x2="480" y2="100" stroke="rgba(229, 229, 203, 0.08)" stroke-width="1"/>
              <line x1="40" y1="140" x2="480" y2="140" stroke="rgba(229, 229, 203, 0.08)" stroke-width="1"/>
              <line x1="40" y1="160" x2="480" y2="160" stroke="rgba(229, 229, 203, 0.2)" stroke-width="1"/>
              
              <!-- Line Path and Area Path -->
              <path [attr.d] stroke="none" fill="url(#chartGrad)" [attr.d]="chartPaths().areaPath" />
              <path [attr.d] fill="none" stroke="#d5b263" stroke-width="3" stroke-linecap="round" [attr.d]="chartPaths().linePath" />
              <!-- Data Dots -->
              <g *ngFor="let pt of chartPoints()">
                <circle [attr.cx]="pt.x" [attr.cy]="pt.y" r="5" fill="#1a120b" stroke="#d5b263" stroke-width="2"/>
                <text [attr.x]="pt.x" [attr.y]="pt.y - 10" text-anchor="middle" fill="#e5e5cb" font-size="9" class="tooltip-text">
                  \${{ pt.val.toFixed(0) }}
                </text>
              </g>
              <!-- X Axis Labels -->
              <text *ngFor="let pt of chartPoints()" [attr.x]="pt.x" y="180" text-anchor="middle" fill="rgba(229, 229, 203, 0.5)" font-size="10">
                {{ pt.label }}
              </text>
            </svg>
          </div>
        </div>
        <!-- Right Column: Popular Drink Leaderboard -->
        <div class="chart-card-half popularity-card">
          <h3>Top Selling Blends</h3>
          <div class="popularity-list" *ngIf="hasSalesData(); else noSalesPlaceholder">
            <div *ngFor="let item of popularityLeaderboard()" class="leaderboard-item">
              <div class="lb-header">
                <span class="lb-name">{{ item.name }}</span>
                <span class="lb-count">{{ item.count }} served</span>
              </div>
              <div class="lb-bar-bg">
                <div class="lb-bar-fill" [style.width.%]="item.percent" [style.background-color]="item.color"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <!-- No Sales Placeholder Template -->
      <ng-template #noSalesPlaceholder>
        <div class="no-chart-data">
          <p>No statistics logged for today yet.</p>
          <span>Click "Simulate Sales Activity" above to fill this panel with realistic live data.</span>
        </div>
      </ng-template>
    </div>
  `
})

export class AnalyticsDashboardComponent {

  shopService = inject(CoffeeShopService);
  private audioService = inject(AudioService);
  stats = computed(() => this.shopService.dailyStats());
  hasSalesData = computed(() => {
    return this.stats().ordersServed > 0;
  });
  getCompletionRate(): string {
    const total = this.stats().ordersServed + this.stats().ordersCancelled;
    if (total === 0) return '100';
    return ((this.stats().ordersServed / total) * 100).toFixed(0);
  }
  getCancellationRate(): string {
    const total = this.stats().ordersServed + this.stats().ordersCancelled;
    if (total === 0) return '0';
    return ((this.stats().ordersCancelled / total) * 100).toFixed(0);
  }
  // Transform popularity map into sorted array with percentages
  popularityLeaderboard = computed(() => {
    const popular = this.stats().popularDrinks;
    const entries = Object.entries(popular).map(([name, count]) => ({ name, count }));
    
    // Sort descending
    entries.sort((a, b) => b.count - a.count);
    
    const maxCount = entries.length > 0 ? entries[0].count : 1;
    
    // Assign custom drink colors
    const colors = ['#d5b263', '#a17a4c', '#8a653c', '#5c3a21', '#468b42', '#2d6a4f'];
    return entries.map((e, idx) => ({
      ...e,
      percent: Math.round((e.count / maxCount) * 100),
      color: colors[idx % colors.length]
    }));
  });
  // Calculate coordinates for SVG line chart
  chartPoints = computed(() => {
    const hourly = this.stats().hourlySales;
    if (Object.keys(hourly).length === 0) return [];
    // Sort hours chronologically (e.g. "9:00", "10:00")
    const sortedHours = Object.keys(hourly).sort((a, b) => {
      return parseInt(a) - parseInt(b);
    });
    // We only take the last 6 active hours to fit cleanly
    const displayHours = sortedHours.slice(-6);
    const values = displayHours.map(h => hourly[h]);
    const maxVal = Math.max(...values, 20); // standard baseline ceiling $20
    
    const width = 440; // width of drawable chart
    const startX = 40;
    const stepX = displayHours.length > 1 ? width / (displayHours.length - 1) : width;
    return displayHours.map((hour, idx) => {
      const val = hourly[hour];
      // Y goes down in SVG, so subtract from height
      // Height is 160px maximum drawable area (160 - 20 padding)
      const ratio = val / maxVal;
      const y = 160 - (ratio * 120); // maps values inside Y range 40px - 160px
      const x = startX + (idx * stepX);
      return { x, y, val, label: hour };
    });
  });
  // Compute SVG Path strings based on computed coordinates
  chartPaths = computed(() => {
    const pts = this.chartPoints();
    if (pts.length === 0) return { linePath: '', areaPath: '' };
    let linePath = `M ${pts[0].x} ${pts[0].y}`;
    let areaPath = `M ${pts[0].x} 160 L ${pts[0].x} ${pts[0].y}`;
    for (let i = 1; i < pts.length; i++) {
      linePath += ` L ${pts[i].x} ${pts[i].y}`;
      areaPath += ` L ${pts[i].x} ${pts[i].y}`;
    }
    areaPath += ` L ${pts[pts.length - 1].x} 160 Z`;
    return { linePath, areaPath };
  });
  seedMockData() {
    this.shopService.seedSimulationData();
    this.audioService.playOrderCompleted();
  }
}
