
export type Language = 'en' | 'zh';

export interface Product {
  id: string;
  numericId: number;
  name: { en: string; zh: string };
  fullName: { en: string; zh: string };
  price: number;
  category: string;
  specs: {
    size: string;
    joint: string;
    style: string;
    type: string;
    material: { en: string; zh: string };
    weight: string;
  };
  theme: string;
  image: string;
  story: { en: string; zh: string };
  maintenance: { en: string; zh: string };
  model?: string;
}

export interface CartItem extends Product {
  quantity: number;
}

// 配送地址
export interface ShippingAddress {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
}

// 支付信息
export interface PaymentInfo {
  cardNumber: string;
  cardHolder: string;
  expiryDate: string;
  cvv: string;
}

// 订单状态
export type OrderStatus =
  | 'processing'      // 准备中
  | 'shipped'         // 已发货
  | 'in_transit'      // 中转站
  | 'out_for_delivery' // 配送中
  | 'delivered';       // 已签收

// 物流事件
export interface TrackingEvent {
  status: OrderStatus;
  timestamp: Date;
  location: string;
  description: { en: string; zh: string };
}

// 订单
export interface Order {
  id: string;
  orderNumber: string;
  createdAt: Date;
  items: CartItem[];
  shippingAddress: ShippingAddress;
  subtotal: number;
  shipping: number;
  tax: number;
  total: number;
  status: OrderStatus;
  trackingNumber: string;
  estimatedDelivery: Date;
  trackingHistory: TrackingEvent[];
}

// 页面类型
export type PageType =
  | 'home'
  | 'checkout'
  | 'order-success'
  | 'order-tracking';
