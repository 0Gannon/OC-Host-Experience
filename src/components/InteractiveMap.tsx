import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Map as GoogleMap,
  AdvancedMarker,
  AdvancedMarkerProps,
  InfoWindow,
  APILoadingStatus,
  useAdvancedMarkerRef,
  useApiLoadingStatus,
  useMap,
} from '@vis.gl/react-google-maps';
import {
  Home,
  Utensils,
  Music,
  Navigation,
  Phone,
  Layers,
  Maximize2,
  X,
  Car,
  Footprints,
  Bike,
  Route as RouteIcon,
} from 'lucide-react';
import { Venue, Property } from '../types';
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

interface InteractiveMapProps {
  venues: Venue[];
  properties: Property[];
  activeProperty?: Property;
  selectedVenueId?: string | null;
  onSelectVenue: (venue: Venue) => void;
  onRequestDirections: (venue: Venue) => void;
}

const OC_DEFAULT_CENTER: google.maps.LatLngLiteral = { lat: 38.375, lng: -75.08 };
const Z_INDEX_SELECTED = 1000;
const Z_INDEX_HOVER = 999;

interface AdvancedMarkerWithRefProps extends AdvancedMarkerProps {
  onMarkerClick: (marker: google.maps.marker.AdvancedMarkerElement) => void;
  onMarkerMount?: (marker: google.maps.marker.AdvancedMarkerElement | null) => void;
}

const AdvancedMarkerWithRef: React.FC<AdvancedMarkerWithRefProps> = ({
  children,
  onMarkerClick,
  onMarkerMount,
  ...advancedMarkerProps
}) => {
  const [markerRef, marker] = useAdvancedMarkerRef();

  useEffect(() => {
    onMarkerMount?.(marker);
  }, [marker, onMarkerMount]);

  return (
    <AdvancedMarker
      ref={markerRef}
      onClick={() => {
        if (marker) {
          onMarkerClick(marker);
        }
      }}
      {...advancedMarkerProps}
    >
      {children}
    </AdvancedMarker>
  );
};

interface MapCameraControllerProps {
  venues: Venue[];
  properties: Property[];
  selectedVenueId?: string | null;
  fitTrigger: number;
}

const MapCameraController: React.FC<MapCameraControllerProps> = ({
  venues,
  properties,
  selectedVenueId,
  fitTrigger,
}) => {
  const map = useMap();

  useEffect(() => {
    if (!map || !selectedVenueId) return;
    const target = venues.find((v) => v.id === selectedVenueId);
    if (!target) return;
    map.panTo({ lat: target.lat, lng: target.lng });
    const currentZoom = map.getZoom() ?? 12;
    if (currentZoom < 14) {
      map.setZoom(14);
    }
  }, [map, selectedVenueId, venues]);

  useEffect(() => {
    if (!map || fitTrigger === 0) return;
    const bounds = new google.maps.LatLngBounds();
    let pointCount = 0;

    properties.forEach((prop) => {
      bounds.extend(getPropertyCoords(prop));
      pointCount += 1;
    });

    venues.forEach((venue) => {
      bounds.extend({ lat: venue.lat, lng: venue.lng });
      pointCount += 1;
    });

    if (pointCount > 0) {
      map.fitBounds(bounds, 56);
    } else {
      map.setCenter(OC_DEFAULT_CENTER);
      map.setZoom(12);
    }
  }, [map, fitTrigger, venues, properties]);

  return null;
};

type SelectedPinState =
  | { kind: 'venue'; venue: Venue }
  | { kind: 'property'; property: Property }
  | null;

