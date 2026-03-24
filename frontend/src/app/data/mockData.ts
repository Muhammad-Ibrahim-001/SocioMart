// Mock data for SocioMart application

export interface Shop {
  id: string;
  name: string;
  category: string;
  rating: number;
  image: string;
  description: string;
}

export interface Product {
  id: string;
  shopId: string;
  name: string;
  price: number;
  image: string;
  category: string;
  inStock: boolean;
}

export interface Order {
  id: string;
  customerName: string;
  items: { productName: string; quantity: number; price: number }[];
  total: number;
  status: 'pending' | 'accepted' | 'preparing' | 'delivered' | 'rejected';
  date: string;
}

export interface VendorProduct {
  id: string;
  name: string;
  price: number;
  stock: number;
  category: string;
}

export interface AdminStats {
  totalUsers: number;
  totalVendors: number;
  totalOrders: number;
  pendingApprovals: number;
}

export interface VendorApproval {
  id: string;
  shopName: string;
  ownerName: string;
  category: string;
  date: string;
  status: 'pending' | 'approved' | 'rejected';
}

export const shops: Shop[] = [
  {
    id: '1',
    name: 'Green Grocery Store',
    category: 'Groceries',
    rating: 4.5,
    image: 'grocery-store',
    description: 'Fresh fruits, vegetables, and daily essentials'
  },
  {
    id: '2',
    name: 'Daily Needs Mart',
    category: 'General Store',
    rating: 4.2,
    image: 'convenience-store',
    description: 'All your daily needs under one roof'
  },
  {
    id: '3',
    name: 'Fresh Bakery',
    category: 'Bakery',
    rating: 4.8,
    image: 'bakery-bread',
    description: 'Freshly baked bread, cakes, and pastries'
  },
  {
    id: '4',
    name: 'Medical Plus',
    category: 'Pharmacy',
    rating: 4.6,
    image: 'pharmacy-medicine',
    description: 'Medicines and healthcare products'
  },
  {
    id: '5',
    name: 'Dairy Fresh',
    category: 'Dairy',
    rating: 4.4,
    image: 'dairy-milk',
    description: 'Fresh milk, yogurt, and dairy products'
  },
  {
    id: '6',
    name: 'Stationery Corner',
    category: 'Stationery',
    rating: 4.3,
    image: 'stationery-supplies',
    description: 'Books, pens, and office supplies'
  }
];

export const products: Product[] = [
  // Green Grocery Store products
  { id: 'p1', shopId: '1', name: 'Fresh Tomatoes', price: 40, image: 'tomatoes-fresh', category: 'Vegetables', inStock: true },
  { id: 'p2', shopId: '1', name: 'Organic Spinach', price: 30, image: 'spinach-organic', category: 'Vegetables', inStock: true },
  { id: 'p3', shopId: '1', name: 'Red Apples', price: 120, image: 'apples-red', category: 'Fruits', inStock: true },
  { id: 'p4', shopId: '1', name: 'Bananas', price: 50, image: 'bananas-yellow', category: 'Fruits', inStock: true },
  { id: 'p5', shopId: '1', name: 'Carrots', price: 35, image: 'carrots-orange', category: 'Vegetables', inStock: true },
  { id: 'p6', shopId: '1', name: 'Potatoes', price: 25, image: 'potatoes-brown', category: 'Vegetables', inStock: true },
  { id: 'p7', shopId: '1', name: 'Oranges', price: 80, image: 'oranges-citrus', category: 'Fruits', inStock: false },
  { id: 'p8', shopId: '1', name: 'Onions', price: 30, image: 'onions-white', category: 'Vegetables', inStock: true },
  
  // Daily Needs Mart products
  { id: 'p9', shopId: '2', name: 'Rice (5kg)', price: 250, image: 'rice-bag', category: 'Grains', inStock: true },
  { id: 'p10', shopId: '2', name: 'Wheat Flour', price: 180, image: 'flour-wheat', category: 'Grains', inStock: true },
  { id: 'p11', shopId: '2', name: 'Cooking Oil', price: 150, image: 'cooking-oil', category: 'Oil', inStock: true },
  { id: 'p12', shopId: '2', name: 'Sugar (1kg)', price: 45, image: 'sugar-white', category: 'Groceries', inStock: true },
];

export const vendorProducts: VendorProduct[] = [
  { id: 'vp1', name: 'Fresh Tomatoes', price: 40, stock: 50, category: 'Vegetables' },
  { id: 'vp2', name: 'Organic Spinach', price: 30, stock: 30, category: 'Vegetables' },
  { id: 'vp3', name: 'Red Apples', price: 120, stock: 25, category: 'Fruits' },
  { id: 'vp4', name: 'Bananas', price: 50, stock: 40, category: 'Fruits' },
  { id: 'vp5', name: 'Carrots', price: 35, stock: 35, category: 'Vegetables' },
];

export const vendorOrders: Order[] = [
  {
    id: 'vo1',
    customerName: 'Amit Sharma',
    items: [
      { productName: 'Fresh Tomatoes', quantity: 2, price: 40 },
      { productName: 'Bananas', quantity: 1, price: 50 }
    ],
    total: 130,
    status: 'pending',
    date: '2026-03-03'
  },
  {
    id: 'vo2',
    customerName: 'Priya Patel',
    items: [
      { productName: 'Red Apples', quantity: 1, price: 120 },
      { productName: 'Organic Spinach', quantity: 2, price: 30 }
    ],
    total: 180,
    status: 'accepted',
    date: '2026-03-03'
  },
  {
    id: 'vo3',
    customerName: 'Rajesh Kumar',
    items: [
      { productName: 'Carrots', quantity: 3, price: 35 }
    ],
    total: 105,
    status: 'preparing',
    date: '2026-03-02'
  },
];

export const adminStats: AdminStats = {
  totalUsers: 1245,
  totalVendors: 38,
  totalOrders: 3421,
  pendingApprovals: 5
};

export const vendorApprovals: VendorApproval[] = [
  { id: 'va1', shopName: 'Flower Paradise', ownerName: 'Meera Desai', category: 'Florist', date: '2026-03-01', status: 'pending' },
  { id: 'va2', shopName: 'Quick Repairs', ownerName: 'Suresh Reddy', category: 'Hardware', date: '2026-02-28', status: 'pending' },
  { id: 'va3', shopName: 'Pet Care Plus', ownerName: 'Ananya Singh', category: 'Pet Store', date: '2026-02-27', status: 'pending' },
  { id: 'va4', shopName: 'Organic Veggies', ownerName: 'Vikram Joshi', category: 'Groceries', date: '2026-02-26', status: 'approved' },
  { id: 'va5', shopName: 'Tea Time', ownerName: 'Kavita Nair', category: 'Cafe', date: '2026-02-25', status: 'approved' },
];
