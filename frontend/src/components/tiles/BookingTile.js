import { CalendarCheck, User } from "lucide-react";

const STATUS_CFG = {
  checked_in: { label: 'Checked In', color: '#34C759', bg: 'bg-[#34C759]/8' },
  booked: { label: 'Booked', color: '#007AFF', bg: 'bg-[#007AFF]/8' },
  available: { label: 'Available', color: '#8E8E93', bg: 'bg-[#8E8E93]/8' },
};

export default function BookingTile({ booking }) {
  const cfg = STATUS_CFG[booking.status] || STATUS_CFG.available;

  return (
    <div
      className="bg-white rounded-xl border border-black/[0.04] p-3 hover:-translate-y-[1px] hover:shadow-md transition-all duration-300"
      data-testid="booking-tile"
    >
      <div className="flex items-center gap-2 mb-1.5">
        <div className={`w-6 h-6 rounded-md flex items-center justify-center ${cfg.bg}`}>
          <CalendarCheck className="w-3 h-3" style={{ color: cfg.color }} strokeWidth={2} />
        </div>
        <span className="text-[9px] uppercase tracking-[0.1em] font-bold text-[#8E8E93]" style={{ fontFamily: 'Manrope, sans-serif' }}>Booking</span>
      </div>
      <p className="text-sm font-bold" style={{ fontFamily: 'Outfit, sans-serif', color: cfg.color }} data-testid="booking-status">
        {cfg.label}
      </p>
      {booking.guest_name && (
        <p className="text-[9px] text-[#8E8E93] truncate" style={{ fontFamily: 'Manrope, sans-serif' }}>{booking.guest_name}</p>
      )}
    </div>
  );
}
