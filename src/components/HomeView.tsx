import React, { useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  Copy,
  Flower2,
  MapPin,
  Package,
  Pill,
  Search,
  ShoppingBasket,
  Sparkles,
  Star,
  Utensils,
} from 'lucide-react';
import {
  CATEGORIES,
  CategoryKey,
  PROMOS,
  PRODUCTS,
  Store,
  STORES,
} from '../data/mockData';
import { formatRub, t } from '../i18n';

interface HomeViewProps {
  currentAddress: string;
  selectedCategory: CategoryKey;
  isLoading: boolean;
  onOpenAddressPicker: () => void;
  onSelectCategory: (cat: CategoryKey) => void;
  onOpenStore: (store: Store) => void;
  onOpenCourier: () => void;
  onQuickAddProduct: (productId: string) => void;
  onNotify: (message: string) => void;
}

const CATEGORY_ICONS: Record<CategoryKey, React.ReactNode> = {
  all: <Sparkles className="h-5 w-5" />,
  food: <Utensils className="h-5 w-5" />,
  grocery: <ShoppingBasket className="h-5 w-5" />,
  parcels: <Package className="h-5 w-5" />,
  pharmacy: <Pill className="h-5 w-5" />,
  flowers: <Flower2 className="h-5 w-5" />,
  other: <Sparkles className="h-5 w-5" />,
};

