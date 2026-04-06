import { Volume2, VolumeX } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function NoiseTile({ sensor }) {
  const isQuiet = sensor.level_db < 50;

  return (
    <div
      className="bg-white rounded-xl border border-black/[0.04] p-3 hover:-translate-y-[1px] hover:shadow-md transition-all duration-300"
      data-testid="noise-card"
    >
      <div className="flex items-center gap-2 mb-1.5">
        <div className={`w-6 h-6 rounded-md flex items-center justify-center ${isQuiet ? 'bg-[#34C759]/8' : 'bg-[#FF9500]/8'}`}>
          {isQuiet ? <VolumeX className="w-3 h-3 text-[#34C759]" strokeWidth={2} /> : <Volume2 className="w-3 h-3 text-[#FF9500]" strokeWidth={2} />}
        </div>
        <span className="text-[9px] uppercase tracking-[0.1em] font-bold text-[#8E8E93]" style={{ fontFamily: 'Manrope, sans-serif' }}>Noise</span>
      </div>
      <p className="text-sm font-bold text-[#1C1C1E]" style={{ fontFamily: 'Outfit, sans-serif' }} data-testid="sound-level">
        {sensor.level_db} <span className="text-[10px] text-[#8E8E93] font-normal">dB</span>
      </p>
      <Badge
        className={`mt-1 text-[9px] font-semibold border-0 rounded-full px-2 py-0 ${
          isQuiet ? 'bg-[#34C759]/10 text-[#34C759]' : 'bg-[#FF9500]/10 text-[#FF9500]'
        }`}
        data-testid="sound-status-badge"
      >
        {sensor.status}
      </Badge>
    </div>
  );
}
