/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  KitchenStation,
  ChefUser,
  WaiterUser,
  RestaurantOrder,
  KitchenTask,
  ServiceRequest
} from '../types/index.ts';

export const SEED_KITCHEN_STATIONS: KitchenStation[] = [
  {
    id: 'st-biryani',
    restaurantId: 'res-03', // Aroma Fine Dine
    name: 'Rice & Biryani Station',
    description: 'Dum biryanis, aromatic saffron pulao, bagara rice and handi platters',
    isActive: true,
    assignedChefIds: ['chef-101']
  },
  {
    id: 'st-roti',
    restaurantId: 'res-03',
    name: 'Roti & Bread Station',
    description: 'Clay tandoor leavened breads, garlic butter naans, kulchas and parathas',
    isActive: true,
    assignedChefIds: ['chef-102']
  },
  {
    id: 'st-curry',
    restaurantId: 'res-03',
    name: 'Curry & Gravy Station',
    description: 'Slow-simmered gravies, Dal Bukhara, paneer butter masala and regional curries',
    isActive: true,
    assignedChefIds: ['chef-103']
  },
  {
    id: 'st-tandoor',
    restaurantId: 'res-03',
    name: 'Tandoor & Grill Station',
    description: 'Charcoal skewers, smoked paneer tikka, chicken tikka and grilled prawns',
    isActive: true,
    assignedChefIds: ['chef-104']
  },
  {
    id: 'st-bev',
    restaurantId: 'res-03',
    name: 'Beverages & Mocktail Station',
    description: 'Fresh lime sodas, artisan coffees, craft mocktails and chilled beverages',
    isActive: true,
    assignedChefIds: ['chef-105']
  },
  {
    id: 'st-dessert',
    restaurantId: 'res-03',
    name: 'Desserts & Sweets Station',
    description: 'Tiramisu, sizzling fudge brownies, bellam payasam and sundaes',
    isActive: true,
    assignedChefIds: ['chef-106']
  }
];

export const SEED_CHEFS: ChefUser[] = [
  {
    id: 'chef-101',
    restaurantId: 'res-03',
    name: 'Ustad Mohammed Rafi',
    email: 'chef.biryani@sahora.in',
    phone: '+91 98480 22001',
    assignedStationId: 'st-biryani',
    activeStatus: 'Active',
    specialization: 'Dum Pukht & Royal Hyderabadi Rice'
  },
  {
    id: 'chef-102',
    restaurantId: 'res-03',
    name: 'Chef Gurpreet Singh',
    email: 'chef.roti@sahora.in',
    phone: '+91 98480 22002',
    assignedStationId: 'st-roti',
    activeStatus: 'Active',
    specialization: 'Tandoori Roti, Kulcha & Breads'
  },
  {
    id: 'chef-103',
    restaurantId: 'res-03',
    name: 'Chef Rajeshwari Rao',
    email: 'chef.curry@sahora.in',
    phone: '+91 98480 22003',
    assignedStationId: 'st-curry',
    activeStatus: 'Active',
    specialization: 'North Indian Gravies & Dal Bukhara'
  },
  {
    id: 'chef-104',
    restaurantId: 'res-03',
    name: 'Chef Anthony D’Souza',
    email: 'chef.tandoor@sahora.in',
    phone: '+91 98480 22004',
    assignedStationId: 'st-tandoor',
    activeStatus: 'Active',
    specialization: 'Charcoal Grills & Appetizers'
  },
  {
    id: 'chef-105',
    restaurantId: 'res-03',
    name: 'Barista Karan Verma',
    email: 'chef.bev@sahora.in',
    phone: '+91 98480 22005',
    assignedStationId: 'st-bev',
    activeStatus: 'Active',
    specialization: 'Mocktails & Specialty Beverages'
  },
  {
    id: 'chef-106',
    restaurantId: 'res-03',
    name: 'Chef Meera Sen',
    email: 'chef.dessert@sahora.in',
    phone: '+91 98480 22006',
    assignedStationId: 'st-dessert',
    activeStatus: 'Active',
    specialization: 'Continental Pastries & Traditional Sweets'
  }
];

export const SEED_WAITERS: WaiterUser[] = [
  {
    id: 'waiter-201',
    restaurantId: 'res-03',
    name: 'Rahul Sharma',
    email: 'waiter.rahul@sahora.in',
    phone: '+91 98480 33001',
    assignedTableNumbers: ['A-01', 'A-02', 'T-01', 'T-02'],
    activeStatus: 'On Duty',
    canViewAllTables: true
  },
  {
    id: 'waiter-202',
    restaurantId: 'res-03',
    name: 'Priya Nair',
    email: 'waiter.priya@sahora.in',
    phone: '+91 98480 33002',
    assignedTableNumbers: ['A-03', 'A-04', 'T-03', 'T-04', 'T-05'],
    activeStatus: 'On Duty',
    canViewAllTables: true
  },
  {
    id: 'waiter-203',
    restaurantId: 'res-03',
    name: 'Vikram Das',
    email: 'waiter.vikram@sahora.in',
    phone: '+91 98480 33003',
    assignedTableNumbers: ['J-01', 'J-02', 'J-03', 'G-01'],
    activeStatus: 'On Duty',
    canViewAllTables: false
  }
];