const InteractiveMapCanvas: React.FC<InteractiveMapProps> = ({
  venues,
  properties,
  activeProperty,
  selectedVenueId,
  onSelectVenue,
  onRequestDirections,
}) => {
  const loadingStatus = useApiLoadingStatus();
  const [mapTypeId, setMapTypeId] = useState<'roadmap' | 'hybrid'>('roadmap');
  const [hoveredPinKey, setHoveredPinKey] = useState<string | null>(null);
  const [selectedPin, setSelectedPin] = useState<SelectedPinState>(null);
  const [anchorMarker, setAnchorMarker] = useState<google.maps.marker.AdvancedMarkerElement | null>(null);
  const [markerRegistry, setMarkerRegistry] = useState<Record<string, google.maps.marker.AdvancedMarkerElement | null>>({});
  const [fitTrigger, setFitTrigger] = useState(0);

  // Active live route state
  const [originPropId, setOriginPropId] = useState<string>(activeProperty?.id || properties[0]?.id || '');
  const [routeTargetVenue, setRouteTargetVenue] = useState<Venue | null>(null);
  const [travelMode, setTravelMode] = useState<TravelModeOption>('DRIVING');
  const [routeInfo, setRouteInfo] = useState<ComputedRouteInfo | null>(null);
  const [routeLoading, setRouteLoading] = useState(false);
  const [routeError, setRouteError] = useState<string | null>(null);

  useEffect(() => {
    if (activeProperty?.id) {
      setOriginPropId(activeProperty.id);
    }
  }, [activeProperty?.id]);

  const originProperty = useMemo(
    () => properties.find((p) => p.id === originPropId) || activeProperty || properties[0],
    [properties, originPropId, activeProperty]
  );

  // Sync InfoWindow if a venue is selected externally (from a VenueCard "Map" button)
  useEffect(() => {
    if (!selectedVenueId) return;
    const match = venues.find((v) => v.id === selectedVenueId);
    if (!match) return;
    const markerInst = markerRegistry[`venue-${match.id}`] ?? null;
    if (markerInst) {
      setSelectedPin({ kind: 'venue', venue: match });
      setAnchorMarker(markerInst);
    }
  }, [selectedVenueId, venues, markerRegistry]);

  // Sort markers descending by latitude for clean overlapping z-index depth
  const sortedProperties = useMemo(
    () =>
      properties
        .map((property) => ({
          property,
          position: getPropertyCoords(property),
        }))
        .sort((a, b) => b.position.lat - a.position.lat),
    [properties]
  );

  const sortedVenues = useMemo(
    () => [...venues].sort((a, b) => b.lat - a.lat),
    [venues]
  );

  const handleRegisterMarker = useCallback(
    (key: string, marker: google.maps.marker.AdvancedMarkerElement | null) => {
      setMarkerRegistry((prev) => (prev[key] === marker ? prev : { ...prev, [key]: marker }));
    },
    []
  );

  const handleCloseInfoWindow = useCallback(() => {
    setSelectedPin(null);
    setAnchorMarker(null);
  }, []);

  const handleStartRoutePreview = useCallback((venue: Venue) => {
    setRouteTargetVenue(venue);
    setRouteInfo(null);
    setRouteError(null);
  }, []);

  if (loadingStatus === APILoadingStatus.FAILED || loadingStatus === APILoadingStatus.AUTH_FAILURE) {
    return (
      <div className="relative w-full h-[540px] rounded-2xl overflow-hidden border border-slate-200 shadow-sm bg-slate-100 flex flex-col items-center justify-center p-6 text-center">
        <p className="text-sm font-bold text-slate-800">Unable to load Google Maps</p>
        <p className="text-xs text-slate-600 mt-1 max-w-md">
          Please check your network connection or Google Maps Platform API key configuration. You can still browse all curated recommendations below.
        </p>
      </div>
    );
  }

  return (
    <div className="relative w-full h-[540px] rounded-2xl overflow-hidden border border-slate-200 shadow-sm bg-slate-100">
      <GoogleMap
        mapId={GOOGLE_MAPS_MAP_ID}
        defaultCenter={OC_DEFAULT_CENTER}
        defaultZoom={12}
        mapTypeId={mapTypeId}
        gestureHandling="greedy"
        mapTypeControl={false}
        streetViewControl={true}
        fullscreenControl={true}
        internalUsageAttributionIds={GOOGLE_MAPS_ATTRIBUTION_IDS}
        className="w-full h-full"
        onClick={handleCloseInfoWindow}
      >
        <MapCameraController
          venues={venues}
          properties={properties}
          selectedVenueId={selectedVenueId}
          fitTrigger={fitTrigger}
        />

        {/* Live Route Polyline from Selected Host Property to Target Venue */}
        {originProperty && routeTargetVenue && (
          <RouteOverlay
            origin={getPropertyCoords(originProperty)}
            destination={{ lat: routeTargetVenue.lat, lng: routeTargetVenue.lng }}
            travelMode={travelMode}
            strokeColor="#0284c7"
            onRouteComputed={setRouteInfo}
            onRouteError={setRouteError}
            onLoadingChange={setRouteLoading}
          />
        )}

        {/* Host Vacation Rental Markers */}
        {sortedProperties.map(({ property, position }, index) => {
          const pinKey = `prop-${property.id}`;
          const isSelected = selectedPin?.kind === 'property' && selectedPin.property.id === property.id;
          const isOrigin = originProperty?.id === property.id;
          let zIndex = 500 + index;
          if (hoveredPinKey === pinKey) zIndex = Z_INDEX_HOVER;
          if (isSelected) zIndex = Z_INDEX_SELECTED;

          return (
            <AdvancedMarkerWithRef
              key={pinKey}
              position={position}
              title={property.name}
              zIndex={zIndex}
              onMouseEnter={() => setHoveredPinKey(pinKey)}
              onMouseLeave={() => setHoveredPinKey((prev) => (prev === pinKey ? null : prev))}
              onMarkerMount={(m) => handleRegisterMarker(pinKey, m)}
              onMarkerClick={(marker) => {
                setSelectedPin({ kind: 'property', property });
                setAnchorMarker(marker);
              }}
            >
              <div
                className={`relative flex items-center justify-center w-9 h-9 rounded-full bg-emerald-700 text-white shadow-md transition-transform hover:scale-110 cursor-pointer ${
                  isSelected || isOrigin ? 'ring-4 ring-emerald-200 scale-110' : 'ring-2 ring-white'
                }`}
              >
                <Home className="w-4 h-4" />
              </div>
            </AdvancedMarkerWithRef>
          );
        })}

        {/* Curated Local Venue Markers */}
        {sortedVenues.map((venue, index) => {
          const pinKey = `venue-${venue.id}`;
          const isSelected =
            (selectedPin?.kind === 'venue' && selectedPin.venue.id === venue.id) ||
            selectedVenueId === venue.id ||
            routeTargetVenue?.id === venue.id;

          let zIndex = index + 1;
          if (hoveredPinKey === pinKey) zIndex = Z_INDEX_HOVER;
          if (isSelected) zIndex = Z_INDEX_SELECTED;

          const isFood = venue.type === 'food';
          const bgClasses = isFood
            ? isSelected
              ? 'bg-amber-500 ring-4 ring-amber-200 scale-110'
              : 'bg-amber-600 ring-2 ring-white'
            : isSelected
            ? 'bg-indigo-500 ring-4 ring-indigo-200 scale-110'
            : 'bg-indigo-600 ring-2 ring-white';

          return (
            <AdvancedMarkerWithRef
              key={pinKey}
              position={{ lat: venue.lat, lng: venue.lng }}
              title={venue.name}
              zIndex={zIndex}
              onMouseEnter={() => setHoveredPinKey(pinKey)}
              onMouseLeave={() => setHoveredPinKey((prev) => (prev === pinKey ? null : prev))}
              onMarkerMount={(m) => handleRegisterMarker(pinKey, m)}
              onMarkerClick={(marker) => {
                setSelectedPin({ kind: 'venue', venue });
                setAnchorMarker(marker);
                onSelectVenue(venue);
              }}
            >
              <div
                className={`relative flex items-center justify-center w-8 h-8 rounded-full text-white shadow-md transition-transform hover:scale-110 cursor-pointer ${bgClasses}`}
              >
                {isFood ? <Utensils className="w-4 h-4" /> : <Music className="w-4 h-4" />}
              </div>
            </AdvancedMarkerWithRef>
          );
        })}

        {/* Anchored InfoWindow for Selected Property or Venue */}
        {selectedPin && anchorMarker && (
          <InfoWindow
            anchor={anchorMarker}
            maxWidth={290}
            onCloseClick={handleCloseInfoWindow}
          >
            {selectedPin.kind === 'property' ? (
              <div className="min-w-[230px] p-0.5 text-slate-900">
                <div className="text-[10px] font-bold text-emerald-700 uppercase tracking-wide">
                  Host Property
                </div>
                <div className="text-sm font-bold text-slate-900 mt-0.5">
                  {selectedPin.property.name}
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  {selectedPin.property.location}
                </div>
                <div className="text-xs font-semibold text-emerald-700 mt-1.5">
                  From ${selectedPin.property.pricePerNight}/night · Sleeps {selectedPin.property.sleeps}
                </div>
                <div className="text-[11px] text-slate-700 mt-1.5 bg-emerald-50 px-2 py-1.5 rounded-lg border border-emerald-100">
                  Keycode: <strong>{selectedPin.property.doorCode}</strong> · Wi-Fi:{' '}
                  <strong>{selectedPin.property.wifiSsid}</strong>
                </div>
                <button
                  type="button"
                  onClick={() => setOriginPropId(selectedPin.property.id)}
                  className="mt-2 w-full py-1.5 px-2.5 text-[11px] font-semibold bg-emerald-700 hover:bg-emerald-600 text-white rounded-lg transition cursor-pointer"
                >
                  {originProperty?.id === selectedPin.property.id
                    ? 'Active Route Starting Point'
                    : 'Set as Route Starting Point'}
                </button>
              </div>
            ) : (
              <div className="min-w-[240px] p-0.5 text-slate-900">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-bold text-sky-700 uppercase tracking-wide">
                    {selectedPin.venue.zone}
                  </span>
                  <span className="text-xs font-bold text-slate-900">
                    {selectedPin.venue.priceTier}
                  </span>
                </div>
                <div className="text-sm font-bold text-slate-900 mt-0.5">
                  {selectedPin.venue.name}
                </div>
                <div className="text-[11px] text-amber-600 font-semibold mt-0.5">
                  ★ {selectedPin.venue.rating} ({selectedPin.venue.reviewCount} reviews)
                </div>
                <p className="text-[11px] text-slate-600 mt-1 leading-snug">
                  <strong>Tip:</strong> {selectedPin.venue.insiderTip.slice(0, 110)}
                  {selectedPin.venue.insiderTip.length > 110 ? '…' : ''}
                </p>
                <div className="mt-2.5 flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleStartRoutePreview(selectedPin.venue)}
                    className="flex-1 flex items-center justify-center gap-1 py-1.5 px-2 text-[11px] font-semibold bg-sky-600 hover:bg-sky-500 text-white rounded-lg transition cursor-pointer"
                  >
                    <RouteIcon className="w-3.5 h-3.5" />
                    <span>Preview Route</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onRequestDirections(selectedPin.venue)}
                    className="flex items-center justify-center gap-1 py-1.5 px-2 text-[11px] font-semibold bg-slate-900 hover:bg-slate-800 text-white rounded-lg transition cursor-pointer"
                  >
                    <Navigation className="w-3 h-3" />
                    <span>Go</span>
                  </button>
                  <a
                    href={`tel:${selectedPin.venue.phone}`}
                    className="flex items-center justify-center py-1.5 px-2 text-[11px] font-semibold bg-slate-100 hover:bg-slate-200 text-slate-900 border border-slate-200 rounded-lg transition"
                    aria-label={`Call ${selectedPin.venue.name}`}
                  >
                    <Phone className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            )}
          </InfoWindow>
        )}
      </GoogleMap>

      {/* Top-Left Map Controls: Satellite Toggle & Fit Bounds */}
      <div className="absolute top-3 left-3 z-10 flex items-center gap-2">
        <button
          type="button"
          onClick={() => setMapTypeId((prev) => (prev === 'roadmap' ? 'hybrid' : 'roadmap'))}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-white/95 hover:bg-white text-slate-800 border border-slate-200 rounded-xl shadow-sm text-xs font-semibold transition cursor-pointer"
        >
          <Layers className="w-3.5 h-3.5 text-sky-600" />
          <span>{mapTypeId === 'roadmap' ? 'Satellite' : 'Map View'}</span>
        </button>

        <button
          type="button"
          onClick={() => setFitTrigger((c) => c + 1)}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-white/95 hover:bg-white text-slate-800 border border-slate-200 rounded-xl shadow-sm text-xs font-semibold transition cursor-pointer"
        >
          <Maximize2 className="w-3.5 h-3.5 text-sky-600" />
          <span>Fit All Pins</span>
        </button>
      </div>

      {/* Live Route Summary Card (when previewing a route from Host Property) */}
      {routeTargetVenue && originProperty && (
        <div className="absolute top-14 left-3 right-3 sm:right-auto sm:w-80 z-10 bg-white/95 backdrop-blur-md p-3 rounded-xl border border-sky-200 shadow-md text-xs">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="text-[10px] font-bold text-sky-700 uppercase tracking-wide">
                Live Google Maps Route
              </div>
              <div className="font-bold text-slate-900 truncate">
                {originProperty.name} → {routeTargetVenue.name}
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setRouteTargetVenue(null);
                setRouteInfo(null);
                setRouteError(null);
              }}
              className="p-1 text-slate-400 hover:text-slate-700 rounded-md transition cursor-pointer"
              aria-label="Clear route preview"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center gap-1.5 mt-2">
            {(
              [
                { id: 'DRIVING', label: 'Drive', icon: Car },
                { id: 'WALKING', label: 'Walk', icon: Footprints },
                { id: 'BICYCLING', label: 'Bike', icon: Bike },
              ] as const
            ).map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setTravelMode(id)}
                className={`flex-1 flex items-center justify-center gap-1 py-1 px-2 rounded-lg font-semibold text-[11px] transition cursor-pointer ${
                  travelMode === id
                    ? 'bg-sky-600 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{label}</span>
              </button>
            ))}
          </div>

          <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between">
            {routeLoading ? (
              <span className="text-slate-500 font-medium">Calculating live route…</span>
            ) : routeError ? (
              <span className="text-amber-700 font-medium">{routeError}</span>
            ) : routeInfo ? (
              <div className="flex items-center gap-3">
                <span className="font-bold text-sky-700 text-sm">
                  {formatDuration(routeInfo.durationMillis)}
                </span>
                <span className="text-slate-600 font-medium">
                  ({formatMiles(routeInfo.distanceMeters)})
                </span>
              </div>
            ) : null}

            <button
              type="button"
              onClick={() => onRequestDirections(routeTargetVenue)}
              className="text-sky-700 hover:text-sky-900 font-semibold underline shrink-0 cursor-pointer"
            >
              Full Directions
            </button>
          </div>
        </div>
      )}

      {/* Map Legend Floating Tag */}
      <div className="absolute bottom-4 left-4 z-10 bg-white/95 backdrop-blur-md px-3 py-2 rounded-xl border border-slate-200 shadow-sm text-xs space-y-1.5 hidden sm:block">
        <div className="font-semibold text-slate-800 text-[11px] mb-1">Google Maps Guide Pins</div>
        <div className="flex items-center space-x-2 text-slate-600">
          <span className="w-3 h-3 rounded-full bg-emerald-700 inline-block"></span>
          <span>Host Vacation Rental</span>
        </div>
        <div className="flex items-center space-x-2 text-slate-600">
          <span className="w-3 h-3 rounded-full bg-amber-600 inline-block"></span>
          <span>Curated Food & Crabs</span>
        </div>
        <div className="flex items-center space-x-2 text-slate-600">
          <span className="w-3 h-3 rounded-full bg-indigo-600 inline-block"></span>
          <span>Entertainment & Family</span>
        </div>
      </div>
    </div>
  );
};

export const InteractiveMap: React.FC<InteractiveMapProps> = (props) => {
  const { hasApiKey, isLoadingConfig } = useGoogleMapsConfig();

  if (isLoadingConfig) {
    return (
      <div className="relative w-full h-[540px] rounded-2xl overflow-hidden border border-slate-200 shadow-sm bg-slate-100 flex items-center justify-center">
        <div className="text-xs font-semibold text-slate-500">Loading Google Maps…</div>
      </div>
    );
  }

  if (!hasApiKey) {
    return (
      <div className="relative w-full h-[540px] rounded-2xl overflow-hidden border border-slate-200 shadow-sm bg-slate-100 flex flex-col items-center justify-center p-6 text-center">
        <p className="text-sm font-bold text-slate-800">Google Maps API Key Not Configured</p>
        <p className="text-xs text-slate-600 mt-1 max-w-md">
          Configure <code className="font-mono bg-slate-200/70 px-1 rounded">VITE_GOOGLE_MAPS_API_KEY</code> in your environment to display the interactive Ocean City Google Map.
        </p>
      </div>
    );
  }

  return <InteractiveMapCanvas {...props} />;
};
