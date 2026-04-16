export enum PaymentMethod {
  COD = 'COD',
  CARD = 'CARD',
  UPI = 'UPI',
  BANK = 'BANK'
}

export enum OrderStatus {
  PLACED = 'PLACED',
  PROCESSING = 'PROCESSING',
  SHIPPED = 'SHIPPED',
  DELIVERED = 'DELIVERED',
  CANCELLED = 'CANCELLED'
}

export interface OrderItem {
  id: number;
  productId: number;
  productName: string;
  quantity: number;
  price: number;
  order?: Order;
}

export interface Order {
  id: number;
  date: string | Date;
  paymentMethod: PaymentMethod;
  totalAmount: number;
  status: OrderStatus | string;
  items?: OrderItem[];
  user?: any; 
}