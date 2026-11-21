import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import { Venue, Property } from '../types';

interface InteractiveMapProps {
  venues: Venue[];
  properties: Property[];
  selectedVenueId?: string | null;
  onSelectVenue: (venue: Venue) => void;
  onRequestDirections: (venue: Venue) => void;
}

export const InteractiveMap: React.FC<InteractiveMapProps> = ({
  venues,
  properties,
  selectedVenueId,
  onSelectVenue,
  onRequestDirections,
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersRef = useRef<{ [id: string]: L.Marker }>({});

  useEffect(() => {
    if (!mapContainerRef.current) return;

    // Create map instance if not already created
    if (!mapInstanceRef.current) {
      const map = L.map(mapContainerRef.current, {
        center: [38.375, -75.08],
        zoom: 12,
        scrollWheelZoom: true,
      });

      // CartoDB Voyager or OpenStreetMap clean basemap
      L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
        attribution: '&copy; <a href="https://carto.com/">CARTO</a> &copy; OpenStreetMap',
        maxZoom: 19,
      }).addTo(map);

      mapInstanceRef.current = map;
    }

    const map = mapInstanceRef.current;

    // Clear existing markers
    Object.values(markersRef.current).forEach((marker) => marker.remove());
    markersRef.current = {};

    // Custom SVG Icon Generator
    const createCustomIcon = (type: 'food' | 'entertainment' | 'property', isSelected: boolean) => {
      let bgClass = 'bg-sky-600 text-white';
      let iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m16 2-4 4-4-4"/><path d="M12 6v14"/><path d="M8 10H4"/><path d="M20 10h-4"/></svg>`;

      if (type === 'food') {
        bgClass = isSelected ? 'bg-amber-500 ring-4 ring-amber-200' : 'bg-amber-600 text-white';
        iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 2v20"/><path d="M6 2v6a3 3 0 0 0 6 0V2"/><path d="M6 14h6"/></svg>`;
      } else if (type === 'entertainment') {
        bgClass = isSelected ? 'bg-indigo-600 ring-4 ring-indigo-200' : 'bg-indigo-600 text-white';
        iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>`;
      } else if (type === 'property') {
        bgClass = 'bg-emerald-700 text-white shadow-md ring-2 ring-white';
        iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>`;
      }

      const html = `
        <div class="relative flex items-center justify-center w-8 h-8 rounded-full ${bgClass} shadow-md transition-transform hover:scale-110">
          ${iconSvg}
        </div>
      `;

      return L.divIcon({
        className: 'custom-leaflet-marker',
        html,
        iconSize: [32, 32],
        iconAnchor: [16, 16],
        popupAnchor: [0, -18],
      });
    };

    // Add Host Properties Markers
    properties.forEach((prop) => {
      // Find rough coordinates based on zone or address
      const latLng: [number, number] = prop.id.includes('sunrise')
        ? [38.418, -75.056]
        : prop.id.includes('boardwalk')
        ? [38.344, -75.083]
        : prop.id.includes('mariner')
        ? [38.371, -75.074]
        : [38.461, -75.052];

      const marker = L.marker(latLng, {
        icon: createCustomIcon('property', false),
      }).addTo(map);

      const popupHtml = `
        <div style="min-width: 220px;">
          <div style="font-size: 10px; font-weight: 700; color: #047857; text-transform: uppercase;">Host Property</div>
          <div style="font-size: 14px; font-weight: 700; color: #0f172a; margin-top: 2px;">${prop.name}</div>
          <div style="font-size: 11px; color: #64748b; margin-top: 2px;">${prop.location}</div>
          <div style="font-size: 12px; font-weight: 600; color: #047857; margin-top: 6px;">From $${prop.pricePerNight}/night · Sleeps ${prop.sleeps}</div>
          <div style="font-size: 11px; color: #334155; margin-top: 4px; background: #ecfdf5; padding: 6px; border-radius: 6px;">
            Keycode: <strong>${prop.doorCode}</strong> | Wi-Fi: <strong>${prop.wifiSsid}</strong>
          </div>
        </div>
      `;

      marker.bindPopup(popupHtml);
      markersRef.current[`prop-${prop.id}`] = marker;
    });

    // Add Venues Markers
    venues.forEach((venue) => {
      const isSelected = selectedVenueId === venue.id;
      const marker = L.marker([venue.lat, venue.lng], {
        icon: createCustomIcon(venue.type, isSelected),
      }).addTo(map);

      const popupContent = document.createElement('div');
      popupContent.style.minWidth = '230px';
      popupContent.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: start;">
          <span style="font-size: 10px; font-weight: 700; color: #0284c7; text-transform: uppercase;">${venue.zone}</span>
          <span style="font-size: 12px; font-weight: 700; color: #0f172a;">${venue.priceTier}</span>
        </div>
        <div style="font-size: 14px; font-weight: 700; color: #0f172a; margin-top: 2px;">${venue.name}</div>
        <div style="font-size: 11px; color: #d97706; font-weight: 600; margin-top: 2px;">★ ${venue.rating} (${venue.reviewCount} reviews)</div>
        <div style="font-size: 11px; color: #475569; margin-top: 4px; line-height: 1.3;">
          <strong>Tip:</strong> ${venue.insiderTip.slice(0, 100)}...
        </div>
        <div style="margin-top: 8px; display: flex; gap: 6px;">
          <button id="dir-btn-${venue.id}" style="flex: 1; padding: 4px 8px; font-size: 11px; font-weight: 600; background: #0284c7; color: white; border: none; border-radius: 6px; cursor: pointer;">
            Get Directions
          </button>
          <a href="tel:${venue.phone}" style="padding: 4px 8px; font-size: 11px; font-weight: 600; background: #f1f5f9; color: #0f172a; border: 1px solid #cbd5e1; border-radius: 6px; text-decoration: none; display: flex; align-items: center;">
            Call
          </a>
        </div>
      `;

      // Attach button event
      const dirBtn = popupContent.querySelector(`#dir-btn-${venue.id}`);
      if (dirBtn) {
        dirBtn.addEventListener('click', (e) => {
          e.preventDefault();
          onRequestDirections(venue);
        });
      }

      marker.bindPopup(popupContent);
      marker.on('click', () => {
        onSelectVenue(venue);
      });

      markersRef.current[venue.id] = marker;
    });

    // Auto-pan if a venue is selected
    if (selectedVenueId && markersRef.current[selectedVenueId]) {
      const selectedMarker = markersRef.current[selectedVenueId];
      map.setView(selectedMarker.getLatLng(), 14, { animate: true });
      selectedMarker.openPopup();
    }
  }, [venues, properties, selectedVenueId, onSelectVenue, onRequestDirections]);

  return (
    <div className="relative w-full h-[540px] rounded-2xl overflow-hidden border border-slate-200 shadow-sm bg-slate-100">
      <div ref={mapContainerRef} className="w-full h-full z-0" />
      
      {/* Map Legend Floating Tag */}
      <div className="absolute bottom-4 left-4 z-[400] bg-white/95 backdrop-blur-md px-3 py-2 rounded-xl border border-slate-200 shadow-sm text-xs space-y-1.5 hidden sm:block">
        <div className="font-semibold text-slate-800 text-[11px] mb-1">Map Guide Pins</div>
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
