import { useEffect, useMemo, useState } from 'react';
import { APIProvider } from '@vis.gl/react-google-maps';
import {
  Bell,
  ChevronRight,
  ClipboardList,
  Home,
  LayoutGrid,
  Moon,
  Navigation,
  ShoppingBag,
  Sun,
  User,
  X,
} from 'lucide-react';
import { AddressPickerSheet } from './components/AddressPickerSheet';
import { AuthModal } from './components/AuthModal';
import { CartView } from './components/CartView';
import { CheckoutView } from './components/CheckoutView';
import { CourierView } from './components/CourierView';
import { HomeView } from './components/HomeView';
import { NotificationsDrawer } from './components/NotificationsDrawer';
import { OrderTrackingView } from './components/OrderTrackingView';
import { OrdersView } from './components/OrdersView';
import { PaymentFlowModal } from './components/PaymentFlowModal';
import { OfflineIndicator, PWAInstallButton } from './components/PWAInstallButton';
import { ProfileView } from './components/ProfileView';
import { StoreDetailView } from './components/StoreDetailView';
import {
  CategoryKey,
  INITIAL_ORDERS,
  INITIAL_SAVED_ADDRESSES,
  OrderRecord,
  OrderStep,
  PROMOS,
  PRODUCTS,
  Product,
  PromoOffer,
  Store,
  STORES,
} from './data/mockData';
import { t } from './i18n';
import {
  AppNotification,
  getNotificationPermission,
  requestLocalNotificationPermission,
  triggerLocalPushNotification,
} from './services/notifications';
import {
  CartItem,
  NavTab,
  NotificationSettings,
  ThemeMode,
  UserProfile,
} from './types/app';

const DEFAULT_USER: UserProfile = {
  isAuthenticated: false,
  accountType: 'individual',
  fullName: 'Анна Смирнова',
  phone: '+7 (916) 555-35-35',
};

const ORDER_STEP_FLOW: OrderStep[] = ['accepted', 'preparing', 'on_the_way', 'delivered'];

const INITIAL_APP_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'notif-1',
    title: 'Курьер Дмитрий уже в пути',
    body: 'Заказ №BV-8419 из «Теремка» прибудет ориентировочно через 12 минут.',
    createdAt: '11:32',
    read: false,
    orderId: 'ord-1024',
  },
];

type PendingCatalogCheckout = {
  kind: 'catalog';
  address: string;
  paymentMethod: string;
};

type PendingCourierCheckout = {
  kind: 'courier';
  fromAddress: string;
  toAddress: string;
  packageDescription: string;
  price: number;
  etaMinutes: number;
  paymentMethod: string;
};

type PendingPayment = PendingCatalogCheckout | PendingCourierCheckout | null;

