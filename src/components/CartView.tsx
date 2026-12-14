import React, { useState } from 'react';
import { Minus, Plus, ShoppingBag, Tag, Trash2 } from 'lucide-react';
import { PromoOffer } from '../data/mockData';
import { formatRub, pluralizeRu, t } from '../i18n';
import { CartItem } from '../types/app';

interface CartViewProps {
  cart: CartItem[];
  appliedPromo: PromoOffer | null;
  subtotal: number;
  deliveryFee: number;
  discountAmount: number;
  total: number;
  onUpdateQty: (productId: string, delta: number) => void;
  onClearCart: () => void;
  onApplyPromo: (code: string) => { ok: boolean; message: string };
  onRemovePromo: () => void;
  onGoToCatalog: () => void;
  onGoToCheckout: () => void;
}

export const CartView: React.FC<CartViewProps> = ({
  cart,
  appliedPromo,
  subtotal,
  deliveryFee,
  discountAmount,
  total,
  onUpdateQty,
  onClearCart,
  onApplyPromo,
  onRemovePromo,
  onGoToCatalog,
  onGoToCheckout,
}) => {
  const [promoInput, setPromoInput] = useState('');
  const [promoFeedback, setPromoFeedback] = useState<{ ok: boolean; message: string } | null>(null);

  const totalCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  if (cart.length === 0) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center justify-center rounded-3xl border border-slate-200 bg-white px-6 py-14 text-center dark:border-slate-800 dark:bg-slate-900">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-orange-50 text-orange-500 dark:bg-orange-950/50 dark:text-orange-400">
          <ShoppingBag className="h-8 w-8" />
        </div>
        <h1 className="mt-4 text-lg font-bold text-slate-900 dark:text-white">
          {t.cart.emptyTitle}
        </h1>
        <p className="mt-1.5 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
          {t.cart.emptySubtitle}
        </p>
        <button
          type="button"
          onClick={onGoToCatalog}
          className="mt-5 min-h-[46px] rounded-2xl bg-orange-500 px-6 text-sm font-bold text-white transition-colors hover:bg-orange-600"
        >
          {t.cart.goToCatalog}
        </button>
      </div>
    );
  }

  const handlePromoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!promoInput.trim()) return;
    const res = onApplyPromo(promoInput.trim());
    setPromoFeedback(res);
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="flex flex-col gap-4 lg:col-span-7">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-slate-900 dark:text-white">
              {t.cart.title}
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {pluralizeRu(totalCount, ['товар', 'товара', 'товаров'])}
            </p>
          </div>
          <button
            type="button"
            onClick={onClearCart}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3 text-xs font-semibold text-slate-500 hover:bg-slate-100 hover:text-red-600 dark:text-slate-400 dark:hover:bg-slate-800"
          >
            <Trash2 className="h-4 w-4" />
            {t.cart.clearCart}
          </button>
        </div>

        <div className="divide-y divide-slate-100 rounded-3xl border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900">
          {cart.map((item) => (
            <div
              key={item.productId}
              className="flex items-center justify-between gap-4 p-4"
            >
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-medium text-orange-600 dark:text-orange-400">
                  {item.storeName}
                </p>
                <h2 className="truncate text-sm font-bold text-slate-900 dark:text-white">
                  {item.name}
                </h2>
                <p className="mt-0.5 font-mono text-xs text-slate-500 tabular-nums dark:text-slate-400">
                  {formatRub(item.price)} · {item.weight}
                </p>
              </div>

              <div className="flex items-center gap-2 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
                <button
                  type="button"
                  onClick={() => onUpdateQty(item.productId, -1)}
                  aria-label="Уменьшить количество"
                  className="flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg bg-white text-slate-900 shadow-xs dark:bg-slate-700 dark:text-white"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="min-w-[24px] text-center font-mono text-sm font-bold tabular-nums text-slate-900 dark:text-white">
                  {item.quantity}
                </span>
                <button
                  type="button"
                  onClick={() => onUpdateQty(item.productId, 1)}
                  aria-label="Увеличить количество"
                  className="flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg bg-orange-500 text-white"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Сводка и промокод */}
      <div className="flex flex-col gap-4 lg:col-span-5">
        <div className="rounded-3xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <form onSubmit={handlePromoSubmit} className="flex gap-2">
            <div className="relative flex-1">
              <Tag className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={promoInput}
                onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                placeholder={t.cart.promoPlaceholder}
                className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-slate-50 pr-3 pl-10 font-mono text-xs text-slate-900 uppercase outline-none focus:border-orange-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
            <button
              type="submit"
              className="min-h-[44px] shrink-0 rounded-xl bg-slate-900 px-4 text-xs font-bold text-white hover:bg-slate-800 dark:bg-slate-700 dark:hover:bg-slate-600"
            >
              {t.cart.applyPromo}
            </button>
          </form>

          {promoFeedback && (
            <p
              className={`mt-2 text-xs font-medium ${
                promoFeedback.ok
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : 'text-red-600 dark:text-red-400'
              }`}
            >
              {promoFeedback.message}
            </p>
          )}

          {appliedPromo && (
            <div className="mt-3 flex items-center justify-between rounded-xl bg-emerald-50 px-3 py-2 text-xs text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300">
              <span>
                Промокод <strong className="font-mono">{appliedPromo.code}</strong> активен
              </span>
              <button
                type="button"
                onClick={() => {
                  onRemovePromo();
                  setPromoFeedback(null);
                }}
                className="font-semibold underline"
              >
                Убрать
              </button>
            </div>
          )}

          <div className="mt-5 space-y-2.5 border-t border-slate-100 pt-4 text-sm dark:border-slate-800">
            <div className="flex justify-between text-slate-600 dark:text-slate-400">
              <span>{t.cart.subtotal}</span>
              <span className="font-mono tabular-nums text-slate-900 dark:text-white">
                {formatRub(subtotal)}
              </span>
            </div>
            <div className="flex justify-between text-slate-600 dark:text-slate-400">
              <span>{t.cart.deliveryFee}</span>
              <span className="font-mono tabular-nums text-slate-900 dark:text-white">
                {deliveryFee === 0 ? t.cart.free : formatRub(deliveryFee)}
              </span>
            </div>
            {discountAmount > 0 && (
              <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                <span>{t.cart.discount}</span>
                <span className="font-mono tabular-nums">−{formatRub(discountAmount)}</span>
              </div>
            )}
            <div className="flex justify-between border-t border-slate-100 pt-3 text-base font-extrabold text-slate-900 dark:border-slate-800 dark:text-white">
              <span>{t.cart.total}</span>
              <span className="font-mono tabular-nums">{formatRub(total)}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={onGoToCheckout}
            className="mt-5 min-h-[48px] w-full rounded-2xl bg-orange-500 px-4 text-sm font-bold text-white transition-colors hover:bg-orange-600"
          >
            {t.cart.checkoutBtn} · {formatRub(total)}
          </button>
        </div>
      </div>
    </div>
  );
};
