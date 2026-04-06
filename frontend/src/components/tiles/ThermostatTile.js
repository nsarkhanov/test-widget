import { useState, useCallback } from "react";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Flame, Snowflake, Fan, Power, Battery, Thermometer } from "lucide-react";

const MODES = [
  { id: "heating", label: "Heat", icon: Flame, color: "#FF9500" },
  { id: "cooling", label: "Cool", icon: Snowflake, color: "#007AFF" },
  { id: "fan", label: "Fan", icon: Fan, color: "#8E8E93" },
  { id: "off", label: "Off", icon: Power, color: "#8E8E93" },
];

export default function ThermostatTile({ thermostat, onUpdate, compact }) {
  const [localTemp, setLocalTemp] = useState(thermostat.target_temp);
  const [isChanging, setIsChanging] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const currentMode = MODES.find(m => m.id === thermostat.mode) || MODES[3];
  const modeColor = currentMode.color;
  const isHeating = thermostat.mode === 'heating';
  const displayTemp = isChanging ? localTemp : thermostat.target_temp;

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

  return (
    <div
      className="bg-white rounded-2xl border border-black/[0.04] p-4 hover:-translate-y-[1px] hover:shadow-lg transition-all duration-300 cursor-pointer"
      data-testid={`thermostat-card-${thermostat.id}`}
      onClick={() => setExpanded(!expanded)}
    >
      {/* Header Row */}
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: `${modeColor}15` }}>
            <Thermometer className="w-4 h-4" style={{ color: modeColor }} strokeWidth={2} />
          </div>
          <div>
            <h3 className="text-xs font-bold text-[#1C1C1E] leading-tight" style={{ fontFamily: 'Outfit, sans-serif' }}>{thermostat.name}</h3>
            <p className="text-[10px] text-[#8E8E93]" style={{ fontFamily: 'Manrope, sans-serif' }}>Current: {thermostat.current_temp}°C</p>
          </div>
        </div>
        <div className="flex items-center gap-1 text-[10px] text-[#8E8E93]" data-testid={`thermostat-battery-${thermostat.id}`}>
          <Battery className="w-3 h-3" strokeWidth={2} />
          {thermostat.battery}%
        </div>
      </div>

      {/* Temperature Display */}
      <div className="text-center my-3" data-testid={`thermostat-temp-display-${thermostat.id}`}>
        <span className="text-4xl font-bold tracking-tight" style={{ fontFamily: 'Outfit, sans-serif', color: modeColor }}>
          {displayTemp}
        </span>
        <span className="text-lg font-light text-[#8E8E93] ml-0.5" style={{ fontFamily: 'Outfit, sans-serif' }}>°C</span>
        <p className="text-[10px] text-[#8E8E93] mt-0.5 capitalize font-medium" style={{ fontFamily: 'Manrope, sans-serif' }}>
          Target · {thermostat.mode}
        </p>
      </div>

      {/* Slider */}
      <div className="px-1 mb-3" data-testid={`thermostat-slider-${thermostat.id}`} onClick={(e) => e.stopPropagation()}>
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

      {/* Mode Buttons */}
      <div className="flex gap-1.5 mb-3" data-testid={`thermostat-mode-selector-${thermostat.id}`} onClick={(e) => e.stopPropagation()}>
        {MODES.map((mode) => {
          const Icon = mode.icon;
          const isActive = thermostat.mode === mode.id;
          return (
            <button
              key={mode.id}
              data-testid={`mode-toggle-${mode.id}-${thermostat.id}`}
              onClick={() => handleModeChange(mode.id)}
              className={`flex-1 flex flex-col items-center gap-1 py-1.5 rounded-lg text-[10px] font-semibold transition-all duration-200 ${
                isActive ? 'text-white shadow-sm' : 'bg-[#F2F2F7] text-[#8E8E93] hover:bg-[#E5E5EA]'
              }`}
              style={{ background: isActive ? mode.color : undefined, fontFamily: 'Manrope, sans-serif' }}
            >
              <Icon className="w-3.5 h-3.5" strokeWidth={2} />
              {mode.label}
            </button>
          );
        })}
      </div>

      {/* Auto Toggle */}
      <div className="flex items-center justify-between pt-2 border-t border-black/[0.04]" onClick={(e) => e.stopPropagation()} data-testid={`thermostat-auto-toggle-${thermostat.id}`}>
        <span className="text-[10px] font-semibold text-[#1C1C1E]" style={{ fontFamily: 'Manrope, sans-serif' }}>Auto</span>
        <Switch checked={thermostat.auto_mode} onCheckedChange={handleAutoToggle} data-testid={`auto-switch-${thermostat.id}`} />
      </div>
    </div>
  );
}
