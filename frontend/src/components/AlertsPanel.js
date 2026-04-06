import { ScrollArea } from "@/components/ui/scroll-area";
import { AlertTriangle, Droplets, Check, Bell } from "lucide-react";
import { formatDistanceToNow, parseISO } from "date-fns";

export default function AlertsPanel({ alerts, onAcknowledge }) {
  return (
    <div className="bg-white/50 rounded-2xl border border-black/[0.03] p-3" data-testid="alerts-panel">
      <p className="text-[9px] uppercase tracking-[0.2em] text-[#8E8E93] font-bold mb-2 px-1 flex items-center gap-1" style={{ fontFamily: 'Manrope, sans-serif' }}>
        <Bell className="w-3 h-3" strokeWidth={2} />
        ALERTS ({alerts.length})
      </p>
      <ScrollArea className="h-[320px]">
        <div className="space-y-2">
          {alerts.map(alert => {
            const isCritical = alert.type === 'critical';
            const timeAgo = (() => { try { return formatDistanceToNow(parseISO(alert.timestamp), { addSuffix: true }); } catch { return ''; } })();
            return (
              <div
                key={alert.id}
                className={`rounded-xl p-2.5 ${isCritical ? 'bg-[#FF3B30]/5 border border-[#FF3B30]/10' : 'bg-[#FFCC00]/5 border border-[#FFCC00]/10'}`}
                data-testid={`alert-item-${alert.id}`}
              >
                <div className="flex items-start gap-2">
                  <div className={`mt-0.5 ${isCritical ? 'text-[#FF3B30]' : 'text-[#FF9500]'}`}>
                    {isCritical ? <Droplets className="w-3.5 h-3.5" strokeWidth={2} /> : <AlertTriangle className="w-3.5 h-3.5" strokeWidth={2} />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[10px] font-bold text-[#1C1C1E]" style={{ fontFamily: 'Manrope, sans-serif' }}>{alert.title}</p>
                    <p className="text-[9px] text-[#8E8E93]">{alert.message}</p>
                    <p className="text-[8px] text-[#8E8E93] mt-0.5">{timeAgo}</p>
                  </div>
                </div>
                <button
                  onClick={() => onAcknowledge(alert.id)}
                  className="mt-1.5 w-full flex items-center justify-center gap-1 py-1 rounded-md bg-white/80 text-[9px] font-semibold text-[#1C1C1E] hover:bg-white transition-colors border border-black/5"
                  data-testid={`acknowledge-alert-${alert.id}`}
                  style={{ fontFamily: 'Manrope, sans-serif' }}
                >
                  <Check className="w-2.5 h-2.5" />Acknowledge
                </button>
              </div>
            );
          })}
          {alerts.length === 0 && (
            <div className="flex flex-col items-center justify-center py-10 text-[#8E8E93]">
              <Check className="w-6 h-6 mb-2 text-[#34C759]" strokeWidth={1.5} />
              <p className="text-[10px] font-medium" style={{ fontFamily: 'Manrope, sans-serif' }}>All clear</p>
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}
