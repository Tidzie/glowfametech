import React, { useState, useEffect } from 'react';
import { apiRequest } from '../services/api';
import { Wrench, Calendar, Clock, CheckCircle2, User, MapPin } from 'lucide-react';

interface ServiceItem {
  id: string;
  provider_email: string;
  title: string;
  category: string;
  description: string;
  price: string;
  pricing_unit: string;
  currency: string;
  location_city: string;
  is_available: boolean;
}

export const ServicesView: React.FC = () => {
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [selectedService, setSelectedService] = useState<ServiceItem | null>(null);
  const [bookingDate, setBookingDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().split('T')[0];
  });
  const [timeSlot, setTimeSlot] = useState('10:00 AM - 1:00 PM');
  const [notes, setNotes] = useState('');
  const [bookingSuccess, setBookingSuccess] = useState(false);

  useEffect(() => {
    apiRequest<any>('/services/listings/').then((res) => setServices(res.results || res)).catch(() => {});
  }, []);

  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedService) return;

    try {
      await apiRequest('/services/bookings/', {
        method: 'POST',
        body: JSON.stringify({
          service: selectedService.id,
          booking_date: bookingDate,
          time_slot: timeSlot,
          notes,
        }),
      });
      setBookingSuccess(true);
      setTimeout(() => {
        setSelectedService(null);
        setBookingSuccess(false);
      }, 2000);
    } catch (err: any) {
      alert(`Booking note: ${err.message}`);
    }
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <div className="border-b border-white/10 pb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center space-x-1.5 text-xs text-brand-400 font-bold uppercase tracking-wider mb-1">
            <Wrench className="w-3.5 h-3.5" />
            <span>Professional Services & Errands</span>
          </div>
          <h1 className="text-3xl font-display font-extrabold text-white">Services, Sessions & Errand Dispatch</h1>
          <p className="text-xs text-slate-400 mt-1">
            Book creative studios, master sound engineering, on-location video crews, and local tasks.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {services.length === 0 ? (
          <div className="col-span-full py-16 text-center text-slate-500">
            <p className="text-sm">No services listed yet.</p>
          </div>
        ) : (
          services.map((s) => (
            <div key={s.id} className="glass-card rounded-2xl p-6 flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-brand-500/20 text-brand-300">
                    {s.category}
                  </span>
                  <span className="text-xs text-slate-400 flex items-center space-x-1">
                    <MapPin className="w-3 h-3 text-slate-500" />
                    <span>{s.location_city}</span>
                  </span>
                </div>
                <h3 className="text-lg font-bold text-white font-display">{s.title}</h3>
                <p className="text-xs text-slate-300 leading-relaxed line-clamp-3">{s.description}</p>
              </div>

              <div className="pt-3 border-t border-white/5 flex items-center justify-between">
                <div>
                  <span className="text-lg font-extrabold text-white">${s.price}</span>
                  <span className="text-[10px] text-slate-400 ml-1">/ {s.pricing_unit.toLowerCase()}</span>
                </div>
                <button
                  onClick={() => setSelectedService(s)}
                  className="px-4 py-2 rounded-xl bg-brand-500 text-black font-bold text-xs hover:bg-brand-400 shadow-glow-gold transition-colors"
                >
                  Book Session
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Booking Modal */}
      {selectedService && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md glass-panel rounded-2xl p-6 border border-brand-500/30 space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="text-lg font-bold text-white font-display">Book: {selectedService.title}</h3>
              <button onClick={() => setSelectedService(null)} className="text-slate-400 hover:text-white">✕</button>
            </div>

            {bookingSuccess ? (
              <div className="py-8 text-center space-y-2">
                <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto" />
                <h4 className="text-base font-bold text-white">Booking Request Dispatched!</h4>
                <p className="text-xs text-slate-400">The service provider will confirm the time-slot.</p>
              </div>
            ) : (
              <form onSubmit={handleBook} className="space-y-4 text-xs">
                <div>
                  <label className="text-slate-300 block mb-1 font-medium">Desired Date</label>
                  <input
                    type="date"
                    required
                    value={bookingDate}
                    onChange={(e) => setBookingDate(e.target.value)}
                    className="w-full p-2.5 rounded-xl bg-black/40 border border-white/10 text-white outline-none focus:border-brand-500"
                  />
                </div>

                <div>
                  <label className="text-slate-300 block mb-1 font-medium">Preferred Time Window</label>
                  <input
                    type="text"
                    required
                    value={timeSlot}
                    onChange={(e) => setTimeSlot(e.target.value)}
                    placeholder="E.g. 2:00 PM - 5:00 PM"
                    className="w-full p-2.5 rounded-xl bg-black/40 border border-white/10 text-white outline-none focus:border-brand-500"
                  />
                </div>

                <div>
                  <label className="text-slate-300 block mb-1 font-medium">Session Requirements / Notes</label>
                  <textarea
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Provide context or equipment needed..."
                    className="w-full p-2.5 rounded-xl bg-black/40 border border-white/10 text-white outline-none focus:border-brand-500"
                  />
                </div>

                <div className="p-3 bg-white/5 rounded-xl flex justify-between items-center text-xs">
                  <span className="text-slate-400">Rate:</span>
                  <span className="text-brand-300 font-bold">${selectedService.price} USD</span>
                </div>

                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-brand-500 text-black font-bold text-xs uppercase tracking-wider hover:bg-brand-400 shadow-glow-gold transition-colors"
                >
                  Send Booking Request
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
