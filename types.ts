export interface Branch {
  id: string;
  name: string;
  location: string;
  phone: string;
}

export enum Category {
  Breakfast = 'Breakfast',
  Lunch = 'Lunch',
  Dinner = 'Dinner',
  Soup = 'Soup',
  Desserts = 'Desserts',
  SideDish = 'Side Dish',
  Appetizer = 'Appetizer',
  Beverages = 'Beverages',
}

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  image: string;
  category: string;
  stock: number;
  barcode: string;
  branchId?: string;
}

export interface CartItem extends MenuItem {
  quantity: number;
  notes?: string;
}

export interface CategoryItem {
  id: string;
  name: string;
  icon: string;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderEmail: string;
  text: string;
  timestamp: Date;
  branchName?: string;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  coins: number;
}

export interface Order {
  id: string;
  items: CartItem[];
  subTotal: number;
  tax: number;
  discount: number;
  total: number;
  paymentMethod: 'Card' | 'Cash' | 'Paylater' | 'Mobile Banking';
  timestamp: Date;
  customerId?: string;
  coinsEarned: number;
  branchId?: string;
}

export interface Task {
  id: string;
  title: string;
  status: 'todo' | 'in-progress' | 'done';
  dueDate: Date;
  branchId?: string;
}

export interface CalendarEvent {
  id: string;
  date: Date;
  title: string;
  type: 'inventory' | 'meeting' | 'other';
  branchId?: string;
}

export interface AppSettings {
  storeName: string;
  currency: string;
  taxRate: number;
  address: string;
  paymentMethods: {
    cash: boolean;
    card: boolean;
    paylater: boolean;
    mobile: boolean;
  };
}

export interface UserProfile {
  name: string;
  role: 'owner' | 'manager';
  email: string;
  phone: string;
  location: string;
  assignedBranchId?: string; // If role is manager, they are locked to this branch
}