import React, { useState } from 'react';
import { ArrowLeft, Banknote, Building2, Clock, CreditCard, QrCode } from 'lucide-react';
import { formatRub, t } from '../i18n';
import { AccountType } from '../types/app';

interface CheckoutViewProps {
  savedAddresses: string[];
  accountType: AccountType;
  total: number;
  onBack: () => void;
  onConfirmOrder: (details: {
    address: string;
    entrance: string;
    floor: string;
    apartment: string;
    deliveryTime: string;
    paymentMethod: string;
    comment: string;
  }) => void;
}

const TIME_SLOTS = ['14:00–14:30', '15:00–15:30', '17:00–17:30', '19:00–19:30'];

export const CheckoutView: React.FC<CheckoutViewProps> = ({
  savedAddresses,
  accountType,
  total,
  onBack,
  onConfirmOrder,
}) => {
  const [address, setAddress] = useState(savedAddresses[0] ?? 'Москва, ул. Тверская, 10');
  const [entrance, setEntrance] = useState('2');
  const [floor, setFloor] = useState('5');
  const [apartment, setApartment] = useState('18');
  const [timeMode, setTimeMode] = useState<'asap' | 'scheduled'>('asap');
  const [timeSlot, setTimeSlot] = useState(TIME_SLOTS[0]);
  const [paymentMethod, setPaymentMethod] = useState<string>(
    accountType === 'company' ? t.checkout.paymentInvoice : t.checkout.paymentCard
  );
  const [comment, setComment] = useState('');
  const [error, setError] = useState<string | null>(null);

  const paymentOptions = [
    { label: t.checkout.paymentCard, icon: <CreditCard className="h-4 w-4" /> },
    { label: t.checkout.paymentSbp, icon: <QrCode className="h-4 w-4" /> },
    { label: t.checkout.paymentCash, icon: <Banknote className="h-4 w-4" /> },
    ...(accountType === 'company'
      ? [{ label: t.checkout.paymentInvoice, icon: <Building2 className="h-4 w-4" /> }]
      : []),
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!address.trim()) {
      setError(t.checkout.errors.addressRequired);
      return;
    }
    if (!apartment.trim()) {
      setError(t.checkout.errors.apartmentRequired);
      return;
    }

    onConfirmOrder({
      address: `${address.trim()}, кв./оф. ${apartment.trim()}`,
      entrance: entrance.trim(),
      floor: floor.trim(),
      apartment: apartment.trim(),
      deliveryTime: timeMode === 'asap' ? t.checkout.asap : `${t.checkout.scheduled}: ${timeSlot}`,
      paymentMethod,
      comment: comment.trim(),
    });
  };

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-5">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-800 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
        >
          <ArrowLeft className="h-4 w-4" />
          {t.store.back}
        </button>
        <h1 className="text-xl font-bold text-slate-900 dark:text-white">
          {t.checkout.title}
        </h1>
      </div>

      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-5 rounded-3xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 sm:p-6"
      >
        {/* Адрес доставки */}
        <div className="flex flex-col gap-3">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">
            {t.checkout.addressSection}
          </h2>

          {savedAddresses.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {savedAddresses.map((addr) => (
                <button
                  key={addr}
                  type="button"
                  onClick={() => setAddress(addr)}
                  className={`rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors ${
                    address === addr
                      ? 'border-orange-500 bg-orange-50 text-orange-700 dark:border-orange-500 dark:bg-orange-950/50 dark:text-orange-300'
                      : 'border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  {addr}
                </button>
              ))}
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              {t.checkout.addressLabel}
            </label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder={t.checkout.addressPlaceholder}
              className="min-h-[46px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 outline-none focus:border-orange-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                {t.checkout.entranceLabel}
              </label>
              <input
                type="text"
                value={entrance}
                onChange={(e) => setEntrance(e.target.value)}
                className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 outline-none focus:border-orange-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                {t.checkout.floorLabel}
              </label>
              <input
                type="text"
                value={floor}
                onChange={(e) => setFloor(e.target.value)}
                className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 outline-none focus:border-orange-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                {t.checkout.apartmentLabel}
              </label>
              <input
                type="text"
                value={apartment}
                onChange={(e) => setApartment(e.target.value)}
                className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 outline-none focus:border-orange-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
          </div>
        </div>

        {/* Время доставки */}
        <div className="flex flex-col gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">
            {t.checkout.timeSection}
          </h2>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setTimeMode('asap')}
              className={`flex min-h-[44px] items-center justify-center gap-2 rounded-xl border text-xs font-semibold ${
                timeMode === 'asap'
                  ? 'border-orange-500 bg-orange-50 text-orange-700 dark:border-orange-500 dark:bg-orange-950/50 dark:text-orange-300'
                  : 'border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              <Clock className="h-4 w-4" />
              {t.checkout.asap}
            </button>
            <button
              type="button"
              onClick={() => setTimeMode('scheduled')}
              className={`flex min-h-[44px] items-center justify-center gap-2 rounded-xl border text-xs font-semibold ${
                timeMode === 'scheduled'
                  ? 'border-orange-500 bg-orange-50 text-orange-700 dark:border-orange-500 dark:bg-orange-950/50 dark:text-orange-300'
                  : 'border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              {t.checkout.scheduled}
            </button>
          </div>

          {timeMode === 'scheduled' && (
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {TIME_SLOTS.map((slot) => (
                <button
                  key={slot}
                  type="button"
                  onClick={() => setTimeSlot(slot)}
                  className={`min-h-[40px] rounded-xl border font-mono text-xs font-semibold tabular-nums ${
                    timeSlot === slot
                      ? 'border-orange-500 bg-orange-500 text-white'
                      : 'border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  {slot}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Способ оплаты */}
        <div className="flex flex-col gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">
            {t.checkout.paymentSection}
          </h2>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {paymentOptions.map((opt) => {
              const active = paymentMethod === opt.label;
              return (
                <button
                  key={opt.label}
                  type="button"
                  onClick={() => setPaymentMethod(opt.label)}
                  className={`flex min-h-[46px] items-center gap-2.5 rounded-xl border px-3.5 text-xs font-semibold transition-colors ${
                    active
                      ? 'border-orange-500 bg-orange-50 text-orange-800 dark:border-orange-500 dark:bg-orange-950/50 dark:text-orange-300'
                      : 'border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  {opt.icon}
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
            {t.checkout.commentLabel}
          </label>
          <input
            type="text"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder={t.checkout.commentPlaceholder}
            className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 outline-none focus:border-orange-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
        </div>

        {error && (
          <p className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300">
            {error}
          </p>
        )}

        <button
          type="submit"
          className="min-h-[50px] w-full rounded-2xl bg-orange-500 px-4 text-sm font-bold text-white transition-colors hover:bg-orange-600"
        >
          {t.checkout.confirmBtn} · {formatRub(total)}
        </button>
      </form>
    </div>
  );
};
