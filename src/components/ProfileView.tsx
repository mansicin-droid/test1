import React, { useState } from 'react';
import {
  Bell,
  Building2,
  CreditCard,
  FileText,
  HelpCircle,
  Info,
  LogIn,
  LogOut,
  MapPin,
  Moon,
  Plus,
  Sun,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { CLOSING_DOCUMENTS } from '../data/mockData';
import { formatDateRu, formatRub, t } from '../i18n';
import { NotificationSettings, ThemeMode, UserProfile } from '../types/app';

interface ProfileViewProps {
  user: UserProfile;
  theme: ThemeMode;
  savedAddresses: string[];
  notifications: NotificationSettings;
  onToggleTheme: () => void;
  onOpenAuth: () => void;
  onSignOut: () => void;
  onSwitchAccountType: (type: 'individual' | 'company') => void;
  onAddAddress: (address: string) => void;
  onRemoveAddress: (address: string) => void;
  onUpdateNotifications: (next: NotificationSettings) => void;
  onNotify: (msg: string) => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  user,
  theme,
  savedAddresses,
  notifications,
  onToggleTheme,
  onOpenAuth,
  onSignOut,
  onSwitchAccountType,
  onAddAddress,
  onRemoveAddress,
  onUpdateNotifications,
  onNotify,
}) => {
  const [newAddress, setNewAddress] = useState('');
  const [showDocsModal, setShowDocsModal] = useState(false);
  const [showSupportModal, setShowSupportModal] = useState(false);
  const [showAboutModal, setShowAboutModal] = useState(false);
  const [supportText, setSupportText] = useState('');

  const handleAddAddr = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAddress.trim()) return;
    onAddAddress(newAddress.trim());
    setNewAddress('');
  };

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-5">
      <h1 className="text-xl font-bold text-slate-900 dark:text-white">{t.profile.title}</h1>

      {/* Карточка пользователя и переключатель Физлицо / Юрлицо */}
      <div className="flex flex-col gap-4 rounded-3xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-100 text-orange-600 dark:bg-orange-950/60 dark:text-orange-400">
              {user.accountType === 'company' ? (
                <Building2 className="h-6 w-6" />
              ) : (
                <User className="h-6 w-6" />
              )}
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                {user.isAuthenticated ? user.fullName : 'Гостевой режим'}
              </h2>
              <p className="font-mono text-xs text-slate-500 dark:text-slate-400">
                {user.isAuthenticated ? user.phone : 'Войдите для сохранения истории'}
              </p>
            </div>
          </div>

          {user.isAuthenticated ? (
            <button
              type="button"
              onClick={onSignOut}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <LogOut className="h-4 w-4" />
              {t.profile.signOutBtn}
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-orange-500 px-4 text-xs font-bold text-white hover:bg-orange-600"
            >
              <LogIn className="h-4 w-4" />
              {t.profile.signInBtn}
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
          <button
            type="button"
            onClick={() => onSwitchAccountType('individual')}
            className={`min-h-[40px] rounded-lg text-xs font-semibold transition-colors ${
              user.accountType === 'individual'
                ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-white'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            {t.auth.individual}
          </button>
          <button
            type="button"
            onClick={() => onSwitchAccountType('company')}
            className={`min-h-[40px] rounded-lg text-xs font-semibold transition-colors ${
              user.accountType === 'company'
                ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-white'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            {t.auth.company}
          </button>
        </div>

        {user.accountType === 'company' && (
          <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800/60">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {t.profile.companySection}
                </p>
                <p className="mt-0.5 text-sm font-bold text-slate-900 dark:text-white">
                  {user.companyName || 'ООО «Вектор Логистика»'}
                </p>
                <p className="mt-0.5 font-mono text-xs text-slate-600 dark:text-slate-300">
                  {t.profile.companyInn}: {user.inn || '7707083893'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowDocsModal(true)}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-slate-900 px-4 text-xs font-bold text-white hover:bg-slate-800 dark:bg-orange-500 dark:hover:bg-orange-600"
              >
                <FileText className="h-4 w-4" />
                {t.profile.closingDocsBtn}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Сохранённые адреса */}
      <div className="rounded-3xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-3 flex items-center gap-2">
          <MapPin className="h-4 w-4 text-orange-500" />
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">
            {t.profile.addressesTitle}
          </h2>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {savedAddresses.map((addr) => (
            <div key={addr} className="flex items-center justify-between py-2.5 text-sm">
              <span className="text-slate-800 dark:text-slate-200">{addr}</span>
              <button
                type="button"
                onClick={() => onRemoveAddress(addr)}
                aria-label={t.common.delete}
                className="flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/50"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>

        <form onSubmit={handleAddAddr} className="mt-3 flex gap-2">
          <input
            type="text"
            value={newAddress}
            onChange={(e) => setNewAddress(e.target.value)}
            placeholder={t.profile.addressPlaceholder}
            className="min-h-[44px] flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-xs text-slate-900 outline-none focus:border-orange-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
          <button
            type="submit"
            className="inline-flex min-h-[44px] items-center gap-1 rounded-xl bg-slate-900 px-4 text-xs font-bold text-white hover:bg-slate-800 dark:bg-slate-700"
          >
            <Plus className="h-4 w-4" />
            {t.profile.addAddress}
          </button>
        </form>
      </div>

      {/* Способы оплаты и настройки */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-3xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-3 flex items-center gap-2">
            <CreditCard className="h-4 w-4 text-orange-500" />
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              {t.profile.paymentsTitle}
            </h2>
          </div>
          <ul className="space-y-2 text-xs text-slate-700 dark:text-slate-300">
            <li className="flex justify-between rounded-xl bg-slate-50 px-3 py-2.5 dark:bg-slate-800">
              <span>Карта Мир</span>
              <span className="font-mono font-semibold">•••• 4821</span>
            </li>
            <li className="flex justify-between rounded-xl bg-slate-50 px-3 py-2.5 dark:bg-slate-800">
              <span>СБП</span>
              <span className="font-semibold text-emerald-600 dark:text-emerald-400">Подключено</span>
            </li>
          </ul>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-3 flex items-center gap-2">
            <Bell className="h-4 w-4 text-orange-500" />
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              {t.profile.notificationsTitle}
            </h2>
          </div>
          <div className="space-y-2.5 text-xs">
            {(
              [
                ['push', t.profile.notifPush],
                ['sms', t.profile.notifSms],
                ['promos', t.profile.notifPromos],
              ] as const
            ).map(([key, label]) => (
              <label key={key} className="flex cursor-pointer items-center justify-between gap-2">
                <span className="text-slate-700 dark:text-slate-300">{label}</span>
                <input
                  type="checkbox"
                  checked={notifications[key]}
                  onChange={(e) =>
                    onUpdateNotifications({ ...notifications, [key]: e.target.checked })
                  }
                  className="h-4 w-4 accent-orange-500"
                />
              </label>
            ))}
          </div>
        </div>
      </div>

      {/* Тема, Поддержка, О приложении */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <button
          type="button"
          onClick={onToggleTheme}
          className="flex min-h-[52px] items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 text-xs font-bold text-slate-800 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
          {theme === 'light' ? t.profile.darkTheme : t.profile.lightTheme}
        </button>

        <button
          type="button"
          onClick={() => setShowSupportModal(true)}
          className="flex min-h-[52px] items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 text-xs font-bold text-slate-800 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <HelpCircle className="h-4 w-4" />
          {t.profile.supportBtn}
        </button>

        <button
          type="button"
          onClick={() => setShowAboutModal(true)}
          className="flex min-h-[52px] items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 text-xs font-bold text-slate-800 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <Info className="h-4 w-4" />
          {t.profile.aboutBtn}
        </button>
      </div>

      {/* Модальное окно закрывающих документов */}
      {showDocsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {t.profile.closingDocsTitle}
              </h3>
              <button
                type="button"
                onClick={() => setShowDocsModal(false)}
                className="flex min-h-[36px] min-w-[36px] items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
              {CLOSING_DOCUMENTS.map((doc) => (
                <div key={doc.id} className="flex items-center justify-between gap-3 py-3">
                  <div>
                    <p className="text-xs font-bold text-slate-900 dark:text-white">
                      {doc.number}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {doc.title} · {formatDateRu(doc.date)} · {doc.status}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold tabular-nums text-slate-900 dark:text-white">
                      {formatRub(doc.amount)}
                    </span>
                    <button
                      type="button"
                      onClick={() => onNotify(`${t.profile.docDownloaded}: ${doc.number}`)}
                      className="rounded-xl bg-orange-500 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-orange-600"
                    >
                      {t.profile.downloadDoc}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Модальное окно поддержки */}
      {showSupportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {t.profile.supportTitle}
              </h3>
              <button
                type="button"
                onClick={() => setShowSupportModal(false)}
                className="flex min-h-[36px] min-w-[36px] items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="mt-2 text-xs text-slate-600 dark:text-slate-400">
              {t.profile.supportDesc}
            </p>
            <textarea
              rows={3}
              value={supportText}
              onChange={(e) => setSupportText(e.target.value)}
              placeholder={t.profile.supportPlaceholder}
              className="mt-4 w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-900 outline-none focus:border-orange-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
            <button
              type="button"
              onClick={() => {
                setShowSupportModal(false);
                setSupportText('');
                onNotify(t.profile.supportSent);
              }}
              className="mt-4 min-h-[46px] w-full rounded-2xl bg-orange-500 text-sm font-bold text-white hover:bg-orange-600"
            >
              {t.profile.supportSend}
            </button>
          </div>
        </div>
      )}

      {/* Модальное окно О приложении */}
      {showAboutModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {t.brand.name}
              </h3>
              <button
                type="button"
                onClick={() => setShowAboutModal(false)}
                className="flex min-h-[36px] min-w-[36px] items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="mt-2 text-xs font-semibold text-orange-600 dark:text-orange-400">
              {t.brand.slogan}
            </p>
            <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              {t.profile.aboutDesc}
            </p>
            <p className="mt-4 font-mono text-[11px] text-slate-400">{t.brand.version}</p>
          </div>
        </div>
      )}
    </div>
  );
};
