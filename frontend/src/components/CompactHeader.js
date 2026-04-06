import { Badge } from "@/components/ui/badge";
import { Wifi } from "lucide-react";
import { format, parseISO } from "date-fns";

export default function CompactHeader({ room }) {
  const mainAq = room.air_quality_sensors?.[0];
  const totalOcc = room.occupancy_sensors?.reduce((s, o) => s + (o.person_count || 0), 0) || 0;

  const fmtDate = (d) => { try { return format(parseISO(d), 'MMM d'); } catch { return '--'; } };

  return (
    <div className="relative w-full overflow-hidden" data-testid="room-header">
      <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url(https://images.pexels.com/photos/260689/pexels-photo-260689.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940)` }} />
      <div className="absolute inset-0 glass-dark" />
      <div className="relative z-10 max-w-[1400px] mx-auto px-3 sm:px-4 lg:px-6 pt-5 pb-10">
        <div className="glass rounded-2xl p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-2.5 h-2.5 rounded-full bg-[#34C759] shadow-[0_0_6px_rgba(52,199,89,0.5)]" data-testid="room-status-indicator" />
              <h1 className="text-2xl sm:text-3xl font-bold text-[#1C1C1E] tracking-tight" style={{ fontFamily: 'Outfit, sans-serif' }}>{room.name}</h1>
              <Badge variant="secondary" className="bg-[#1C1C1E]/5 text-[#1C1C1E] border-0 text-[10px] font-medium px-2 py-0.5 rounded-full" data-testid="room-floor-badge">{room.floor}</Badge>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-[#1C1C1E]/60">
              <Wifi className="w-3.5 h-3.5" strokeWidth={2} />
              <span className="font-medium hidden sm:inline" style={{ fontFamily: 'Manrope, sans-serif' }} data-testid="room-connection-status">Connected</span>
            </div>
          </div>
          {/* Quick Stats Row - matching wireframe: Temp Humidity Air Quality Occupancy Booking Status Book Date */}
          <div className="flex flex-wrap gap-5 mt-3 pt-3 border-t border-black/5">
            {mainAq && <>
              <QStat label="Temp" value={`${mainAq.temperature}°C`} />
              <QStat label="Humidity" value={`${mainAq.humidity}%`} />
              <QStat label="Air Quality" value={mainAq.overall === 'good' ? 'Good' : 'Poor'} color={mainAq.overall === 'good' ? '#34C759' : '#FF3B30'} />
            </>}
            <QStat label="Occupancy" value={totalOcc > 0 ? `${totalOcc}` : 'Empty'} />
            <QStat label="Booking" value={room.booking?.status === 'checked_in' ? 'Checked In' : room.booking?.status || '--'} />
            <QStat label="Book Date" value={room.booking?.check_in ? `${fmtDate(room.booking.check_in)} - ${fmtDate(room.booking.check_out)}` : '--'} />
          </div>
        </div>
      </div>
    </div>
  );
}

function QStat({ label, value, color }) {
  return (
    <div className="flex flex-col">
      <span className="text-[9px] uppercase tracking-[0.15em] text-[#8E8E93] font-semibold" style={{ fontFamily: 'Manrope, sans-serif' }}>{label}</span>
      <span className="text-xs font-bold mt-0.5" style={{ fontFamily: 'Outfit, sans-serif', color: color || '#1C1C1E' }}>{value}</span>
    </div>
  );
}
