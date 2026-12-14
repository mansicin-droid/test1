import React from 'react';
import { Bell, BellRing, Check, X } from 'lucide-react';
import { AppNotification } from '../services/notifications';

interface NotificationsDrawerProps {
  isOpen: boolean;
  notifications: AppNotification[];
  permissionState: NotificationPermission | 'unsupported';
  onClose: () => void;
  onEnablePermission: () => void;
  onSendTestNotification: () => void;
  onMarkAllRead: () => void;
  onOpenOrder: (orderId?: string) => void;
}

export const NotificationsDrawer: React.FC<NotificationsDrawerProps> = ({
  isOpen,
  notifications,
  permissionState,
  onClose,
  onEnablePermission,
  onSendTestNotification,
  onMarkAllRead,
  onOpenOrder,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/60 backdrop-blur-xs sm:items-center sm:p-4">
      <div className="flex max-h-[85dvh] w-full max-w-md flex-col overflow-hidden rounded-t-3xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 sm:rounded-3xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <Bell className="h-5 w-5 text-orange-500" />
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Уведомления
            </h2>
          </div>
          <div className="flex items-center gap-2">
            {notifications.some((n) => !n.read) && (
              <button
                type="button"
                onClick={onMarkAllRead}
                className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-orange-600 hover:bg-orange-50 dark:text-orange-400 dark:hover:bg-slate-800"
              >
                <Check className="h-3.5 w-3.5" />
                Прочитать всё
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Закрыть"
              className="flex min-h-[38px] min-w-[38px] items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="flex flex-1 flex-col gap-3 overflow-y-auto p-5">
          {/* Запрос системного разрешения на локальные уведомления */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-800/60">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-xs font-bold text-slate-900 dark:text-white">
                  Локальные Push-уведомления
                </p>
                <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                  {permissionState === 'granted'
                    ? 'Системные уведомления включены'
                    : permissionState === 'denied'
                    ? 'Уведомления отключены в настройках устройства'
                    : 'Получайте оповещения о прибытии курьера'}
                </p>
              </div>
              {permissionState !== 'granted' ? (
                <button
                  type="button"
                  onClick={onEnablePermission}
                  className="shrink-0 rounded-xl bg-orange-500 px-3 py-2 text-xs font-bold text-white hover:bg-orange-600"
                >
                  Включить
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onSendTestNotification}
                  className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-slate-900 px-3 py-2 text-xs font-bold text-white hover:bg-slate-800 dark:bg-slate-700"
                >
                  <BellRing className="h-3.5 w-3.5" />
                  Тест
                </button>
              )}
            </div>
          </div>

          {notifications.length === 0 ? (
            <p className="py-8 text-center text-xs text-slate-500 dark:text-slate-400">
              Новых уведомлений пока нет
            </p>
          ) : (
            <div className="flex flex-col gap-2">
              {notifications.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => {
                    onOpenOrder(n.orderId);
                    onClose();
                  }}
                  className={`flex flex-col items-start rounded-2xl border p-3.5 text-left transition-colors ${
                    n.read
                      ? 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900'
                      : 'border-orange-300 bg-orange-50/70 dark:border-orange-800 dark:bg-orange-950/30'
                  }`}
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-900 dark:text-white">
                      {n.title}
                    </span>
                    <span className="font-mono text-[10px] text-slate-400">{n.createdAt}</span>
                  </div>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{n.body}</p>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
