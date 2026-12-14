import React from 'react';
import { ClipboardList, Navigation, RotateCcw } from 'lucide-react';
import { OrderRecord } from '../data/mockData';
import { formatDateRu, formatRub, pluralizeRu, t } from '../i18n';

interface OrdersViewProps {
  orders: OrderRecord[];
  onTrackOrder: (order: OrderRecord) => void;
  onRepeatOrder: (order: OrderRecord) => void;
  onGoToCatalog: () => void;
}

const STEP_LABELS: Record<OrderRecord['step'], string> = {
  accepted: t.tracking.steps.accepted,
  preparing: t.tracking.steps.preparing,
  on_the_way: t.tracking.steps.on_the_way,
  delivered: t.tracking.steps.delivered,
};

export const OrdersView: React.FC<OrdersViewProps> = ({
  orders,
  onTrackOrder,
  onRepeatOrder,
  onGoToCatalog,
}) => {
  if (orders.length === 0) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center justify-center rounded-3xl border border-slate-200 bg-white px-6 py-14 text-center dark:border-slate-800 dark:bg-slate-900">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400">
          <ClipboardList className="h-8 w-8" />
        </div>
        <h1 className="mt-4 text-lg font-bold text-slate-900 dark:text-white">
          {t.orders.emptyTitle}
        </h1>
        <p className="mt-1.5 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
          {t.orders.emptySubtitle}
        </p>
        <button
          type="button"
          onClick={onGoToCatalog}
          className="mt-5 min-h-[46px] rounded-2xl bg-orange-500 px-6 text-sm font-bold text-white hover:bg-orange-600"
        >
          {t.cart.goToCatalog}
        </button>
      </div>
    );
  }

  const activeOrders = orders.filter((o) => o.step !== 'delivered');
  const pastOrders = orders.filter((o) => o.step === 'delivered');

  const renderCard = (order: OrderRecord) => (
    <div
      key={order.id}
      className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            № {order.number} · {formatDateRu(order.createdAt)} · {STEP_LABELS[order.step]}
          </p>
          <h2 className="mt-1 text-base font-bold text-slate-900 dark:text-white">
            {order.storeName}
          </h2>
        </div>
        <span className="font-mono text-base font-bold tabular-nums text-slate-900 dark:text-white">
          {formatRub(order.total)}
        </span>
      </div>

      <p className="text-xs text-slate-600 dark:text-slate-400">
        {order.type === 'courier'
          ? `${order.courierFromAddress ?? ''} → ${order.address} · ${order.courierPackageDesc ?? ''}`
          : `${pluralizeRu(order.itemsCount, ['товар', 'товара', 'товаров'])} · ${order.address}`}
      </p>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
        <span className="text-xs text-slate-500 dark:text-slate-400">
          {order.paymentMethod}
        </span>

        <div className="flex items-center gap-2">
          {order.step !== 'delivered' && (
            <button
              type="button"
              onClick={() => onTrackOrder(order)}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-orange-500 px-3.5 text-xs font-bold text-white hover:bg-orange-600"
            >
              <Navigation className="h-3.5 w-3.5" />
              {t.orders.trackOrder}
            </button>
          )}
          {order.items && order.items.length > 0 && (
            <button
              type="button"
              onClick={() => onRepeatOrder(order)}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-xs font-semibold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              {t.orders.repeatOrder}
            </button>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
      <h1 className="text-xl font-bold text-slate-900 dark:text-white">{t.orders.title}</h1>

      {activeOrders.length > 0 && (
        <section className="flex flex-col gap-3">
          <h2 className="text-sm font-bold text-slate-700 dark:text-slate-300">
            {t.orders.activeSection}
          </h2>
          <div className="flex flex-col gap-3">{activeOrders.map(renderCard)}</div>
        </section>
      )}

      {pastOrders.length > 0 && (
        <section className="flex flex-col gap-3">
          <h2 className="text-sm font-bold text-slate-700 dark:text-slate-300">
            {t.orders.historySection}
          </h2>
          <div className="flex flex-col gap-3">{pastOrders.map(renderCard)}</div>
        </section>
      )}
    </div>
  );
};
