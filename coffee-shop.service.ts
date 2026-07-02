import { Injectable, signal, computed, effect } from '@angular/core';
import { MenuItem, OrderItem, InventoryItem, DailyStats, Customization, OrderStatus } from '../models/coffee.models';
@Injectable({
  providedIn: 'root'
})
export class CoffeeShopService {
  // --- MENU STATE ---
  menu = signal<MenuItem[]>([
    {
      id: 'espresso',
      name: 'Espresso',
      description: 'Rich, bold, and concentrated double shot of pure espresso.',
      basePrice: 3.25,
      category: 'Espresso',
      iconSvg: 'espresso',
      available: true
    },
    {
      id: 'latte',
      name: 'Caffè Latte',
      description: 'Double shot of espresso balanced with steamed milk and a light layer of foam.',
      basePrice: 4.50,
      category: 'Espresso',
      iconSvg: 'latte',
      available: true
    },
    {
      id: 'cappuccino',
      name: 'Cappuccino',
      description: 'Espresso with equal parts steamed milk and thick milk foam.',
      basePrice: 4.50,
      category: 'Espresso',
      iconSvg: 'cappuccino',
      available: true
    },
    {
      id: 'americano',
      name: 'Caffè Americano',
      description: 'Espresso shots topped with hot water, creating a light layer of crema.',
      basePrice: 3.50,
      category: 'Espresso',
      iconSvg: 'americano',
      available: true
    },
    {
      id: 'flat-white',
      name: 'Flat White',
      description: 'Smooth ristretto shots of espresso with velvety microfoam milk.',
      basePrice: 4.75,
      category: 'Espresso',
      iconSvg: 'flatwhite',
      available: true
    },
    {
      id: 'caramel-macchiato',
      name: 'Caramel Macchiato',
      description: 'Steamed milk with vanilla syrup, marked with espresso and drizzled with caramel.',
      basePrice: 5.25,
      category: 'Specialty',
      iconSvg: 'macchiato',
      available: true
    },
    {
      id: 'vanilla-latte',
      name: 'Vanilla Latte',
      description: 'Espresso with steamed milk and sweet, fragrant vanilla syrup.',
      basePrice: 5.00,
      category: 'Specialty',
      iconSvg: 'latte',
      available: true
    },
    {
      id: 'matcha-latte',
      name: 'Matcha Green Tea Latte',
      description: 'Premium sweetened matcha green tea whisked with steamed milk.',
      basePrice: 5.25,
      category: 'Tea',
      iconSvg: 'matcha',
      available: true
    },
    {
      id: 'cold-brew',
      name: 'Signature Cold Brew',
      description: 'Slow-steeped for 20 hours for an ultra-smooth, full-bodied coffee.',
      basePrice: 4.25,
      category: 'Cold',
      iconSvg: 'coldbrew',
      available: true
    }
  ]);
  // --- INVENTORY STATE ---
  inventory = signal<InventoryItem[]>([
    { id: 'beans', name: 'Espresso Coffee Beans', quantity: 1500, minThreshold: 300, unit: 'g', costPerUnit: 0.03, category: 'beans' },
    { id: 'milk_whole', name: 'Whole Milk', quantity: 4000, minThreshold: 800, unit: 'ml', costPerUnit: 0.002, category: 'milk' },
    { id: 'milk_oat', name: 'Barista Oat Milk', quantity: 3000, minThreshold: 600, unit: 'ml', costPerUnit: 0.004, category: 'milk' },
    { id: 'milk_almond', name: 'Almond Milk', quantity: 2000, minThreshold: 500, unit: 'ml', costPerUnit: 0.0045, category: 'milk' },
    { id: 'milk_soy', name: 'Soy Milk', quantity: 2000, minThreshold: 500, unit: 'ml', costPerUnit: 0.0035, category: 'milk' },
    { id: 'syrup_vanilla', name: 'Vanilla Syrup', quantity: 1000, minThreshold: 200, unit: 'ml', costPerUnit: 0.015, category: 'syrup' },
    { id: 'syrup_caramel', name: 'Caramel Drizzle/Syrup', quantity: 1000, minThreshold: 200, unit: 'ml', costPerUnit: 0.018, category: 'syrup' },
    { id: 'matcha', name: 'Ceremonial Matcha', quantity: 250, minThreshold: 50, unit: 'g', costPerUnit: 0.15, category: 'dry' },
    { id: 'whipped_cream', name: 'Whipped Cream Canister', quantity: 500, minThreshold: 100, unit: 'g', costPerUnit: 0.025, category: 'dry' },
    { id: 'cup_s', name: '8oz Cups (S)', quantity: 50, minThreshold: 10, unit: 'pcs', costPerUnit: 0.10, category: 'hardware' },
    { id: 'cup_m', name: '12oz Cups (M)', quantity: 50, minThreshold: 10, unit: 'pcs', costPerUnit: 0.12, category: 'hardware' },
    { id: 'cup_l', name: '16oz Cups (L)', quantity: 50, minThreshold: 10, unit: 'pcs', costPerUnit: 0.15, category: 'hardware' }
  ]);
  // --- ORDERS STATE ---
  orders = signal<OrderItem[]>([]);
  // --- VIEW TABS STATE ---
  activeTab = signal<'customer' | 'barista' | 'inventory' | 'analytics'>('customer');
  // --- ANALYTICS STATE ---
  dailyStats = signal<DailyStats>({
    revenue: 0,
    ordersServed: 0,
    ordersCancelled: 0,
    avgPrepTime: 0,
    popularDrinks: {},
    hourlySales: {}
  });
  // --- NOTIFICATION BANNER (Low stock alerts) ---
  lowStockItems = computed(() => {
    return this.inventory().filter(item => item.quantity <= item.minThreshold);
  });
  constructor() {
    // Load state from localStorage on init if exists (adds realism)
    try {
      const storedOrders = localStorage.getItem('aroma_orders');
      const storedInventory = localStorage.getItem('aroma_inventory');
      const storedStats = localStorage.getItem('aroma_stats');
      
      if (storedOrders) this.orders.set(JSON.parse(storedOrders).map((o: any) => ({ ...o, timestamp: new Date(o.timestamp) })));
      if (storedInventory) this.inventory.set(JSON.parse(storedInventory));
      if (storedStats) this.dailyStats.set(JSON.parse(storedStats));
    } catch (e) {
      console.warn('Failed to load storage data:', e);
    }
    // Reactively save to localStorage when changes occur
    effect(() => {
      try {
        localStorage.setItem('aroma_orders', JSON.stringify(this.orders()));
        localStorage.setItem('aroma_inventory', JSON.stringify(this.inventory()));
        localStorage.setItem('aroma_stats', JSON.stringify(this.dailyStats()));
      } catch (e) {
        console.warn('Failed to save state to localStorage:', e);
      }
    });
    // Update menu availability dynamically based on inventory levels
    effect(() => {
      const inv = this.inventory();
      const updatedMenu = this.menu().map(drink => {
        // Run a dry run check with standard settings to see if it can be prepared
        const canMakeBasic = this.checkIngredientsAvailability(drink.id, {
          size: 'M',
          milk: drink.id.includes('matcha') || drink.id.includes('latte') || drink.id.includes('macchiato') || drink.id.includes('cappuccino') || drink.id.includes('flat') ? 'Whole' : 'None',
          sweetness: 'Medium',
          extraShots: false,
          whippedCream: false,
          instructions: ''
        });
        return { ...drink, available: canMakeBasic.available };
      });
      // Prevent infinite loops by checking if values actually changed
      const menuStr = JSON.stringify(this.menu());
      const updatedStr = JSON.stringify(updatedMenu);
      if (menuStr !== updatedStr) {
        this.menu.set(updatedMenu);
      }
    });
  }
  // Calculate final customized drink price
  calculatePrice(basePrice: number, cust: Customization): number {
    let price = basePrice;
    
    // Size upgrade
    if (cust.size === 'M') price += 0.50;
    if (cust.size === 'L') price += 0.90;
    // Milk upgrade
    if (cust.milk === 'Oat') price += 0.60;
    if (cust.milk === 'Almond') price += 0.65;
    if (cust.milk === 'Soy') price += 0.50;
    // Extra Espresso Shot
    if (cust.extraShots) price += 1.00;
    // Whipped Cream
    if (cust.whippedCream) price += 0.50;
    return parseFloat(price.toFixed(2));
  }
  // Determine needed ingredients for a customized drink
  getRequiredIngredients(drinkId: string, cust: Customization): { [key: string]: number } {
    const reqs: { [key: string]: number } = {};
    // 1. Cups
    if (cust.size === 'S') reqs['cup_s'] = 1;
    else if (cust.size === 'M') reqs['cup_m'] = 1;
    else reqs['cup_l'] = 1;
    // Multipliers for quantity based on size
    const sizeMultiplier = cust.size === 'S' ? 1 : cust.size === 'M' ? 1.25 : 1.5;
    // 2. Coffee Beans
    const espressoBased = ['espresso', 'latte', 'cappuccino', 'americano', 'flat-white', 'caramel-macchiato', 'vanilla-latte'];
    if (espressoBased.includes(drinkId)) {
      let grams = 18 * sizeMultiplier; // Base 18g double shot
      if (drinkId === 'espresso' && cust.size === 'S') {
        grams = 9; // Single shot for small espresso
      }
      if (cust.extraShots) {
        grams += 9; // Additional 9g per shot
      }
      reqs['beans'] = parseFloat(grams.toFixed(1));
    }
    if (drinkId === 'cold-brew') {
      reqs['beans'] = parseFloat((25 * sizeMultiplier).toFixed(1));
    }
    // 3. Milk
    const milkBased = ['latte', 'cappuccino', 'flat-white', 'caramel-macchiato', 'vanilla-latte', 'matcha-latte'];
    if (milkBased.includes(drinkId)) {
      let baseVolume = 180;
      if (drinkId === 'cappuccino') baseVolume = 140;
      if (drinkId === 'flat-white') baseVolume = 120;
      if (drinkId === 'matcha-latte') baseVolume = 200;
      const volume = baseVolume * sizeMultiplier;
      const milkKey = `milk_${cust.milk.toLowerCase()}`;
      reqs[milkKey] = parseFloat(volume.toFixed(0));
    }
    // 4. Syrups
    if (drinkId === 'caramel-macchiato') {
      reqs['syrup_caramel'] = parseFloat((15 * sizeMultiplier).toFixed(1));
    }
    if (drinkId === 'vanilla-latte') {
      reqs['syrup_vanilla'] = parseFloat((15 * sizeMultiplier).toFixed(1));
    }
    // 5. Matcha
    if (drinkId === 'matcha-latte') {
      reqs['matcha'] = parseFloat((6 * sizeMultiplier).toFixed(1));
    }
    // 6. Whipped Cream
    if (cust.whippedCream) {
      reqs['whipped_cream'] = 15; // 15g
    }
    return reqs;
  }
  // Check if ingredients are available for a given order configuration
  checkIngredientsAvailability(drinkId: string, cust: Customization): { available: boolean; missingItem?: string } {
    const reqs = this.getRequiredIngredients(drinkId, cust);
    const invMap = new Map(this.inventory().map(i => [i.id, i.quantity]));
    for (const [key, amount] of Object.entries(reqs)) {
      const availableQty = invMap.get(key) || 0;
      if (availableQty < amount) {
        const item = this.inventory().find(i => i.id === key);
        return { available: false, missingItem: item?.name || key };
      }
    }
    return { available: true };
  }
  // --- ACTIONS ---
  // Place order
  placeOrder(customerName: string, drinkId: string, customization: Customization): OrderItem | null {
    const drink = this.menu().find(d => d.id === drinkId);
    if (!drink) return null;
    const check = this.checkIngredientsAvailability(drinkId, customization);
    if (!check.available) {
      console.error(`Cannot place order: out of ${check.missingItem}`);
      return null;
    }
    const price = this.calculatePrice(drink.basePrice, customization);
    const newOrder: OrderItem = {
      id: Math.random().toString(36).substring(2, 9).toUpperCase(),
      menuItemId: drinkId,
      name: drink.name,
      customization: { ...customization },
      finalPrice: price,
      status: 'pending',
      timestamp: new Date(),
      customerName: customerName || 'Valued Guest',
      prepProgress: 0
    };
    // Deduct ingredients immediately to hold them in lock-state
    this.deductInventory(drinkId, customization);
    this.orders.update(prev => [newOrder, ...prev]);
    return newOrder;
  }
  // Update order status
  updateOrderStatus(orderId: string, status: OrderStatus, options?: { preparationTime?: number; baristaNotes?: string }) {
    this.orders.update(prev => {
      return prev.map(o => {
        if (o.id === orderId) {
          const updated = { ...o, status };
          
          if (status === 'preparing') {
            updated.prepProgress = 0;
          }
          if (status === 'completed') {
            updated.prepProgress = 100;
            updated.preparationTime = options?.preparationTime || Math.floor((Date.now() - o.timestamp.getTime()) / 1000);
            updated.baristaNotes = options?.baristaNotes || 'Brewed with care';
            // Log analytics
            this.logCompletedAnalytics(updated);
          }
          if (status === 'cancelled') {
            updated.prepProgress = 0;
            // Refund ingredients back to inventory
            this.refundInventory(o.menuItemId, o.customization);
            this.logCancelledAnalytics();
          }
          return updated;
        }
        return o;
      });
    });
  }
  // Update prep progress incrementally (for simulation)
  updateOrderProgress(orderId: string, progress: number) {
    this.orders.update(prev => {
      return prev.map(o => {
        if (o.id === orderId) {
          return { ...o, prepProgress: progress };
        }
        return o;
      });
    });
  }
  // Restock inventory item
  restockItem(itemId: string, amount: number) {
    this.inventory.update(prev => {
      return prev.map(item => {
        if (item.id === itemId) {
          return { ...item, quantity: item.quantity + amount };
        }
        return item;
      });
    });
  }
  // Set inventory item quantity directly
  setInventoryQuantity(itemId: string, qty: number) {
    this.inventory.update(prev => {
      return prev.map(item => {
        if (item.id === itemId) {
          return { ...item, quantity: Math.max(0, qty) };
        }
        return item;
      });
    });
  }
  // Helper to deduct ingredients from inventory
  private deductInventory(drinkId: string, cust: Customization) {
    const reqs = this.getRequiredIngredients(drinkId, cust);
    this.inventory.update(prev => {
      return prev.map(item => {
        if (reqs[item.id]) {
          return { ...item, quantity: Math.max(0, parseFloat((item.quantity - reqs[item.id]).toFixed(1))) };
        }
        return item;
      });
    });
  }
  // Helper to refund ingredients back to inventory (upon cancellation)
  private refundInventory(drinkId: string, cust: Customization) {
    const reqs = this.getRequiredIngredients(drinkId, cust);
    this.inventory.update(prev => {
      return prev.map(item => {
        if (reqs[item.id]) {
          return { ...item, quantity: parseFloat((item.quantity + reqs[item.id]).toFixed(1)) };
        }
        return item;
      });
    });
  }
  // Log statistics for completed orders
  private logCompletedAnalytics(order: OrderItem) {
    const hour = new Date().getHours() + ':00';
    this.dailyStats.update(prev => {
      const popular = { ...prev.popularDrinks };
      popular[order.name] = (popular[order.name] || 0) + 1;
      const hourly = { ...prev.hourlySales };
      hourly[hour] = parseFloat(((hourly[hour] || 0) + order.finalPrice).toFixed(2));
      const newServedCount = prev.ordersServed + 1;
      const currentAvg = prev.avgPrepTime || 0;
      const incomingPrep = order.preparationTime || 15; // default 15s if missing
      const newAvg = parseFloat(((currentAvg * prev.ordersServed + incomingPrep) / newServedCount).toFixed(1));
      return {
        revenue: parseFloat((prev.revenue + order.finalPrice).toFixed(2)),
        ordersServed: newServedCount,
        ordersCancelled: prev.ordersCancelled,
        avgPrepTime: newAvg,
        popularDrinks: popular,
        hourlySales: hourly
      };
    });
  }
  // Log statistics for cancelled orders
  private logCancelledAnalytics() {
    this.dailyStats.update(prev => ({
      ...prev,
      ordersCancelled: prev.ordersCancelled + 1
    }));
  }
  // Reset all application data (demo reset)
  resetDemoData() {
    localStorage.removeItem('aroma_orders');
    localStorage.removeItem('aroma_inventory');
    localStorage.removeItem('aroma_stats');
    
    this.orders.set([]);
    this.inventory.set([
      { id: 'beans', name: 'Espresso Coffee Beans', quantity: 1500, minThreshold: 300, unit: 'g', costPerUnit: 0.03, category: 'beans' },
      { id: 'milk_whole', name: 'Whole Milk', quantity: 4000, minThreshold: 800, unit: 'ml', costPerUnit: 0.002, category: 'milk' },
      { id: 'milk_oat', name: 'Barista Oat Milk', quantity: 3000, minThreshold: 600, unit: 'ml', costPerUnit: 0.004, category: 'milk' },
      { id: 'milk_almond', name: 'Almond Milk', quantity: 2000, minThreshold: 500, unit: 'ml', costPerUnit: 0.0045, category: 'milk' },
      { id: 'milk_soy', name: 'Soy Milk', quantity: 2000, minThreshold: 500, unit: 'ml', costPerUnit: 0.0035, category: 'milk' },
      { id: 'syrup_vanilla', name: 'Vanilla Syrup', quantity: 1000, minThreshold: 200, unit: 'ml', costPerUnit: 0.015, category: 'syrup' },
      { id: 'syrup_caramel', name: 'Caramel Drizzle/Syrup', quantity: 1000, minThreshold: 200, unit: 'ml', costPerUnit: 0.018, category: 'syrup' },
      { id: 'matcha', name: 'Ceremonial Matcha', quantity: 250, minThreshold: 50, unit: 'g', costPerUnit: 0.15, category: 'dry' },
      { id: 'whipped_cream', name: 'Whipped Cream Canister', quantity: 500, minThreshold: 100, unit: 'g', costPerUnit: 0.025, category: 'dry' },
      { id: 'cup_s', name: '8oz Cups (S)', quantity: 50, minThreshold: 10, unit: 'pcs', costPerUnit: 0.10, category: 'hardware' },
      { id: 'cup_m', name: '12oz Cups (M)', quantity: 50, minThreshold: 10, unit: 'pcs', costPerUnit: 0.12, category: 'hardware' },
      { id: 'cup_l', name: '16oz Cups (L)', quantity: 50, minThreshold: 10, unit: 'pcs', costPerUnit: 0.15, category: 'hardware' }
    ]);
    this.dailyStats.set({
      revenue: 0,
      ordersServed: 0,
      ordersCancelled: 0,
      avgPrepTime: 0,
      popularDrinks: {},
      hourlySales: {}
    });
  }
  seedSimulationData() {
    const currentHour = new Date().getHours();
    
    // Seed mock orders
    const mockDrinks = [
      { id: 'latte', name: 'Caffè Latte', basePrice: 4.50, nameCust: 'Emma' },
      { id: 'cappuccino', name: 'Cappuccino', basePrice: 4.50, nameCust: 'Liam' },
      { id: 'espresso', name: 'Espresso', basePrice: 3.25, nameCust: 'Sophia' },
      { id: 'caramel-macchiato', name: 'Caramel Macchiato', basePrice: 5.25, nameCust: 'Olivia' },
      { id: 'cold-brew', name: 'Signature Cold Brew', basePrice: 4.25, nameCust: 'Jackson' },
      { id: 'vanilla-latte', name: 'Vanilla Latte', basePrice: 5.00, nameCust: 'Lucas' },
      { id: 'matcha-latte', name: 'Matcha Green Tea Latte', basePrice: 5.25, nameCust: 'Ava' },
      { id: 'flat-white', name: 'Flat White', basePrice: 4.75, nameCust: 'Isabella' }
    ];
    const mockOrders: OrderItem[] = [];
    const popular: { [key: string]: number } = {};
    const hourly: { [hour: string]: number } = {};
    let totalRevenue = 0;
    let totalPrepTime = 0;
    
    // Create 15 orders spread over the last 5 hours
    for (let i = 0; i < 15; i++) {
      const drink = mockDrinks[i % mockDrinks.length];
      const hourOffset = Math.floor(i / 3); // 3 orders per hour
      const targetHour = (currentHour - hourOffset + 24) % 24;
      const hourStr = `${targetHour}:00`;
      
      const customization: Customization = {
        size: i % 3 === 0 ? 'S' : i % 3 === 1 ? 'M' : 'L',
        milk: drink.id.includes('espresso') ? 'None' : i % 2 === 0 ? 'Oat' : 'Whole',
        sweetness: i % 2 === 0 ? 'Medium' : 'Low',
        extraShots: i % 4 === 0,
        whippedCream: i % 5 === 0,
        instructions: ''
      };
      
      const price = this.calculatePrice(drink.basePrice, customization);
      const prepTime = Math.floor(Math.random() * 25) + 12; // 12s to 37s
      const timestamp = new Date();
      timestamp.setHours(targetHour);
      timestamp.setMinutes(Math.floor(Math.random() * 50) + 5);
      mockOrders.push({
        id: `MOCK${i + 100}`,
        menuItemId: drink.id,
        name: drink.name,
        customization,
        finalPrice: price,
        status: 'completed',
        timestamp,
        customerName: drink.nameCust,
        prepProgress: 100,
        preparationTime: prepTime,
        baristaNotes: i % 2 === 0 ? 'Double shot microfoam' : 'Espresso art design'
      });
      // Aggregate stats
      popular[drink.name] = (popular[drink.name] || 0) + 1;
      hourly[hourStr] = parseFloat(((hourly[hourStr] || 0) + price).toFixed(2));
      totalRevenue += price;
      totalPrepTime += prepTime;
    }
    // Sort mock orders by timestamp desc
    mockOrders.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
    this.orders.set(mockOrders);
    this.dailyStats.set({
      revenue: parseFloat(totalRevenue.toFixed(2)),
      ordersServed: 15,
      ordersCancelled: 2,
      avgPrepTime: parseFloat((totalPrepTime / 15).toFixed(1)),
      popularDrinks: popular,
      hourlySales: hourly
    });
    // Slightly deplete inventory to match
    this.inventory.update(prev => {
      return prev.map(item => {
        let newQty = item.quantity;
        if (item.id === 'beans') newQty -= 280;
        if (item.id.startsWith('milk')) newQty -= 1200;
        if (item.id.startsWith('cup')) newQty -= 15;
        return { ...item, quantity: Math.max(50, newQty) };
      });
    });
  }
}
