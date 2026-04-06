import { Volume2, VolumeX, Clock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { formatDistanceToNow, parseISO } from "date-fns";

export default function NoiseTile({ sensor }) {
  const isQuiet = sensor.level_db < 50;
  const lastSeen = (() => { try { return formatDistanceToNow(parseISO(sensor.last_seen), { addSuffix: true }); } catch { return '--'; } })();

  return (
    <div className="bg-white rounded-xl border border-black/[0.04] p-2.5 hover:shadow-sm transition-all" data-testid="noise-card">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className={`w-6 h-6 rounded-md flex items-center justify-center ${isQuiet ? 'bg-[#34C759]/8' : 'bg-[#FF9500]/8'}`}>
            {isQuiet ? <VolumeX className="w-3 h-3 text-[#34C759]" strokeWidth={2} /> : <Volume2 className="w-3 h-3 text-[#FF9500]" strokeWidth={2} />}
          </div>
          <div>
            <p className="text-[10px] font-bold text-[#1C1C1E]" style={{ fontFamily: 'Manrope, sans-serif' }} data-testid="sound-level">
              Noise · {sensor.level_db}dB
              <Badge className={`ml-1.5 text-[8px] font-semibold border-0 rounded-full px-1.5 py-0 ${isQuiet ? 'bg-[#34C759]/10 text-[#34C759]' : 'bg-[#FF9500]/10 text-[#FF9500]'}`} data-testid="sound-status-badge">
                {sensor.status}
              </Badge>
            </p>
            <p className="text-[8px] text-[#8E8E93]">{sensor.model}</p>
          </div>
        </div>
        <span className="flex items-center gap-0.5 text-[7px] text-[#8E8E93]"><Clock className="w-2 h-2" strokeWidth={2} />{lastSeen}</span>
      </div>
    </div>
  );
}
