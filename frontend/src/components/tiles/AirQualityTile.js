import { Wind, Thermometer, Droplets, Activity, Sun, Gauge, Clock } from "lucide-react";
import { formatDistanceToNow, parseISO } from "date-fns";

export default function AirQualityTile({ sensor, compact }) {
  const isGood = sensor.overall === 'good';
  const lastSeen = (() => { try { return formatDistanceToNow(parseISO(sensor.last_seen), { addSuffix: true }); } catch { return '--'; } })();

  return (
    <div className="bg-white rounded-2xl border border-black/[0.04] p-3 hover:shadow-lg transition-all duration-300" data-testid={`air-quality-card-${sensor.id}`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <div className={`w-7 h-7 rounded-lg flex items-center justify-center ${isGood ? 'bg-[#34C759]/10' : 'bg-[#FF3B30]/10'}`}>
            <Wind className={`w-3.5 h-3.5 ${isGood ? 'text-[#34C759]' : 'text-[#FF3B30]'}`} strokeWidth={2} />
          </div>
          <div>
            <h3 className="text-[10px] font-bold text-[#1C1C1E]" style={{ fontFamily: 'Outfit, sans-serif' }}>{sensor.name}</h3>
            <p className="text-[8px] text-[#8E8E93]">{sensor.model}</p>
          </div>
        </div>
        <div className="flex flex-col items-end gap-0.5">
          <div className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${isGood ? 'bg-[#34C759]/10 text-[#34C759]' : 'bg-[#FF3B30]/10 text-[#FF3B30]'}`} data-testid={`air-quality-overall-${sensor.id}`}>
            {isGood ? 'Good' : 'Poor'}
          </div>
          <span className="flex items-center gap-0.5 text-[7px] text-[#8E8E93]"><Clock className="w-2 h-2" strokeWidth={2} />{lastSeen}</span>
        </div>
      </div>

      {/* Primary Metrics */}
      <div className="grid grid-cols-3 gap-1.5 mb-2">
        <MiniMetric icon={<Thermometer className="w-2.5 h-2.5 text-[#FF9500]" strokeWidth={2} />} label="Temp" value={`${sensor.temperature}°`} testId={`aq-temp-${sensor.id}`} />
        <MiniMetric icon={<Droplets className="w-2.5 h-2.5 text-[#007AFF]" strokeWidth={2} />} label="Humid" value={`${sensor.humidity}%`} testId={`aq-humid-${sensor.id}`} />
        <MiniMetric icon={<Activity className="w-2.5 h-2.5 text-[#34C759]" strokeWidth={2} />} label="CO2" value={`${sensor.co2}`} unit={sensor.co2_unit} testId={`aq-co2-${sensor.id}`} />
      </div>

      {/* Secondary */}
      <div className="grid grid-cols-2 gap-1.5">
        <BarMetric label="TVOC" value={sensor.tvoc} unit={sensor.tvoc_unit} pct={Math.min((sensor.tvoc / 1.0) * 100, 100)} color="#007AFF" testId={`aq-tvoc-${sensor.id}`} />
        <BarMetric label="PM2.5" value={sensor.pm25} unit={sensor.pm25_unit} pct={Math.min((sensor.pm25 / 50) * 100, 100)} color="#34C759" testId={`aq-pm25-${sensor.id}`} />
        <SmallMetric icon={<Sun className="w-2.5 h-2.5 text-[#FFCC00]" strokeWidth={2} />} label="Light" value={sensor.light} unit={sensor.light_unit} testId={`aq-light-${sensor.id}`} />
        <SmallMetric icon={<Gauge className="w-2.5 h-2.5 text-[#8E8E93]" strokeWidth={2} />} label="Pressure" value={sensor.barometric_pressure} unit={sensor.pressure_unit} testId={`aq-pressure-${sensor.id}`} />
      </div>
    </div>
  );
}

function MiniMetric({ icon, label, value, unit, testId }) {
  return (
    <div className="bg-[#F2F2F7] rounded-md p-1.5 text-center" data-testid={testId}>
      <div className="flex justify-center mb-0.5">{icon}</div>
      <p className="text-[7px] uppercase tracking-[0.1em] text-[#8E8E93] font-semibold">{label}</p>
      <p className="text-xs font-bold text-[#1C1C1E]" style={{ fontFamily: 'Outfit, sans-serif' }}>
        {value}{unit && <span className="text-[7px] text-[#8E8E93] ml-0.5 font-normal">{unit}</span>}
      </p>
    </div>
  );
}

function BarMetric({ label, value, unit, pct, color, testId }) {
  return (
    <div className="bg-[#F2F2F7] rounded-md p-1.5" data-testid={testId}>
      <div className="flex items-center justify-between mb-1">
        <span className="text-[7px] uppercase tracking-[0.1em] text-[#8E8E93] font-semibold">{label}</span>
        <span className="text-[9px] font-bold text-[#1C1C1E]" style={{ fontFamily: 'Outfit, sans-serif' }}>
          {value} <span className="text-[7px] text-[#8E8E93] font-normal">{unit}</span>
        </span>
      </div>
      <div className="h-1 w-full rounded-full bg-black/5 overflow-hidden">
        <div className="h-full rounded-full transition-all duration-500" style={{ width: `${pct}%`, background: color }} />
      </div>
    </div>
  );
}

function SmallMetric({ icon, label, value, unit, testId }) {
  return (
    <div className="bg-[#F2F2F7] rounded-md p-1.5 flex items-center gap-1.5" data-testid={testId}>
      <div className="w-5 h-5 rounded bg-white flex items-center justify-center shadow-sm flex-shrink-0">{icon}</div>
      <div>
        <p className="text-[7px] uppercase tracking-[0.1em] text-[#8E8E93] font-semibold">{label}</p>
        <p className="text-[9px] font-bold text-[#1C1C1E]" style={{ fontFamily: 'Outfit, sans-serif' }}>
          {value} <span className="text-[7px] text-[#8E8E93] font-normal">{unit}</span>
        </p>
      </div>
    </div>
  );
}