export const SEED_ORDERS: RestaurantOrder[] = [
  {
    id: 'ORD-1042',
    orderNumber: '1042',
    restaurantId: 'res-03',
    tableNumber: 'A-03',
    customerName: 'Ananya Sharma (Anniversary)',
    partySize: 4,
    waiterId: 'waiter-202',
    waiterName: 'Priya Nair',
    items: [
      {
        id: 'oi-1',
        menuItemId: 'm1',
        name: 'Smoked Dal Bukhara',
        price: 340,
        quantity: 1,
        isVeg: true,
        stationId: 'st-curry',
        stationName: 'Curry & Gravy Station',
        customizations: 'Extra butter on top, mild spice',
        status: 'READY',
        taskId: 'task-101'
      },
      {
        id: 'oi-2',
        menuItemId: 'm-naan',
        name: 'Butter Naan (2 pcs)',
        price: 80,
        quantity: 2,
        isVeg: true,
        stationId: 'st-roti',
        stationName: 'Roti & Bread Station',
        customizations: 'Crisp and hot from tandoor',
        status: 'READY',
        taskId: 'task-102'
      },
      {
        id: 'oi-3',
        menuItemId: 'm2',
        name: 'Chicken Tikka in Pistachio Marinade',
        price: 390,
        quantity: 1,
        isVeg: false,
        stationId: 'st-tandoor',
        stationName: 'Tandoor & Grill Station',
        customizations: 'Well charred with mint chutney',
        status: 'READY',
        taskId: 'task-103'
      },
      {
        id: 'oi-4',
        menuItemId: 'm-soda',
        name: 'Fresh Mint Lime Soda',
        price: 90,
        quantity: 2,
        isVeg: true,
        stationId: 'st-bev',
        stationName: 'Beverages & Mocktail Station',
        customizations: '1 Sweet & Salt, 1 Salted only',
        status: 'READY',
        taskId: 'task-104'
      }
    ],
    combinedStatus: 'READY',
    servingPreference: 'Serve All Together',
    specialInstructions: 'Celebrate anniversary dessert after mains',
    totalAmount: 990,
    taxesAmount: 49.5,
    grandTotal: 1039.5,
    createdAt: new Date(Date.now() - 1000 * 60 * 22).toISOString(),
    readyAt: new Date(Date.now() - 1000 * 60 * 2).toISOString(),
    isPaid: false
  },
  {
    id: 'ORD-1043',
    orderNumber: '1043',
    restaurantId: 'res-03',
    tableNumber: 'A-01',
    customerName: 'Snehith Vuppula',
    partySize: 2,
    waiterId: 'waiter-201',
    waiterName: 'Rahul Sharma',
    items: [
      {
        id: 'oi-5',
        menuItemId: 'm3',
        name: 'Wild Mushroom Fettuccine',
        price: 420,
        quantity: 1,
        isVeg: true,
        stationId: 'st-curry',
        stationName: 'Curry & Gravy Station',
        customizations: 'Extra truffle oil & fresh cracked pepper',
        status: 'PREPARING',
        taskId: 'task-105'
      },
      {
        id: 'oi-6',
        menuItemId: 'm4',
        name: 'Classic Tiramisu al Mascarpone',
        price: 240,
        quantity: 1,
        isVeg: true,
        stationId: 'st-dessert',
        stationName: 'Desserts & Sweets Station',
        status: 'PENDING',
        taskId: 'task-106'
      }
    ],
    combinedStatus: 'PREPARING',
    servingPreference: 'Serve As Ready',
    specialInstructions: 'Window seat dinner',
    totalAmount: 660,
    taxesAmount: 33,
    grandTotal: 693,
    createdAt: new Date(Date.now() - 1000 * 60 * 12).toISOString(),
    isPaid: false
  }
];

