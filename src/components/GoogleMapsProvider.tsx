import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { APIProvider, useMap, useMapsLibrary } from '@vis.gl/react-google-maps';
import { Property } from '../types';

export const GOOGLE_MAPS_MAP_ID = 'DEMO_MAP_ID';
export const GOOGLE_MAPS_ATTRIBUTION_IDS = ['gmp_mcp_codeassist_v1_aistudio'];

export type TravelModeOption = 'DRIVING' | 'WALKING' | 'BICYCLING';

export interface ComputedRouteInfo {
  distanceMeters: number;
  durationMillis: number;
  travelMode: TravelModeOption;
}

interface GoogleMapsConfigContextValue {
  apiKey: string;
  isLoadingConfig: boolean;
  hasApiKey: boolean;
}

const GoogleMapsConfigContext = createContext<GoogleMapsConfigContextValue>({
  apiKey: '',
  isLoadingConfig: false,
  hasApiKey: false,
});

export function useGoogleMapsConfig() {
  return useContext(GoogleMapsConfigContext);
}

function sanitizeApiKey(raw?: string | null): string {
  const trimmed = (raw ?? '').trim();
  if (!trimmed || trimmed === 'MY_GOOGLE_MAPS_API_KEY') return '';
  return trimmed;
}

export function getPropertyCoords(prop: Property): google.maps.LatLngLiteral {
  if (prop.id.includes('sunrise')) return { lat: 38.418, lng: -75.056 };
  if (prop.id.includes('boardwalk')) return { lat: 38.344, lng: -75.083 };
  if (prop.id.includes('mariner')) return { lat: 38.371, lng: -75.074 };
  return { lat: 38.461, lng: -75.052 };
}

export function isGoogleMapsQuotaError(err: unknown): boolean {
  if (!err) return false;
  const anyErr = err as { status?: number | string; code?: number | string; message?: string };
  const text = `${anyErr?.status ?? ''} ${anyErr?.code ?? ''} ${anyErr?.message ?? ''} ${String(err)}`.toUpperCase();
  return (
    anyErr?.status === 429 ||
    anyErr?.code === 429 ||
    text.includes('RESOURCE_EXHAUSTED') ||
    text.includes('OVER_QUERY_LIMIT') ||
    text.includes('OVERQUOTAMAPERROR') ||
    text.includes('QUOTAEXCEEDEDERROR') ||
    text.includes('QUOTA')
  );
}

export function dispatchQuotaExceededIfNeeded(err: unknown): boolean {
  if (isGoogleMapsQuotaError(err)) {
    window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
    return true;
  }
  return false;
}

export function formatMiles(distanceMeters: number): string {
  const miles = distanceMeters / 1609.344;
  return miles < 0.1 ? `${Math.round(distanceMeters * 3.28084)} ft` : `${miles.toFixed(1)} mi`;
}

export function formatDuration(durationMillis: number): string {
  const mins = Math.max(1, Math.round(durationMillis / 60000));
  if (mins < 60) return `${mins} min`;
  const hrs = Math.floor(mins / 60);
  const rem = mins % 60;
  return rem > 0 ? `${hrs} hr ${rem} min` : `${hrs} hr`;
}

/**
 * Computes and renders a live route using the modern Maps JavaScript SDK Routes library
 * (`google.maps.routes.Route.computeRoutes` + `createPolylines()`).
 * Docs: https://developers.google.com/maps/documentation/javascript/routes?utm_campaign=gmp_mcp_codeassist_v1_aistudio
 */
interface RouteOverlayProps {
  origin: google.maps.LatLngLiteral;
  destination: google.maps.LatLngLiteral;
  travelMode: TravelModeOption;
  strokeColor?: string;
  onRouteComputed?: (info: ComputedRouteInfo | null) => void;
  onRouteError?: (message: string | null) => void;
  onLoadingChange?: (loading: boolean) => void;
}

