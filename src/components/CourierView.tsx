import React, { useState } from 'react';
import { ArrowLeft, MapPin, Navigation, Package, Phone } from 'lucide-react';
import { formatPhoneRu, formatRub, isValidRuPhone, t } from '../i18n';

interface CourierDeliveryPayload {
  fromAddress: string;
  toAddress: string;
  packageDescription: string;
  weightTier: string;
  recipientPhone: string;
  note: string;
  price: number;
  etaMinutes: number;
}

interface CourierViewProps {
  defaultFromAddress: string;
  onBack: () => void;
  onSubmitCourierOrder: (payload: CourierDeliveryPayload) => void;
}

const WEIGHT_OPTIONS = [
  { id: 'light', label: 'До 1 кг', price: 290, eta: 25 },
  { id: 'medium', label: '1–5 кг', price: 390, eta: 30 },
  { id: 'heavy', label: '5–15 кг', price: 590, eta: 40 },
  { id: 'xl', label: 'До 25 кг', price: 850, eta: 50 },
];

export const CourierView: React.FC<CourierViewProps> = ({
  defaultFromAddress,
  onBack,
  onSubmitCourierOrder,
}) => {
  const [fromAddress, setFromAddress] = useState(defaultFromAddress);
  const [toAddress, setToAddress] = useState('Москва, Пресненская наб., 12');
  const [packageDescription, setPackageDescription] = useState('');
  const [weightId, setWeightId] = useState('light');
  const [recipientPhone, setRecipientPhone] = useState('+7 (900) 123-45-67');
  const [note, setNote] = useState('');
  const [error, setError] = useState<string | null>(null);

  const selectedWeight = WEIGHT_OPTIONS.find((w) => w.id === weightId) ?? WEIGHT_OPTIONS[0];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!fromAddress.trim()) {
      setError(t.courier.errors.fromRequired);
      return;
    }
    if (!toAddress.trim()) {
      setError(t.courier.errors.toRequired);
      return;
    }
    if (!packageDescription.trim()) {
      setError(t.courier.errors.packageRequired);
      return;
    }
    if (!isValidRuPhone(recipientPhone)) {
      setError(t.courier.errors.phoneRequired);
      return;
    }

    onSubmitCourierOrder({
      fromAddress: fromAddress.trim(),
      toAddress: toAddress.trim(),
      packageDescription: packageDescription.trim(),
      weightTier: selectedWeight.label,
      recipientPhone,
      note: note.trim(),
      price: selectedWeight.price,
      etaMinutes: selectedWeight.eta,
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
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white">
            {t.courier.title}
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">{t.courier.subtitle}</p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-4 rounded-3xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 sm:p-6"
      >
        <div>
          <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
            <Navigation className="h-3.5 w-3.5 text-orange-500" />
            {t.courier.fromLabel}
          </label>
          <input
            type="text"
            value={fromAddress}
            onChange={(e) => setFromAddress(e.target.value)}
            placeholder={t.courier.fromPlaceholder}
            className="min-h-[46px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 outline-none focus:border-orange-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
        </div>

        <div>
          <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
            <MapPin className="h-3.5 w-3.5 text-emerald-600" />
            {t.courier.toLabel}
          </label>
          <input
            type="text"
            value={toAddress}
            onChange={(e) => setToAddress(e.target.value)}
            placeholder={t.courier.toPlaceholder}
            className="min-h-[46px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 outline-none focus:border-orange-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
        </div>

        <div>
          <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
            <Package className="h-3.5 w-3.5 text-slate-500" />
            {t.courier.packageLabel}
          </label>
          <input
            type="text"
            value={packageDescription}
            onChange={(e) => setPackageDescription(e.target.value)}
            placeholder={t.courier.packagePlaceholder}
            className="min-h-[46px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 outline-none focus:border-orange-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
        </div>

        <div>
          <span className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
            {t.courier.weightLabel}
          </span>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {WEIGHT_OPTIONS.map((opt) => {
              const active = opt.id === weightId;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setWeightId(opt.id)}
                  className={`flex min-h-[58px] flex-col items-start justify-center rounded-xl border px-3 py-2 text-left transition-colors ${
                    active
                      ? 'border-orange-500 bg-orange-50 text-orange-800 dark:border-orange-500 dark:bg-orange-950/50 dark:text-orange-300'
                      : 'border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  <span className="text-xs font-bold">{opt.label}</span>
                  <span className="mt-0.5 font-mono text-xs tabular-nums">
                    {formatRub(opt.price)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
            <Phone className="h-3.5 w-3.5 text-slate-500" />
            {t.courier.recipientPhoneLabel}
          </label>
          <input
            type="tel"
            value={recipientPhone}
            onChange={(e) => setRecipientPhone(formatPhoneRu(e.target.value))}
            placeholder={t.courier.recipientPhonePlaceholder}
            className="min-h-[46px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 font-mono text-sm text-slate-900 outline-none focus:border-orange-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
            {t.courier.noteLabel}
          </label>
          <textarea
            rows={2}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder={t.courier.notePlaceholder}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-orange-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
        </div>

        {error && (
          <p className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300">
            {error}
          </p>
        )}

        <div className="flex items-center justify-between rounded-2xl bg-slate-100 px-4 py-3 text-xs dark:bg-slate-800">
          <div>
            <p className="text-slate-500 dark:text-slate-400">{t.courier.estimatedCost}</p>
            <p className="mt-0.5 font-mono text-base font-bold tabular-nums text-slate-900 dark:text-white">
              {formatRub(selectedWeight.price)}
            </p>
          </div>
          <div className="text-right">
            <p className="text-slate-500 dark:text-slate-400">{t.courier.estimatedEta}</p>
            <p className="mt-0.5 font-mono text-sm font-bold tabular-nums text-slate-900 dark:text-white">
              ~{selectedWeight.eta} {t.tracking.minutes}
            </p>
          </div>
        </div>

        <button
          type="submit"
          className="min-h-[48px] w-full rounded-2xl bg-orange-500 px-4 text-sm font-bold text-white transition-colors hover:bg-orange-600"
        >
          {t.courier.submitBtn} · {formatRub(selectedWeight.price)}
        </button>
      </form>
    </div>
  );
};
