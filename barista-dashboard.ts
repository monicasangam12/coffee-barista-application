import { Component, inject, signal, computed, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CoffeeShopService } from '../../services/coffee-shop.service';
import { AudioService } from '../../services/audio.service';
import { OrderItem, OrderStatus } from '../../models/coffee.models';
@Component({
  selector: 'app-barista-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="barista-container">
      <!-- Top Metrics Bar -->
      <div class="metrics-bar">
        <div class="metric-card">
          <span class="m-label">Active Queue</span>
          <span class="m-value">{{ activeOrdersCount() }}</span>
          <span class="m-sub">Pending / Preparing</span>
        </div>
        <div class="metric-card">
          <span class="m-label">Completed Today</span>
          <span class="m-value text-green">{{ completedOrdersCount() }}</span>
          <span class="m-sub">Served to guests</span>
        </div>
        <div class="metric-card">
          <span class="m-label">Avg Prep Time</span>
          <span class="m-value text-gold">{{ formatTime(shopService.dailyStats().avgPrepTime) }}</span>
          <span class="m-sub">Per completed drink</span>
        </div>
        <div class="metric-card">
          <span class="m-label">Cancelled Orders</span>
          <span class="m-value text-red">{{ shopService.dailyStats().ordersCancelled }}</span>
          <span class="m-sub">Refunded/discarded</span>
        </div>
      </div>
      <!-- Dashboard Layout -->
      <div class="dashboard-grid">
        <!-- Left: Active Orders Queue -->
        <div class="queue-section">
          <div class="section-title-row">
            <h3>Active Queue ({{ activeQueue().length }} Orders)</h3>
            <div class="toggle-group">
              <button 
                [class.active]="filterStatus() === 'all'" 
                (click)="filterStatus.set('all')"
                class="pill-btn">
                All Active
              </button>
              <button 
                [class.active]="filterStatus() === 'pending'" 
                (click)="filterStatus.set('pending')"
                class="pill-btn orange">
                Pending
              </button>
              <button 
                [class.active]="filterStatus() === 'preparing'" 
                (click)="filterStatus.set('preparing')"
                class="pill-btn blue">
                Preparing
              </button>
            </div>
          </div>
          <div class="queue-list" *ngIf="activeQueue().length > 0; else emptyQueue">
            <div 
              *ngFor="let order of filteredActiveQueue()" 
              class="order-ticket"
              [class.preparing]="order.status === 'preparing'"
              [class.ready]="order.prepProgress === 100">
              
              <div class="ticket-top">
                <span class="order-id">#{{ order.id }}</span>
                <span class="order-time">{{ order.timestamp | date:'shortTime' }}</span>
                <span class="order-status-tag" [class]="order.status">{{ order.status }}</span>
              </div>
              <div class="ticket-body">
                <div class="customer-info">
                  <strong>{{ order.customerName }}</strong>
                </div>
                
                <h4 class="drink-title">{{ order.name }}</h4>
                
                <ul class="ticket-customs">
                  <li>Size: {{ order.customization.size }}</li>
                  <li *ngIf="order.customization.milk !== 'None'">Milk: {{ order.customization.milk }}</li>
                  <li>Sweetness: {{ order.customization.sweetness }}</li>
                  <li *ngIf="order.customization.extraShots" class="text-gold font-bold">+ Extra Shot</li>
                  <li *ngIf="order.customization.whippedCream" class="text-cream">+ Whipped Cream</li>
                </ul>
                <p class="ticket-notes" *ngIf="order.customization.instructions">
                  💡 "{{ order.customization.instructions }}"
                </p>
                <!-- Brewing Simulation Progress Bar -->
                <div class="brewing-progress-container" *ngIf="order.status === 'preparing'">
                  <div class="progress-bar-bg">
                    <div class="progress-bar-fill" [style.width.%]="order.prepProgress"></div>
                  </div>
                  <div class="progress-text-row">
                    <span class="progress-pct">{{ order.prepProgress }}%</span>
                    <span class="progress-msg">
                      {{ order.prepProgress! < 30 ? 'Grinding & Tamping...' : 
                         order.prepProgress! < 70 ? 'Extracting Shot...' : 
                         order.prepProgress! < 100 ? 'Steaming Milk...' : 'Ready to Serve!' }}
                    </span>
                  </div>
                </div>
              </div>
              <!-- Barista Notes Input (Visible during prep) -->
              <div class="barista-notes-field" *ngIf="order.status === 'preparing'">
                <input 
                  type="text" 
                  placeholder="Barista note (e.g. Latte Art Heart)" 
                  [(ngModel)]="orderNotes[order.id]" 
                  class="barista-notes-input">
              </div>
              <div class="ticket-actions">
                <!-- If Pending -->
                <button 
                  *ngIf="order.status === 'pending'" 
                  class="action-btn start-btn" 
                  (click)="startPreparing(order)">
                  ☕ Start Brewing
                </button>
                <!-- If Preparing and in progress -->
                <button 
                  *ngIf="order.status === 'preparing' && order.prepProgress! < 100" 
                  class="action-btn prep-btn"
                  [disabled]="true">
                  <span class="spinner"></span> Steaming...
                </button>
                <!-- If Preparing and complete -->
                <button 
                  *ngIf="order.status === 'preparing' && order.prepProgress === 100" 
                  class="action-btn serve-btn glow-btn" 
                  (click)="completeOrder(order)">
                  🔔 Serve Drink
                </button>
                <button 
                  class="action-btn cancel-btn" 
                  (click)="cancelOrder(order.id)">
                  Cancel
                </button>
              </div>
            </div>
          </div>
          <ng-template #emptyQueue>
            <div class="empty-queue-state">
              <div class="coffe-machine-icon">☕</div>
              <h4>All caught up!</h4>
              <p>No active orders in the queue. Pull a shot or take a break.</p>
            </div>
          </ng-template>
        </div>
        <!-- Right: Recent Order History -->
        <div class="history-section">
          <h3>Completed History (Today)</h3>
          <div class="history-list" *ngIf="recentHistory().length > 0; else emptyHistory">
            <div *ngFor="let order of recentHistory()" class="history-card" [class.cancelled]="order.status === 'cancelled'">
              <div class="history-header">
                <span class="h-name">{{ order.customerName }}</span>
                <span class="h-status" [class]="order.status">{{ order.status }}</span>
              </div>
              <div class="h-drink">1x {{ order.name }} ({{ order.customization.size }})</div>
              
              <div class="h-details" *ngIf="order.status === 'completed'">
                <span>⏱ Prep Time: {{ order.preparationTime }}s</span>
                <span *ngIf="order.baristaNotes" class="h-note">✍ "{{ order.baristaNotes }}"</span>
              </div>
              <div class="h-details text-red" *ngIf="order.status === 'cancelled'">
                <span>Refunded to inventory</span>
              </div>
              <div class="h-time-price">
                <span>{{ order.timestamp | date:'shortTime' }}</span>
                <span>\${{ order.finalPrice.toFixed(2) }}</span>
              </div>
            </div>
          </div>
          <ng-template #emptyHistory>
            <div class="empty-history-state">
              <p>No orders processed yet.</p>
            </div>
          </ng-template>
        </div>
      </div>
    </div>
  `
})
export class BaristaDashboardComponent implements OnDestroy {
  shopService = inject(CoffeeShopService);
  private audioService = inject(AudioService);
  filterStatus = signal<'all' | 'pending' | 'preparing'>('all');
  intervals: { [orderId: string]: any } = {};
  orderNotes: { [orderId: string]: string } = {};
  // Compute active orders
  activeQueue = computed(() => {
    return this.shopService.orders().filter(o => o.status === 'pending' || o.status === 'preparing');
  });
  filteredActiveQueue = computed(() => {
    const queue = this.activeQueue();
    const filter = this.filterStatus();
    if (filter === 'all') return queue;
    return queue.filter(o => o.status === filter);
  });
  // Completed & Cancelled orders
  recentHistory = computed(() => {
    return this.shopService.orders().filter(o => o.status === 'completed' || o.status === 'cancelled').slice(0, 15);
  });
  activeOrdersCount = computed(() => this.activeQueue().length);
  
  completedOrdersCount = computed(() => {
    return this.shopService.orders().filter(o => o.status === 'completed').length;
  });
  formatTime(seconds: number): string {
    if (!seconds) return '0s';
    if (seconds < 60) return `${Math.round(seconds)}s`;
    const mins = Math.floor(seconds / 60);
    const secs = Math.round(seconds % 60);
    return `${mins}m ${secs}s`;
  }
  startPreparing(order: OrderItem) {
    if (order.status !== 'pending') return;
    this.shopService.updateOrderStatus(order.id, 'preparing');
    this.audioService.playBrewing();
    let progress = 0;
    const duration = 5000; // 5 seconds total preparation time
    const intervalTime = 100; // update every 100ms
    const step = 100 / (duration / intervalTime);
    this.intervals[order.id] = setInterval(() => {
      progress += step;
      if (progress >= 100) {
        progress = 100;
        clearInterval(this.intervals[order.id]);
        delete this.intervals[order.id];
      }
      this.shopService.updateOrderProgress(order.id, Math.round(progress));
    }, intervalTime);
  }
  completeOrder(order: OrderItem) {
    // Stop any running interval if completed prematurely
    if (this.intervals[order.id]) {
      clearInterval(this.intervals[order.id]);
      delete this.intervals[order.id];
    }
    const note = this.orderNotes[order.id] || 'Brewed with care';
    this.shopService.updateOrderStatus(order.id, 'completed', {
      preparationTime: 12, // simulated preparation time log
      baristaNotes: note
    });
    this.audioService.playOrderCompleted();
    delete this.orderNotes[order.id];
  }
  cancelOrder(orderId: string) {
    if (this.intervals[orderId]) {
      clearInterval(this.intervals[orderId]);
      delete this.intervals[orderId];
    }
    
    this.shopService.updateOrderStatus(orderId, 'cancelled');
    this.audioService.playAlert();
    delete this.orderNotes[orderId];
  }
  ngOnDestroy() {
    // Clean up any remaining simulation timers
    Object.keys(this.intervals).forEach(key => {
      clearInterval(this.intervals[key]);
    });
  }
}