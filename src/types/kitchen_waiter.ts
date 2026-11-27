/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type KitchenTaskStatus = 'PENDING' | 'ACCEPTED' | 'PREPARING' | 'READY' | 'DELAYED' | 'UNAVAILABLE';

export type TaskPriority = 'Normal' | 'High' | 'Urgent';

export type CombinedOrderStatus = 'NEW' | 'PENDING' | 'PREPARING' | 'READY' | 'SERVED' | 'CANCELLED';

export type ServiceRequestType = 
  | 'Water' 
  | 'Extra Cutlery & Plates' 
  | 'Menu Assistance' 
  | 'Bill Request' 
  | 'General Assistance'
  | 'Table Cleaning Request';

export type ServiceRequestStatus = 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'ESCALATED';

export interface KitchenStation {
  id: string;
  restaurantId: string;
  name: string; // e.g. "Rice & Biryani Station", "Roti & Bread Station", "Curry Station", "Tandoor & Grill Station", "Beverages Station", "Desserts Station"
  description: string;
  isActive: boolean;
  assignedChefIds: string[];
}

export interface ChefUser {
  id: string;
  restaurantId: string;
  name: string;
  email: string;
  phone: string;
  assignedStationId: string | null;
  activeStatus: 'Active' | 'On Break' | 'Offline';
  specialization: string;
}

export interface WaiterUser {
  id: string;
  restaurantId: string;
  name: string;
  email: string;
  phone: string;
  assignedTableNumbers: string[];
  activeStatus: 'On Duty' | 'Break' | 'Off Duty';
  canViewAllTables?: boolean;
}

export interface KitchenTask {
  id: string;
  orderId: string;
  restaurantId: string;
  tableNumber: string;
  menuItemId: string;
  dishName: string;
  quantity: number;
  customizations?: string;
  stationId: string | null; // null if unassigned, triggers manager attention
  stationName: string;
  status: KitchenTaskStatus;
  priority: TaskPriority;
  assignedChefId: string | null;
  assignedChefName?: string;
  orderReceivedTime: string; // ISO
  acceptedTime?: string;
  prepStartTime?: string;
  readyTime?: string;
  delayReason?: string;
  unavailableReason?: string;
  estimatedPrepMinutes: number;
  elapsedSeconds?: number;
}

export interface OrderItem {
  id: string;
  menuItemId: string;
  name: string;
  price: number;
  quantity: number;
  isVeg: boolean;
  stationId: string | null;
  stationName: string;
  customizations?: string;
  status: KitchenTaskStatus;
  taskId: string;
}

export interface RestaurantOrder {
  id: string; // e.g. "ORD-1042"
  orderNumber: string;
  restaurantId: string;
  tableNumber: string;
  customerName: string;
  partySize: number;
  waiterId: string | null;
  waiterName?: string;
  items: OrderItem[];
  combinedStatus: CombinedOrderStatus;
  servingPreference: 'Serve All Together' | 'Serve As Ready';
  specialInstructions?: string;
  totalAmount: number;
  taxesAmount: number; // 5% GST
  grandTotal: number;
  createdAt: string; // ISO
  readyAt?: string;
  servedAt?: string;
  isPaid: boolean;
}

export interface ServiceRequest {
  id: string;
  restaurantId: string;
  tableNumber: string;
  requestType: ServiceRequestType;
  details?: string;
  status: ServiceRequestStatus;
  requestedAt: string; // ISO
  assignedWaiterId?: string;
  assignedWaiterName?: string;
  completedAt?: string;
  urgency: 'Low' | 'Medium' | 'High';
}

export interface TableAllocationLockState {
  isLocked: boolean;
  lockedBy: string | null;
  lastAcquiredAt: string | null;
}

export interface CountingSemaphoreStats {
  capacityBucket: number; // e.g. 2, 4, 6, 8
  totalPermits: number; // Total tables of this capacity
  availablePermits: number; // Free tables of this capacity
  waitingQueueLength: number; // Customers waiting for this capacity
}

export interface ConcurrencyTestStep {
  name: string;
  description: string;
  passed: boolean;
  logs: string[];
  durationMs: number;
}
