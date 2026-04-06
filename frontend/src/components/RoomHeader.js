import { useState, useEffect } from "react";
import { Badge } from "@/components/ui/badge";
import {
  Bell,
  Wifi,
  AlertTriangle,
  Droplets,
  X,
  Check
} from "lucide-react";

export default function RoomHeader({ room, onAcknowledgeAlert }) {
  const [expandAlerts, setExpandAlerts] = useState(false);
  const activeAlerts = room.alerts?.filter(a => !a.acknowledged) || [];

  useEffect(() => {
    if (activeAlerts.length === 0) setExpandAlerts(false);
  }, [activeAlerts.length]);

  return (
    <div className="relative w-full overflow-hidden" data-testid="room-header">
      {/* Background Image */}
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{
          backgroundImage: `url(https://images.pexels.com/photos/260689/pexels-photo-260689.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940)`,
        }}
      />
      <div className="absolute inset-0 glass-dark" />

      {/* Content */}
      <div className="relative z-10 max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-14">
        {/* Glass Card */}
        <div className="glass rounded-3xl p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            {/* Left: Room Info */}
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 rounded-full bg-[#34C759] shadow-[0_0_8px_rgba(52,199,89,0.5)]" data-testid="room-status-indicator" />
                <h1 className="text-3xl sm:text-4xl font-bold text-[#1C1C1E] tracking-tight" style={{ fontFamily: 'Outfit, sans-serif' }}>
                  {room.name}
                </h1>
              </div>
              <Badge
                variant="secondary"
                className="bg-[#1C1C1E]/5 text-[#1C1C1E] border-0 text-xs font-medium px-3 py-1 rounded-full"
                data-testid="room-floor-badge"
              >
                {room.floor}
              </Badge>
            </div>

            {/* Right: Status + Alerts */}
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 text-sm text-[#1C1C1E]/70">
                <Wifi className="w-4 h-4" strokeWidth={2} />
                <span className="font-medium" style={{ fontFamily: 'Manrope, sans-serif' }} data-testid="room-connection-status">Connected</span>
              </div>

              {activeAlerts.length > 0 && (
                <button
                  data-testid="alerts-toggle-button"
                  onClick={() => setExpandAlerts(!expandAlerts)}
                  className="relative flex items-center gap-2 px-4 py-2 rounded-full bg-[#FF3B30]/10 text-[#FF3B30] font-semibold text-sm hover:bg-[#FF3B30]/20 transition-colors"
                  style={{ fontFamily: 'Manrope, sans-serif' }}
                >
                  <Bell className="w-4 h-4" strokeWidth={2} />
                  <span>{activeAlerts.length} Alert{activeAlerts.length > 1 ? 's' : ''}</span>
                </button>
              )}
            </div>
          </div>

          {/* Quick Stats Row */}
          <div className="flex flex-wrap gap-6 mt-5 pt-5 border-t border-black/5">
            <QuickStat label="Temperature" value={`${room.air_quality.temperature}°C`} testId="quick-stat-temp" />
            <QuickStat label="Humidity" value={`${room.air_quality.humidity}%`} testId="quick-stat-humidity" />
            <QuickStat label="Air Quality" value={room.air_quality.overall === 'good' ? 'Good' : 'Poor'} testId="quick-stat-air" color={room.air_quality.overall === 'good' ? '#34C759' : '#FF3B30'} />
            <QuickStat label="Occupancy" value={room.occupancy.status === 'occupied' ? `${room.occupancy.person_count} persons` : 'Empty'} testId="quick-stat-occupancy" />
            <QuickStat label="Booking" value={room.booking.status === 'checked_in' ? 'Checked In' : room.booking.status} testId="quick-stat-booking" />
          </div>
        </div>

        {/* Expanded Alerts Panel */}
        {expandAlerts && activeAlerts.length > 0 && (
          <div className="glass rounded-2xl mt-3 p-4 space-y-3" data-testid="alerts-panel">
            <div className="flex items-center justify-between mb-1">
              <h3 className="text-sm font-bold text-[#1C1C1E]" style={{ fontFamily: 'Outfit, sans-serif' }}>Active Alerts</h3>
              <button
                data-testid="close-alerts-button"
                onClick={() => setExpandAlerts(false)}
                className="p-1 rounded-full hover:bg-black/5 transition-colors"
              >
                <X className="w-4 h-4 text-[#8E8E93]" />
              </button>
            </div>
            {activeAlerts.map((alert) => (
              <AlertItem key={alert.id} alert={alert} onAcknowledge={onAcknowledgeAlert} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function QuickStat({ label, value, testId, color }) {
  return (
    <div className="flex flex-col" data-testid={testId}>
      <span className="text-[10px] uppercase tracking-[0.15em] text-[#8E8E93] font-semibold" style={{ fontFamily: 'Manrope, sans-serif' }}>
        {label}
      </span>
      <span
        className="text-sm font-bold mt-0.5"
        style={{ fontFamily: 'Outfit, sans-serif', color: color || '#1C1C1E' }}
      >
        {value}
      </span>
    </div>
  );
}

function AlertItem({ alert, onAcknowledge }) {
  const icon = alert.type === 'critical' ? <Droplets className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />;
  const bgColor = alert.type === 'critical' ? 'bg-[#FF3B30]/10' : 'bg-[#FFCC00]/10';
  const textColor = alert.type === 'critical' ? 'text-[#FF3B30]' : 'text-[#FF9500]';

  return (
    <div
      className={`flex items-center justify-between ${bgColor} rounded-xl p-3`}
      data-testid={`alert-item-${alert.id}`}
    >
      <div className="flex items-center gap-3">
        <div className={`${textColor}`}>{icon}</div>
        <div>
          <p className="text-sm font-semibold text-[#1C1C1E]" style={{ fontFamily: 'Manrope, sans-serif' }}>{alert.title}</p>
          <p className="text-xs text-[#8E8E93]">{alert.message}</p>
        </div>
      </div>
      <button
        data-testid={`acknowledge-alert-${alert.id}`}
        onClick={() => onAcknowledge(alert.id)}
        className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-white/80 text-xs font-semibold text-[#1C1C1E] hover:bg-white transition-colors shadow-sm"
        style={{ fontFamily: 'Manrope, sans-serif' }}
      >
        <Check className="w-3 h-3" />
        Ack
      </button>
    </div>
  );
}
