import { useState, useEffect } from "react";
import { Badge } from "@/components/ui/badge";
import {
  Bell, Wifi, AlertTriangle, Droplets, X, Check,
  Thermometer, Wind, Users
} from "lucide-react";

export default function CompactHeader({ room, onAcknowledgeAlert }) {
  const [expandAlerts, setExpandAlerts] = useState(false);
  const activeAlerts = room.alerts?.filter(a => !a.acknowledged) || [];

  useEffect(() => {
    if (activeAlerts.length === 0) setExpandAlerts(false);
  }, [activeAlerts.length]);

  // Derive quick stats
  const mainAq = room.air_quality_sensors?.[0];
  const totalOccupants = room.occupancy_sensors?.reduce((sum, s) => sum + (s.person_count || 0), 0) || 0;
  const isOccupied = totalOccupants > 0;

  return (
    <div className="relative w-full overflow-hidden" data-testid="room-header">
      {/* Background */}
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url(https://images.pexels.com/photos/260689/pexels-photo-260689.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940)` }}
      />
      <div className="absolute inset-0 glass-dark" />

      {/* Content */}
      <div className="relative z-10 max-w-[1400px] mx-auto px-3 sm:px-4 lg:px-6 pt-5 pb-10">
        <div className="glass rounded-2xl p-4 sm:p-5">
          {/* Top Row: Name + Status */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-2.5 h-2.5 rounded-full bg-[#34C759] shadow-[0_0_6px_rgba(52,199,89,0.5)]" data-testid="room-status-indicator" />
              <h1 className="text-2xl sm:text-3xl font-bold text-[#1C1C1E] tracking-tight" style={{ fontFamily: 'Outfit, sans-serif' }}>
                {room.name}
              </h1>
              <Badge variant="secondary" className="bg-[#1C1C1E]/5 text-[#1C1C1E] border-0 text-[10px] font-medium px-2 py-0.5 rounded-full" data-testid="room-floor-badge">
                {room.floor}
              </Badge>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1.5 text-xs text-[#1C1C1E]/60">
                <Wifi className="w-3.5 h-3.5" strokeWidth={2} />
                <span className="font-medium hidden sm:inline" style={{ fontFamily: 'Manrope, sans-serif' }} data-testid="room-connection-status">Connected</span>
              </div>
              {activeAlerts.length > 0 && (
                <button
                  data-testid="alerts-toggle-button"
                  onClick={() => setExpandAlerts(!expandAlerts)}
                  className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FF3B30]/10 text-[#FF3B30] font-semibold text-xs hover:bg-[#FF3B30]/20 transition-colors"
                  style={{ fontFamily: 'Manrope, sans-serif' }}
                >
                  <Bell className="w-3.5 h-3.5" strokeWidth={2} />
                  {activeAlerts.length}
                </button>
              )}
            </div>
          </div>

          {/* Quick Stats Row */}
          <div className="flex flex-wrap gap-5 mt-3 pt-3 border-t border-black/5">
            {mainAq && (
              <>
                <QStat label="Temp" value={`${mainAq.temperature}°C`} />
                <QStat label="Humidity" value={`${mainAq.humidity}%`} />
                <QStat label="Air" value={mainAq.overall === 'good' ? 'Good' : 'Poor'} color={mainAq.overall === 'good' ? '#34C759' : '#FF3B30'} />
              </>
            )}
            <QStat label="Occupancy" value={isOccupied ? `${totalOccupants}` : 'Empty'} />
            <QStat label="Booking" value={room.booking?.status === 'checked_in' ? 'Checked In' : room.booking?.status || '--'} />
          </div>
        </div>

        {/* Alert Dropdown */}
        {expandAlerts && activeAlerts.length > 0 && (
          <div className="glass rounded-xl mt-2 p-3 space-y-2" data-testid="alerts-panel">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-bold text-[#1C1C1E]" style={{ fontFamily: 'Outfit, sans-serif' }}>Active Alerts</span>
              <button data-testid="close-alerts-button" onClick={() => setExpandAlerts(false)} className="p-0.5 rounded-full hover:bg-black/5 transition-colors">
                <X className="w-3.5 h-3.5 text-[#8E8E93]" />
              </button>
            </div>
            {activeAlerts.map((alert) => (
              <div key={alert.id} className={`flex items-center justify-between rounded-lg p-2.5 ${alert.type === 'critical' ? 'bg-[#FF3B30]/10' : 'bg-[#FFCC00]/10'}`} data-testid={`alert-item-${alert.id}`}>
                <div className="flex items-center gap-2">
                  <div className={alert.type === 'critical' ? 'text-[#FF3B30]' : 'text-[#FF9500]'}>
                    {alert.type === 'critical' ? <Droplets className="w-3.5 h-3.5" /> : <AlertTriangle className="w-3.5 h-3.5" />}
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-[#1C1C1E]" style={{ fontFamily: 'Manrope, sans-serif' }}>{alert.title}</p>
                    <p className="text-[10px] text-[#8E8E93]">{alert.message}</p>
                  </div>
                </div>
                <button data-testid={`acknowledge-alert-${alert.id}`} onClick={() => onAcknowledgeAlert(alert.id)} className="flex items-center gap-1 px-2 py-1 rounded-full bg-white/80 text-[10px] font-semibold text-[#1C1C1E] hover:bg-white transition-colors shadow-sm">
                  <Check className="w-2.5 h-2.5" />
                  Ack
                </button>
              </div>
            ))}
          </div>
        )}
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
