import React, { useState } from 'react';
import {
  Banknote,
  Building2,
  CheckCircle2,
  CreditCard,
  Loader2,
  Lock,
  QrCode,
  ShieldCheck,
  X,
} from 'lucide-react';
import { formatRub } from '../i18n';
import { AccountType } from '../types/app';

interface PaymentFlowModalProps {
  isOpen: boolean;
  amount: number;
  method: string;
  accountType: AccountType;
  companyName?: string;
  inn?: string;
  onClose: () => void;
  onPaymentSuccess: (paymentSummary: string) => void;
}

const SBP_BANKS = ['СберБанк', 'Т-Банк', 'Альфа-Банк', 'ВТБ'];
const CASH_CHANGE = ['Без сдачи', 'С 2 000 ₽', 'С 5 000 ₽'];

function formatCardNumber(val: string): string {
  const digits = val.replace(/\D/g, '').slice(0, 16);
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
}

function formatExpiry(val: string): string {
  const digits = val.replace(/\D/g, '').slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

export const PaymentFlowModal: React.FC<PaymentFlowModalProps> = ({
  isOpen,
  amount,
  method,
  accountType,
  companyName,
  inn,
  onClose,
  onPaymentSuccess,
}) => {
  const [cardMode, setCardMode] = useState<'saved' | 'new'>('saved');
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvc, setCvc] = useState('');
  const [stage, setStage] = useState<'input' | '3ds' | 'processing'>('input');
  const [threeDsCode, setThreeDsCode] = useState('');
  const [selectedBank, setSelectedBank] = useState(SBP_BANKS[0]);
  const [cashChange, setCashChange] = useState(CASH_CHANGE[0]);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const isCard = method === 'Банковская карта';
  const isSbp = method.startsWith('СБП');
  const isInvoice = method.includes('счёту');
  const isCash = method === 'Наличные';

  const startCardPayment = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (cardMode === 'new') {
      if (cardNumber.replace(/\D/g, '').length < 16) {
        setError('Введите 16-значный номер карты');
        return;
      }
      if (expiry.length < 5) {
        setError('Укажите срок действия карты (ММ/ГГ)');
        return;
      }
      if (cvc.length < 3) {
        setError('Введите 3-значный код CVC');
        return;
      }
    }
    setThreeDsCode('');
    setStage('3ds');
  };

  const confirm3DS = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (threeDsCode.trim() !== '7421') {
      setError('Неверный код подтверждения 3-D Secure');
      return;
    }
    setStage('processing');
    setTimeout(() => {
      const label =
        cardMode === 'saved'
          ? 'Карта Мир •••• 4821'
          : `Карта •••• ${cardNumber.replace(/\D/g, '').slice(-4)}`;
      setStage('input');
      onPaymentSuccess(label);
    }, 900);
  };

  const confirmInstantMethod = (summary: string) => {
    setStage('processing');
    setTimeout(() => {
      setStage('input');
      onPaymentSuccess(summary);
    }, 800);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/65 backdrop-blur-xs sm:items-center sm:p-4">
      <div className="w-full max-w-md rounded-t-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900 sm:rounded-3xl">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              <Lock className="h-3.5 w-3.5" />
              Защищённая оплата
            </p>
            <h2 className="mt-1 text-lg font-extrabold text-slate-900 dark:text-white">
              {method}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть"
            className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-3 flex items-center justify-between rounded-2xl bg-slate-100 px-4 py-3 dark:bg-slate-800">
          <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
            Сумма к списанию
          </span>
          <span className="font-mono text-lg font-extrabold tabular-nums text-slate-900 dark:text-white">
            {formatRub(amount)}
          </span>
        </div>

        {stage === 'processing' ? (
          <div className="flex flex-col items-center justify-center py-10 text-center">
            <Loader2 className="h-9 w-9 animate-spin text-orange-500" />
            <p className="mt-3 text-sm font-bold text-slate-900 dark:text-white">
              Подтверждаем оплату...
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Не закрывайте экран, создаём заказ
            </p>
          </div>
        ) : isCard && stage === '3ds' ? (
          <form onSubmit={confirm3DS} className="mt-4 flex flex-col gap-4">
            <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs dark:border-emerald-900 dark:bg-emerald-950/40">
              <span className="inline-flex items-center gap-1.5 font-medium text-emerald-800 dark:text-emerald-300">
                <ShieldCheck className="h-4 w-4" />
                Код 3-D Secure из банка:
              </span>
              <span className="font-mono text-sm font-bold tracking-widest text-emerald-900 dark:text-emerald-200">
                7421
              </span>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Введите код подтверждения
              </label>
              <input
                type="text"
                inputMode="numeric"
                maxLength={4}
                value={threeDsCode}
                onChange={(e) => setThreeDsCode(e.target.value.replace(/\D/g, ''))}
                placeholder="7421"
                className="min-h-[48px] w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-center font-mono text-lg font-bold tracking-[0.4em] text-slate-900 outline-none focus:border-orange-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>

            {error && (
              <p className="rounded-xl bg-red-50 px-3 py-2 text-xs font-medium text-red-700 dark:bg-red-950/50 dark:text-red-300">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="min-h-[48px] w-full rounded-2xl bg-orange-500 text-sm font-bold text-white hover:bg-orange-600"
            >
              Оплатить {formatRub(amount)}
            </button>
          </form>
        ) : isCard ? (
          <form onSubmit={startCardPayment} className="mt-4 flex flex-col gap-3.5">
            <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
              <button
                type="button"
                onClick={() => setCardMode('saved')}
                className={`min-h-[38px] rounded-lg text-xs font-semibold ${
                  cardMode === 'saved'
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-white'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                Сохранённая карта
              </button>
              <button
                type="button"
                onClick={() => setCardMode('new')}
                className={`min-h-[38px] rounded-lg text-xs font-semibold ${
                  cardMode === 'new'
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-white'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                Новая карта
              </button>
            </div>

            {cardMode === 'saved' ? (
              <div className="flex items-center justify-between rounded-2xl border border-orange-500 bg-orange-50 p-4 dark:bg-orange-950/40">
                <div className="flex items-center gap-3">
                  <CreditCard className="h-5 w-5 text-orange-600 dark:text-orange-400" />
                  <div>
                    <p className="text-sm font-bold text-slate-900 dark:text-white">
                      Карта Мир
                    </p>
                    <p className="font-mono text-xs text-slate-600 dark:text-slate-300">
                      •••• •••• •••• 4821 · 08/29
                    </p>
                  </div>
                </div>
                <CheckCircle2 className="h-5 w-5 text-orange-600 dark:text-orange-400" />
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                    Номер карты
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={cardNumber}
                    onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                    placeholder="2200 7001 1234 5678"
                    className="min-h-[46px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 font-mono text-sm text-slate-900 outline-none focus:border-orange-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                      Срок (ММ/ГГ)
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={expiry}
                      onChange={(e) => setExpiry(formatExpiry(e.target.value))}
                      placeholder="12/28"
                      className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 font-mono text-sm text-slate-900 outline-none focus:border-orange-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                      CVC / CVV
                    </label>
                    <input
                      type="password"
                      inputMode="numeric"
                      maxLength={3}
                      value={cvc}
                      onChange={(e) => setCvc(e.target.value.replace(/\D/g, ''))}
                      placeholder="•••"
                      className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 font-mono text-sm text-slate-900 outline-none focus:border-orange-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                  </div>
                </div>
              </div>
            )}

            {error && (
              <p className="rounded-xl bg-red-50 px-3 py-2 text-xs font-medium text-red-700 dark:bg-red-950/50 dark:text-red-300">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="mt-1 min-h-[48px] w-full rounded-2xl bg-orange-500 text-sm font-bold text-white hover:bg-orange-600"
            >
              Продолжить к оплате
            </button>
          </form>
        ) : isSbp ? (
          <div className="mt-4 flex flex-col gap-4">
            <div className="flex flex-col items-center rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800">
              <QrCode className="h-20 w-20 text-slate-900 dark:text-white" />
              <p className="mt-2 text-xs font-medium text-slate-600 dark:text-slate-300">
                Отсканируйте QR или выберите банк для перехода
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {SBP_BANKS.map((bank) => (
                <button
                  key={bank}
                  type="button"
                  onClick={() => setSelectedBank(bank)}
                  className={`min-h-[44px] rounded-xl border text-xs font-bold ${
                    selectedBank === bank
                      ? 'border-orange-500 bg-orange-50 text-orange-700 dark:bg-orange-950/50 dark:text-orange-300'
                      : 'border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                  }`}
                >
                  {bank}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => confirmInstantMethod(`СБП (${selectedBank})`)}
              className="min-h-[48px] w-full rounded-2xl bg-emerald-600 text-sm font-bold text-white hover:bg-emerald-700"
            >
              Оплатить через {selectedBank}
            </button>
          </div>
        ) : isInvoice ? (
          <div className="mt-4 flex flex-col gap-4">
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-xs dark:border-slate-700 dark:bg-slate-800">
              <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
                <Building2 className="h-4 w-4 text-orange-500" />
                {accountType === 'company'
                  ? companyName || 'ООО «Вектор Логистика»'
                  : 'Корпоративный счёт'}
              </div>
              <p className="mt-1 font-mono text-slate-600 dark:text-slate-300">
                ИНН: {inn || '7707083893'}
              </p>
              <p className="mt-2 text-slate-500 dark:text-slate-400">
                УПД и акт будут сформированы автоматически в разделе «Закрывающие документы».
              </p>
            </div>

            <button
              type="button"
              onClick={() => confirmInstantMethod('Оплата по счёту (Юрлицо)')}
              className="min-h-[48px] w-full rounded-2xl bg-orange-500 text-sm font-bold text-white hover:bg-orange-600"
            >
              Выставить счёт и оформить заказ
            </button>
          </div>
        ) : isCash ? (
          <div className="mt-4 flex flex-col gap-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
              <Banknote className="h-4 w-4 text-emerald-600" />
              Подготовить сдачу у курьера:
            </div>
            <div className="grid grid-cols-3 gap-2">
              {CASH_CHANGE.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setCashChange(opt)}
                  className={`min-h-[44px] rounded-xl border px-2 text-xs font-bold ${
                    cashChange === opt
                      ? 'border-orange-500 bg-orange-50 text-orange-700 dark:bg-orange-950/50 dark:text-orange-300'
                      : 'border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => confirmInstantMethod(`Наличные (${cashChange})`)}
              className="min-h-[48px] w-full rounded-2xl bg-orange-500 text-sm font-bold text-white hover:bg-orange-600"
            >
              Подтвердить заказ
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
};
