import { Component, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CoffeeShopService } from './services/coffee-shop.service';
import { AudioService } from './services/audio.service';
import { AnalyticsDashboardComponent } from './components/analytics-dashboard/analytics-dashboard';
import { BaristaDashboardComponent } from "./components/barista-dashboard/barista-dashboard";
import { InventoryManagerComponent } from "./components/inventory-manager/inventory-manager";
import { CustomerKioskComponent } from "./components/customer-kiosk/customer-kiosk";

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    AnalyticsDashboardComponent,
    BaristaDashboardComponent,
    InventoryManagerComponent,
    CustomerKioskComponent
],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  shopService = inject(CoffeeShopService);
  audioService = inject(AudioService);
  // Compute active orders count to show badge in tab header
  activeQueueCount = computed(() => {
    return this.shopService.orders().filter(o => o.status === 'pending' || o.status === 'preparing').length;
  });
  // Check if sound is enabled
  soundIcon = computed(() => {
    return this.audioService.isSoundEnabled() ? '🔊' : '🔇';
  });
  toggleAudio() {
    this.audioService.toggleSound();
  }
}
