import { Droplets, AlertTriangle, Battery, Clock } from "lucide-react";
import { formatDistanceToNow, parseISO } from "date-fns";

export default function WaterLeakTile({ sensor }) {
  const isLeak = sensor.status === 'leak_detected';
  const lastSeen = (() => { try { return formatDistanceToNow(parseISO(sensor.last_seen), { addSuffix: true }); } catch { return '--'; } })();

  return (
    <div className={`rounded-xl border p-3.5 hover:shadow-sm transition-all ${isLeak ? 'bg-[#FF3B30]/5 border-[#FF3B30]/15' : 'bg-white border-black/[0.04]'}`} data-testid={`water-leak-${sensor.id}`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${isLeak ? 'bg-[#FF3B30]/10' : 'bg-[#34C759]/8'}`}>
            {isLeak ? <AlertTriangle className="w-4 h-4 text-[#FF3B30]" strokeWidth={2} /> : <Droplets className="w-4 h-4 text-[#34C759]" strokeWidth={2} />}
          </div>
          <div>
            <p className={`text-xs font-bold ${isLeak ? 'text-[#FF3B30]' : 'text-[#34C759]'}`} style={{ fontFamily: 'Manrope, sans-serif' }} data-testid={`water-leak-status-${sensor.id}`}>
              {sensor.name} · {isLeak ? 'Leak!' : 'Safe'}
            </p>
            <p className="text-[10px] text-[#8E8E93]">{sensor.model}</p>
          </div>
        </div>
        <div className="flex flex-col items-end gap-0.5">
          {sensor.battery != null && <span className="flex items-center gap-1 text-[10px] text-[#8E8E93] font-medium"><Battery className="w-3.5 h-3.5" strokeWidth={2} />{sensor.battery}%</span>}
          <span className="flex items-center gap-1 text-[9px] text-[#8E8E93]"><Clock className="w-3 h-3" strokeWidth={2} />{lastSeen}</span>
        </div>
      </div>
    </div>
  );
}
