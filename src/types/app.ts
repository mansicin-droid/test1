export type AccountType = 'individual' | 'company';

export type NavTab = 'home' | 'catalog' | 'cart' | 'orders' | 'profile';

export type ThemeMode = 'light' | 'dark';

export interface UserProfile {
  isAuthenticated: boolean;
  accountType: AccountType;
  fullName: string;
  phone: string;
  companyName?: string;
  inn?: string;
}

export interface CartItem {
  productId: string;
  storeId: string;
  storeName: string;
  name: string;
  price: number;
  weight: string;
  quantity: number;
}

export interface NotificationSettings {
  push: boolean;
  sms: boolean;
  promos: boolean;
}