export const RouteOverlay: React.FC<RouteOverlayProps> = ({
  origin,
  destination,
  travelMode,
  strokeColor = '#0284c7',
  onRouteComputed,
  onRouteError,
  onLoadingChange,
}) => {
  const map = useMap();
  const routesLib = useMapsLibrary('routes');
  const polylinesRef = useRef<google.maps.Polyline[]>([]);

  useEffect(() => {
    if (!map || !routesLib) return;

    let cancelled = false;

    const clearPolylines = () => {
      polylinesRef.current.forEach((p) => p.setMap(null));
      polylinesRef.current = [];
    };

    clearPolylines();
    onRouteError?.(null);
    onLoadingChange?.(true);

    const request: google.maps.routes.ComputeRoutesRequest = {
      origin: { lat: origin.lat, lng: origin.lng },
      destination: { lat: destination.lat, lng: destination.lng },
      travelMode: travelMode as google.maps.TravelMode,
      fields: ['path', 'distanceMeters', 'durationMillis', 'viewport'],
    };

    routesLib.Route.computeRoutes(request)
      .then((response) => {
        if (cancelled) return;
        onLoadingChange?.(false);

        const primaryRoute = response?.routes?.[0];
        if (!primaryRoute) {
          onRouteComputed?.(null);
          onRouteError?.('No route available for this travel mode.');
          return;
        }

        const newPolylines = primaryRoute.createPolylines();
        newPolylines.forEach((polyline) => {
          polyline.setOptions({
            strokeColor,
            strokeOpacity: 0.92,
            strokeWeight: 5,
          });
          polyline.setMap(map);
        });
        polylinesRef.current = newPolylines;

        if (primaryRoute.viewport) {
          map.fitBounds(primaryRoute.viewport, 48);
        }

        onRouteComputed?.({
          distanceMeters: primaryRoute.distanceMeters ?? 0,
          durationMillis: primaryRoute.durationMillis ?? 0,
          travelMode,
        });
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        onLoadingChange?.(false);
        onRouteComputed?.(null);
        const wasQuota = dispatchQuotaExceededIfNeeded(err);
        if (wasQuota) {
          onRouteError?.('Google Maps route quota reached.');
        } else {
          onRouteError?.('Unable to calculate live route right now. Use Open in Google Maps below.');
        }
      });

    return () => {
      cancelled = true;
      clearPolylines();
    };
  }, [
    map,
    routesLib,
    origin.lat,
    origin.lng,
    destination.lat,
    destination.lng,
    travelMode,
    strokeColor,
  ]);

  return null;
};

export const GoogleMapsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initialBuildKey = sanitizeApiKey(import.meta.env.VITE_GOOGLE_MAPS_API_KEY);
  const [apiKey, setApiKey] = useState<string>(initialBuildKey);
  const [isLoadingConfig, setIsLoadingConfig] = useState<boolean>(!initialBuildKey);

  useEffect(() => {
    if (initialBuildKey) return;

    let active = true;
    fetch('/api/maps/config')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active) return;
        const runtimeKey = sanitizeApiKey(data?.apiKey);
        if (runtimeKey) {
          setApiKey(runtimeKey);
        }
      })
      .catch(() => {
        // Ignore network errors; map components handle missing key gracefully
      })
      .finally(() => {
        if (active) setIsLoadingConfig(false);
      });

    return () => {
      active = false;
    };
  }, [initialBuildKey]);

  const contextValue: GoogleMapsConfigContextValue = {
    apiKey,
    isLoadingConfig,
    hasApiKey: Boolean(apiKey),
  };

  return (
    <GoogleMapsConfigContext.Provider value={contextValue}>
      {apiKey ? (
        <APIProvider
          apiKey={apiKey}
          language="en"
          region="US"
          libraries={['marker', 'routes']}
        >
          {children}
        </APIProvider>
      ) : (
        children
      )}
    </GoogleMapsConfigContext.Provider>
  );
};
