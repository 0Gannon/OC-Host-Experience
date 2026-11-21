import React, { useState } from 'react';
import { Property } from '../types';
import { Key, Wifi, Car, Trash2, Clock, Check, Copy, Wrench, ShieldCheck, Waves, Info } from 'lucide-react';

interface CheckInViewProps {
  property: Property;
  properties: Property[];
  onSelectProperty: (property: Property) => void;
  onOpenWorkOrder: () => void;
  hostPhone: string;
}

export const CheckInView: React.FC<CheckInViewProps> = ({
  property,
  properties,
  onSelectProperty,
  onOpenWorkOrder,
  hostPhone,
}) => {
  const [copiedKey, setCopiedKey] = useState(false);
  const [copiedWifi, setCopiedWifi] = useState(false);
  const [revealedCode, setRevealedCode] = useState(true);

  const handleCopy = (text: string, type: 'key' | 'wifi') => {
    navigator.clipboard.writeText(text);
    if (type === 'key') {
      setCopiedKey(true);
      setTimeout(() => setCopiedKey(false), 2000);
    } else {
      setCopiedWifi(true);
      setTimeout(() => setCopiedWifi(false), 2000);
    }
  };

  return (
    <div className="space-y-6">
      {/* Unit Selector Strip */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <span className="text-xs font-semibold text-sky-700 uppercase tracking-wide">
            Active Guest Stay
          </span>
          <h2 className="text-lg font-bold text-slate-900">{property.name}</h2>
          <p className="text-xs text-slate-500">{property.location}</p>
        </div>

        <div className="flex items-center gap-2">
          <label className="text-xs font-semibold text-slate-600 whitespace-nowrap">Switch Unit:</label>
          <select
            value={property.id}
            onChange={(e) => {
              const selected = properties.find((p) => p.id === e.target.value);
              if (selected) onSelectProperty(selected);
            }}
            className="px-3 py-1.5 text-xs border border-slate-300 rounded-lg bg-white font-medium focus:ring-2 focus:ring-sky-500 focus:outline-none"
          >
            {properties.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Main Access Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Smart Lock Door Access */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-700">
                <div className="w-8 h-8 rounded-lg bg-sky-50 text-sky-700 flex items-center justify-center">
                  <Key className="w-4 h-4" />
                </div>
                <span>Keyless Smart Lock Access</span>
              </div>
              <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                Active Code
              </span>
            </div>

            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 text-center my-3">
              <div className="text-xs text-slate-500 mb-1 font-medium">Keypad Code</div>
              <div className="text-3xl font-mono font-bold tracking-widest text-slate-900">
                {revealedCode ? property.doorCode : '••••'}
              </div>
              <p className="text-[11px] text-slate-500 mt-2">
                Press your 4 digits followed by the <strong>#</strong> key. The lock will illuminate green and beep to unlock.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
            <button
              onClick={() => handleCopy(property.doorCode, 'key')}
              className="flex-1 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold transition flex items-center justify-center gap-1.5"
            >
              {copiedKey ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedKey ? 'Code Copied!' : 'Copy Keycode'}</span>
            </button>
            <button
              onClick={() => setRevealedCode(!revealedCode)}
              className="px-3 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl text-xs font-medium transition"
            >
              {revealedCode ? 'Hide' : 'Show'}
            </button>
          </div>
        </div>

        {/* High Speed Wi-Fi Card */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-700">
                <div className="w-8 h-8 rounded-lg bg-sky-50 text-sky-700 flex items-center justify-center">
                  <Wifi className="w-4 h-4" />
                </div>
                <span>High-Speed Guest Wi-Fi</span>
              </div>
              <span className="text-[11px] font-semibold text-sky-700 bg-sky-50 px-2 py-0.5 rounded-full">
                300 Mbps Fiber
              </span>
            </div>

            <div className="space-y-3 my-3 text-xs">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <span className="text-slate-500 block text-[11px]">Network Name (SSID)</span>
                <span className="font-bold text-slate-900 text-sm">{property.wifiSsid}</span>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between">
                <div>
                  <span className="text-slate-500 block text-[11px]">Wi-Fi Password</span>
                  <span className="font-mono font-bold text-slate-900 text-sm">{property.wifiPassword}</span>
                </div>
                <button
                  onClick={() => handleCopy(property.wifiPassword, 'wifi')}
                  className="px-2.5 py-1 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 rounded-lg transition flex items-center gap-1"
                >
                  {copiedWifi ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedWifi ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100 text-[11px] text-slate-500">
            Work-friendly internet with direct Ethernet ports available behind living room TV.
          </div>
        </div>
      </div>

      {/* Parking & Pool Instructions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
        <div className="p-4 bg-white border border-slate-200 rounded-2xl shadow-2xs space-y-2">
          <div className="flex items-center gap-2 font-bold text-slate-900">
            <Car className="w-4 h-4 text-sky-700" />
            <span>Assigned Parking Information</span>
          </div>
          <p className="text-slate-600 leading-relaxed">{property.parkingInfo}</p>
          <div className="p-2.5 bg-amber-50 rounded-lg border border-amber-200 text-amber-900 text-[11px]">
            <strong>Note:</strong> Building management strictly enforces parking tags. Extra guest passes can be requested via the work order button.
          </div>
        </div>

        <div className="p-4 bg-white border border-slate-200 rounded-2xl shadow-2xs space-y-2">
          <div className="flex items-center gap-2 font-bold text-slate-900">
            <Waves className="w-4 h-4 text-sky-700" />
            <span>Pool, Beach Gear & Amenities</span>
          </div>
          <p className="text-slate-600 leading-relaxed">{property.poolAccess}</p>
          <div className="text-[11px] text-slate-500">
            Complimentary Tommy Bahama beach chairs, large beach umbrella, and folding sand wagon are located in the private exterior storage locker.
          </div>
        </div>
      </div>

      {/* House Rules & Departure Checklist */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-slate-900 text-base">Check-Out & Care Guidelines</h3>
          <span className="text-xs font-semibold text-slate-500">Check-Out: {property.checkOutTime}</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 text-xs">
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
            <div className="font-bold text-slate-800 mb-1">1. Trash Chute</div>
            <p className="text-slate-600 text-[11px]">{property.trashInstructions}</p>
          </div>
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
            <div className="font-bold text-slate-800 mb-1">2. Dishwasher</div>
            <p className="text-slate-600 text-[11px]">Load used dishes, insert detergent pod from under sink, and press Start.</p>
          </div>
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
            <div className="font-bold text-slate-800 mb-1">3. Thermostat</div>
            <p className="text-slate-600 text-[11px]">Please set the digital thermostat to 74°F (Summer) or 68°F (Winter) on departure.</p>
          </div>
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
            <div className="font-bold text-slate-800 mb-1">4. Secure Lock</div>
            <p className="text-slate-600 text-[11px]">Pull the front door firmly shut until the deadbolt clicks locked. Return parking hang-tag.</p>
          </div>
        </div>
      </div>

      {/* Concierge & Maintenance Bar */}
      <div className="p-5 bg-gradient-to-r from-slate-900 to-slate-800 text-white rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h3 className="font-bold text-base">Need Support, Supplies or Repairs?</h3>
          <p className="text-xs text-slate-300 mt-0.5">
            AC adjustments, extra linens, or urgent fixes—submit a dispatch or elevate directly to host.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={onOpenWorkOrder}
            className="px-4 py-2 bg-sky-500 hover:bg-sky-400 text-white font-bold text-xs rounded-xl transition shadow-sm flex items-center gap-1.5"
          >
            <Wrench className="w-3.5 h-3.5" />
            <span>Open Work Order</span>
          </button>
          <a
            href={`tel:${hostPhone}`}
            className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white font-semibold text-xs rounded-xl transition"
          >
            Call Host
          </a>
        </div>
      </div>
    </div>
  );
};
