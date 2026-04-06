import { Droplets, AlertTriangle, Battery, Clock } from "lucide-react";
import { formatDistanceToNow, parseISO } from "date-fns";

export default function WaterLeakTile({ sensor }) {
  const isLeak = sensor.status === 'leak_detected';
  const lastSeen = (() => { try { return formatDistanceToNow(parseISO(sensor.last_seen), { addSuffix: true }); } catch { return '--'; } })();

  return (
    <div className={`rounded-xl border p-2.5 hover:shadow-sm transition-all ${isLeak ? 'bg-[#FF3B30]/5 border-[#FF3B30]/15' : 'bg-white border-black/[0.04]'}`} data-testid={`water-leak-${sensor.id}`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className={`w-6 h-6 rounded-md flex items-center justify-center ${isLeak ? 'bg-[#FF3B30]/10' : 'bg-[#34C759]/8'}`}>
            {isLeak ? <AlertTriangle className="w-3 h-3 text-[#FF3B30]" strokeWidth={2} /> : <Droplets className="w-3 h-3 text-[#34C759]" strokeWidth={2} />}
          </div>
          <div>
            <p className={`text-[10px] font-bold ${isLeak ? 'text-[#FF3B30]' : 'text-[#34C759]'}`} style={{ fontFamily: 'Manrope, sans-serif' }} data-testid={`water-leak-status-${sensor.id}`}>
              {sensor.name} · {isLeak ? 'Leak!' : 'Safe'}
            </p>
            <p className="text-[8px] text-[#8E8E93]">{sensor.model}</p>
          </div>
        </div>
        <div className="flex flex-col items-end gap-0.5">
          {sensor.battery != null && <span className="flex items-center gap-0.5 text-[8px] text-[#8E8E93]"><Battery className="w-2.5 h-2.5" strokeWidth={2} />{sensor.battery}%</span>}
          <span className="flex items-center gap-0.5 text-[7px] text-[#8E8E93]"><Clock className="w-2 h-2" strokeWidth={2} />{lastSeen}</span>
        </div>
      </div>
    </div>
  );
}
