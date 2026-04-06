import { Users, UserX, Battery, Clock } from "lucide-react";
import { formatDistanceToNow, parseISO } from "date-fns";

export default function OccupancyTile({ sensor }) {
  const isOccupied = sensor.status === 'occupied';
  const lastSeen = (() => { try { return formatDistanceToNow(parseISO(sensor.last_seen), { addSuffix: true }); } catch { return '--'; } })();

  return (
    <div className="bg-white rounded-xl border border-black/[0.04] p-3.5 hover:shadow-sm transition-all" data-testid={`occupancy-${sensor.id}`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${isOccupied ? 'bg-[#007AFF]/8' : 'bg-[#8E8E93]/8'}`}>
            {isOccupied ? <Users className="w-4 h-4 text-[#007AFF]" strokeWidth={2} /> : <UserX className="w-4 h-4 text-[#8E8E93]" strokeWidth={2} />}
          </div>
          <div>
            <p className="text-xs font-bold text-[#1C1C1E]" style={{ fontFamily: 'Manrope, sans-serif' }} data-testid={`occupancy-status-${sensor.id}`}>
              {sensor.name} · {isOccupied ? `${sensor.person_count} Person${sensor.person_count > 1 ? 's' : ''}` : 'Empty'}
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
