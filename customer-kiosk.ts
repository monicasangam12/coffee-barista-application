import { Component, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CoffeeShopService } from '../../services/coffee-shop.service';
import { AudioService } from '../../services/audio.service';
import { MenuItem, Customization, DrinkSize, MilkType, SweetnessLevel } from '../../models/coffee.models';
@Component({
  selector: 'app-customer-kiosk',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="kiosk-container">
      <!-- Left side: Drink Category Filters and Menu Grid -->
      <div class="menu-section">
        <div class="section-header">
          <h2>Craft Your Drink</h2>
          <p class="subtitle">Select a signature blend and customize to your taste</p>
        </div>
        <!-- Categories -->
        <div class="categories-bar">
          <button 
            *ngFor="let cat of categories" 
            [class.active]="selectedCategory() === cat"
            (click)="selectedCategory.set(cat)"
            class="category-btn">
            {{ cat }}
          </button>
        </div>
        <!-- Menu Grid -->
        <div class="menu-grid">
          <div 
            *ngFor="let drink of filteredMenu()" 
            class="drink-card"
            [class.unavailable]="!drink.available"
            (click)="selectDrink(drink)">
            
            <div class="drink-badge" *ngIf="!drink.available">Out of Stock</div>
            
            <div class="drink-icon-wrapper">
              <!-- Inline SVG Coffee Cups -->
              <svg *ngIf="drink.iconSvg === 'espresso'" viewBox="0 0 100 100" class="coffee-svg">
                <path d="M25,50 C25,75 45,75 50,75 C55,75 75,75 75,50" stroke="#d5b263" stroke-width="4" fill="none"/>
                <path d="M75,40 C83,40 85,48 75,50" stroke="#d5b263" stroke-width="4" fill="none"/>
                <path d="M22,35 L78,35 C78,35 80,45 78,50 L22,50 Z" fill="#3c2a21"/>
                <path d="M30,35 C35,20 40,25 40,15" stroke="#e5e5cb" stroke-width="2" stroke-linecap="round" fill="none" class="steam-line-1"/>
                <path d="M50,35 C55,20 52,25 58,15" stroke="#e5e5cb" stroke-width="2" stroke-linecap="round" fill="none" class="steam-line-2"/>
                <rect x="15" y="75" width="70" height="6" rx="3" fill="#3c2a21"/>
              </svg>
              <svg *ngIf="drink.iconSvg === 'latte'" viewBox="0 0 100 100" class="coffee-svg">
                <path d="M30,25 L35,80 C36,83 64,83 65,80 L70,25 Z" fill="rgba(213, 178, 99, 0.1)" stroke="#d5b263" stroke-width="4"/>
                <!-- Coffee layers -->
                <path d="M35,78 C38,81 62,81 65,78 L63,60 L37,60 Z" fill="#3c2a21"/> <!-- Espresso -->
                <path d="M37,60 L63,60 L61,35 L39,35 Z" fill="#bfa38a"/> <!-- Steamed Milk -->
                <path d="M39,35 L61,35 L60,26 L40,26 Z" fill="#f5ede3"/> <!-- Milk Foam -->
                <!-- Steam -->
                <path d="M42,20 C45,10 42,12 48,5" stroke="#e5e5cb" stroke-width="2" stroke-linecap="round" fill="none" class="steam-line-1"/>
                <path d="M52,20 C55,10 52,12 58,5" stroke="#e5e5cb" stroke-width="2" stroke-linecap="round" fill="none" class="steam-line-2"/>
              </svg>
              <svg *ngIf="drink.iconSvg === 'cappuccino'" viewBox="0 0 100 100" class="coffee-svg">
                <path d="M20,40 C20,75 50,80 50,80 C50,80 80,75 80,40" stroke="#d5b263" stroke-width="4" fill="none"/>
                <path d="M80,35 C90,35 92,48 80,50" stroke="#d5b263" stroke-width="4" fill="none"/>
                <path d="M18,30 L82,30 C82,30 84,40 82,45 L18,45 Z" fill="#3c2a21"/>
                <path d="M22,30 C30,18 70,18 78,30 Z" fill="#f5ede3" stroke="#e5e5cb" stroke-width="2"/> <!-- Mounded Foam -->
                <!-- Cocoa powder dust -->
                <circle cx="45" cy="24" r="1.5" fill="#3c2a21"/>
                <circle cx="50" cy="22" r="1" fill="#3c2a21"/>
                <circle cx="55" cy="25" r="1.5" fill="#3c2a21"/>
                <circle cx="40" cy="26" r="1" fill="#3c2a21"/>
              </svg>
              <svg *ngIf="drink.iconSvg === 'americano'" viewBox="0 0 100 100" class="coffee-svg">
                <path d="M20,40 C20,70 40,75 50,75 C60,75 80,70 80,40 Z" fill="#1e140f" stroke="#d5b263" stroke-width="4"/>
                <path d="M80,35 C88,35 90,45 80,48" stroke="#d5b263" stroke-width="4" fill="none"/>
                <ellipse cx="50" cy="40" rx="30" ry="8" fill="#3c2a21"/>
                <path d="M23,38 C28,34 72,34 77,38" stroke="#d5b263" stroke-width="2" fill="none" opacity="0.6"/> <!-- Crema rim -->
              </svg>
              <svg *ngIf="drink.iconSvg === 'flatwhite'" viewBox="0 0 100 100" class="coffee-svg">
                <path d="M20,45 C20,72 40,78 50,78 C60,78 80,72 80,45 Z" fill="#3c2a21" stroke="#d5b263" stroke-width="4"/>
                <ellipse cx="50" cy="45" rx="30" ry="8" fill="#50372a"/>
                <path d="M38,44 C42,42 58,42 62,44 C66,46 34,46 38,44" fill="#f5ede3"/> <!-- Rossetta art dot -->
                <path d="M80,40 C88,40 90,50 80,53" stroke="#d5b263" stroke-width="4" fill="none"/>
              </svg>
              <svg *ngIf="drink.iconSvg === 'macchiato'" viewBox="0 0 100 100" class="coffee-svg">
                <path d="M30,25 L35,80 C36,83 64,83 65,80 L70,25 Z" fill="rgba(213, 178, 99, 0.1)" stroke="#d5b263" stroke-width="4"/>
                <path d="M35,78 C38,81 62,81 65,78 L63,60 L37,60 Z" fill="#bfa38a"/> <!-- Caramel base -->
                <path d="M37,60 L63,60 L61,40 L39,40 Z" fill="#3c2a21"/> <!-- Espresso shot -->
                <path d="M39,40 L61,40 L59,25 L41,25 Z" fill="#f5ede3"/> <!-- Foam -->
                <!-- Caramel syrup lattice on top -->
                <path d="M43,26 L57,26 M45,29 L55,29 M47,32 L53,32" stroke="#d5b263" stroke-width="2" stroke-linecap="round"/>
              </svg>
              <svg *ngIf="drink.iconSvg === 'matcha'" viewBox="0 0 100 100" class="coffee-svg">
                <path d="M22,50 C22,75 42,78 50,78 C58,78 78,75 78,50 Z" fill="#3a5f35" stroke="#d5b263" stroke-width="4"/>
                <ellipse cx="50" cy="50" rx="28" ry="7" fill="#5a8b54"/>
                <path d="M35,49 C42,47 58,47 65,49" stroke="#f5ede3" stroke-width="3" stroke-linecap="round" fill="none"/> <!-- Matcha art -->
                <path d="M78,45 C86,45 88,52 78,55" stroke="#d5b263" stroke-width="4" fill="none"/>
              </svg>
              <svg *ngIf="drink.iconSvg === 'coldbrew'" viewBox="0 0 100 100" class="coffee-svg">
                <path d="M32,25 L36,80 C37,83 63,83 64,80 L68,25 Z" fill="#140a05" stroke="#d5b263" stroke-width="4"/>
                <!-- Ice Cubes -->
                <rect x="42" y="35" width="12" height="12" rx="2" fill="rgba(255,255,255,0.25)" transform="rotate(15 48 41)"/>
                <rect x="52" y="50" width="10" height="10" rx="2" fill="rgba(255,255,255,0.2)" transform="rotate(-25 57 55)"/>
                <!-- Condensation drops -->
                <circle cx="36" cy="45" r="1" fill="#fff" opacity="0.5"/>
                <circle cx="64" cy="55" r="1.5" fill="#fff" opacity="0.4"/>
              </svg>
            </div>
            <div class="drink-details">
              <h3>{{ drink.name }}</h3>
              <p class="desc">{{ drink.description }}</p>
              <div class="price-row">
                <span class="price">\${{ drink.basePrice.toFixed(2) }}</span>
                <button class="add-button" [disabled]="!drink.available">Customize</button>
              </div>
            </div>
          </div>
        </div>
      </div>
      <!-- Right side: Active Cart & Customizer Panel -->
      <div class="kiosk-sidebar">
        <!-- 1. Customizer Screen (if a drink is selected) -->
        <div class="customizer-panel" *ngIf="selectedDrink(); else cartView">
          <div class="panel-header">
            <button class="back-btn" (click)="cancelCustomization()">&larr; Back to Menu</button>
            <h3>Customize {{ selectedDrink()?.name }}</h3>
          </div>
          <div class="customizer-scroll">
            <!-- Cup Size Selection -->
            <div class="custom-group">
              <label>Cup Size</label>
              <div class="size-selector">
                <div 
                  class="size-option" 
                  [class.active]="customOptions.size === 'S'"
                  (click)="setSize('S')">
                  <div class="cup-size-icon s"></div>
                  <span>Small (8oz)</span>
                  <span class="size-addon">+\$0.00</span>
                </div>
                <div 
                  class="size-option" 
                  [class.active]="customOptions.size === 'M'"
                  (click)="setSize('M')">
                  <div class="cup-size-icon m"></div>
                  <span>Medium (12oz)</span>
                  <span class="size-addon">+\$0.50</span>
                </div>
                <div 
                  class="size-option" 
                  [class.active]="customOptions.size === 'L'"
                  (click)="setSize('L')">
                  <div class="cup-size-icon l"></div>
                  <span>Large (16oz)</span>
                  <span class="size-addon">+\$0.90</span>
                </div>
              </div>
            </div>
            <!-- Milk Selection (Only for milk-based drinks) -->
            <div class="custom-group" *ngIf="isMilkBased()">
              <label>Milk Selection</label>
              <div class="milk-grid">
                <button 
                  *ngFor="let milk of milks" 
                  [class.active]="customOptions.milk === milk"
                  (click)="setMilk(milk)"
                  class="milk-btn">
                  {{ milk }}
                  <span class="milk-addon">
                    {{ milk === 'Whole' ? '+\$0.00' : milk === 'Oat' || milk === 'Almond' ? '+\$0.60' : '+\$0.50' }}
                  </span>
                </button>
              </div>
            </div>
            <!-- Sweetness Level -->
            <div class="custom-group">
              <label>Sweetness Level</label>
              <div class="sweet-selector">
                <button 
                  *ngFor="let lvl of sweetnessLevels" 
                  [class.active]="customOptions.sweetness === lvl"
                  (click)="setSweetness(lvl)"
                  class="sweet-btn">
                  {{ lvl }}
                </button>
              </div>
            </div>
            <!-- Add-ons -->
            <div class="custom-group">
              <label>Extra Boosts</label>
              <div class="addon-toggle-row">
                <div class="addon-item">
                  <div class="addon-label">
                    <strong>Extra Espresso Shot</strong>
                    <p class="addon-desc">Adds a rich double shot punch (+\$1.00)</p>
                  </div>
                  <label class="switch">
                    <input type="checkbox" [(ngModel)]="customOptions.extraShots">
                    <span class="slider"></span>
                  </label>
                </div>
                <div class="addon-item">
                  <div class="addon-label">
                    <strong>Whipped Cream</strong>
                    <p class="addon-desc">Sweet and velvety cloud on top (+\$0.50)</p>
                  </div>
                  <label class="switch">
                    <input type="checkbox" [(ngModel)]="customOptions.whippedCream">
                    <span class="slider"></span>
                  </label>
                </div>
              </div>
            </div>
            <!-- Special Instructions -->
            <div class="custom-group">
              <label>Special Instructions</label>
              <textarea 
                placeholder="E.g. Extra hot, light ice, room for cream..." 
                [(ngModel)]="customOptions.instructions"
                rows="2" 
                class="instructions-input">
              </textarea>
            </div>
          </div>
          <!-- Price & Add-To-Cart Footer -->
          <div class="customizer-footer">
            <div class="price-summary">
              <span class="label">Total Price:</span>
              <span class="value">\${{ currentCalculatedPrice().toFixed(2) }}</span>
            </div>
            
            <div class="stock-check" *ngIf="!stockCheck().available">
              <span class="warning-text">&times; Out of stock: {{ stockCheck().missingItem }}</span>
            </div>
            <button 
              class="confirm-add-btn" 
              [disabled]="!stockCheck().available"
              (click)="addSelectedToCart()">
              Add to Order
            </button>
          </div>
        </div>
        <!-- 2. Cart View (Default Kiosk Sidebar) -->
        <ng-template #cartView>
          <div class="cart-panel">
            <h3>Current Order</h3>
            <div class="cart-items" *ngIf="cart().length > 0; else emptyCart">
              <div class="cart-card" *ngFor="let item of cart(); let idx = index">
                <div class="cart-card-header">
                  <span class="cart-item-name">{{ item.drink.name }}</span>
                  <span class="cart-item-price">\${{ item.price.toFixed(2) }}</span>
                </div>
                <div class="cart-item-customs">
                  <span>Size: {{ item.customization.size }}</span>
                  <span *ngIf="isDrinkMilkBased(item.drink.id)">Milk: {{ item.customization.milk }}</span>
                  <span>Sweetness: {{ item.customization.sweetness }}</span>
                  <span *ngIf="item.customization.extraShots">Add Shot</span>
                  <span *ngIf="item.customization.whippedCream">Whipped Cream</span>
                  <p class="item-notes" *ngIf="item.customization.instructions">"{{ item.customization.instructions }}"</p>
                </div>
                <button class="remove-item-btn" (click)="removeFromCart(idx)">&times; Remove</button>
              </div>
            </div>
            <ng-template #emptyCart>
              <div class="empty-cart-state">
                <svg viewBox="0 0 100 100" class="empty-cart-svg">
                  <circle cx="50" cy="45" r="25" fill="none" stroke="rgba(229, 229, 203, 0.15)" stroke-width="4"/>
                  <path d="M40,40 L45,45 M60,40 L55,45 M43,55 Q50,62 57,55" stroke="rgba(229, 229, 203, 0.15)" stroke-width="3" stroke-linecap="round" fill="none"/>
                </svg>
                <p>Your tray is empty.</p>
                <span>Select a drink to get started.</span>
              </div>
            </ng-template>
            <!-- Checkout Details -->
            <div class="checkout-footer" *ngIf="cart().length > 0">
              <div class="customer-input-group">
                <label for="custName">Customer Name</label>
                <input 
                  type="text" 
                  id="custName" 
                  placeholder="Enter name for order" 
                  [(ngModel)]="customerName"
                  class="name-field">
              </div>
              <div class="cart-totals">
                <div class="total-row">
                  <span>Subtotal</span>
                  <span>\${{ cartSubtotal().toFixed(2) }}</span>
                </div>
                <div class="total-row tax">
                  <span>Tax (8%)</span>
                  <span>\${{ (cartSubtotal() * 0.08).toFixed(2) }}</span>
                </div>
                <div class="total-row grand-total">
                  <span>Total</span>
                  <span>\${{ (cartSubtotal() * 1.08).toFixed(2) }}</span>
                </div>
              </div>
              <button class="place-order-btn" (click)="checkoutOrder()">
                Place Order (\${{ (cartSubtotal() * 1.08).toFixed(2) }})
              </button>
            </div>
          </div>
        </ng-template>
      </div>
    </div>
    <!-- Success Checkout Modal -->
    <div class="modal-overlay" *ngIf="showReceiptModal()">
      <div class="receipt-modal">
        <div class="checkmark-circle">
          <svg viewBox="0 0 52 52" class="checkmark">
            <circle cx="26" cy="26" r="25" fill="none" stroke="#22c55e" stroke-width="4"/>
            <path fill="none" stroke="#22c55e" stroke-width="4" stroke-linecap="round" d="M14 27l7.5 7.5 16-16"/>
          </svg>
        </div>
        <h2>Order Received!</h2>
        <p class="receipt-desc">We've sent your tickets to the barista queue.</p>
        
        <div class="ticket-slip">
          <div class="ticket-header">
            <h4>Aroma & Co. Coffee</h4>
            <span class="ticket-id">ID: {{ lastPlacedOrderIds().join(', ') }}</span>
          </div>
          <div class="ticket-date">{{ currentDateTimeString }}</div>
          <hr class="ticket-dash">
          
          <div class="ticket-items">
            <div class="ticket-item" *ngFor="let item of cartSummaryForReceipt()">
              <div class="ti-main">
                <span>1x {{ item.name }}</span>
                <span>\${{ item.price.toFixed(2) }}</span>
              </div>
              <span class="ti-custom">{{ item.customs }}</span>
            </div>
          </div>
          
          <hr class="ticket-dash">
          <div class="ticket-total">
            <span>Amount Paid</span>
            <span>\${{ (cartSubtotal() * 1.08).toFixed(2) }}</span>
          </div>
        </div>
        <button class="close-modal-btn" (click)="closeReceiptModal()">Start New Order</button>
      </div>
    </div>
  `,
  styles: [] // Core styles are imported from app.css to maintain a single styling system
})
export class CustomerKioskComponent {
  private shopService = inject(CoffeeShopService);
  private audioService = inject(AudioService);
  categories = ['All', 'Espresso', 'Specialty', 'Tea', 'Cold'];
  selectedCategory = signal<string>('All');
  // Menu items based on selected category
  filteredMenu = computed(() => {
    const cat = this.selectedCategory();
    const items = this.shopService.menu();
    if (cat === 'All') return items;
    return items.filter(item => item.category === cat);
  });
  // Selected drink for customization
  selectedDrink = signal<MenuItem | null>(null);
  // Default customization state
  customOptions: Customization = {
    size: 'M',
    milk: 'Whole',
    sweetness: 'Medium',
    extraShots: false,
    whippedCream: false,
    instructions: ''
  };
  milks: MilkType[] = ['Whole', 'Oat', 'Almond', 'Soy'];
  sweetnessLevels: SweetnessLevel[] = ['None', 'Low', 'Medium', 'High'];
  // Current active cart items
  cart = signal<{ drink: MenuItem; customization: Customization; price: number }[]>([]);
  customerName = '';
  // Modal Control
  showReceiptModal = signal(false);
  lastPlacedOrderIds = signal<string[]>([]);
  cartSummaryForReceipt = signal<{ name: string; customs: string; price: number }[]>([]);
  currentDateTimeString = '';
  // Compute live price during customization
  currentCalculatedPrice = computed(() => {
    const drink = this.selectedDrink();
    if (!drink) return 0;
    return this.shopService.calculatePrice(drink.basePrice, this.customOptions);
  });
  // Check ingredient availability live
  stockCheck = computed(() => {
    const drink = this.selectedDrink();
    if (!drink) return { available: true };
    return this.shopService.checkIngredientsAvailability(drink.id, this.customOptions);
  });
  cartSubtotal = computed(() => {
    return this.cart().reduce((sum, item) => sum + item.price, 0);
  });
  selectDrink(drink: MenuItem) {
    if (!drink.available) return;
    
    this.selectedDrink.set(drink);
    // Reset default options based on drink type
    this.customOptions = {
      size: 'M',
      milk: this.isDrinkMilkBased(drink.id) ? 'Whole' : 'None',
      sweetness: 'Medium',
      extraShots: false,
      whippedCream: false,
      instructions: ''
    };
  }
  isMilkBased(): boolean {
    const drink = this.selectedDrink();
    if (!drink) return false;
    return this.isDrinkMilkBased(drink.id);
  }
  isDrinkMilkBased(drinkId: string): boolean {
    const milkBased = ['latte', 'cappuccino', 'flat-white', 'caramel-macchiato', 'vanilla-latte', 'matcha-latte'];
    return milkBased.includes(drinkId);
  }
  setSize(size: DrinkSize) {
    this.customOptions = { ...this.customOptions, size };
  }
  setMilk(milk: MilkType) {
    this.customOptions = { ...this.customOptions, milk };
  }
  setSweetness(sweetness: SweetnessLevel) {
    this.customOptions = { ...this.customOptions, sweetness };
  }
  cancelCustomization() {
    this.selectedDrink.set(null);
  }
  addSelectedToCart() {
    const drink = this.selectedDrink();
    if (!drink) return;
    const price = this.currentCalculatedPrice();
    const itemToAdd = {
      drink,
      customization: { ...this.customOptions },
      price
    };
    this.cart.update(prev => [...prev, itemToAdd]);
    this.audioService.playOrderPlaced();
    this.selectedDrink.set(null); // Return to menu
  }
  removeFromCart(idx: number) {
    this.cart.update(prev => prev.filter((_, i) => i !== idx));
  }
  checkoutOrder() {
    if (this.cart().length === 0) return;
    
    this.currentDateTimeString = new Date().toLocaleString();
    const ids: string[] = [];
    const summary: { name: string; customs: string; price: number }[] = [];
    // Place all orders through service
    this.cart().forEach(item => {
      const placed = this.shopService.placeOrder(
        this.customerName, 
        item.drink.id, 
        item.customization
      );
      if (placed) {
        ids.push(placed.id);
        
        let cStr = `Size: ${item.customization.size}`;
        if (this.isDrinkMilkBased(item.drink.id)) cStr += `, ${item.customization.milk} Milk`;
        cStr += `, Sweet: ${item.customization.sweetness}`;
        if (item.customization.extraShots) cStr += `, +Shot`;
        if (item.customization.whippedCream) cStr += `, +Whipped`;
        
        summary.push({
          name: item.drink.name,
          customs: cStr,
          price: item.price
        });
      }
    });
    if (ids.length > 0) {
      this.lastPlacedOrderIds.set(ids);
      this.cartSummaryForReceipt.set(summary);
      this.showReceiptModal.set(true);
      // Play audio notification
      this.audioService.playOrderPlaced();
    }
  }
  closeReceiptModal() {
    this.showReceiptModal.set(false);
    this.cart.set([]);
    this.customerName = '';
  }
}