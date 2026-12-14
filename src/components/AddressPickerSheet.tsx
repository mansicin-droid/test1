import React, { useState } from 'react';
import {
  AdvancedMarker,
  Map as GoogleMap,
  Pin,
  useApiLoadingStatus,
  APILoadingStatus,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import { Check, MapPin, Search, X } from 'lucide-react';
import { useAutocompleteSuggestions } from '../hooks/useAutocompleteSuggestions';

interface AddressPickerSheetProps {
  isOpen: boolean;
  currentAddress: string;
  savedAddresses: string[];
  onClose: () => void;
  onSelectAddress: (address: string, coords?: { lat: number; lng: number }) => void;
}

const DEFAULT_MOSCOW = { lat: 55.7558, lng: 37.6173 };

export const AddressPickerSheet: React.FC<AddressPickerSheetProps> = ({
  isOpen,
  currentAddress,
  savedAddresses,
  onClose,
  onSelectAddress,
}) => {
  const placesLib = useMapsLibrary('places');
  const apiStatus = useApiLoadingStatus();
  const [query, setQuery] = useState('');
  const [pinPos, setPinPos] = useState<{ lat: number; lng: number }>(DEFAULT_MOSCOW);

  const { suggestions, isLoading } = useAutocompleteSuggestions(query, {
    language: 'ru',
    region: 'RU',
    includedRegionCodes: ['RU'],
  });

  if (!isOpen) return null;

  const handleSuggestionPick = async (suggestion: google.maps.places.AutocompleteSuggestion) => {
    const pred = suggestion.placePrediction;
    if (!pred || !placesLib) return;

    const place = pred.toPlace();
    try {
      await place.fetchFields({ fields: ['formattedAddress', 'location'] });
      const addr = place.formattedAddress || pred.text.text;
      const loc = place.location;
      const coords = loc ? { lat: loc.lat(), lng: loc.lng() } : undefined;
      if (coords) setPinPos(coords);
      setQuery('');
      onSelectAddress(addr, coords);
      onClose();
    } catch {
      onSelectAddress(pred.text.text);
      onClose();
    }
  };

  const canRenderMap =
    Boolean(import.meta.env.VITE_GOOGLE_MAPS_API_KEY) &&
    apiStatus !== APILoadingStatus.FAILED &&
    apiStatus !== APILoadingStatus.AUTH_FAILURE;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/60 backdrop-blur-xs sm:items-center sm:p-4">
      <div className="flex max-h-[90dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 sm:rounded-3xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 dark:border-slate-800">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Выберите адрес доставки
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Введите адрес или выберите точку на карте
            </p>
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

        <div className="flex flex-1 flex-col gap-4 overflow-y-auto p-5">
          {/* Поле поиска Places API (New) */}
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Улица, дом или ориентир..."
              className="min-h-[46px] w-full rounded-xl border border-slate-200 bg-slate-50 pr-4 pl-10 text-sm text-slate-900 outline-none focus:border-orange-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>

          {isLoading && (
            <p className="text-xs text-slate-500 dark:text-slate-400">Поиск адресов...</p>
          )}

          {suggestions.length > 0 && (
            <div className="divide-y divide-slate-100 rounded-2xl border border-slate-200 dark:divide-slate-800 dark:border-slate-800">
              {suggestions.map((s) => {
                const pred = s.placePrediction;
                if (!pred) return null;
                return (
                  <button
                    key={pred.placeId || pred.text.text}
                    type="button"
                    onClick={() => {
                      void handleSuggestionPick(s);
                    }}
                    className="flex w-full items-center gap-3 px-4 py-3 text-left text-xs font-medium text-slate-800 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    <MapPin className="h-4 w-4 shrink-0 text-orange-500" />
                    <span className="truncate">{pred.text.text}</span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Интерактивная карта Google Maps */}
          {canRenderMap && (
            <div className="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800">
              <div className="h-48 w-full">
                <GoogleMap
                  mapId="DEMO_MAP_ID"
                  defaultCenter={pinPos}
                  defaultZoom={13}
                  gestureHandling="greedy"
                  disableDefaultUI
                  internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
                  onClick={(ev) => {
                    if (ev.detail.latLng) {
                      const next = {
                        lat: ev.detail.latLng.lat,
                        lng: ev.detail.latLng.lng,
                      };
                      setPinPos(next);
                    }
                  }}
                  style={{ width: '100%', height: '100%' }}
                >
                  <AdvancedMarker position={pinPos} title="Точка доставки">
                    <Pin background="#F97316" borderColor="#FFFFFF" glyphColor="#FFFFFF" />
                  </AdvancedMarker>
                </GoogleMap>
              </div>
              <div className="flex items-center justify-between bg-slate-50 px-3.5 py-2.5 text-xs dark:bg-slate-800">
                <span className="font-mono text-slate-600 dark:text-slate-300">
                  {pinPos.lat.toFixed(4)}, {pinPos.lng.toFixed(4)}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    onSelectAddress(
                      `Москва (${pinPos.lat.toFixed(4)}, ${pinPos.lng.toFixed(4)})`,
                      pinPos
                    );
                    onClose();
                  }}
                  className="rounded-lg bg-orange-500 px-3 py-1.5 font-bold text-white hover:bg-orange-600"
                >
                  Подтвердить точку
                </button>
              </div>
            </div>
          )}

          {/* Сохранённые адреса */}
          <div>
            <p className="mb-2 text-xs font-bold text-slate-500 dark:text-slate-400">
              Сохранённые адреса
            </p>
            <div className="flex flex-col gap-2">
              {savedAddresses.map((addr) => {
                const active = addr === currentAddress;
                return (
                  <button
                    key={addr}
                    type="button"
                    onClick={() => {
                      onSelectAddress(addr);
                      onClose();
                    }}
                    className={`flex min-h-[44px] items-center justify-between rounded-xl border px-3.5 text-left text-xs font-semibold transition-colors ${
                      active
                        ? 'border-orange-500 bg-orange-50 text-orange-700 dark:border-orange-500 dark:bg-orange-950/50 dark:text-orange-300'
                        : 'border-slate-200 bg-white text-slate-800 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200'
                    }`}
                  >
                    <span className="truncate">{addr}</span>
                    {active && <Check className="h-4 w-4 shrink-0 text-orange-500" />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
