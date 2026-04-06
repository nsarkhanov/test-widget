import { useState, useCallback, useRef, useEffect } from "react";
import { Slider } from "@/components/ui/slider";
import { Battery, Thermometer, Clock, ChevronDown, Flame, Power, RotateCcw, Leaf, Armchair, Hand } from "lucide-react";
import { formatDistanceToNow, parseISO } from "date-fns";

const MODES = [
  { id: "auto", label: "Auto", icon: RotateCcw, color: "#34C759" },
  { id: "heat", label: "Heat", icon: Flame, color: "#FF9500" },
  { id: "off", label: "Off", icon: Power, color: "#8E8E93" },
];

const PRESETS = [
  { id: "eco", label: "Eco", icon: Leaf, color: "#007AFF" },
  { id: "comfort", label: "Comfort", icon: Armchair, color: "#FF9500" },
  { id: "manual", label: "Manual", icon: Hand, color: "#8E8E93" },
];

function CompactDropdown({ label, options, value, onChange, testId }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const current = options.find(o => o.id === value) || options[0];
  const Icon = current.icon;

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <div className="relative flex-1" ref={ref}>
      <p className="text-[8px] uppercase tracking-[0.12em] text-[#8E8E93] font-bold mb-1" style={{ fontFamily: 'Manrope, sans-serif' }}>{label}</p>
      <button
        data-testid={testId}
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#F2F2F7] hover:bg-[#E5E5EA] transition-colors border border-black/[0.04]"
      >
        <div className="flex items-center gap-1.5">
          <Icon className="w-3 h-3" style={{ color: current.color }} strokeWidth={2} />
          <span className="text-[10px] font-semibold text-[#1C1C1E]" style={{ fontFamily: 'Manrope, sans-serif' }}>{current.label}</span>
        </div>
        <ChevronDown className={`w-3 h-3 text-[#8E8E93] transition-transform ${open ? 'rotate-180' : ''}`} strokeWidth={2} />
      </button>
      {open && (
        <div className="absolute z-20 top-full left-0 right-0 mt-1 bg-white rounded-lg shadow-lg border border-black/[0.06] overflow-hidden" data-testid={`${testId}-menu`}>
          {options.map((opt) => {
            const OptIcon = opt.icon;
            const isActive = value === opt.id;
            return (
              <button
                key={opt.id}
                data-testid={`${testId}-option-${opt.id}`}
                onClick={() => { onChange(opt.id); setOpen(false); }}
                className={`w-full flex items-center gap-2 px-2.5 py-2 text-left hover:bg-[#F2F2F7] transition-colors ${isActive ? 'bg-[#F2F2F7]' : ''}`}
              >
                <OptIcon className="w-3 h-3" style={{ color: opt.color }} strokeWidth={2} />
                <span className={`text-[10px] font-semibold ${isActive ? 'text-[#1C1C1E]' : 'text-[#8E8E93]'}`} style={{ fontFamily: 'Manrope, sans-serif' }}>{opt.label}</span>
                {isActive && <div className="ml-auto w-1.5 h-1.5 rounded-full" style={{ background: opt.color }} />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function ThermostatTile({ thermostat, onUpdate, compact }) {
  const [localTemp, setLocalTemp] = useState(thermostat.target_temp);
  const [changing, setChanging] = useState(false);
  const displayTemp = changing ? localTemp : thermostat.target_temp;

  const currentMode = MODES.find(m => m.id === thermostat.mode) || MODES[2];
  const modeColor = currentMode.color;
  const isOff = thermostat.mode === 'off';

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
      {/* Header */}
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
          <span className="text-4xl font-bold tracking-tight" style={{ fontFamily: 'Outfit, sans-serif', color: isOff ? '#8E8E93' : modeColor }}>
            {displayTemp}
          </span>
          <span className="text-lg font-light text-[#8E8E93] ml-0.5" style={{ fontFamily: 'Outfit, sans-serif' }}>°C</span>
        </div>
        <p className="text-[10px] text-[#8E8E93] mt-0.5 font-medium" style={{ fontFamily: 'Manrope, sans-serif' }}>
          Target · Current: {thermostat.current_temp}°C
        </p>
      </div>

      {/* Slider */}
      {!isOff && (
        <div className="px-1 mb-4" data-testid={`thermostat-slider-${thermostat.id}`}>
          <Slider
            value={[displayTemp]}
            onValueChange={handleTempChange}
            onValueCommit={handleTempCommit}
            min={15}
            max={30}
            step={0.5}
            className="w-full slider-heating"
          />
          <div className="flex justify-between mt-1 text-[9px] text-[#8E8E93] font-medium" style={{ fontFamily: 'Manrope, sans-serif' }}>
            <span>15°</span><span>30°</span>
          </div>
        </div>
      )}

      {/* Mode + Preset Dropdowns - side by side */}
      <div className="flex gap-2" data-testid={`thermostat-controls-${thermostat.id}`}>
        <CompactDropdown
          label="Mode"
          options={MODES}
          value={thermostat.mode}
          onChange={(mode) => onUpdate(thermostat.id, { mode })}
          testId={`mode-dropdown-${thermostat.id}`}
        />
        <CompactDropdown
          label="Preset"
          options={PRESETS}
          value={thermostat.preset || 'manual'}
          onChange={(preset) => onUpdate(thermostat.id, { preset })}
          testId={`preset-dropdown-${thermostat.id}`}
        />
      </div>
    </div>
  );
}
