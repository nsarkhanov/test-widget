import { useState, useCallback } from "react";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Flame, Power, Battery, Thermometer, Clock, Minus, Plus, RotateCcw } from "lucide-react";
import { formatDistanceToNow, parseISO } from "date-fns";

const MODES = [
  { id: "auto", label: "Auto", icon: RotateCcw, color: "#34C759" },
  { id: "heat", label: "Heat", icon: Flame, color: "#FF9500" },
  { id: "off", label: "Off", icon: Power, color: "#8E8E93" },
];

const PRESETS = [
  { id: "manual", label: "Manual" },
  { id: "eco", label: "Eco" },
  { id: "comfort", label: "Comfort" },
];

export default function ThermostatTile({ thermostat, onUpdate, compact }) {
  const [localTemp, setLocalTemp] = useState(thermostat.target_temp);
  const [changing, setChanging] = useState(false);
  const displayTemp = changing ? localTemp : thermostat.target_temp;

  const currentMode = MODES.find(m => m.id === thermostat.mode) || MODES[2];
  const modeColor = currentMode.color;
  const isOff = thermostat.mode === 'off';

  const commitTemp = useCallback((val) => {
    setChanging(false);
    onUpdate(thermostat.id, { target_temp: val });
  }, [thermostat.id, onUpdate]);

  const nudgeTemp = (delta) => {
    const newTemp = Math.min(30, Math.max(15, displayTemp + delta));
    setLocalTemp(newTemp);
    commitTemp(newTemp);
  };

  const lastSeen = (() => { try { return formatDistanceToNow(parseISO(thermostat.last_seen), { addSuffix: true }); } catch { return '--'; } })();

  // Arc calculation for the circular gauge
  const minT = 15, maxT = 30;
  const pct = Math.max(0, Math.min(1, (displayTemp - minT) / (maxT - minT)));
  const arcAngle = 40 + pct * 260; // from 40deg to 300deg

  return (
    <div
      className={`bg-white rounded-2xl border border-black/[0.04] p-4 hover:shadow-lg transition-all duration-300 ${compact ? '' : ''}`}
      data-testid={`thermostat-card-${thermostat.id}`}
    >
      {/* Header: Name + Battery + Model */}
      <div className="flex items-center justify-between mb-1">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: `${modeColor}15` }}>
            <Thermometer className="w-3.5 h-3.5" style={{ color: modeColor }} strokeWidth={2} />
          </div>
          <div>
            <h3 className="text-[11px] font-bold text-[#1C1C1E] leading-tight" style={{ fontFamily: 'Outfit, sans-serif' }}>{thermostat.name}</h3>
            <p className="text-[8px] text-[#8E8E93]" style={{ fontFamily: 'Manrope, sans-serif' }}>{thermostat.model}</p>
          </div>
        </div>
        <div className="flex flex-col items-end gap-0.5">
          <div className="flex items-center gap-1 text-[9px] text-[#8E8E93]" data-testid={`thermostat-battery-${thermostat.id}`}>
            <Battery className="w-3 h-3" strokeWidth={2} />{thermostat.battery}%
          </div>
          <div className="flex items-center gap-0.5 text-[8px] text-[#8E8E93]" data-testid={`thermostat-lastseen-${thermostat.id}`}>
            <Clock className="w-2.5 h-2.5" strokeWidth={2} />{lastSeen}
          </div>
        </div>
      </div>

      {/* Circular Gauge + Temp Display */}
      <div className="relative flex justify-center my-3">
        <svg viewBox="0 0 120 120" className="w-28 h-28">
          {/* Background arc */}
          <path
            d="M 20 95 A 50 50 0 1 1 100 95"
            fill="none"
            stroke="#E5E5EA"
            strokeWidth="8"
            strokeLinecap="round"
          />
          {/* Active arc */}
          {!isOff && (
            <path
              d="M 20 95 A 50 50 0 1 1 100 95"
              fill="none"
              stroke={modeColor}
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={`${pct * 270} 270`}
              className="transition-all duration-500"
              style={{ opacity: 0.8 }}
            />
          )}
        </svg>
        {/* Center Text */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-[9px] font-semibold capitalize" style={{ color: modeColor, fontFamily: 'Manrope, sans-serif' }}>
            {isOff ? 'Off' : thermostat.mode === 'heat' ? 'Heating' : 'Auto'}
          </span>
          <div className="flex items-baseline" data-testid={`thermostat-temp-display-${thermostat.id}`}>
            <span className="text-3xl font-bold tracking-tight" style={{ fontFamily: 'Outfit, sans-serif', color: isOff ? '#8E8E93' : '#1C1C1E' }}>
              {displayTemp}
            </span>
            <span className="text-xs text-[#8E8E93] ml-0.5" style={{ fontFamily: 'Outfit, sans-serif' }}>°C</span>
          </div>
          <span className="text-[8px] text-[#8E8E93]" style={{ fontFamily: 'Manrope, sans-serif' }}>
            Current: {thermostat.current_temp}°C
          </span>
        </div>
      </div>

      {/* +/- Buttons */}
      {!isOff && (
        <div className="flex justify-center gap-4 mb-3" data-testid={`thermostat-temp-controls-${thermostat.id}`}>
          <button
            onClick={() => nudgeTemp(-0.5)}
            className="w-8 h-8 rounded-full border border-black/10 flex items-center justify-center hover:bg-[#F2F2F7] transition-colors"
            data-testid={`temp-minus-${thermostat.id}`}
          >
            <Minus className="w-3.5 h-3.5 text-[#1C1C1E]" strokeWidth={2} />
          </button>
          <button
            onClick={() => nudgeTemp(0.5)}
            className="w-8 h-8 rounded-full border border-black/10 flex items-center justify-center hover:bg-[#F2F2F7] transition-colors"
            data-testid={`temp-plus-${thermostat.id}`}
          >
            <Plus className="w-3.5 h-3.5 text-[#1C1C1E]" strokeWidth={2} />
          </button>
        </div>
      )}

      {/* Mode Selector: Auto | Heat | Off */}
      <div className="flex gap-1 mb-2" data-testid={`thermostat-mode-selector-${thermostat.id}`}>
        {MODES.map((mode) => {
          const Icon = mode.icon;
          const isActive = thermostat.mode === mode.id;
          return (
            <button
              key={mode.id}
              data-testid={`mode-toggle-${mode.id}-${thermostat.id}`}
              onClick={() => onUpdate(thermostat.id, { mode: mode.id })}
              className={`flex-1 flex items-center justify-center gap-1 py-1.5 rounded-lg text-[9px] font-semibold transition-all duration-200 ${
                isActive ? 'text-white shadow-sm' : 'bg-[#F2F2F7] text-[#8E8E93] hover:bg-[#E5E5EA]'
              }`}
              style={{ background: isActive ? mode.color : undefined, fontFamily: 'Manrope, sans-serif' }}
            >
              <Icon className="w-3 h-3" strokeWidth={2} />
              {mode.label}
            </button>
          );
        })}
      </div>

      {/* Preset Selector: Manual | Eco | Comfort */}
      {!isOff && (
        <div className="flex gap-1" data-testid={`thermostat-preset-selector-${thermostat.id}`}>
          {PRESETS.map((preset) => {
            const isActive = thermostat.preset === preset.id;
            return (
              <button
                key={preset.id}
                data-testid={`preset-toggle-${preset.id}-${thermostat.id}`}
                onClick={() => onUpdate(thermostat.id, { preset: preset.id })}
                className={`flex-1 py-1 rounded-md text-[9px] font-semibold transition-all ${
                  isActive ? 'bg-[#1C1C1E] text-white' : 'bg-[#F2F2F7] text-[#8E8E93] hover:bg-[#E5E5EA]'
                }`}
                style={{ fontFamily: 'Manrope, sans-serif' }}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