export default function App() {
  const [theme, setTheme] = useState<ThemeMode>(() => {
    const saved = localStorage.getItem('bv_theme');
    return saved === 'dark' ? 'dark' : 'light';
  });

  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [subView, setSubView] = useState<'none' | 'courier' | 'checkout' | 'tracking'>('none');

  const [user, setUser] = useState<UserProfile>(() => {
    const raw = localStorage.getItem('bv_user');
    return raw ? (JSON.parse(raw) as UserProfile) : DEFAULT_USER;
  });

  const [showAuthModal, setShowAuthModal] = useState<boolean>(false);
  const [showAddressPicker, setShowAddressPicker] = useState<boolean>(false);
  const [showNotificationsDrawer, setShowNotificationsDrawer] = useState<boolean>(false);

  const [selectedCategory, setSelectedCategory] = useState<CategoryKey>('all');
  const [isCategoryLoading, setIsCategoryLoading] = useState<boolean>(false);
  const [selectedStore, setSelectedStore] = useState<Store | null>(null);

  const [cart, setCart] = useState<CartItem[]>(() => {
    const raw = localStorage.getItem('bv_cart');
    return raw ? (JSON.parse(raw) as CartItem[]) : [];
  });
  const [appliedPromo, setAppliedPromo] = useState<PromoOffer | null>(null);

  const [savedAddresses, setSavedAddresses] = useState<string[]>(() => {
    const raw = localStorage.getItem('bv_addresses');
    return raw ? (JSON.parse(raw) as string[]) : INITIAL_SAVED_ADDRESSES;
  });

  const [orders, setOrders] = useState<OrderRecord[]>(() => {
    const raw = localStorage.getItem('bv_orders');
    return raw ? (JSON.parse(raw) as OrderRecord[]) : INITIAL_ORDERS;
  });
  const [trackingOrderId, setTrackingOrderId] = useState<string | null>(null);

  const [notifications, setNotifications] = useState<NotificationSettings>({
    push: true,
    sms: true,
    promos: false,
  });

  const [appNotifications, setAppNotifications] = useState<AppNotification[]>(
    INITIAL_APP_NOTIFICATIONS
  );
  const [permissionState, setPermissionState] = useState<NotificationPermission | 'unsupported'>(() =>
    getNotificationPermission()
  );
  const [pushBanner, setPushBanner] = useState<AppNotification | null>(null);
  const [pendingPayment, setPendingPayment] = useState<PendingPayment>(null);

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [gmpQuotaExceeded, setGmpQuotaExceeded] = useState<boolean>(false);

  // Синхронизация темы с <html class="dark">
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem('bv_theme', theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('bv_user', JSON.stringify(user));
  }, [user]);

  useEffect(() => {
    localStorage.setItem('bv_cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem('bv_addresses', JSON.stringify(savedAddresses));
  }, [savedAddresses]);

  useEffect(() => {
    localStorage.setItem('bv_orders', JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    const handler = () => setGmpQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handler);
    return () => window.removeEventListener('gmp-quota-exceeded', handler);
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 2600);
  };

  const dispatchAppNotification = (title: string, body: string, orderId?: string) => {
    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(
      now.getMinutes()
    ).padStart(2, '0')}`;
    const entry: AppNotification = {
      id: `notif-${Date.now()}`,
      title,
      body,
      createdAt: timeStr,
      read: false,
      orderId,
    };
    setAppNotifications((prev) => [entry, ...prev]);

    if (notifications.push) {
      setPushBanner(entry);
      setTimeout(() => {
        setPushBanner((prev) => (prev?.id === entry.id ? null : prev));
      }, 4500);
      void triggerLocalPushNotification(title, body);
    }
  };

  // Расчёт корзины
  const subtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cart]
  );

  const baseDeliveryFee = useMemo(() => {
    if (cart.length === 0) return 0;
    const firstStore = STORES.find((s) => s.id === cart[0].storeId);
    if (!firstStore) return 149;
    return subtotal >= firstStore.freeDeliveryFrom ? 0 : firstStore.deliveryFee;
  }, [cart, subtotal]);

  const { deliveryFee, discountAmount, total } = useMemo(() => {
    let fee = baseDeliveryFee;
    let discount = 0;

    if (appliedPromo && subtotal >= appliedPromo.minSubtotal) {
      if (appliedPromo.discountType === 'fixed') {
        discount = appliedPromo.discountValue;
      } else if (appliedPromo.discountType === 'percent') {
        discount = Math.round((subtotal * appliedPromo.discountValue) / 100);
      } else if (appliedPromo.discountType === 'free_delivery') {
        fee = 0;
      }
    }

    return {
      deliveryFee: fee,
      discountAmount: discount,
      total: Math.max(0, subtotal + fee - discount),
    };
  }, [baseDeliveryFee, appliedPromo, subtotal]);

  const totalCartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const unreadNotifCount = useMemo(
    () => appNotifications.filter((n) => !n.read).length,
    [appNotifications]
  );

  const activeOrder = useMemo(
    () => orders.find((o) => o.step !== 'delivered') ?? null,
    [orders]
  );

  const handleSelectCategory = (cat: CategoryKey) => {
    setSelectedCategory(cat);
    setIsCategoryLoading(true);
    setTimeout(() => setIsCategoryLoading(false), 260);
  };

  const handleAddToCart = (product: Product, store: Store) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.productId === product.id);
      if (existing) {
        return prev.map((i) =>
          i.productId === product.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [
        ...prev,
        {
          productId: product.id,
          storeId: store.id,
          storeName: store.name,
          name: product.name,
          price: product.price,
          weight: product.weight,
          quantity: 1,
        },
      ];
    });
    showToast(t.store.addedToast);
  };

  const handleQuickAddProduct = (productId: string) => {
    const prod = PRODUCTS.find((p) => p.id === productId);
    const store = STORES.find((s) => s.id === prod?.storeId);
    if (prod && store) {
      handleAddToCart(prod, store);
    }
  };

  const handleUpdateCartQty = (productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.productId === productId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleApplyPromo = (code: string) => {
    const found = PROMOS.find((p) => p.code.toUpperCase() === code.toUpperCase());
    if (!found || subtotal < found.minSubtotal) {
      return { ok: false, message: t.cart.promoInvalid };
    }
    setAppliedPromo(found);
    return { ok: true, message: `${t.cart.promoApplied}: ${found.code}` };
  };

  const handleStartCatalogPayment = (details: {
    address: string;
    paymentMethod: string;
  }) => {
    setPendingPayment({
      kind: 'catalog',
      address: details.address,
      paymentMethod: details.paymentMethod,
    });
  };

  const handleStartCourierPayment = (payload: {
    fromAddress: string;
    toAddress: string;
    packageDescription: string;
    price: number;
    etaMinutes: number;
  }) => {
    setPendingPayment({
      kind: 'courier',
      fromAddress: payload.fromAddress,
      toAddress: payload.toAddress,
      packageDescription: payload.packageDescription,
      price: payload.price,
      etaMinutes: payload.etaMinutes,
      paymentMethod:
        user.accountType === 'company' ? t.checkout.paymentInvoice : t.checkout.paymentCard,
    });
  };

  const handlePaymentSuccess = (paymentSummary: string) => {
    if (!pendingPayment) return;

    if (pendingPayment.kind === 'catalog') {
      const firstStore = STORES.find((s) => s.id === cart[0]?.storeId);
      const orderNum = `BV-${Math.floor(1000 + Math.random() * 8999)}`;
      const newOrder: OrderRecord = {
        id: `ord-${Date.now()}`,
        number: orderNum,
        createdAt: new Date().toISOString(),
        type: 'catalog',
        storeName: firstStore?.name ?? 'Бери Вези',
        address: pendingPayment.address,
        itemsCount: totalCartCount,
        items: cart.map((c) => ({
          productId: c.productId,
          storeId: c.storeId,
          name: c.name,
          price: c.price,
          quantity: c.quantity,
        })),
        total,
        paymentMethod: paymentSummary,
        step: 'accepted',
        etaMinutes: 24,
        courierName: 'Дмитрий Соколов',
        courierPhone: '+7 (916) 442-18-90',
        courierRating: 4.95,
      };

      setOrders((prev) => [newOrder, ...prev]);
      setCart([]);
      setAppliedPromo(null);
      setTrackingOrderId(newOrder.id);
      setActiveTab('orders');
      setSubView('tracking');
      setPendingPayment(null);
      dispatchAppNotification(
        `Заказ №${orderNum} оформлен`,
        `Оплата (${paymentSummary}) прошла успешно. Магазин уже собирает заказ.`,
        newOrder.id
      );
      return;
    }

    const orderNum = `BV-${Math.floor(1000 + Math.random() * 8999)}`;
    const newCourierOrder: OrderRecord = {
      id: `ord-${Date.now()}`,
      number: orderNum,
      createdAt: new Date().toISOString(),
      type: 'courier',
      storeName: t.courier.title,
      address: pendingPayment.toAddress,
      courierFromAddress: pendingPayment.fromAddress,
      courierPackageDesc: pendingPayment.packageDescription,
      itemsCount: 1,
      total: pendingPayment.price,
      paymentMethod: paymentSummary,
      step: 'accepted',
      etaMinutes: pendingPayment.etaMinutes,
      courierName: 'Игорь Волков',
      courierPhone: '+7 (925) 318-65-22',
      courierRating: 4.92,
    };

    setOrders((prev) => [newCourierOrder, ...prev]);
    setTrackingOrderId(newCourierOrder.id);
    setActiveTab('orders');
    setSubView('tracking');
    setPendingPayment(null);
    dispatchAppNotification(
      `Курьер назначен · №${orderNum}`,
      `Игорь Волков выехал по адресу: ${pendingPayment.fromAddress}`,
      newCourierOrder.id
    );
  };

  const handleAdvanceOrderStep = (orderId: string) => {
    const current = orders.find((o) => o.id === orderId);
    if (!current) return;
    const idx = ORDER_STEP_FLOW.indexOf(current.step);
    const nextStep = ORDER_STEP_FLOW[Math.min(ORDER_STEP_FLOW.length - 1, idx + 1)];
    const nextEta =
      nextStep === 'preparing'
        ? 16
        : nextStep === 'on_the_way'
        ? 8
        : nextStep === 'delivered'
        ? 0
        : current.etaMinutes;

    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, step: nextStep, etaMinutes: nextEta } : o))
    );

    if (nextStep !== current.step) {
      const statusText = t.tracking.steps[nextStep];
      const msg =
        nextStep === 'delivered'
          ? `Заказ №${current.number} доставлен. Спасибо, что выбрали Бери Вези!`
          : `Статус заказа №${current.number}: ${statusText}. Осталось ~${nextEta} мин.`;
      dispatchAppNotification(`Заказ №${current.number}: ${statusText}`, msg, current.id);
    }
  };

  const handleRepeatOrder = (order: OrderRecord) => {
    if (!order.items || order.items.length === 0) return;
    const restored: CartItem[] = order.items.map((item) => {
      const store = STORES.find((s) => s.id === item.storeId);
      const product = PRODUCTS.find((p) => p.id === item.productId);
      return {
        productId: item.productId,
        storeId: item.storeId,
        storeName: store?.name ?? order.storeName,
        name: item.name,
        price: item.price,
        weight: product?.weight ?? '1 шт.',
        quantity: item.quantity,
      };
    });
    setCart(restored);
    setActiveTab('cart');
    setSubView('none');
    showToast(t.orders.repeatedToast);
  };

  const handleEnablePushPermission = async () => {
    const next = await requestLocalNotificationPermission();
    setPermissionState(next);
    if (next === 'granted') {
      dispatchAppNotification(
        'Уведомления включены',
        'Теперь вы будете получать оповещения о статусе заказов и курьерах.'
      );
    }
  };

  const navigateTab = (tab: NavTab) => {
    setActiveTab(tab);
    setSubView('none');
    if (tab !== 'catalog') {
      setSelectedStore(null);
    }
  };

  const trackedOrder = orders.find((o) => o.id === trackingOrderId) ?? orders[0] ?? null;
  const mapsApiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY ?? '';

  return (
    <APIProvider
      apiKey={mapsApiKey}
      language="ru"
      region="RU"
      libraries={['marker', 'places', 'routes']}
    >
      <div className="min-h-screen bg-slate-50 pb-28 text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100">
        {/* Предупреждение о квоте Google Maps Demo Key */}
        {gmpQuotaExceeded && (
          <div className="sticky top-0 z-50 border-b border-amber-300 bg-amber-50 px-4 py-2 text-center text-xs text-amber-900 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-200">
            Google Maps Platform quota reached. You can continue using the app with manual search
            or upgrade your plan at{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noreferrer"
              className="font-bold underline"
            >
              Google Maps Platform AI Studio Guide
            </a>
            .
          </div>
        )}

        {/* Нативный баннер входящего локального уведомления */}
        {pushBanner && (
          <div className="fixed top-3 right-3 left-3 z-50 mx-auto max-w-md">
            <div className="flex items-start justify-between gap-3 rounded-2xl border border-slate-200 bg-white/95 p-3.5 shadow-xl backdrop-blur-md dark:border-slate-700 dark:bg-slate-900/95">
              <button
                type="button"
                onClick={() => {
                  if (pushBanner.orderId) {
                    setTrackingOrderId(pushBanner.orderId);
                    setActiveTab('orders');
                    setSubView('tracking');
                  }
                  setPushBanner(null);
                }}
                className="flex min-w-0 flex-1 items-start gap-3 text-left"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-orange-500 text-white">
                  <Bell className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-xs font-extrabold text-slate-900 dark:text-white">
                    {pushBanner.title}
                  </p>
                  <p className="mt-0.5 line-clamp-2 text-[11px] text-slate-600 dark:text-slate-300">
                    {pushBanner.body}
                  </p>
                </div>
              </button>
              <button
                type="button"
                onClick={() => setPushBanner(null)}
                aria-label={t.common.close}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* Компактная шапка мобильного приложения в стиле Trendyol Go */}
        <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/95">
          <div className="mx-auto flex max-w-3xl items-center justify-between gap-2 px-4 py-2.5">
            <button
              type="button"
              onClick={() => navigateTab('home')}
              className="flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-orange-500 text-xs font-black text-white">
                БВ
              </span>
              <span className="font-display text-base font-extrabold tracking-tight text-slate-900 dark:text-white">
                {t.brand.name}
              </span>
            </button>

            <div className="flex items-center gap-1.5 shrink-0">
              <PWAInstallButton />

              <button
                type="button"
                onClick={() => setShowNotificationsDrawer(true)}
                aria-label="Уведомления"
                className="relative flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <Bell className="h-4 w-4" />
                {unreadNotifCount > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-orange-500 px-1 font-mono text-[10px] font-bold text-white">
                    {unreadNotifCount}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
                aria-label={theme === 'light' ? t.profile.darkTheme : t.profile.lightTheme}
                className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
              </button>

              <button
                type="button"
                onClick={() =>
                  user.isAuthenticated ? navigateTab('profile') : setShowAuthModal(true)
                }
                className="min-h-[40px] rounded-xl bg-orange-500 px-3.5 text-xs font-bold text-white transition-colors hover:bg-orange-600 whitespace-nowrap shrink-0"
              >
                {user.isAuthenticated ? user.fullName.split(' ')[0] : t.auth.loginTab}
              </button>
            </div>
          </div>
        </header>

        {/* Основная лента приложения */}
        <main className="mx-auto max-w-3xl px-4 py-4 sm:py-5">
          {subView === 'courier' ? (
            <CourierView
              defaultFromAddress={savedAddresses[0] ?? 'Москва, ул. Тверская, 10'}
              onBack={() => setSubView('none')}
              onSubmitCourierOrder={handleStartCourierPayment}
            />
          ) : subView === 'checkout' ? (
            <CheckoutView
              savedAddresses={savedAddresses}
              accountType={user.accountType}
              total={total}
              onBack={() => setSubView('none')}
              onConfirmOrder={handleStartCatalogPayment}
            />
          ) : subView === 'tracking' && trackedOrder ? (
            <OrderTrackingView
              order={trackedOrder}
              onBack={() => setSubView('none')}
              onAdvanceStep={handleAdvanceOrderStep}
            />
          ) : activeTab === 'home' ? (
            <HomeView
              currentAddress={savedAddresses[0] ?? 'Москва, ул. Тверская, 10'}
              selectedCategory={selectedCategory}
              isLoading={isCategoryLoading}
              onOpenAddressPicker={() => setShowAddressPicker(true)}
              onSelectCategory={handleSelectCategory}
              onOpenStore={(store) => {
                setSelectedStore(store);
                setActiveTab('catalog');
              }}
              onOpenCourier={() => setSubView('courier')}
              onQuickAddProduct={handleQuickAddProduct}
              onNotify={showToast}
            />
          ) : activeTab === 'catalog' ? (
            <StoreDetailView
              selectedStore={selectedStore}
              cart={cart}
              onBackToCatalog={() => setSelectedStore(null)}
              onSelectStore={(store) => setSelectedStore(store)}
              onOpenCourier={() => setSubView('courier')}
              onAddToCart={handleAddToCart}
              onUpdateQty={handleUpdateCartQty}
              onGoToCart={() => navigateTab('cart')}
            />
          ) : activeTab === 'cart' ? (
            <CartView
              cart={cart}
              appliedPromo={appliedPromo}
              subtotal={subtotal}
              deliveryFee={deliveryFee}
              discountAmount={discountAmount}
              total={total}
              onUpdateQty={handleUpdateCartQty}
              onClearCart={() => {
                setCart([]);
                setAppliedPromo(null);
              }}
              onApplyPromo={handleApplyPromo}
              onRemovePromo={() => setAppliedPromo(null)}
              onGoToCatalog={() => navigateTab('catalog')}
              onGoToCheckout={() => setSubView('checkout')}
            />
          ) : activeTab === 'orders' ? (
            <OrdersView
              orders={orders}
              onTrackOrder={(order) => {
                setTrackingOrderId(order.id);
                setSubView('tracking');
              }}
              onRepeatOrder={handleRepeatOrder}
              onGoToCatalog={() => navigateTab('catalog')}
            />
          ) : (
            <ProfileView
              user={user}
              theme={theme}
              savedAddresses={savedAddresses}
              notifications={notifications}
              onToggleTheme={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
              onOpenAuth={() => setShowAuthModal(true)}
              onSignOut={() => setUser(DEFAULT_USER)}
              onSwitchAccountType={(accountType) =>
                setUser((prev) => ({
                  ...prev,
                  accountType,
                  companyName:
                    accountType === 'company'
                      ? prev.companyName || 'ООО «Вектор Логистика»'
                      : prev.companyName,
                  inn: accountType === 'company' ? prev.inn || '7707083893' : prev.inn,
                }))
              }
              onAddAddress={(addr) =>
                setSavedAddresses((prev) => (prev.includes(addr) ? prev : [addr, ...prev]))
              }
              onRemoveAddress={(addr) =>
                setSavedAddresses((prev) => prev.filter((a) => a !== addr))
              }
              onUpdateNotifications={setNotifications}
              onNotify={showToast}
            />
          )}
        </main>

        {/* Плавающая карточка активного заказа (в стиле Trendyol Go) */}
        {activeOrder && subView === 'none' && (
          <div className="fixed right-0 bottom-[74px] left-0 z-20 mx-auto max-w-3xl px-4">
            <button
              type="button"
              onClick={() => {
                setTrackingOrderId(activeOrder.id);
                setActiveTab('orders');
                setSubView('tracking');
              }}
              className="flex w-full items-center justify-between gap-3 rounded-2xl bg-slate-900 px-4 py-3 text-left text-white shadow-xl transition-transform active:scale-[0.99] dark:bg-orange-600"
            >
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-orange-500 text-white dark:bg-slate-950/30">
                  <Navigation className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold">
                    {activeOrder.storeName} · {t.tracking.steps[activeOrder.step]}
                  </p>
                  <p className="truncate text-[11px] text-slate-300 dark:text-orange-100">
                    Заказ №{activeOrder.number} · ~{activeOrder.etaMinutes} {t.tracking.minutes}
                  </p>
                </div>
              </div>
              <ChevronRight className="h-4 w-4 shrink-0 text-slate-300 dark:text-white" />
            </button>
          </div>
        )}

        {/* Всплывающее уведомление (Toast) */}
        {toastMessage && (
          <div className="fixed bottom-32 left-1/2 z-40 -translate-x-1/2 rounded-2xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white shadow-lg dark:bg-white dark:text-slate-900">
            {toastMessage}
          </div>
        )}

        <OfflineIndicator />

        {/* Фиксированная нижняя панель мобильного приложения (5 вкладок для всех экранов) */}
        <nav
          aria-label="Основная навигация"
          className="fixed right-0 bottom-0 left-0 z-30 border-t border-slate-200 bg-white/95 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/95"
        >
          <div className="mx-auto grid h-16 max-w-3xl grid-cols-5 items-center">
            {(
              [
                { key: 'home', label: t.nav.home, icon: Home },
                { key: 'catalog', label: t.nav.catalog, icon: LayoutGrid },
                { key: 'cart', label: t.nav.cart, icon: ShoppingBag },
                { key: 'orders', label: t.nav.orders, icon: ClipboardList },
                { key: 'profile', label: t.nav.profile, icon: User },
              ] as const
            ).map(({ key, label, icon: Icon }) => {
              const active = activeTab === key && subView === 'none';
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => navigateTab(key)}
                  className={`relative flex min-h-[48px] flex-col items-center justify-center gap-1 transition-colors ${
                    active
                      ? 'text-orange-600 dark:text-orange-400'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  <div className="relative">
                    <Icon className="h-5 w-5" />
                    {key === 'cart' && totalCartCount > 0 && (
                      <span className="absolute -top-1.5 -right-2.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-orange-500 px-1 font-mono text-[10px] font-bold text-white">
                        {totalCartCount}
                      </span>
                    )}
                  </div>
                  <span className="text-[10px] font-semibold tracking-tight">{label}</span>
                </button>
              );
            })}
          </div>
        </nav>

        {/* Выбор адреса на карте Google Maps + Places API (New) */}
        <AddressPickerSheet
          isOpen={showAddressPicker}
          currentAddress={savedAddresses[0] ?? 'Москва, ул. Тверская, 10'}
          savedAddresses={savedAddresses}
          onClose={() => setShowAddressPicker(false)}
          onSelectAddress={(addr) => {
            setSavedAddresses((prev) => [addr, ...prev.filter((a) => a !== addr)]);
            showToast(`Адрес обновлён: ${addr}`);
          }}
        />

        {/* Центр локальных Push-уведомлений */}
        <NotificationsDrawer
          isOpen={showNotificationsDrawer}
          notifications={appNotifications}
          permissionState={permissionState}
          onClose={() => setShowNotificationsDrawer(false)}
          onEnablePermission={() => {
            void handleEnablePushPermission();
          }}
          onSendTestNotification={() => {
            dispatchAppNotification(
              'Бери Вези · Тестовое уведомление',
              'Курьер прибудет через 5 минут. Код домофона передан.',
              activeOrder?.id
            );
          }}
          onMarkAllRead={() =>
            setAppNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
          }
          onOpenOrder={(orderId) => {
            if (orderId) {
              setTrackingOrderId(orderId);
              setActiveTab('orders');
              setSubView('tracking');
            }
          }}
        />

        {/* Интерактивный платёжный шлюз (Карта 3-DS / СБП / Счёт / Наличные) */}
        <PaymentFlowModal
          isOpen={pendingPayment !== null}
          amount={pendingPayment?.kind === 'courier' ? pendingPayment.price : total}
          method={pendingPayment?.paymentMethod ?? t.checkout.paymentCard}
          accountType={user.accountType}
          companyName={user.companyName}
          inn={user.inn}
          onClose={() => setPendingPayment(null)}
          onPaymentSuccess={handlePaymentSuccess}
        />

        {/* Модальное окно входа / регистрации */}
        <AuthModal
          isOpen={showAuthModal}
          onClose={() => setShowAuthModal(false)}
          onSuccess={(signedInUser) => {
            setUser(signedInUser);
            setShowAuthModal(false);
            showToast(`Добро пожаловать, ${signedInUser.fullName}!`);
          }}
        />
      </div>
    </APIProvider>
  );
}
