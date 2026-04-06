import { Progress } from "@/components/ui/progress";
import {
  Wind,
  Thermometer,
  Droplets,
  Sun,
  Gauge,
  Activity
} from "lucide-react";

export default function AirQualityCard({ airQuality }) {
  const isGood = airQuality.overall === 'good';

  return (
    <div
      className="bg-white rounded-2xl border border-black/[0.04] p-6 hover:-translate-y-[1px] hover:shadow-lg transition-all duration-300"
      data-testid="air-quality-card"
    >
      {/* Header Row */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${isGood ? 'bg-[#34C759]/10' : 'bg-[#FF3B30]/10'}`}>
            <Wind className={`w-5 h-5 ${isGood ? 'text-[#34C759]' : 'text-[#FF3B30]'}`} strokeWidth={2} />
          </div>
          <div>
            <h3 className="text-sm font-bold text-[#1C1C1E]" style={{ fontFamily: 'Outfit, sans-serif' }}>Air Quality</h3>
            <p className="text-xs text-[#8E8E93]" style={{ fontFamily: 'Manrope, sans-serif' }}>{airQuality.device}</p>
          </div>
        </div>
        <div
          className={`px-4 py-1.5 rounded-full text-xs font-bold ${isGood ? 'bg-[#34C759]/10 text-[#34C759]' : 'bg-[#FF3B30]/10 text-[#FF3B30]'}`}
          style={{ fontFamily: 'Manrope, sans-serif' }}
          data-testid="air-quality-overall"
        >
          {isGood ? 'Good' : 'Poor'}
        </div>
      </div>

      {/* Primary Metrics */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <PrimaryMetric
          icon={<Thermometer className="w-4 h-4 text-[#FF9500]" strokeWidth={2} />}
          label="Temp"
          value={`${airQuality.temperature}°`}
          testId="aq-temperature"
        />
        <PrimaryMetric
          icon={<Droplets className="w-4 h-4 text-[#007AFF]" strokeWidth={2} />}
          label="Humidity"
          value={`${airQuality.humidity}%`}
          testId="aq-humidity"
        />
        <PrimaryMetric
          icon={<Activity className="w-4 h-4 text-[#34C759]" strokeWidth={2} />}
          label="CO2"
          value={`${airQuality.co2}`}
          unit={airQuality.co2_unit}
          testId="aq-co2"
        />
      </div>

      {/* Secondary Metrics - Bento Grid */}
      <div className="grid grid-cols-2 gap-3">
        <MetricBar
          label="TVOC"
          value={airQuality.tvoc}
          unit={airQuality.tvoc_unit}
          progress={Math.min((airQuality.tvoc / 1.0) * 100, 100)}
          color="#007AFF"
          testId="aq-tvoc"
        />
        <MetricBar
          label="PM2.5"
          value={airQuality.pm25}
          unit={airQuality.pm25_unit}
          progress={Math.min((airQuality.pm25 / 50) * 100, 100)}
          color="#34C759"
          testId="aq-pm25"
        />
        <MetricReadout
          icon={<Sun className="w-3.5 h-3.5 text-[#FFCC00]" strokeWidth={2} />}
          label="Light"
          value={`${airQuality.light}`}
          unit={airQuality.light_unit}
          testId="aq-light"
        />
        <MetricReadout
          icon={<Gauge className="w-3.5 h-3.5 text-[#8E8E93]" strokeWidth={2} />}
          label="Pressure"
          value={`${airQuality.barometric_pressure}`}
          unit={airQuality.pressure_unit}
          testId="aq-pressure"
        />
      </div>
    </div>
  );
}

function PrimaryMetric({ icon, label, value, unit, testId }) {
  return (
    <div className="bg-[#F2F2F7] rounded-xl p-3 text-center" data-testid={testId}>
      <div className="flex justify-center mb-1.5">{icon}</div>
      <p className="text-[10px] uppercase tracking-[0.15em] text-[#8E8E93] font-semibold mb-1" style={{ fontFamily: 'Manrope, sans-serif' }}>{label}</p>
      <p className="text-lg font-bold text-[#1C1C1E]" style={{ fontFamily: 'Outfit, sans-serif' }}>
        {value}
        {unit && <span className="text-[10px] text-[#8E8E93] ml-0.5 font-normal">{unit}</span>}
      </p>
    </div>
  );
}

function MetricBar({ label, value, unit, progress, color, testId }) {
  return (
    <div className="bg-[#F2F2F7] rounded-xl p-3" data-testid={testId}>
      <div className="flex items-center justify-between mb-2">
        <span className="text-[10px] uppercase tracking-[0.15em] text-[#8E8E93] font-semibold" style={{ fontFamily: 'Manrope, sans-serif' }}>{label}</span>
        <span className="text-xs font-bold text-[#1C1C1E]" style={{ fontFamily: 'Outfit, sans-serif' }}>
          {value} <span className="text-[10px] text-[#8E8E93] font-normal">{unit}</span>
        </span>
      </div>
      <div className="h-1.5 w-full rounded-full bg-black/5 overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{ width: `${progress}%`, background: color }}
        />
      </div>
    </div>
  );
}

function MetricReadout({ icon, label, value, unit, testId }) {
  return (
    <div className="bg-[#F2F2F7] rounded-xl p-3 flex items-center gap-3" data-testid={testId}>
      <div className="w-8 h-8 rounded-lg bg-white flex items-center justify-center shadow-sm">
        {icon}
      </div>
      <div>
        <p className="text-[10px] uppercase tracking-[0.15em] text-[#8E8E93] font-semibold" style={{ fontFamily: 'Manrope, sans-serif' }}>{label}</p>
        <p className="text-sm font-bold text-[#1C1C1E]" style={{ fontFamily: 'Outfit, sans-serif' }}>
          {value} <span className="text-[10px] text-[#8E8E93] font-normal">{unit}</span>
        </p>
      </div>
    </div>
  );
}
