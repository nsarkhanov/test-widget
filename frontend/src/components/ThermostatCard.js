import { useState, useCallback } from "react";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import {
  Flame,
  Snowflake,
  Fan,
  Power,
  Battery,
  Thermometer
} from "lucide-react";

const MODES = [
  { id: "heating", label: "Heat", icon: Flame, color: "#FF9500" },
  { id: "cooling", label: "Cool", icon: Snowflake, color: "#007AFF" },
  { id: "fan", label: "Fan", icon: Fan, color: "#8E8E93" },
  { id: "off", label: "Off", icon: Power, color: "#8E8E93" },
];

export default function ThermostatCard({ thermostat, onUpdate }) {
  const [localTemp, setLocalTemp] = useState(thermostat.target_temp);
  const [isChanging, setIsChanging] = useState(false);

  const currentMode = MODES.find(m => m.id === thermostat.mode) || MODES[3];
  const modeColor = currentMode.color;
  const isHeating = thermostat.mode === 'heating';

  const handleTempCommit = useCallback((value) => {
    setIsChanging(false);
    onUpdate(thermostat.id, { target_temp: value[0] });
  }, [thermostat.id, onUpdate]);

  const handleTempChange = useCallback((value) => {
    setIsChanging(true);
    setLocalTemp(value[0]);
  }, []);

  const handleModeChange = useCallback((modeId) => {
    onUpdate(thermostat.id, { mode: modeId });
  }, [thermostat.id, onUpdate]);

  const handleAutoToggle = useCallback((checked) => {
    onUpdate(thermostat.id, { auto_mode: checked });
  }, [thermostat.id, onUpdate]);

  const displayTemp = isChanging ? localTemp : thermostat.target_temp;

  return (
    <div
      className="bg-white rounded-2xl border border-black/[0.04] p-6 hover:-translate-y-[1px] hover:shadow-lg transition-all duration-300"
      data-testid={`thermostat-card-${thermostat.id}`}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center"
            style={{ background: `${modeColor}15` }}
          >
            <Thermometer className="w-5 h-5" style={{ color: modeColor }} strokeWidth={2} />
          </div>
          <div>
            <h3 className="text-sm font-bold text-[#1C1C1E]" style={{ fontFamily: 'Outfit, sans-serif' }}>
              {thermostat.name}
            </h3>
            <p className="text-xs text-[#8E8E93]" style={{ fontFamily: 'Manrope, sans-serif' }}>
              Current: {thermostat.current_temp}°C
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 text-xs text-[#8E8E93]" data-testid={`thermostat-battery-${thermostat.id}`}>
          <Battery className="w-3.5 h-3.5" strokeWidth={2} />
          <span style={{ fontFamily: 'Manrope, sans-serif' }}>{thermostat.battery}%</span>
        </div>
      </div>

      {/* Temperature Display */}
      <div className="text-center mb-5">
        <div className="temp-display" data-testid={`thermostat-temp-display-${thermostat.id}`}>
          <span
            className="text-5xl font-bold tracking-tight"
            style={{ fontFamily: 'Outfit, sans-serif', color: modeColor }}
          >
            {displayTemp}
          </span>
          <span className="text-2xl font-light text-[#8E8E93] ml-1" style={{ fontFamily: 'Outfit, sans-serif' }}>°C</span>
        </div>
        <p className="text-xs text-[#8E8E93] mt-1 capitalize font-medium" style={{ fontFamily: 'Manrope, sans-serif' }}>
          Target · {thermostat.mode}
        </p>
      </div>

      {/* Temperature Slider */}
      <div className="px-2 mb-6" data-testid={`thermostat-slider-${thermostat.id}`}>
        <Slider
          value={[displayTemp]}
          onValueChange={handleTempChange}
          onValueCommit={handleTempCommit}
          min={15}
          max={30}
          step={0.5}
          className={`w-full ${isHeating ? 'slider-heating' : 'slider-cooling'}`}
        />
        <div className="flex justify-between mt-2 text-[10px] text-[#8E8E93] font-medium" style={{ fontFamily: 'Manrope, sans-serif' }}>
          <span>15°C</span>
          <span>30°C</span>
        </div>
      </div>

      {/* Mode Selector */}
      <div className="flex gap-2 mb-4" data-testid={`thermostat-mode-selector-${thermostat.id}`}>
        {MODES.map((mode) => {
          const Icon = mode.icon;
          const isActive = thermostat.mode === mode.id;
          return (
            <button
              key={mode.id}
              data-testid={`mode-toggle-${mode.id}-${thermostat.id}`}
              onClick={() => handleModeChange(mode.id)}
              className={`flex-1 flex flex-col items-center gap-1.5 py-2.5 rounded-xl text-xs font-semibold transition-all duration-200 ${
                isActive
                  ? 'text-white shadow-md'
                  : 'bg-[#F2F2F7] text-[#8E8E93] hover:bg-[#E5E5EA]'
              }`}
              style={{
                background: isActive ? mode.color : undefined,
                fontFamily: 'Manrope, sans-serif'
              }}
            >
              <Icon className="w-4 h-4" strokeWidth={2} />
              {mode.label}
            </button>
          );
        })}
      </div>

      {/* Auto/Manual Toggle */}
      <div className="flex items-center justify-between pt-4 border-t border-black/[0.04]" data-testid={`thermostat-auto-toggle-${thermostat.id}`}>
        <div>
          <p className="text-xs font-semibold text-[#1C1C1E]" style={{ fontFamily: 'Manrope, sans-serif' }}>Auto Mode</p>
          <p className="text-[10px] text-[#8E8E93]" style={{ fontFamily: 'Manrope, sans-serif' }}>Adjusts based on schedule & occupancy</p>
        </div>
        <Switch
          checked={thermostat.auto_mode}
          onCheckedChange={handleAutoToggle}
          data-testid={`auto-switch-${thermostat.id}`}
        />
      </div>
    </div>
  );
}
