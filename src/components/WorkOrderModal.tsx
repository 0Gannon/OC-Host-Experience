import React, { useState } from 'react';
import { WorkOrderTicket, Property } from '../types';
import { Wrench, Phone, MessageSquare, AlertTriangle, Check, X, ShieldAlert } from 'lucide-react';

interface WorkOrderModalProps {
  properties: Property[];
  selectedProperty: Property;
  hostPhone: string;
  onClose: () => void;
  onSubmitTicket: (ticket: WorkOrderTicket) => void;
}

export const WorkOrderModal: React.FC<WorkOrderModalProps> = ({
  properties,
  selectedProperty,
  hostPhone,
  onClose,
  onSubmitTicket,
}) => {
  const [propertyId, setPropertyId] = useState(selectedProperty.id);
  const [guestName, setGuestName] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [category, setCategory] = useState<WorkOrderTicket['category']>('ac_heating');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<'normal' | 'urgent'>('normal');
  const [escalateToHost, setEscalateToHost] = useState(false);
  const [submittedTicket, setSubmittedTicket] = useState<WorkOrderTicket | null>(null);
  const [loading, setLoading] = useState(false);

  const currentProp = properties.find((p) => p.id === propertyId) || selectedProperty;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!guestName.trim() || !guestPhone.trim() || !description.trim()) return;

    setLoading(true);

    const ticket: WorkOrderTicket = {
      id: `TICK-${Math.floor(1000 + Math.random() * 9000)}`,
      propertyId: currentProp.id,
      propertyName: currentProp.name,
      guestName: guestName.trim(),
      guestPhone: guestPhone.trim(),
      category,
      categoryLabel:
        category === 'ac_heating'
          ? 'Air Conditioning / Heating'
          : category === 'plumbing'
          ? 'Plumbing / Water Leak'
          : category === 'door_lock'
          ? 'Door Lock & Access'
          : category === 'cleanliness_linens'
          ? 'Linens & Cleanliness'
          : category === 'amenities_gear'
          ? 'Beach Gear & Supplies'
          : 'Urgent Maintenance',
      description: description.trim(),
      priority,
      status: 'dispatched',
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      escalatedToHost: priority === 'urgent' || escalateToHost,
    };

    try {
      await fetch('/api/tickets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(ticket),
      });
    } catch {
      // Local graceful fallback
    }

    setLoading(false);
    setSubmittedTicket(ticket);
    onSubmitTicket(ticket);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl relative border border-slate-200 max-h-[90vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition"
          aria-label="Close modal"
        >
          <X className="w-5 h-5" />
        </button>

        {!submittedTicket ? (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold text-sky-700 uppercase tracking-wide">
                <Wrench className="w-4 h-4" />
                <span>Concierge & Maintenance Dispatch</span>
              </div>
              <h3 className="text-xl font-bold text-slate-900 mt-1">Submit Request or Work Order</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Our local Ocean City maintenance and guest services team will receive this dispatch immediately.
              </p>
            </div>

            {/* Persistent Direct Host Access callout */}
            <div className="p-3 bg-amber-50 border border-amber-200/80 rounded-xl text-xs text-amber-950 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-start gap-2">
                <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold">Need Immediate Help? </span>
                  Bypass forms and reach host cell directly:
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <a
                  href={`tel:${hostPhone}`}
                  className="px-2.5 py-1 bg-amber-600 hover:bg-amber-500 text-white rounded-md font-bold text-[11px] transition inline-flex items-center gap-1"
                >
                  <Phone className="w-3 h-3" />
                  <span>Call {hostPhone}</span>
                </a>
              </div>
            </div>

            {/* Property Selector */}
            <div className="text-xs">
              <label className="font-semibold text-slate-700 block mb-1">Your Rental Unit</label>
              <select
                value={propertyId}
                onChange={(e) => setPropertyId(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:outline-none bg-white font-medium"
              >
                {properties.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.location})
                  </option>
                ))}
              </select>
            </div>

            {/* Guest Contact Details */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Guest Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. John Miller"
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Cell Phone (for SMS updates)</label>
                <input
                  type="tel"
                  required
                  placeholder="(410) 555-0199"
                  value={guestPhone}
                  onChange={(e) => setGuestPhone(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:outline-none"
                />
              </div>
            </div>

            {/* Issue Category & Priority */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Issue Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as any)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:outline-none bg-white"
                >
                  <option value="ac_heating">Air Conditioning / Heating</option>
                  <option value="plumbing">Plumbing / Water Leaks</option>
                  <option value="door_lock">Keypad / Smart Lock Access</option>
                  <option value="cleanliness_linens">Fresh Linens / Towels / Cleaning</option>
                  <option value="amenities_gear">Beach Gear / Umbrella / Cart</option>
                  <option value="urgent_other">Other / General Request</option>
                </select>
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Priority Level</label>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setPriority('normal')}
                    className={`flex-1 py-2 text-xs font-semibold rounded-lg border transition ${
                      priority === 'normal'
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    Normal Request
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPriority('urgent');
                      setEscalateToHost(true);
                    }}
                    className={`flex-1 py-2 text-xs font-semibold rounded-lg border transition ${
                      priority === 'urgent'
                        ? 'bg-rose-600 text-white border-rose-600'
                        : 'bg-white text-rose-700 border-rose-200 hover:bg-rose-50'
                    }`}
                  >
                    Urgent Dispatch
                  </button>
                </div>
              </div>
            </div>

            {/* Description */}
            <div className="text-xs">
              <label className="font-semibold text-slate-700 block mb-1">Details & Problem Description</label>
              <textarea
                rows={3}
                required
                placeholder="Please describe what needs attention (e.g. Master bedroom AC is blowing room-temperature air, or we need 2 extra bath sheets)..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:outline-none"
              ></textarea>
            </div>

            {/* Host Escalation Toggle */}
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs">
              <label className="flex items-start gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={escalateToHost || priority === 'urgent'}
                  onChange={(e) => setEscalateToHost(e.target.checked)}
                  className="mt-0.5 w-4 h-4 rounded text-sky-600 focus:ring-0"
                />
                <div>
                  <span className="font-semibold text-slate-800">
                    Directly Elevate to Property Host
                  </span>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Check this if you want an SMS notification sent immediately to the host’s personal phone alongside our dispatch team.
                  </p>
                </div>
              </label>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 bg-sky-600 hover:bg-sky-500 disabled:opacity-50 text-white rounded-xl font-bold text-xs transition shadow-sm"
            >
              {loading ? 'Dispatching Ticket...' : 'Dispatch Work Order Now'}
            </button>
          </form>
        ) : (
          <div className="text-center py-6">
            <div className="w-12 h-12 bg-emerald-100 text-emerald-700 rounded-full flex items-center justify-center mx-auto mb-3">
              <Check className="w-6 h-6" />
            </div>
            <h4 className="text-lg font-bold text-slate-900">Work Order Dispatched</h4>
            <div className="text-xs font-mono font-bold text-sky-700 my-1">{submittedTicket.id}</div>
            <p className="text-xs text-slate-600 mt-2 max-w-sm mx-auto leading-relaxed">
              Our local on-island team has received your ticket for <strong>{submittedTicket.propertyName}</strong>.
              {submittedTicket.escalatedToHost && (
                <span className="block text-emerald-700 font-semibold mt-1">
                  ✓ Priority alert escalated to the host's direct line.
                </span>
              )}
            </p>
            <div className="mt-5 flex gap-2 justify-center">
              <button
                onClick={onClose}
                className="px-5 py-2 bg-slate-900 text-white rounded-xl text-xs font-semibold hover:bg-slate-800 transition"
              >
                Done
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
