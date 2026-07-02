export type DrinkSize = 'S' | 'M' | 'L';
export type MilkType = 'Whole' | 'Oat' | 'Almond' | 'Soy' | 'None';
export type SweetnessLevel = 'None' | 'Low' | 'Medium' | 'High';
export type OrderStatus = 'pending' | 'preparing' | 'completed' | 'cancelled';
export interface Customization {
  size: DrinkSize;
  milk: MilkType;
  sweetness: SweetnessLevel;
  extraShots: boolean;
  whippedCream: boolean;
  instructions: string;
}
export interface MenuItem {
  id: string;
  name: string;
  description: string;
  basePrice: number;
  category: 'Espresso' | 'Brew' | 'Specialty' | 'Tea' | 'Cold';
  iconSvg: string;
  available: boolean;
}
export interface OrderItem {
  id: string;
  menuItemId: string;
  name: string;
  customization: Customization;
  finalPrice: number;
  status: OrderStatus;
  timestamp: Date;
  customerName: string;
  prepProgress?: number; // 0 to 100
  preparationTime?: number; // duration in seconds
  baristaNotes?: string;
}
export interface InventoryItem {
  id: string;
  name: string;
  quantity: number;
  minThreshold: number;
  unit: string;
  costPerUnit: number;
  category: 'beans' | 'milk' | 'syrup' | 'dry' | 'hardware';
}
export interface DailyStats {
  revenue: number;
  ordersServed: number;
  ordersCancelled: number;
  avgPrepTime: number; // in seconds
  popularDrinks: { [key: string]: number }; // drinkName -> count
  hourlySales: { [hour: string]: number }; // hour string -> revenue
}