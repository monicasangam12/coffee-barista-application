import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CoffeeShopService } from '../../services/coffee-shop.service';
import { AudioService } from '../../services/audio.service';
import { InventoryItem } from '../../models/coffee.models';
@Component({
  selector: 'app-inventory-manager',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="inventory-container">
      <div class="inventory-header">
        <div>
          <h2>Stock & Inventory Ledger</h2>
          <p class="subtitle">Monitor raw materials, refill levels, and trigger restock orders</p>
        </div>
        <div class="header-actions">
          <button class="restock-all-btn" (click)="restockAll()">⚡ Quick Refill All</button>
          <button class="reset-demo-btn" (click)="confirmReset()">Reset Demo Data</button>
        </div>
      </div>
      <!-- Low Stock Notice Banner -->
      <div class="alert-banner" *ngIf="shopService.lowStockItems().length > 0">
        <span class="warning-icon">⚠️</span>
        <div class="alert-content">
          <strong>Low Stock Alert!</strong>
          <p>
            The following ingredients have fallen below critical thresholds: 
            {{ getLowStockNames() }}. Menu availability has been restricted.
          </p>
        </div>
        <button class="dismiss-alert-btn" (click)="restockAllLow()">Refill Warnings</button>
      </div>
      <!-- Grid of Raw Materials -->
      <div class="inventory-grid">
        <div 
          *ngFor="let item of shopService.inventory()" 
          class="inventory-card"
          [class.low-stock]="item.quantity <= item.minThreshold">
          
          <div class="card-top">
            <span class="item-category-tag" [class]="item.category">{{ item.category }}</span>
            <span class="item-status-dot" [class.warning]="item.quantity <= item.minThreshold"></span>
          </div>
          <div class="card-body">
            <h3 class="item-name">{{ item.name }}</h3>
            
            <div class="gauge-section">
              <div class="gauge-header">
                <span class="qty-text">
                  <strong>{{ item.quantity }}</strong> / {{ getMaxQtyForDisplay(item.id) }}{{ item.unit }}
                </span>
                <span class="pct-text">{{ getPercentage(item) }}%</span>
              </div>
              <div class="gauge-bar-bg">
                <div 
                  class="gauge-bar-fill" 
                  [class.low]="item.quantity <= item.minThreshold"
                  [style.width.%]="getPercentage(item)">
                </div>
              </div>
              <div class="min-threshold-line">
                <span>Threshold: {{ item.minThreshold }}{{ item.unit }}</span>
              </div>
            </div>
            <!-- Manual Edit Input -->
            <div class="manual-qty-row">
              <label>Set Qty:</label>
              <div class="input-stepper">
                <button (click)="adjustQty(item.id, -100)">-100</button>
                <input 
                  type="number" 
                  [value]="item.quantity" 
                  (change)="onQtyInputChange(item.id, $event)"
                  class="qty-number-input">
                <button (click)="adjustQty(item.id, 100)">+100</button>
              </div>
            </div>
          </div>
          <!-- Quick Refill Actions -->
          <div class="card-footer">
            <button class="refill-btn" (click)="quickRefill(item)">
              + Refill {{ getRefillAmount(item.id) }}{{ item.unit }}
            </button>
            <button class="deplete-btn" (click)="depleteItem(item.id)">
              🗑 Empty
            </button>
          </div>
        </div>
      </div>
      
      <!-- Demo Simulation Guide -->
      <div class="simulation-card">
        <h3>💡 Barista Testing Sandbox</h3>
        <p>
          To test <strong>out-of-stock menu states</strong> in the customer kiosk:
        </p>
        <ol>
          <li>Click <strong>🗑 Empty</strong> on <em>Espresso Coffee Beans</em> or <em>Whole Milk</em>.</li>
          <li>Switch to the <strong>Customer Kiosk</strong> tab.</li>
          <li>Observe that drinks requiring those items will show <strong>"Out of Stock"</strong> and their buttons will be disabled.</li>
          <li>Click <strong>⚡ Quick Refill All</strong> to restore operations.</li>
        </ol>
      </div>
    </div>
  `
})
export class InventoryManagerComponent {
  shopService = inject(CoffeeShopService);
  private audioService = inject(AudioService);
  getLowStockNames(): string {
    return this.shopService.lowStockItems().map(i => i.name).join(', ');
  }
  // Simulated capacities for display percentages
  getMaxQtyForDisplay(id: string): number {
    const capacities: { [key: string]: number } = {
      beans: 2000,
      milk_whole: 5000,
      milk_oat: 4000,
      milk_almond: 3000,
      milk_soy: 3000,
      syrup_vanilla: 1500,
      syrup_caramel: 1500,
      matcha: 500,
      whipped_cream: 1000,
      cup_s: 150,
      cup_m: 150,
      cup_l: 150
    };
    return capacities[id] || 1000;
  }
  getPercentage(item: InventoryItem): number {
    const max = this.getMaxQtyForDisplay(item.id);
    const pct = (item.quantity / max) * 100;
    return Math.min(100, Math.max(0, Math.round(pct)));
  }
  getRefillAmount(id: string): number {
    if (id.startsWith('milk')) return 1000; // 1 Liter
    if (id === 'beans') return 500; // 500g bag
    if (id.startsWith('syrup')) return 500; // 500ml
    if (id === 'matcha' || id === 'whipped_cream') return 150;
    if (id.startsWith('cup')) return 50; // 50 cups
    return 100;
  }
  quickRefill(item: InventoryItem) {
    const amt = this.getRefillAmount(item.id);
    this.shopService.restockItem(item.id, amt);
    this.audioService.playOrderPlaced(); // quick confirmation sound
  }
  depleteItem(itemId: string) {
    this.shopService.setInventoryQuantity(itemId, 0);
    this.audioService.playAlert();
  }
  adjustQty(itemId: string, diff: number) {
    const item = this.shopService.inventory().find(i => i.id === itemId);
    if (item) {
      const target = Math.max(0, item.quantity + diff);
      this.shopService.setInventoryQuantity(itemId, target);
    }
  }
  onQtyInputChange(itemId: string, event: Event) {
    const val = (event.target as HTMLInputElement).value;
    const numeric = parseInt(val, 10);
    if (!isNaN(numeric)) {
      this.shopService.setInventoryQuantity(itemId, numeric);
    }
  }
  restockAll() {
    this.shopService.inventory().forEach(item => {
      const max = this.getMaxQtyForDisplay(item.id);
      const needed = max - item.quantity;
      if (needed > 0) {
        this.shopService.restockItem(item.id, needed);
      }
    });
    this.audioService.playOrderCompleted(); // positive sound
  }
  restockAllLow() {
    this.shopService.lowStockItems().forEach(item => {
      const max = this.getMaxQtyForDisplay(item.id);
      const needed = max - item.quantity;
      if (needed > 0) {
        this.shopService.restockItem(item.id, needed);
      }
    });
    this.audioService.playOrderCompleted();
  }
  confirmReset() {
    if (confirm('Are you sure you want to reset all orders, inventory and stats? This resets the demo.')) {
      this.shopService.resetDemoData();
      this.audioService.playAlert();
    }
  }
}