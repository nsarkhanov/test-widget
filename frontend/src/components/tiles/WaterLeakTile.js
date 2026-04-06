import { Droplets, AlertTriangle } from "lucide-react";

export default function WaterLeakTile({ sensor, compact }) {
  const isLeak = sensor.status === 'leak_detected';

  return (
    <div
      className={`rounded-xl border p-3 hover:-translate-y-[1px] hover:shadow-md transition-all duration-300 ${
        isLeak ? 'bg-[#FF3B30]/5 border-[#FF3B30]/15' : 'bg-white border-black/[0.04]'
      }`}
      data-testid={`water-leak-${sensor.id}`}
    >
      <div className="flex items-center gap-2 mb-1.5">
        <div className={`w-6 h-6 rounded-md flex items-center justify-center ${isLeak ? 'bg-[#FF3B30]/10' : 'bg-[#34C759]/8'}`}>
          {isLeak ? <AlertTriangle className="w-3 h-3 text-[#FF3B30]" strokeWidth={2} /> : <Droplets className="w-3 h-3 text-[#34C759]" strokeWidth={2} />}
        </div>
        <span className="text-[9px] uppercase tracking-[0.1em] font-bold text-[#8E8E93]" style={{ fontFamily: 'Manrope, sans-serif' }}>Water</span>
      </div>
      <p
        className={`text-sm font-bold ${isLeak ? 'text-[#FF3B30]' : 'text-[#34C759]'}`}
        style={{ fontFamily: 'Outfit, sans-serif' }}
        data-testid={`water-leak-status-${sensor.id}`}
      >
        {isLeak ? 'Leak!' : 'Safe'}
      </p>
      <p className="text-[9px] text-[#8E8E93] truncate" style={{ fontFamily: 'Manrope, sans-serif' }}>{sensor.name}</p>
    </div>
  );
}
