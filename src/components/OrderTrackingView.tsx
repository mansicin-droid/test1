import React, { useState } from 'react';
import { ArrowLeft, Check, Phone, PhoneOff, Star } from 'lucide-react';
import { OrderRecord, OrderStep } from '../data/mockData';
import { formatRub, t } from '../i18n';
import { LiveDeliveryMap } from './LiveDeliveryMap';

interface OrderTrackingViewProps {
  order: OrderRecord;
  onBack: () => void;
  onAdvanceStep: (orderId: string) => void;
}

const STEPS: Array<{ key: OrderStep; label: string }> = [
  { key: 'accepted', label: t.tracking.steps.accepted },
  { key: 'preparing', label: t.tracking.steps.preparing },
  { key: 'on_the_way', label: t.tracking.steps.on_the_way },
  { key: 'delivered', label: t.tracking.steps.delivered },
];

// Координаты Москвы: ул. Тверская, 10 -> Пресненская наб. / Покровка
const ORIGIN_COORD = { lat: 55.7649, lng: 37.6061 };
const DEST_COORD = { lat: 55.7495, lng: 37.537 };

export const OrderTrackingView: React.FC<OrderTrackingViewProps> = ({
  order,
  onBack,
  onAdvanceStep,
}) => {
  const [isCalling, setIsCalling] = useState(false);

  const currentIdx = STEPS.findIndex((s) => s.key === order.step);
  const progressRatio =
    order.step === 'accepted'
      ? 0.1
      : order.step === 'preparing'
      ? 0.35
      : order.step === 'on_the_way'
      ? 0.72
      : 1.0;

  const courierPosition = {
    lat: ORIGIN_COORD.lat + (DEST_COORD.lat - ORIGIN_COORD.lat) * progressRatio,
    lng: ORIGIN_COORD.lng + (DEST_COORD.lng - ORIGIN_COORD.lng) * progressRatio,
  };

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-800 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
        >
          <ArrowLeft className="h-4 w-4" />
          {t.store.back}
        </button>
        <span className="font-mono text-xs font-semibold text-slate-500 dark:text-slate-400">
          {t.tracking.orderPrefix}{order.number}
        </span>
      </div>

      {/* Интерактивная карта Google Maps с маршрутом и позицией курьера */}
      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3 text-xs dark:border-slate-800">
          <span className="font-semibold text-slate-900 dark:text-white">
            {t.tracking.mapTitle}
          </span>
          <span className="truncate text-slate-500 dark:text-slate-400">{order.address}</span>
        </div>

        <LiveDeliveryMap
          origin={ORIGIN_COORD}
          destination={DEST_COORD}
          courierPosition={courierPosition}
          originLabel={order.courierFromAddress ?? order.storeName}
          destinationLabel={order.address}
          courierLabel={order.courierName}
          heightClassName="h-64 sm:h-72"
        />
      </div>

      {/* Карточка статуса и времени */}
      <div className="rounded-3xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">{order.storeName}</p>
            <h1 className="mt-0.5 text-xl font-extrabold text-slate-900 dark:text-white">
              {order.step === 'delivered'
                ? t.tracking.deliveredLabel
                : `${t.tracking.etaLabel} ~${order.etaMinutes} ${t.tracking.minutes}`}
            </h1>
          </div>
          <span className="font-mono text-base font-bold tabular-nums text-slate-900 dark:text-white">
            {formatRub(order.total)}
          </span>
        </div>

        <div className="mt-5 grid grid-cols-4 gap-2">
          {STEPS.map((step, idx) => {
            const done = idx <= currentIdx;
            return (
              <div key={step.key} className="flex flex-col gap-2">
                <div
                  className={`h-2 w-full rounded-full transition-colors ${
                    done ? 'bg-orange-500' : 'bg-slate-200 dark:bg-slate-800'
                  }`}
                />
                <div className="flex items-center gap-1">
                  {done && <Check className="h-3 w-3 shrink-0 text-orange-500" />}
                  <span
                    className={`text-[11px] font-semibold ${
                      done
                        ? 'text-slate-900 dark:text-white'
                        : 'text-slate-400 dark:text-slate-500'
                    }`}
                  >
                    {step.label}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {order.step !== 'delivered' && (
          <button
            type="button"
            onClick={() => onAdvanceStep(order.id)}
            className="mt-4 min-h-[42px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-xs font-bold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            {t.tracking.simulateNextStep}
          </button>
        )}
      </div>

      {/* Карточка курьера */}
      <div className="flex flex-col gap-3 rounded-3xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {t.tracking.courierLabel}
            </p>
            <h2 className="mt-0.5 text-base font-bold text-slate-900 dark:text-white">
              {order.courierName}
            </h2>
            <p className="mt-0.5 inline-flex items-center gap-1 text-xs text-slate-600 dark:text-slate-400">
              <Star className="h-3.5 w-3.5 fill-orange-400 text-orange-400" />
              {order.courierRating.toFixed(2)} · {order.courierPhone}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setIsCalling((prev) => !prev)}
            className={`inline-flex min-h-[44px] items-center gap-2 rounded-2xl px-4 text-xs font-bold text-white transition-colors ${
              isCalling ? 'bg-red-600 hover:bg-red-700' : 'bg-emerald-600 hover:bg-emerald-700'
            }`}
          >
            {isCalling ? (
              <>
                <PhoneOff className="h-4 w-4" />
                {t.tracking.endCall}
              </>
            ) : (
              <>
                <Phone className="h-4 w-4" />
                {t.tracking.callCourier}
              </>
            )}
          </button>
        </div>

        {isCalling && (
          <div className="rounded-xl bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300">
            {t.tracking.callingNotice} ({order.courierName}, {order.courierPhone})
          </div>
        )}
      </div>
    </div>
  );
};
