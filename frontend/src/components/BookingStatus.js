import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  CalendarCheck,
  User,
  Clock,
  LogIn,
  LogOut
} from "lucide-react";
import { format, parseISO } from "date-fns";

export default function BookingStatus({ booking, occupancy }) {
  const statusConfig = {
    checked_in: { label: 'Checked In', color: '#34C759', bg: 'bg-[#34C759]/10' },
    booked: { label: 'Booked', color: '#007AFF', bg: 'bg-[#007AFF]/10' },
    available: { label: 'Available', color: '#8E8E93', bg: 'bg-[#8E8E93]/10' },
  };

  const config = statusConfig[booking.status] || statusConfig.available;

  const formatDate = (dateStr) => {
    try {
      return format(parseISO(dateStr), 'MMM d, yyyy h:mm a');
    } catch {
      return dateStr;
    }
  };

  return (
    <div
      className="bg-white rounded-2xl border border-black/[0.04] p-6 hover:-translate-y-[1px] hover:shadow-lg transition-all duration-300"
      data-testid="booking-status-card"
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${config.bg}`}>
            <CalendarCheck className="w-5 h-5" style={{ color: config.color }} strokeWidth={2} />
          </div>
          <h3 className="text-sm font-bold text-[#1C1C1E]" style={{ fontFamily: 'Outfit, sans-serif' }}>Booking</h3>
        </div>
        <Badge
          className={`text-xs font-bold border-0 rounded-full ${config.bg}`}
          style={{ color: config.color }}
          data-testid="booking-status-badge"
        >
          {config.label}
        </Badge>
      </div>

      {/* Guest Info */}
      {booking.guest_name && (
        <>
          <div className="flex items-center gap-3 mb-4" data-testid="booking-guest-info">
            <div className="w-8 h-8 rounded-full bg-[#F2F2F7] flex items-center justify-center">
              <User className="w-4 h-4 text-[#8E8E93]" strokeWidth={2} />
            </div>
            <div>
              <p className="text-sm font-semibold text-[#1C1C1E]" style={{ fontFamily: 'Manrope, sans-serif' }}>{booking.guest_name}</p>
              <p className="text-[10px] text-[#8E8E93]" style={{ fontFamily: 'Manrope, sans-serif' }}>Current Guest</p>
            </div>
          </div>
          <Separator className="my-4 bg-black/[0.04]" />
        </>
      )}

      {/* Check-in/out Times */}
      <div className="space-y-3">
        {booking.check_in && (
          <div className="flex items-center gap-3" data-testid="booking-checkin-time">
            <LogIn className="w-3.5 h-3.5 text-[#34C759]" strokeWidth={2} />
            <div>
              <p className="text-[10px] uppercase tracking-[0.15em] text-[#8E8E93] font-semibold" style={{ fontFamily: 'Manrope, sans-serif' }}>Check-in</p>
              <p className="text-xs font-semibold text-[#1C1C1E]" style={{ fontFamily: 'Manrope, sans-serif' }}>{formatDate(booking.check_in)}</p>
            </div>
          </div>
        )}
        {booking.check_out && (
          <div className="flex items-center gap-3" data-testid="booking-checkout-time">
            <LogOut className="w-3.5 h-3.5 text-[#FF9500]" strokeWidth={2} />
            <div>
              <p className="text-[10px] uppercase tracking-[0.15em] text-[#8E8E93] font-semibold" style={{ fontFamily: 'Manrope, sans-serif' }}>Check-out</p>
              <p className="text-xs font-semibold text-[#1C1C1E]" style={{ fontFamily: 'Manrope, sans-serif' }}>{formatDate(booking.check_out)}</p>
            </div>
          </div>
        )}
      </div>

      {/* Occupancy Indicator */}
      <div className="mt-5 pt-4 border-t border-black/[0.04] flex items-center gap-2" data-testid="booking-occupancy-indicator">
        <div className={`w-2 h-2 rounded-full ${occupancy.status === 'occupied' ? 'bg-[#34C759]' : 'bg-[#8E8E93]'}`} />
        <span className="text-xs text-[#8E8E93] font-medium" style={{ fontFamily: 'Manrope, sans-serif' }}>
          {occupancy.status === 'occupied' ? `Room occupied · ${occupancy.person_count} person(s)` : 'Room empty'}
        </span>
      </div>
    </div>
  );
}