export const HomeView: React.FC<HomeViewProps> = ({
  currentAddress,
  selectedCategory,
  isLoading,
  onOpenAddressPicker,
  onSelectCategory,
  onOpenStore,
  onOpenCourier,
  onQuickAddProduct,
  onNotify,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const normalized = searchQuery.trim().toLowerCase();

  const filteredStores = STORES.filter((store) => {
    const matchesCat =
      selectedCategory === 'all' ||
      selectedCategory === 'parcels' ||
      store.category === selectedCategory;

    if (!matchesCat) return false;
    if (!normalized) return true;

    const storeMatches =
      store.name.toLowerCase().includes(normalized) ||
      store.badgeText.toLowerCase().includes(normalized);
    const hasMatchingProduct = PRODUCTS.some(
      (p) =>
        p.storeId === store.id &&
        (p.name.toLowerCase().includes(normalized) ||
          p.description.toLowerCase().includes(normalized))
    );
    return storeMatches || hasMatchingProduct;
  });

  const matchedProducts = normalized
    ? PRODUCTS.filter(
        (p) =>
          p.name.toLowerCase().includes(normalized) ||
          p.description.toLowerCase().includes(normalized)
      ).slice(0, 4)
    : [];

  const handleCopyPromo = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      // Ignore if clipboard API restricted
    }
    onNotify(`${t.home.copyPromoSuccess}: ${code}`);
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Мобильный выбор адреса (в стиле Trendyol Go) */}
      <button
        type="button"
        onClick={onOpenAddressPicker}
        className="flex min-h-[48px] w-full items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-left transition-colors hover:border-orange-400 dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <MapPin className="h-4 w-4 shrink-0 text-orange-500" />
          <div className="min-w-0">
            <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              {t.home.deliveryTo}
            </p>
            <p className="truncate text-sm font-bold text-slate-900 dark:text-white">
              {currentAddress}
            </p>
          </div>
        </div>
        <ChevronDown className="h-4 w-4 shrink-0 text-slate-400" />
      </button>

      {/* Поиск */}
      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={t.home.searchPlaceholder}
          className="min-h-[48px] w-full rounded-2xl border border-slate-200 bg-white pr-4 pl-11 text-sm text-slate-900 outline-none transition-colors focus:border-orange-500 dark:border-slate-800 dark:bg-slate-900 dark:text-white"
        />
      </div>

      {/* Быстрые результаты поиска по товарам */}
      {matchedProducts.length > 0 && (
        <section className="flex flex-col gap-2.5">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">
            Найденные товары
          </h2>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {matchedProducts.map((item) => {
              const store = STORES.find((s) => s.id === item.storeId);
              return (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                      {item.name}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      {store?.name} · {formatRub(item.price)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onQuickAddProduct(item.id)}
                    className="min-h-[40px] shrink-0 rounded-xl bg-orange-500 px-3.5 text-xs font-bold text-white hover:bg-orange-600"
                  >
                    + В корзину
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Два главных направления в стиле Trendyol Go: Еда / Продукты */}
      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => onSelectCategory('food')}
          className="flex min-h-[96px] flex-col justify-between rounded-3xl bg-orange-500 p-4 text-left text-white transition-transform active:scale-[0.98]"
        >
          <Utensils className="h-6 w-6" />
          <div>
            <p className="text-base font-extrabold">Еда</p>
            <p className="text-[11px] text-orange-100">Рестораны за 25 мин</p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onSelectCategory('grocery')}
          className="flex min-h-[96px] flex-col justify-between rounded-3xl bg-emerald-600 p-4 text-left text-white transition-transform active:scale-[0.98]"
        >
          <ShoppingBasket className="h-6 w-6" />
          <div>
            <p className="text-base font-extrabold">Продукты</p>
            <p className="text-[11px] text-emerald-100">Свежий маркет за 15 мин</p>
          </div>
        </button>
      </div>

      {/* Категории */}
      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            {t.home.categoriesTitle}
          </h2>
          {selectedCategory !== 'all' && (
            <button
              type="button"
              onClick={() => onSelectCategory('all')}
              className="text-xs font-semibold text-orange-600 hover:underline dark:text-orange-400"
            >
              {t.categories.all}
            </button>
          )}
        </div>

        <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-6">
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat.key;
            return (
              <button
                key={cat.key}
                type="button"
                onClick={() => {
                  if (cat.key === 'parcels') {
                    onOpenCourier();
                  } else {
                    onSelectCategory(active ? 'all' : cat.key);
                  }
                }}
                className={`flex min-h-[76px] flex-col items-center justify-center gap-2 rounded-2xl border p-3 transition-colors ${
                  active
                    ? 'border-orange-500 bg-orange-50 text-orange-700 dark:border-orange-500 dark:bg-orange-950/50 dark:text-orange-300'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800'
                }`}
              >
                <span className={active ? 'text-orange-600 dark:text-orange-400' : 'text-orange-500'}>
                  {CATEGORY_ICONS[cat.key]}
                </span>
                <span className="text-xs font-semibold whitespace-nowrap">{cat.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Баннер курьерской доставки */}
      <section className="relative overflow-hidden rounded-3xl border border-slate-200 bg-slate-900 dark:border-slate-800">
        {!failedImages['hero-courier'] ? (
          <img
            src="/src/assets/images/promo_courier_delivery_1797284356879.jpg"
            alt={t.home.courierBannerTitle}
            referrerPolicy="no-referrer"
            onError={() => setFailedImages((prev) => ({ ...prev, 'hero-courier': true }))}
            className="h-48 w-full object-cover object-center sm:h-56"
          />
        ) : (
          <div className="h-48 w-full bg-gradient-to-br from-orange-600 to-slate-900 sm:h-56" />
        )}
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-950/65 to-slate-950/20" />
        <div className="absolute inset-0 flex flex-col justify-between p-5 sm:p-6">
          <div>
            <p className="text-xs font-semibold text-orange-400">{t.brand.slogan}</p>
            <h1 className="mt-1 max-w-md text-xl font-extrabold text-white sm:text-2xl">
              {t.home.courierBannerTitle}
            </h1>
            <p className="mt-1 max-w-sm text-xs leading-relaxed text-slate-200">
              {t.home.courierBannerDesc}
            </p>
          </div>

          <div>
            <button
              type="button"
              onClick={onOpenCourier}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl bg-orange-500 px-5 text-xs font-bold text-white transition-colors hover:bg-orange-600"
            >
              {t.home.courierBannerCta}
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Активные промокоды */}
      <section className="flex flex-col gap-3">
        <h2 className="text-base font-bold text-slate-900 dark:text-white">
          {t.home.promosTitle}
        </h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {PROMOS.map((promo) => (
            <div
              key={promo.id}
              className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
            >
              <div>
                <p className="text-sm font-bold text-slate-900 dark:text-white">
                  {promo.title}
                </p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  {promo.subtitle}
                </p>
              </div>
              <div className="flex items-center justify-between pt-1">
                <span className="font-mono text-xs font-bold text-orange-600 dark:text-orange-400">
                  {promo.code}
                </span>
                <button
                  type="button"
                  onClick={() => handleCopyPromo(promo.code)}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-slate-100 px-3 text-xs font-semibold text-slate-800 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                >
                  <Copy className="h-3.5 w-3.5" />
                  Скопировать
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Популярные места */}
      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            {t.home.popularTitle}
          </h2>
          <span className="text-xs text-slate-500 tabular-nums dark:text-slate-400">
            {filteredStores.length} мест
          </span>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="h-40 w-full animate-pulse bg-slate-200 dark:bg-slate-800" />
                <div className="space-y-2 p-4">
                  <div className="h-4 w-2/3 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
                  <div className="h-3 w-1/2 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredStores.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-4 py-10 text-center dark:border-slate-700 dark:bg-slate-900">
            <p className="text-sm font-semibold text-slate-900 dark:text-white">
              {t.home.nothingFound}
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                onSelectCategory('all');
              }}
              className="mt-3 min-h-[40px] rounded-xl bg-orange-500 px-4 text-xs font-bold text-white hover:bg-orange-600"
            >
              {t.home.resetSearch}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredStores.map((store) => (
              <button
                key={store.id}
                type="button"
                onClick={() => onOpenStore(store)}
                className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white text-left transition-transform hover:-translate-y-0.5 dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="relative h-44 w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
                  {!failedImages[store.id] ? (
                    <img
                      src={store.image}
                      alt={store.name}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedImages((prev) => ({ ...prev, [store.id]: true }))
                      }
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-orange-100 to-slate-200 text-sm font-bold text-slate-700 dark:from-slate-800 dark:to-slate-900 dark:text-slate-300">
                      {store.name}
                    </div>
                  )}
                </div>

                <div className="flex flex-1 flex-col justify-between p-4">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="truncate text-base font-bold text-slate-900 dark:text-white">
                        {store.name}
                      </h3>
                      <span className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-slate-900 tabular-nums dark:text-white">
                        <Star className="h-3.5 w-3.5 fill-orange-400 text-orange-400" />
                        {store.rating.toFixed(1)}
                      </span>
                    </div>

                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      {store.badgeText} · {store.deliveryMin} · от {formatRub(store.minOrder)}
                    </p>
                  </div>

                  <p className="mt-2.5 truncate text-xs text-slate-500 dark:text-slate-400">
                    {store.address}
                  </p>
                </div>
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
