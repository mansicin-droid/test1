import React, { useState } from 'react';
import { Building2, CheckCircle2, Phone, ShieldCheck, User, X } from 'lucide-react';
import { formatPhoneRu, isValidRuPhone, t } from '../i18n';
import { AccountType, UserProfile } from '../types/app';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (user: UserProfile) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose, onSuccess }) => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [accountType, setAccountType] = useState<AccountType>('individual');
  const [phone, setPhone] = useState('+7 (916) 555-35-35');
  const [fullName, setFullName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [inn, setInn] = useState('');

  const [step, setStep] = useState<'form' | 'sms'>('form');
  const [generatedCode, setGeneratedCode] = useState('4829');
  const [smsCode, setSmsCode] = useState('');
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleRequestCode = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!phone.trim()) {
      setError(t.auth.errors.phoneRequired);
      return;
    }
    if (!isValidRuPhone(phone)) {
      setError(t.auth.errors.phoneInvalid);
      return;
    }

    if (mode === 'register') {
      if (!fullName.trim()) {
        setError(t.auth.errors.nameRequired);
        return;
      }
      if (accountType === 'company') {
        if (!companyName.trim()) {
          setError(t.auth.errors.companyRequired);
          return;
        }
        const cleanInn = inn.replace(/\D/g, '');
        if (cleanInn.length !== 10 && cleanInn.length !== 12) {
          setError(t.auth.errors.innInvalid);
          return;
        }
      }
    }

    const randomCode = String(Math.floor(1000 + Math.random() * 9000));
    setGeneratedCode(randomCode);
    setSmsCode('');
    setStep('sms');
  };

  const handleConfirmSms = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (smsCode.trim() !== generatedCode) {
      setError(t.auth.errors.codeInvalid);
      return;
    }

    onSuccess({
      isAuthenticated: true,
      accountType: mode === 'register' ? accountType : 'individual',
      fullName: fullName.trim() || 'Анна Смирнова',
      phone,
      companyName: accountType === 'company' ? companyName.trim() : undefined,
      inn: accountType === 'company' ? inn.replace(/\D/g, '') : undefined,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/60 backdrop-blur-xs sm:items-center sm:p-4">
      <div className="w-full max-w-md rounded-t-3xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900 sm:rounded-3xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-orange-600 dark:text-orange-400">
              {t.brand.name} · {t.brand.slogan}
            </p>
            <h2 className="mt-1 text-xl font-bold text-slate-900 dark:text-white">
              {t.auth.welcomeTitle}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.common.close}
            className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
          {t.auth.welcomeSubtitle}
        </p>

        {step === 'form' ? (
          <form onSubmit={handleRequestCode} className="mt-5 flex flex-col gap-4">
            {/* Вкладки Вход / Регистрация */}
            <div className="grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError(null);
                }}
                className={`min-h-[40px] rounded-lg text-xs font-semibold transition-colors ${
                  mode === 'login'
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-white'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {t.auth.loginTab}
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setError(null);
                }}
                className={`min-h-[40px] rounded-lg text-xs font-semibold transition-colors ${
                  mode === 'register'
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-white'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {t.auth.registerTab}
              </button>
            </div>

            {mode === 'register' && (
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setAccountType('individual')}
                  className={`flex min-h-[44px] items-center justify-center gap-2 rounded-xl border text-xs font-semibold transition-colors ${
                    accountType === 'individual'
                      ? 'border-orange-500 bg-orange-50 text-orange-700 dark:border-orange-500 dark:bg-orange-950/50 dark:text-orange-300'
                      : 'border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  <User className="h-4 w-4" />
                  {t.auth.individual}
                </button>
                <button
                  type="button"
                  onClick={() => setAccountType('company')}
                  className={`flex min-h-[44px] items-center justify-center gap-2 rounded-xl border text-xs font-semibold transition-colors ${
                    accountType === 'company'
                      ? 'border-orange-500 bg-orange-50 text-orange-700 dark:border-orange-500 dark:bg-orange-950/50 dark:text-orange-300'
                      : 'border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  <Building2 className="h-4 w-4" />
                  {t.auth.company}
                </button>
              </div>
            )}

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                {t.auth.phoneLabel}
              </label>
              <div className="relative">
                <Phone className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(formatPhoneRu(e.target.value))}
                  placeholder={t.auth.phonePlaceholder}
                  className="min-h-[46px] w-full rounded-xl border border-slate-200 bg-slate-50 pr-3.5 pl-10 font-mono text-sm text-slate-900 outline-none focus:border-orange-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
            </div>

            {mode === 'register' && (
              <>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                    {t.auth.nameLabel}
                  </label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder={t.auth.namePlaceholder}
                    className="min-h-[46px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 outline-none focus:border-orange-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>

                {accountType === 'company' && (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                        {t.auth.companyNameLabel}
                      </label>
                      <input
                        type="text"
                        value={companyName}
                        onChange={(e) => setCompanyName(e.target.value)}
                        placeholder={t.auth.companyNamePlaceholder}
                        className="min-h-[46px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 outline-none focus:border-orange-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                        {t.auth.innLabel}
                      </label>
                      <input
                        type="text"
                        inputMode="numeric"
                        maxLength={12}
                        value={inn}
                        onChange={(e) => setInn(e.target.value.replace(/\D/g, ''))}
                        placeholder={t.auth.innPlaceholder}
                        className="min-h-[46px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 font-mono text-sm text-slate-900 outline-none focus:border-orange-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                      />
                    </div>
                  </div>
                )}
              </>
            )}

            {error && (
              <p className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="min-h-[48px] w-full rounded-2xl bg-orange-500 px-4 text-sm font-bold text-white transition-colors hover:bg-orange-600"
            >
              {t.auth.sendCode}
            </button>

            <button
              type="button"
              onClick={onClose}
              className="min-h-[42px] w-full rounded-xl text-xs font-semibold text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
            >
              {t.auth.continueAsGuest}
            </button>
          </form>
        ) : (
          <form onSubmit={handleConfirmSms} className="mt-5 flex flex-col gap-4">
            <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs dark:border-emerald-900 dark:bg-emerald-950/40">
              <span className="inline-flex items-center gap-2 font-medium text-emerald-800 dark:text-emerald-300">
                <ShieldCheck className="h-4 w-4" />
                {t.auth.smsHint}:
              </span>
              <span className="font-mono text-sm font-bold tracking-widest text-emerald-900 dark:text-emerald-200">
                {generatedCode}
              </span>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                {t.auth.codeLabel} · {phone}
              </label>
              <input
                type="text"
                inputMode="numeric"
                maxLength={4}
                value={smsCode}
                onChange={(e) => setSmsCode(e.target.value.replace(/\D/g, ''))}
                placeholder={t.auth.codePlaceholder}
                className="min-h-[48px] w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-center font-mono text-lg font-bold tracking-[0.4em] text-slate-900 outline-none focus:border-orange-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>

            {error && (
              <p className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-orange-500 px-4 text-sm font-bold text-white transition-colors hover:bg-orange-600"
            >
              <CheckCircle2 className="h-4 w-4" />
              {t.auth.confirmCode}
            </button>

            <button
              type="button"
              onClick={() => {
                setStep('form');
                setError(null);
              }}
              className="min-h-[40px] w-full text-xs font-semibold text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
            >
              {t.auth.changePhone}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
