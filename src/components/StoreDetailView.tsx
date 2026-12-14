import React, { useState } from 'react';
import { ArrowLeft, Minus, Package, Plus, ShoppingBag, Star } from 'lucide-react';
import {
  CATEGORIES,
  CategoryKey,
  PRODUCTS,
  Product,
  Store,
  STORES,
} from '../data/mockData';
import { formatRub, t } from '../i18n';
import { CartItem } from '../types/app';

interface StoreDetailViewProps {
  selectedStore: Store | null;
  cart: CartItem[];
  onBackToCatalog: () => void;
  onSelectStore: (store: Store) => void;
  onOpenCourier: () => void;
  onAddToCart: (product: Product, store: Store) => void;
  onUpdateQty: (productId: string, delta: number) => void;
  onGoToCart: () => void;
}

export const StoreDetailView: React.FC<StoreDetailViewProps> = ({
  selectedStore,
  cart,
  onBackToCatalog,
  onSelectStore,
  onOpenCourier,
  onAddToCart,
  onUpdateQty,
  onGoToCart,
}) => {
  const [catFilter, setCatFilter] = useState<CategoryKey>('all');
  const [menuTag, setMenuTag] = useState<string>('Все');
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  if (!selectedStore) {
    const visibleStores =
      catFilter === 'all' || catFilter === 'parcels'
        ? STORES
        : STORES.filter((s) => s.category === catFilter);

    return (
      <div className="flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-xl font-bold text-slate-900 dark:text-white">
            {t.store.allStores}
          </h1>
          <button
            type="button"
            onClick={onOpenCourier}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-orange-500 px-4 text-xs font-bold text-white hover:bg-orange-600"
          >
            <Package className="h-4 w-4" />
            {t.courier.title}
          </button>
        </div>

        <div className="flex flex-wrap gap-1.5 rounded-2xl bg-slate-100 p-1.5 dark:bg-slate-900">
          <button
            type="button"
            onClick={() => setCatFilter('all')}
            className={`min-h-[38px] rounded-xl px-3.5 text-xs font-semibold transition-colors ${
              catFilter === 'all'
                ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            {t.categories.all}
          </button>
          {CATEGORIES.filter((c) => c.key !== 'parcels').map((c) => (
            <button
              key={c.key}
              type="button"
              onClick={() => setCatFilter(c.key)}
              className={`min-h-[38px] rounded-xl px-3.5 text-xs font-semibold transition-colors ${
                catFilter === c.key
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visibleStores.map((store) => (
            <button
              key={store.id}
              type="button"
              onClick={() => {
                setMenuTag('Все');
                onSelectStore(store);
              }}
              className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white text-left transition-colors hover:border-orange-400 dark:border-slate-800 dark:bg-slate-900"
            >
              <img
                src={store.image}
                alt={store.name}
                referrerPolicy="no-referrer"
                className="h-40 w-full object-cover"
              />
              <div className="p-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-bold text-slate-900 dark:text-white">
                    {store.name}
                  </h2>
                  <span className="inline-flex items-center gap-1 text-xs font-bold tabular-nums text-slate-900 dark:text-white">
                    <Star className="h-3.5 w-3.5 fill-orange-400 text-orange-400" />
                    {store.rating.toFixed(1)}
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  {store.badgeText} · {store.deliveryMin} · {formatRub(store.deliveryFee)} доставка
                </p>
                <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                  {store.address}
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>
    );
  }

  const storeProducts = PRODUCTS.filter((p) => p.storeId === selectedStore.id);
  const tags = ['Все', ...Array.from(new Set(storeProducts.map((p) => p.categoryTag)))];
  const visibleProducts =
    menuTag === 'Все'
      ? storeProducts
      : storeProducts.filter((p) => p.categoryTag === menuTag);

  const cartTotalInStore = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onBackToCatalog}
          className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-800 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <ArrowLeft className="h-4 w-4" />
          {t.store.back}
        </button>

        {cart.length > 0 && (
          <button
            type="button"
            onClick={onGoToCart}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-orange-500 px-4 text-xs font-bold text-white hover:bg-orange-600"
          >
            <ShoppingBag className="h-4 w-4" />
            {t.nav.cart} · {formatRub(cartTotalInStore)}
          </button>
        )}
      </div>

      {/* Шапка магазина */}
      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="relative h-48 w-full bg-slate-100 dark:bg-slate-800 sm:h-56">
          {!failedImages[selectedStore.id] ? (
            <img
              src={selectedStore.image}
              alt={selectedStore.name}
              referrerPolicy="no-referrer"
              onError={() =>
                setFailedImages((prev) => ({ ...prev, [selectedStore.id]: true }))
              }
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="h-full w-full bg-gradient-to-br from-orange-200 to-slate-200 dark:from-slate-800 dark:to-slate-900" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/30 to-transparent" />
          <div className="absolute right-5 bottom-4 left-5 text-white">
            <h1 className="text-2xl font-extrabold">{selectedStore.name}</h1>
            <p className="mt-1 text-xs text-slate-200">
              {selectedStore.rating.toFixed(1)} ★ · {selectedStore.deliveryMin} ·{' '}
              {selectedStore.address}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-3 text-xs text-slate-600 dark:text-slate-400">
          <span>
            {t.store.minOrder}: {formatRub(selectedStore.minOrder)}
          </span>
          <span>
            {t.store.freeDelivery} {formatRub(selectedStore.freeDeliveryFrom)}
          </span>
        </div>
      </div>

      {/* Фильтры меню */}
      <div className="flex flex-wrap gap-1.5">
        {tags.map((tag) => (
          <button
            key={tag}
            type="button"
            onClick={() => setMenuTag(tag)}
            className={`min-h-[38px] rounded-xl border px-3.5 text-xs font-semibold transition-colors ${
              menuTag === tag
                ? 'border-orange-500 bg-orange-500 text-white'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
            }`}
          >
            {tag}
          </button>
        ))}
      </div>

      {/* Список товаров */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {visibleProducts.map((product) => {
          const inCart = cart.find((item) => item.productId === product.id);
          return (
            <div
              key={product.id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex gap-3.5">
                {product.image ? (
                  <img
                    src={product.image}
                    alt={product.name}
                    referrerPolicy="no-referrer"
                    className="h-20 w-20 shrink-0 rounded-xl object-cover"
                  />
                ) : (
                  <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-center text-[11px] font-bold text-orange-700 dark:bg-orange-950/50 dark:text-orange-300">
                    {product.categoryTag}
                  </div>
                )}

                <div className="min-w-0 flex-1">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    {product.name}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                    {product.description}
                  </p>
                  <p className="mt-1.5 text-xs text-slate-400 dark:text-slate-500">
                    {product.weight}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 border-t border-slate-100 pt-3 dark:border-slate-800">
                <span className="font-mono text-base font-bold tabular-nums text-slate-900 dark:text-white">
                  {formatRub(product.price)}
                </span>

                {inCart ? (
                  <div className="flex items-center gap-2 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
                    <button
                      type="button"
                      onClick={() => onUpdateQty(product.id, -1)}
                      aria-label="Уменьшить"
                      className="flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg bg-white text-slate-900 shadow-xs dark:bg-slate-700 dark:text-white"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="min-w-[24px] text-center font-mono text-sm font-bold tabular-nums text-slate-900 dark:text-white">
                      {inCart.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => onUpdateQty(product.id, 1)}
                      aria-label="Увеличить"
                      className="flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg bg-orange-500 text-white"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => onAddToCart(product, selectedStore)}
                    className="min-h-[42px] rounded-xl bg-orange-500 px-4 text-xs font-bold text-white transition-colors hover:bg-orange-600"
                  >
                    {t.store.addToCart}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
