import { DoorOpen, DoorClosed, Battery, Clock } from "lucide-react";
import { formatDistanceToNow, parseISO } from "date-fns";

const STATUS = {
  closed: { icon: DoorClosed, color: '#34C759', bg: 'bg-[#34C759]/8', label: 'Closed' },
  open: { icon: DoorOpen, color: '#FF9500', bg: 'bg-[#FF9500]/8', label: 'Open' },
  half_open: { icon: DoorOpen, color: '#FFCC00', bg: 'bg-[#FFCC00]/10', label: '1/2 Open' },
};

export default function WindowTile({ window: win }) {
  const cfg = STATUS[win.status] || STATUS.closed;
  const Icon = cfg.icon;
  const lastSeen = (() => { try { return formatDistanceToNow(parseISO(win.last_seen), { addSuffix: true }); } catch { return '--'; } })();

  return (
    <div className="bg-white rounded-xl border border-black/[0.04] p-3.5 hover:shadow-sm transition-all" data-testid={`window-sensor-${win.id}`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${cfg.bg}`}>
            <Icon className="w-4 h-4" style={{ color: cfg.color }} strokeWidth={2} />
          </div>
          <div>
            <p className="text-xs font-bold text-[#1C1C1E]" style={{ fontFamily: 'Manrope, sans-serif' }} data-testid={`window-status-${win.id}`}>
              {win.name} · <span style={{ color: cfg.color }}>{cfg.label}</span>
            </p>
            <p className="text-[10px] text-[#8E8E93]" style={{ fontFamily: 'Manrope, sans-serif' }}>{win.model}</p>
          </div>
        </div>
        <div className="flex flex-col items-end gap-0.5">
          {win.battery != null && (
            <span className="flex items-center gap-1 text-[10px] text-[#8E8E93] font-medium"><Battery className="w-3.5 h-3.5" strokeWidth={2} />{win.battery}%</span>
          )}
          <span className="flex items-center gap-1 text-[9px] text-[#8E8E93]"><Clock className="w-3 h-3" strokeWidth={2} />{lastSeen}</span>
        </div>
      </div>
    </div>
  );
}
