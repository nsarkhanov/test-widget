import { DoorOpen, DoorClosed } from "lucide-react";

const STATUS = {
  closed: { icon: DoorClosed, color: '#34C759', bg: 'bg-[#34C759]/8', label: 'Closed' },
  open: { icon: DoorOpen, color: '#FF9500', bg: 'bg-[#FF9500]/8', label: 'Open' },
  half_open: { icon: DoorOpen, color: '#FFCC00', bg: 'bg-[#FFCC00]/10', label: '1/2 Open' },
};

export default function WindowTile({ window: win, compact }) {
  const cfg = STATUS[win.status] || STATUS.closed;
  const Icon = cfg.icon;

  return (
    <div
      className={`bg-white rounded-xl border border-black/[0.04] p-3 hover:-translate-y-[1px] hover:shadow-md transition-all duration-300`}
      data-testid={`window-sensor-${win.id}`}
    >
      <div className="flex items-center gap-2 mb-1.5">
        <div className={`w-6 h-6 rounded-md flex items-center justify-center ${cfg.bg}`}>
          <Icon className="w-3 h-3" style={{ color: cfg.color }} strokeWidth={2} />
        </div>
        <span className="text-[9px] uppercase tracking-[0.1em] font-bold text-[#8E8E93]" style={{ fontFamily: 'Manrope, sans-serif' }}>Window</span>
      </div>
      <p className="text-sm font-bold text-[#1C1C1E] truncate" style={{ fontFamily: 'Outfit, sans-serif' }} data-testid={`window-status-${win.id}`}>
        {cfg.label}
      </p>
      <p className="text-[9px] text-[#8E8E93] truncate" style={{ fontFamily: 'Manrope, sans-serif' }}>{win.name} ({win.location})</p>
    </div>
  );
}
