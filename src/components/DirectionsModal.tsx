import React, { useEffect, useState } from 'react';
import { Map as GoogleMap, AdvancedMarker } from '@vis.gl/react-google-maps';
import { Venue, Property } from '../types';
import {
  MapPin,
  Navigation,
  Phone,
  Clock,
  Copy,
  Check,
  X,
  Home,
  Car,
  Footprints,
  Utensils,
  Music,
} from 'lucide-react';
import {
  GOOGLE_MAPS_ATTRIBUTION_IDS,
  GOOGLE_MAPS_MAP_ID,
  RouteOverlay,
  TravelModeOption,
  ComputedRouteInfo,
  formatDuration,
  formatMiles,
  getPropertyCoords,
  useGoogleMapsConfig,
} from './GoogleMapsProvider';

interface DirectionsModalProps {
  venue: Venue | null;
  originProperty?: Property;
  onClose: () => void;
}

export const DirectionsModal: React.FC<DirectionsModalProps> = ({
  venue,
  originProperty,
  onClose,
}) => {
  const { hasApiKey } = useGoogleMapsConfig();
  const [copied, setCopied] = useState(false);
  const [travelMode, setTravelMode] = useState<TravelModeOption>('DRIVING');
  const [routeInfo, setRouteInfo] = useState<ComputedRouteInfo | null>(null);
  const [routeLoading, setRouteLoading] = useState(false);
  const [routeError, setRouteError] = useState<string | null>(null);

  useEffect(() => {
    setRouteInfo(null);
    setRouteError(null);
    setTravelMode('DRIVING');
  }, [venue?.id, originProperty?.id]);

  if (!venue) return null;

  const encodedAddress = encodeURIComponent(venue.address);
  const originParam = originProperty ? `&origin=${encodeURIComponent(originProperty.location)}` : '';
  const googleMapsUrl = `https://www.google.com/maps/dir/?api=1${originParam}&destination=${encodedAddress}&travelmode=${travelMode.toLowerCase()}`;
  const appleMapsUrl = `https://maps.apple.com/?daddr=${encodedAddress}`;

  const originCoords = originProperty ? getPropertyCoords(originProperty) : null;
  const destinationCoords = { lat: venue.lat, lng: venue.lng };

  const handleCopyAddress = () => {
    navigator.clipboard.writeText(venue.address);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-xl relative border border-slate-200 my-auto">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition cursor-pointer"
          aria-label="Close directions"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-start gap-3 mb-4 pr-8">
          <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-700 flex items-center justify-center shrink-0">
            <Navigation className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs font-semibold text-sky-700 uppercase tracking-wide">
              {venue.zone} · {venue.isRegional ? 'Within 15 mins of OC' : 'In Ocean City'}
            </span>
            <h3 className="text-xl font-bold text-slate-900 leading-snug">{venue.name}</h3>
          </div>
        </div>

        {/* Embedded Google Maps Live Route Preview */}
        {hasApiKey && (
          <div className="mb-4 rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
            <div className="w-full h-[220px] relative">
              <GoogleMap
                mapId={GOOGLE_MAPS_MAP_ID}
                defaultCenter={destinationCoords}
                defaultZoom={14}
                gestureHandling="greedy"
                disableDefaultUI={false}
                streetViewControl={false}
                mapTypeControl={false}
                internalUsageAttributionIds={GOOGLE_MAPS_ATTRIBUTION_IDS}
                className="w-full h-full"
              >
                {originCoords && (
                  <>
                    <RouteOverlay
                      origin={originCoords}
                      destination={destinationCoords}
                      travelMode={travelMode}
                      strokeColor="#0284c7"
                      onRouteComputed={setRouteInfo}
                      onRouteError={setRouteError}
                      onLoadingChange={setRouteLoading}
                    />
                    <AdvancedMarker
                      position={originCoords}
                      title={originProperty?.name || 'Your Rental Property'}
                    >
                      <div className="flex items-center justify-center w-8 h-8 rounded-full bg-emerald-700 text-white shadow-md ring-2 ring-white">
                        <Home className="w-4 h-4" />
                      </div>
                    </AdvancedMarker>
                  </>
                )}

                <AdvancedMarker position={destinationCoords} title={venue.name}>
                  <div
                    className={`flex items-center justify-center w-8 h-8 rounded-full text-white shadow-md ring-2 ring-white ${
                      venue.type === 'food' ? 'bg-amber-600' : 'bg-indigo-600'
                    }`}
                  >
                    {venue.type === 'food' ? (
                      <Utensils className="w-4 h-4" />
                    ) : (
                      <Music className="w-4 h-4" />
                    )}
                  </div>
                </AdvancedMarker>
              </GoogleMap>
            </div>

            {originProperty && (
              <div className="px-3.5 py-2.5 bg-white border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="min-w-0">
                  <div className="text-[11px] text-slate-500">
                    From <strong className="text-slate-800">{originProperty.name}</strong>
                  </div>
                  {routeLoading ? (
                    <div className="text-sky-700 font-semibold">Calculating live route…</div>
                  ) : routeError ? (
                    <div className="text-amber-700 font-medium">{routeError}</div>
                  ) : routeInfo ? (
                    <div className="font-bold text-slate-900">
                      {formatDuration(routeInfo.durationMillis)} · {formatMiles(routeInfo.distanceMeters)}
                    </div>
                  ) : null}
                </div>

                <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg">
                  <button
                    type="button"
                    onClick={() => setTravelMode('DRIVING')}
                    className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold transition cursor-pointer ${
                      travelMode === 'DRIVING'
                        ? 'bg-white text-sky-700 shadow-2xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Car className="w-3.5 h-3.5" />
                    <span>Drive</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setTravelMode('WALKING')}
                    className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold transition cursor-pointer ${
                      travelMode === 'WALKING'
                        ? 'bg-white text-sky-700 shadow-2xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Footprints className="w-3.5 h-3.5" />
                    <span>Walk</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Prompt question */}
        <div className="p-3.5 bg-sky-50/70 border border-sky-100 rounded-xl mb-4 text-sm text-sky-950">
          <p className="font-semibold mb-0.5">Would you like directions to this establishment?</p>
          <p className="text-xs text-sky-800">
            Launch live turn-by-turn navigation in your preferred app below.
          </p>
        </div>

        {/* Address & details */}
        <div className="space-y-2.5 mb-5 text-sm">
          <div className="flex items-start justify-between gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200">
            <div className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
              <div>
                <div className="text-xs text-slate-500 font-medium">Physical Address</div>
                <div className="font-medium text-slate-900 text-xs sm:text-sm">{venue.address}</div>
              </div>
            </div>
            <button
              onClick={handleCopyAddress}
              className="px-2.5 py-1 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 rounded-lg transition shrink-0 flex items-center gap-1 cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
          </div>

          <div className="flex items-center gap-2.5 px-3 py-1 text-xs text-slate-600">
            <Clock className="w-4 h-4 text-slate-400 shrink-0" />
            <span><strong>Hours: </strong>{venue.hours}</span>
          </div>

          <div className="flex items-center gap-2.5 px-3 py-1 text-xs text-slate-600">
            <Phone className="w-4 h-4 text-slate-400 shrink-0" />
            <span>
              <strong>Direct Phone: </strong>
              <a href={`tel:${venue.phone}`} className="text-sky-700 font-semibold hover:underline">
                {venue.phone}
              </a>
            </span>
          </div>
        </div>

        {/* Action buttons */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-4">
          <a
            href={googleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 px-4 py-2.5 bg-sky-600 hover:bg-sky-500 text-white rounded-xl font-semibold text-xs transition shadow-xs"
          >
            <Navigation className="w-4 h-4" />
            <span>Open in Google Maps</span>
          </a>

          <a
            href={appleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-semibold text-xs transition shadow-xs"
          >
            <MapPin className="w-4 h-4" />
            <span>Open in Apple Maps</span>
          </a>
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-xs">
          <a
            href={`tel:${venue.phone}`}
            className="text-slate-600 hover:text-slate-900 font-semibold flex items-center gap-1"
          >
            <Phone className="w-3.5 h-3.5" />
            <span>Call Establishment ({venue.phone})</span>
          </a>

          <button
            onClick={onClose}
            className="text-slate-500 hover:text-slate-800 font-medium cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
