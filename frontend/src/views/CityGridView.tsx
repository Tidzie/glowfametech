import React, { useState, useEffect } from 'react';
import { apiRequest } from '../services/api';
import { AccommodationProperty, RoomUnit } from '../types';
import { Building2, MapPin, Calendar, Users, CheckCircle2, ShieldCheck } from 'lucide-react';

export const CityGridView: React.FC = () => {
  const [properties, setProperties] = useState<AccommodationProperty[]>([]);
  const [selectedProperty, setSelectedProperty] = useState<AccommodationProperty | null>(null);
  const [selectedUnit, setSelectedUnit] = useState<RoomUnit | null>(null);

  // Booking fields
  const [checkIn, setCheckIn] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 2);
    return d.toISOString().split('T')[0];
  });
  const [checkOut, setCheckOut] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 5);
    return d.toISOString().split('T')[0];
  });
  const [guestsCount, setGuestsCount] = useState(2);
  const [specialRequests, setSpecialRequests] = useState('');
  const [bookingSuccess, setBookingSuccess] = useState<any | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    apiRequest<any>('/city-grid/properties/').then((res) => setProperties(res.results || res)).catch(() => {});
  }, []);

  const calculateNights = () => {
    const start = new Date(checkIn);
    const end = new Date(checkOut);
    const diff = (end.getTime() - start.getTime()) / (1000 * 3600 * 24);
    return diff > 0 ? diff : 1;
  };

  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProperty || !selectedUnit) return;

    setIsSubmitting(true);
    try {
      const res = await apiRequest<any>('/city-grid/bookings/', {
        method: 'POST',
        body: JSON.stringify({
          property: selectedProperty.id,
          unit: selectedUnit.id,
          check_in_date: checkIn,
          check_out_date: checkOut,
          guests_count: guestsCount,
          special_requests: specialRequests,
        }),
      });
      setBookingSuccess(res);
    } catch (err: any) {
      alert(`Booking conflict or error: ${err.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <div className="border-b border-white/10 pb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center space-x-1.5 text-xs text-cyan-400 font-bold uppercase tracking-wider mb-1">
            <Building2 className="w-3.5 h-3.5" />
            <span>City Grid Accommodation & Stays</span>
          </div>
          <h1 className="text-3xl font-display font-extrabold text-white">Zimbabwe Stays, Safari Lodges & Villas</h1>
          <p className="text-xs text-slate-400 mt-1">
            Date-based availability validation preventing overbooking across Victoria Falls, Harare, and national parks.
          </p>
        </div>
      </div>

      {/* Properties List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {properties.map((prop) => (
          <div key={prop.id} className="glass-card rounded-2xl overflow-hidden p-6 space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                  {prop.property_type}
                </span>
                <h3 className="text-xl font-bold text-white font-display mt-1">{prop.name}</h3>
                <span className="text-xs text-slate-400 flex items-center space-x-1 mt-0.5">
                  <MapPin className="w-3.5 h-3.5 text-cyan-400" />
                  <span>{prop.address}, {prop.city}</span>
                </span>
              </div>
              {prop.is_verified && (
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-bold flex items-center space-x-1 border border-emerald-500/30">
                  <ShieldCheck className="w-3 h-3" />
                  <span>Verified Host</span>
                </span>
              )}
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">{prop.description}</p>

            <div className="space-y-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Amenities</span>
              <div className="flex flex-wrap gap-1.5">
                {prop.amenities?.map((a, i) => (
                  <span key={i} className="text-[10px] px-2 py-0.5 rounded-md bg-white/5 text-slate-300 border border-white/5">
                    {a}
                  </span>
                ))}
              </div>
            </div>

            {/* Room Units */}
            <div className="pt-3 border-t border-white/5 space-y-2">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Available Unit Types</span>
              <div className="space-y-2">
                {prop.room_units?.map((unit) => (
                  <div key={unit.id} className="p-3 bg-black/40 rounded-xl border border-white/5 flex items-center justify-between">
                    <div>
                      <h4 className="text-xs font-bold text-white">{unit.unit_name}</h4>
                      <span className="text-[11px] text-slate-400">Sleeps up to {unit.capacity} guests</span>
                    </div>
                    <div className="text-right flex items-center space-x-3">
                      <div>
                        <span className="text-sm font-bold text-white">${unit.base_rate_per_night}</span>
                        <span className="text-[10px] text-slate-400 block">/ night</span>
                      </div>
                      <button
                        onClick={() => {
                          setSelectedProperty(prop);
                          setSelectedUnit(unit);
                          setBookingSuccess(null);
                        }}
                        className="px-3 py-1.5 rounded-lg bg-cyan-500 text-black font-bold text-xs hover:bg-cyan-400 transition-colors"
                      >
                        Reserve
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Booking Reservation Modal */}
      {selectedProperty && selectedUnit && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg glass-panel rounded-2xl p-6 border border-cyan-500/30 space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div>
                <h3 className="text-lg font-bold text-white font-display">Reserve: {selectedUnit.unit_name}</h3>
                <span className="text-xs text-cyan-400">{selectedProperty.name}</span>
              </div>
              <button
                onClick={() => {
                  setSelectedProperty(null);
                  setSelectedUnit(null);
                }}
                className="text-slate-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            {bookingSuccess ? (
              <div className="py-8 text-center space-y-3">
                <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto" />
                <h4 className="text-base font-bold text-white">Reservation Request Confirmed!</h4>
                <p className="text-xs text-slate-400">
                  Stay reference <span className="font-mono text-cyan-300 font-bold">{bookingSuccess.id?.slice(0, 8)}</span> recorded.
                </p>
                <div className="p-3 bg-white/5 rounded-xl text-xs text-left space-y-1">
                  <div className="flex justify-between text-slate-400">
                    <span>Dates:</span>
                    <span className="text-white font-semibold">{bookingSuccess.check_in_date} to {bookingSuccess.check_out_date} ({bookingSuccess.total_nights} nights)</span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>Total Amount:</span>
                    <span className="text-cyan-300 font-bold">${bookingSuccess.total_price} {bookingSuccess.currency}</span>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setSelectedProperty(null);
                    setSelectedUnit(null);
                  }}
                  className="w-full py-2.5 rounded-xl bg-cyan-500 text-black font-semibold text-xs hover:bg-cyan-400 transition-colors"
                >
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={handleBook} className="space-y-4 text-xs">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-slate-300 block mb-1 font-medium">Check-In Date</label>
                    <input
                      type="date"
                      required
                      value={checkIn}
                      onChange={(e) => setCheckIn(e.target.value)}
                      className="w-full p-2.5 rounded-xl bg-black/40 border border-white/10 text-white outline-none focus:border-cyan-500"
                    />
                  </div>
                  <div>
                    <label className="text-slate-300 block mb-1 font-medium">Check-Out Date</label>
                    <input
                      type="date"
                      required
                      value={checkOut}
                      onChange={(e) => setCheckOut(e.target.value)}
                      className="w-full p-2.5 rounded-xl bg-black/40 border border-white/10 text-white outline-none focus:border-cyan-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-slate-300 block mb-1 font-medium">Number of Guests</label>
                  <input
                    type="number"
                    min={1}
                    max={selectedUnit.capacity}
                    value={guestsCount}
                    onChange={(e) => setGuestsCount(parseInt(e.target.value) || 1)}
                    className="w-full p-2.5 rounded-xl bg-black/40 border border-white/10 text-white outline-none focus:border-cyan-500"
                  />
                </div>

                <div>
                  <label className="text-slate-300 block mb-1 font-medium">Special Requests / Arrival Time</label>
                  <textarea
                    rows={2}
                    value={specialRequests}
                    onChange={(e) => setSpecialRequests(e.target.value)}
                    placeholder="E.g. airport pickup required, dietary notes..."
                    className="w-full p-2.5 rounded-xl bg-black/40 border border-white/10 text-white outline-none focus:border-cyan-500"
                  />
                </div>

                <div className="p-3 bg-white/5 rounded-xl space-y-1 text-xs">
                  <div className="flex justify-between text-slate-400">
                    <span>Stay Duration:</span>
                    <span className="text-white">{calculateNights()} night(s)</span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>Nightly Rate:</span>
                    <span className="text-white">${selectedUnit.base_rate_per_night} USD</span>
                  </div>
                  <div className="flex justify-between text-sm font-bold text-white pt-1 border-t border-white/10">
                    <span>Estimated Total:</span>
                    <span className="text-cyan-300">${(parseFloat(selectedUnit.base_rate_per_night) * calculateNights()).toFixed(2)} USD</span>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3 rounded-xl bg-cyan-500 text-black font-bold text-xs uppercase tracking-wider hover:bg-cyan-400 transition-colors disabled:opacity-50"
                >
                  {isSubmitting ? 'Checking Availability...' : 'Confirm Stay Reservation'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
