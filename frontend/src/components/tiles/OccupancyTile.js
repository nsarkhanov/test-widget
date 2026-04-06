import { Users, UserX } from "lucide-react";

export default function OccupancyTile({ sensor, compact }) {
  const isOccupied = sensor.status === 'occupied';

  return (
    <div
      className="bg-white rounded-xl border border-black/[0.04] p-3 hover:-translate-y-[1px] hover:shadow-md transition-all duration-300"
      data-testid={`occupancy-${sensor.id}`}
    >
      <div className="flex items-center gap-2 mb-1.5">
        <div className={`w-6 h-6 rounded-md flex items-center justify-center ${isOccupied ? 'bg-[#007AFF]/8' : 'bg-[#8E8E93]/8'}`}>
          {isOccupied ? <Users className="w-3 h-3 text-[#007AFF]" strokeWidth={2} /> : <UserX className="w-3 h-3 text-[#8E8E93]" strokeWidth={2} />}
        </div>
        <span className="text-[9px] uppercase tracking-[0.1em] font-bold text-[#8E8E93]" style={{ fontFamily: 'Manrope, sans-serif' }}>Occupancy</span>
      </div>
      <p className="text-sm font-bold text-[#1C1C1E]" style={{ fontFamily: 'Outfit, sans-serif' }} data-testid={`occupancy-status-${sensor.id}`}>
        {isOccupied ? `${sensor.person_count} Person${sensor.person_count > 1 ? 's' : ''}` : 'Empty'}
      </p>
      <p className="text-[9px] text-[#8E8E93] truncate" style={{ fontFamily: 'Manrope, sans-serif' }}>{sensor.name}</p>
    </div>
  );
}
