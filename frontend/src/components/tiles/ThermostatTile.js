import { useState, useCallback } from "react";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Flame, Power, Battery, Thermometer, Clock, Leaf, RotateCcw } from "lucide-react";
import { formatDistanceToNow, parseISO } from "date-fns";

const MODES = [
  { id: "auto", label: "Auto", icon: RotateCcw, color: "#34C759" },
  { id: "heat", label: "Heat", icon: Flame, color: "#FF9500" },
  { id: "eco", label: "Eco", icon: Leaf, color: "#007AFF" },
  { id: "off", label: "Off", icon: Power, color: "#8E8E93" },
];

export default function ThermostatTile({ thermostat, onUpdate, compact }) {
  const [localTemp, setLocalTemp] = useState(thermostat.target_temp);
  const [changing, setChanging] = useState(false);
  const displayTemp = changing ? localTemp : thermostat.target_temp;

  const currentMode = MODES.find(m => m.id === thermostat.mode) || MODES[3];
  const modeColor = currentMode.color;
  const isOff = thermostat.mode === 'off';
  const isHeating = thermostat.mode === 'heat' || thermostat.mode === 'auto';

  const handleTempCommit = useCallback((value) => {
    setChanging(false);
    onUpdate(thermostat.id, { target_temp: value[0] });
  }, [thermostat.id, onUpdate]);

  const handleTempChange = useCallback((value) => {
    setChanging(true);
    setLocalTemp(value[0]);
  }, []);

  const lastSeen = (() => { try { return formatDistanceToNow(parseISO(thermostat.last_seen), { addSuffix: true }); } catch { return '--'; } })();

  return (
    <div
      className="bg-white rounded-2xl border border-black/[0.04] p-4 hover:-translate-y-[1px] hover:shadow-lg transition-all duration-300"
      data-testid={`thermostat-card-${thermostat.id}`}
    >
      {/* Header: Name + Model + Battery + Last Seen */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: `${modeColor}15` }}>
            <Thermometer className="w-4 h-4" style={{ color: modeColor }} strokeWidth={2} />
          </div>
          <div>
            <h3 className="text-xs font-bold text-[#1C1C1E] leading-tight" style={{ fontFamily: 'Outfit, sans-serif' }}>{thermostat.name}</h3>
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

      {/* Temperature Display */}
      <div className="text-center mb-3">
        <div data-testid={`thermostat-temp-display-${thermostat.id}`}>
          <span
            className="text-4xl font-bold tracking-tight"
            style={{ fontFamily: 'Outfit, sans-serif', color: isOff ? '#8E8E93' : modeColor }}
          >
            {displayTemp}
          </span>
          <span className="text-lg font-light text-[#8E8E93] ml-0.5" style={{ fontFamily: 'Outfit, sans-serif' }}>°C</span>
        </div>
        <p className="text-[10px] text-[#8E8E93] mt-0.5 capitalize font-medium" style={{ fontFamily: 'Manrope, sans-serif' }}>
          Target · Current: {thermostat.current_temp}°C
        </p>
      </div>

      {/* Temperature Slider */}
      {!isOff && (
        <div className="px-1 mb-4" data-testid={`thermostat-slider-${thermostat.id}`}>
          <Slider
            value={[displayTemp]}
            onValueChange={handleTempChange}
            onValueCommit={handleTempCommit}
            min={15}
            max={30}
            step={0.5}
            className={`w-full ${isHeating ? 'slider-heating' : 'slider-cooling'}`}
          />
          <div className="flex justify-between mt-1 text-[9px] text-[#8E8E93] font-medium" style={{ fontFamily: 'Manrope, sans-serif' }}>
            <span>15°</span><span>30°</span>
          </div>
        </div>
      )}

      {/* Mode Selector: Auto | Heat | Eco | Off */}
      <div className="flex gap-1.5" data-testid={`thermostat-mode-selector-${thermostat.id}`}>
        {MODES.map((mode) => {
          const Icon = mode.icon;
          const isActive = thermostat.mode === mode.id;
          return (
            <button
              key={mode.id}
              data-testid={`mode-toggle-${mode.id}-${thermostat.id}`}
              onClick={() => onUpdate(thermostat.id, { mode: mode.id })}
              className={`flex-1 flex flex-col items-center gap-1 py-2 rounded-xl text-[10px] font-semibold transition-all duration-200 ${
                isActive ? 'text-white shadow-md' : 'bg-[#F2F2F7] text-[#8E8E93] hover:bg-[#E5E5EA]'
              }`}
              style={{ background: isActive ? mode.color : undefined, fontFamily: 'Manrope, sans-serif' }}
            >
              <Icon className="w-3.5 h-3.5" strokeWidth={2} />
              {mode.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
