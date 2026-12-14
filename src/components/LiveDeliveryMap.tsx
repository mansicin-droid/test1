import React, { useEffect, useRef, useState } from 'react';
import {
  AdvancedMarker,
  Map as GoogleMap,
  Pin,
  useApiLoadingStatus,
  APILoadingStatus,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';

interface LatLngLiteral {
  lat: number;
  lng: number;
}

interface LiveDeliveryMapProps {
  origin: LatLngLiteral;
  destination: LatLngLiteral;
  courierPosition: LatLngLiteral;
  originLabel?: string;
  destinationLabel?: string;
  courierLabel?: string;
  heightClassName?: string;
  onMapClickCoordinate?: (coord: LatLngLiteral) => void;
}

type ComputeRoutesPromise = ReturnType<typeof google.maps.routes.Route.computeRoutes>;

function RouteOverlay({
  origin,
  destination,
}: {
  origin: LatLngLiteral;
  destination: LatLngLiteral;
}) {
  const map = useMap();
  const routesLib = useMapsLibrary('routes');
  const polylinesRef = useRef<google.maps.Polyline[]>([]);
  const lastFetchedKeyRef = useRef<string | null>(null);
  const inFlightRef = useRef<{ key: string; promise: ComputeRoutesPromise } | null>(null);
  const originRef = useRef(origin);
  const destinationRef = useRef(destination);

  useEffect(() => {
    originRef.current = origin;
    destinationRef.current = destination;
  });

  const originKey = `${origin.lat.toFixed(5)},${origin.lng.toFixed(5)}`;
  const destKey = `${destination.lat.toFixed(5)},${destination.lng.toFixed(5)}`;

  useEffect(() => {
    if (!routesLib || !map) return;

    const requestKey = `${originKey}->${destKey}:DRIVING`;
    if (lastFetchedKeyRef.current === requestKey) return;

    let cancelled = false;
    let activePromise: ComputeRoutesPromise;

    if (inFlightRef.current?.key === requestKey) {
      activePromise = inFlightRef.current.promise;
    } else {
      polylinesRef.current.forEach((p) => p.setMap(null));
      polylinesRef.current = [];
      lastFetchedKeyRef.current = null;

      const request: google.maps.routes.ComputeRoutesRequest = {
        origin: originRef.current,
        destination: destinationRef.current,
        travelMode: 'DRIVING',
        fields: ['path', 'distanceMeters', 'durationMillis', 'viewport'],
      };

      activePromise = routesLib.Route.computeRoutes(request);
      inFlightRef.current = { key: requestKey, promise: activePromise };
    }

    activePromise
      .then(({ routes }) => {
        if (cancelled) return;
        if (inFlightRef.current?.key === requestKey) {
          inFlightRef.current = null;
        }
        lastFetchedKeyRef.current = requestKey;
        const primaryRoute = routes?.[0];
        if (!primaryRoute) return;

        const newPolylines = primaryRoute.createPolylines();
        newPolylines.forEach((polyline: google.maps.Polyline) => {
          polyline.setOptions({
            strokeColor: '#F97316',
            strokeWeight: 5,
          });
          polyline.setMap(map);
        });
        polylinesRef.current = newPolylines;

        if (primaryRoute.viewport) {
          map.fitBounds(primaryRoute.viewport, 48);
        }
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        if (inFlightRef.current?.key === requestKey) {
          inFlightRef.current = null;
        }
        lastFetchedKeyRef.current = requestKey;
        const msg = err instanceof Error ? err.message : String(err);
        if (msg.includes('RESOURCE_EXHAUSTED') || msg.includes('OVER_QUERY_LIMIT') || msg.includes('429')) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
      });

    return () => {
      cancelled = true;
    };
  }, [routesLib, map, originKey, destKey]);

  useEffect(() => {
    return () => {
      polylinesRef.current.forEach((p) => p.setMap(null));
      polylinesRef.current = [];
    };
  }, []);

  return null;
}

export const LiveDeliveryMap: React.FC<LiveDeliveryMapProps> = ({
  origin,
  destination,
  courierPosition,
  originLabel = 'Отправление',
  destinationLabel = 'Ваш адрес',
  courierLabel = 'Курьер',
  heightClassName = 'h-64',
  onMapClickCoordinate,
}) => {
  const status = useApiLoadingStatus();
  const [hasQuotaError, setHasQuotaError] = useState(false);

  useEffect(() => {
    const onQuota = () => setHasQuotaError(true);
    window.addEventListener('gmp-quota-exceeded', onQuota);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuota);
  }, []);

  const hasApiKey = Boolean(import.meta.env.VITE_GOOGLE_MAPS_API_KEY);
  const failed =
    !hasApiKey ||
    hasQuotaError ||
    status === APILoadingStatus.FAILED ||
    status === APILoadingStatus.AUTH_FAILURE;

  if (failed) {
    return (
      <div
        className={`flex ${heightClassName} w-full flex-col items-center justify-center bg-slate-100 px-6 text-center dark:bg-slate-950`}
      >
        <p className="text-sm font-bold text-slate-800 dark:text-slate-200">
          Карта маршрута временно недоступна
        </p>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          {originLabel} → {destinationLabel}
        </p>
      </div>
    );
  }

  return (
    <div className={`${heightClassName} w-full`}>
      <GoogleMap
        mapId="DEMO_MAP_ID"
        defaultCenter={courierPosition}
        defaultZoom={13}
        gestureHandling="greedy"
        disableDefaultUI
        internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
        onClick={(ev) => {
          if (ev.detail.latLng && onMapClickCoordinate) {
            onMapClickCoordinate({
              lat: ev.detail.latLng.lat,
              lng: ev.detail.latLng.lng,
            });
          }
        }}
        style={{ width: '100%', height: '100%' }}
      >
        <RouteOverlay origin={origin} destination={destination} />

        <AdvancedMarker position={origin} title={originLabel}>
          <Pin background="#0F172A" borderColor="#FFFFFF" glyphColor="#FFFFFF" />
        </AdvancedMarker>

        <AdvancedMarker position={destination} title={destinationLabel}>
          <Pin background="#16A34A" borderColor="#FFFFFF" glyphColor="#FFFFFF" />
        </AdvancedMarker>

        <AdvancedMarker position={courierPosition} title={courierLabel}>
          <div className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-orange-500 text-[10px] font-extrabold text-white shadow-md">
            БВ
          </div>
        </AdvancedMarker>
      </GoogleMap>
    </div>
  );
};
