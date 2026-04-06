import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import {
  Settings, Thermometer, Droplets, Wind, Flame,
  DoorOpen, AlertTriangle, Volume2, Users, CalendarCheck,
  X, Check, Loader2, Minus, Plus
} from "lucide-react";

const DEVICE_LIMITS = {
  thermostats: { label: "Thermostats", max: 4, icon: Thermometer },
  windows: { label: "Windows", max: 4, icon: DoorOpen },
  air_quality: { label: "Air Quality", max: 2, icon: Wind },
  occupancy: { label: "Person Detect", max: 2, icon: Users },
  water_leak: { label: "Water Leak", max: 2, icon: Droplets },
  noise: { label: "Noise", max: 1, icon: Volume2 },
};

export default function CompactWidget({ room, config, onConfigChange, onClick, loading }) {
  const [showConfig, setShowConfig] = useState(false);
  const [localConfig, setLocalConfig] = useState(config || {});

  if (!room) return null;

  const mainAq = room.air_quality_sensors?.[0];
  const mainThermo = room.thermostats?.[0];
  const mainWindow = room.windows?.[0];
  const activeAlerts = room.alerts?.filter(a => !a.acknowledged) || [];
  const totalOcc = room.occupancy_sensors?.reduce((s, o) => s + (o.person_count || 0), 0) || 0;

  const handleApply = () => {
    onConfigChange(localConfig);
    setShowConfig(false);
  };

  const handleConfigOpen = (e) => {
    e.stopPropagation();
    setLocalConfig(config || {});
    setShowConfig(true);
  };

  return (
    <div className="relative" data-testid="compact-widget">
      {/* Config Modal - Fixed Overlay */}
      {showConfig && (
        <>
          <div className="fixed inset-0 z-40 bg-black/20" onClick={() => setShowConfig(false)} />
          <div className="fixed z-50 top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[360px] bg-white rounded-3xl border border-black/[0.06] shadow-2xl p-5 flex flex-col" data-testid="config-panel">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-[#1C1C1E]" style={{ fontFamily: 'Outfit, sans-serif' }}>Device Configuration</h3>
            <button onClick={() => setShowConfig(false)} className="p-1 rounded-full hover:bg-[#F2F2F7] transition-colors" data-testid="config-close-button">
              <X className="w-4 h-4 text-[#8E8E93]" />
            </button>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto">
            {Object.entries(DEVICE_LIMITS).map(([key, def]) => {
              const Icon = def.icon;
              const val = localConfig[key] ?? 0;
              return (
                <div key={key} className="flex items-center justify-between py-2 border-b border-black/[0.04] last:border-0">
                  <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-lg bg-[#F2F2F7] flex items-center justify-center">
                      <Icon className="w-3.5 h-3.5 text-[#8E8E93]" strokeWidth={2} />
                    </div>
                    <div>
                      <span className="text-xs font-semibold text-[#1C1C1E] block" style={{ fontFamily: 'Manrope, sans-serif' }}>{def.label}</span>
                      <span className="text-[9px] text-[#8E8E93]" style={{ fontFamily: 'Manrope, sans-serif' }}>max {def.max}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setLocalConfig(prev => ({ ...prev, [key]: Math.max(0, val - 1) }))}
                      disabled={val <= 0}
                      className="w-7 h-7 rounded-lg bg-[#F2F2F7] flex items-center justify-center hover:bg-[#E5E5EA] transition-colors disabled:opacity-30"
                      data-testid={`config-minus-${key}`}
                    >
                      <Minus className="w-3 h-3 text-[#1C1C1E]" strokeWidth={2.5} />
                    </button>
                    <span className="text-sm font-bold text-[#1C1C1E] w-5 text-center tabular-nums" style={{ fontFamily: 'Outfit, sans-serif' }} data-testid={`config-value-${key}`}>{val}</span>
                    <button
                      onClick={() => setLocalConfig(prev => ({ ...prev, [key]: Math.min(def.max, val + 1) }))}
                      disabled={val >= def.max}
                      className="w-7 h-7 rounded-lg bg-[#F2F2F7] flex items-center justify-center hover:bg-[#E5E5EA] transition-colors disabled:opacity-30"
                      data-testid={`config-plus-${key}`}
                    >
                      <Plus className="w-3 h-3 text-[#1C1C1E]" strokeWidth={2.5} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <button
            onClick={handleApply}
            disabled={loading}
            className="mt-4 w-full py-2.5 bg-[#1C1C1E] text-white rounded-xl text-xs font-bold hover:bg-black/80 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
            style={{ fontFamily: 'Manrope, sans-serif' }}
            data-testid="config-apply-button"
          >
            {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
            Apply Configuration
          </button>
          </div>
        </>
      )}

      {/* The Compact Widget */}
      <div
        className={`bg-white rounded-3xl border border-black/[0.06] shadow-lg p-5 cursor-pointer hover:shadow-xl hover:-translate-y-1 transition-all duration-300`}
        onClick={onClick}
        data-testid="widget-clickable"
      >
        {/* Header: Room Name + Alert Bell */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 rounded-full bg-[#34C759] shadow-[0_0_6px_rgba(52,199,89,0.4)]" />
            <h2 className="text-xl font-bold text-[#1C1C1E] tracking-tight" style={{ fontFamily: 'Outfit, sans-serif' }}>
              {room.name}
            </h2>
            <Badge variant="secondary" className="bg-[#F2F2F7] text-[#8E8E93] border-0 text-[10px] font-medium px-2 py-0.5 rounded-full">
              {room.floor}
            </Badge>
          </div>
          <div className="flex items-center gap-2">
            {/* Settings Gear */}
            <button
              onClick={handleConfigOpen}
              className="w-8 h-8 rounded-full bg-[#F2F2F7] flex items-center justify-center hover:bg-[#E5E5EA] transition-colors"
              data-testid="config-gear-button"
            >
              <Settings className="w-3.5 h-3.5 text-[#8E8E93]" strokeWidth={2} />
            </button>
            {/* Alert Bell */}
            {activeAlerts.length > 0 && (
              <div className="relative w-8 h-8 rounded-full bg-[#FFCC00]/15 flex items-center justify-center" data-testid="widget-alert-bell">
                <AlertTriangle className="w-4 h-4 text-[#FF9500]" strokeWidth={2} />
                <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-[#FF3B30] text-white text-[8px] font-bold flex items-center justify-center">
                  {activeAlerts.length}
                </span>
              </div>
            )}
          </div>
        </div>

        <div className="border-t border-black/[0.04] pt-3">
          {/* 3x3 Grid of Status Tiles */}
          <div className="grid grid-cols-3 gap-2.5">
            {/* Row 1: Temp, Humidity, Air Quality */}
            <MiniTile
              icon={<Thermometer className="w-4 h-4 text-[#FF3B30]" strokeWidth={1.5} />}
              label="TEMP"
              value={mainAq ? `${mainAq.temperature}°` : '--'}
              testId="widget-tile-temp"
            />
            <MiniTile
              icon={<Droplets className="w-4 h-4 text-[#007AFF]" strokeWidth={1.5} />}
              label="HUMID"
              value={mainAq ? `${mainAq.humidity}%` : '--'}
              testId="widget-tile-humid"
            />
            <MiniTile
              icon={<Wind className="w-4 h-4 text-[#34C759]" strokeWidth={1.5} />}
              label="AIR"
              value={mainAq ? (mainAq.overall === 'good' ? 'Good' : 'Poor') : '--'}
              testId="widget-tile-air"
            />
            {/* Row 2: Thermostat, Window, Check-in */}
            <MiniTile
              icon={<Flame className="w-4 h-4 text-[#FF9500]" strokeWidth={1.5} />}
              label="THERMO"
              value={mainThermo ? `${mainThermo.target_temp}° ${mainThermo.mode}` : '--'}
              highlight={mainThermo?.mode === 'heating' ? '#FF9500' : mainThermo?.mode === 'cooling' ? '#007AFF' : null}
              testId="widget-tile-thermo"
            />
            <MiniTile
              icon={<DoorOpen className="w-4 h-4 text-[#34C759]" strokeWidth={1.5} />}
              label="WINDOW"
              value={mainWindow ? (mainWindow.status === 'closed' ? 'Closed' : mainWindow.status === 'half_open' ? '1/2 Open' : 'Open') : '--'}
              highlight={mainWindow?.status !== 'closed' ? '#FFCC00' : null}
              testId="widget-tile-window"
            />
            <MiniTile
              icon={<CalendarCheck className="w-4 h-4 text-[#8E8E93]" strokeWidth={1.5} />}
              label="CHECK"
              value={room.booking?.status === 'checked_in' ? 'In' : '--'}
              testId="widget-tile-check"
            />
            {/* Row 3: Water, Noise, Booked */}
            <MiniTile
              icon={<Droplets className="w-4 h-4 text-[#8E8E93]" strokeWidth={1.5} />}
              label="WATER"
              value={room.water_leak_sensors?.some(w => w.status === 'leak_detected') ? 'Leak!' : 'Safe'}
              highlight={room.water_leak_sensors?.some(w => w.status === 'leak_detected') ? '#FF3B30' : null}
              testId="widget-tile-water"
            />
            <MiniTile
              icon={<Volume2 className="w-4 h-4 text-[#8E8E93]" strokeWidth={1.5} />}
              label="NOISE"
              value={room.noise_sensor ? `${room.noise_sensor.level_db}dB` : '--'}
              testId="widget-tile-noise"
            />
            <MiniTile
              icon={<Users className="w-4 h-4 text-[#8E8E93]" strokeWidth={1.5} />}
              label="OCCUPANCY"
              value={totalOcc > 0 ? `${totalOcc}` : '--'}
              testId="widget-tile-occupancy"
            />
          </div>
        </div>

        {/* Loading overlay */}
        {loading && (
          <div className="absolute inset-0 bg-white/60 rounded-3xl flex items-center justify-center z-10">
            <Loader2 className="w-6 h-6 text-[#8E8E93] animate-spin" />
          </div>
        )}
      </div>
    </div>
  );
}

function MiniTile({ icon, label, value, highlight, testId }) {
  return (
    <div
      className={`rounded-xl p-3 flex flex-col items-center gap-1.5 transition-all duration-200 ${
        highlight ? '' : 'bg-[#F2F2F7]'
      }`}
      style={highlight ? { background: `${highlight}10` } : {}}
      data-testid={testId}
    >
      {icon}
      <span className="text-[9px] uppercase tracking-[0.1em] font-bold text-[#8E8E93]" style={{ fontFamily: 'Manrope, sans-serif' }}>
        {label}
      </span>
      <span
        className="text-sm font-bold leading-tight text-center"
        style={{ fontFamily: 'Outfit, sans-serif', color: highlight || '#1C1C1E' }}
      >
        {value}
      </span>
    </div>
  );
}