export const SEED_KITCHEN_TASKS: KitchenTask[] = [
  {
    id: 'task-101',
    orderId: 'ORD-1042',
    restaurantId: 'res-03',
    tableNumber: 'A-03',
    menuItemId: 'm1',
    dishName: 'Smoked Dal Bukhara',
    quantity: 1,
    customizations: 'Extra butter on top, mild spice',
    stationId: 'st-curry',
    stationName: 'Curry & Gravy Station',
    status: 'READY',
    priority: 'Normal',
    assignedChefId: 'chef-103',
    assignedChefName: 'Chef Rajeshwari Rao',
    orderReceivedTime: new Date(Date.now() - 1000 * 60 * 22).toISOString(),
    acceptedTime: new Date(Date.now() - 1000 * 60 * 20).toISOString(),
    prepStartTime: new Date(Date.now() - 1000 * 60 * 19).toISOString(),
    readyTime: new Date(Date.now() - 1000 * 60 * 2).toISOString(),
    estimatedPrepMinutes: 18,
    elapsedSeconds: 1020
  },
  {
    id: 'task-102',
    orderId: 'ORD-1042',
    restaurantId: 'res-03',
    tableNumber: 'A-03',
    menuItemId: 'm-naan',
    dishName: 'Butter Naan (2 pcs)',
    quantity: 2,
    customizations: 'Crisp and hot from tandoor',
    stationId: 'st-roti',
    stationName: 'Roti & Bread Station',
    status: 'READY',
    priority: 'Normal',
    assignedChefId: 'chef-102',
    assignedChefName: 'Chef Gurpreet Singh',
    orderReceivedTime: new Date(Date.now() - 1000 * 60 * 22).toISOString(),
    acceptedTime: new Date(Date.now() - 1000 * 60 * 18).toISOString(),
    prepStartTime: new Date(Date.now() - 1000 * 60 * 17).toISOString(),
    readyTime: new Date(Date.now() - 1000 * 60 * 2).toISOString(),
    estimatedPrepMinutes: 8,
    elapsedSeconds: 900
  },
  {
    id: 'task-103',
    orderId: 'ORD-1042',
    restaurantId: 'res-03',
    tableNumber: 'A-03',
    menuItemId: 'm2',
    dishName: 'Chicken Tikka in Pistachio Marinade',
    quantity: 1,
    customizations: 'Well charred with mint chutney',
    stationId: 'st-tandoor',
    stationName: 'Tandoor & Grill Station',
    status: 'READY',
    priority: 'Normal',
    assignedChefId: 'chef-104',
    assignedChefName: 'Chef Anthony D’Souza',
    orderReceivedTime: new Date(Date.now() - 1000 * 60 * 22).toISOString(),
    acceptedTime: new Date(Date.now() - 1000 * 60 * 21).toISOString(),
    prepStartTime: new Date(Date.now() - 1000 * 60 * 19).toISOString(),
    readyTime: new Date(Date.now() - 1000 * 60 * 3).toISOString(),
    estimatedPrepMinutes: 16,
    elapsedSeconds: 960
  },
  {
    id: 'task-104',
    orderId: 'ORD-1042',
    restaurantId: 'res-03',
    tableNumber: 'A-03',
    menuItemId: 'm-soda',
    dishName: 'Fresh Mint Lime Soda',
    quantity: 2,
    customizations: '1 Sweet & Salt, 1 Salted only',
    stationId: 'st-bev',
    stationName: 'Beverages & Mocktail Station',
    status: 'READY',
    priority: 'Normal',
    assignedChefId: 'chef-105',
    assignedChefName: 'Barista Karan Verma',
    orderReceivedTime: new Date(Date.now() - 1000 * 60 * 22).toISOString(),
    readyTime: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
    estimatedPrepMinutes: 5,
    elapsedSeconds: 420
  },
  {
    id: 'task-105',
    orderId: 'ORD-1043',
    restaurantId: 'res-03',
    tableNumber: 'A-01',
    menuItemId: 'm3',
    dishName: 'Wild Mushroom Fettuccine',
    quantity: 1,
    customizations: 'Extra truffle oil & fresh cracked pepper',
    stationId: 'st-curry',
    stationName: 'Curry & Gravy Station',
    status: 'PREPARING',
    priority: 'Normal',
    assignedChefId: 'chef-103',
    assignedChefName: 'Chef Rajeshwari Rao',
    orderReceivedTime: new Date(Date.now() - 1000 * 60 * 12).toISOString(),
    acceptedTime: new Date(Date.now() - 1000 * 60 * 10).toISOString(),
    prepStartTime: new Date(Date.now() - 1000 * 60 * 8).toISOString(),
    estimatedPrepMinutes: 15,
    elapsedSeconds: 480
  },
  {
    id: 'task-106',
    orderId: 'ORD-1043',
    restaurantId: 'res-03',
    tableNumber: 'A-01',
    menuItemId: 'm4',
    dishName: 'Classic Tiramisu al Mascarpone',
    quantity: 1,
    stationId: 'st-dessert',
    stationName: 'Desserts & Sweets Station',
    status: 'PENDING',
    priority: 'Normal',
    assignedChefId: null,
    orderReceivedTime: new Date(Date.now() - 1000 * 60 * 12).toISOString(),
    estimatedPrepMinutes: 8
  }
];

export const SEED_SERVICE_REQUESTS: ServiceRequest[] = [
  {
    id: 'sr-01',
    restaurantId: 'res-03',
    tableNumber: 'A-03',
    requestType: 'Water',
    details: 'Warm drinking water for 2 guests',
    status: 'PENDING',
    requestedAt: new Date(Date.now() - 1000 * 60 * 4).toISOString(),
    assignedWaiterId: 'waiter-202',
    assignedWaiterName: 'Priya Nair',
    urgency: 'Medium'
  },
  {
    id: 'sr-02',
    restaurantId: 'res-03',
    tableNumber: 'A-01',
    requestType: 'Extra Cutlery & Plates',
    details: 'Small sharing plates and extra soup spoons',
    status: 'IN_PROGRESS',
    requestedAt: new Date(Date.now() - 1000 * 60 * 8).toISOString(),
    assignedWaiterId: 'waiter-201',
    assignedWaiterName: 'Rahul Sharma',
    urgency: 'Low'
  }
];
