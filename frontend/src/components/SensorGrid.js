import { Badge } from "@/components/ui/badge";
import {
  DoorOpen,
  DoorClosed,
  Droplets,
  Volume2,
  VolumeX,
  Users,
  UserX,
  AlertTriangle
} from "lucide-react";

export default function SensorGrid({ windows, waterLeak, sound, occupancy }) {
  return (
    <div className="space-y-4" data-testid="sensor-grid">
      {/* Windows */}
      <div className="bg-white rounded-2xl border border-black/[0.04] p-5 hover:-translate-y-[1px] hover:shadow-lg transition-all duration-300">
        <div className="flex items-center gap-2 mb-4">
          <DoorOpen className="w-4 h-4 text-[#8E8E93]" strokeWidth={2} />
          <h4 className="text-xs font-bold text-[#1C1C1E] uppercase tracking-[0.1em]" style={{ fontFamily: 'Outfit, sans-serif' }}>
            Windows ({windows.length})
          </h4>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3" data-testid="window-sensors-list">
          {windows.map((win) => (
            <WindowSensor key={win.id} window={win} />
          ))}
        </div>
      </div>

      {/* Bottom Row: Water Leak, Sound, Occupancy */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <WaterLeakCard waterLeak={waterLeak} />
        <SoundCard sound={sound} />
        <OccupancyCard occupancy={occupancy} />
      </div>
    </div>
  );
}

function WindowSensor({ window: win }) {
  const statusConfig = {
    closed: { icon: DoorClosed, color: '#34C759', bg: 'bg-[#34C759]/10', label: 'Closed' },
    open: { icon: DoorOpen, color: '#FF9500', bg: 'bg-[#FF9500]/10', label: 'Open' },
    half_open: { icon: DoorOpen, color: '#FFCC00', bg: 'bg-[#FFCC00]/10', label: '1/2 Open' },
  };

  const config = statusConfig[win.status] || statusConfig.closed;
  const Icon = config.icon;

  return (
    <div
      className={`${config.bg} rounded-xl p-3 flex items-center gap-3`}
      data-testid={`window-sensor-${win.id}`}
    >
      <Icon className="w-4 h-4" style={{ color: config.color }} strokeWidth={2} />
      <div className="min-w-0 flex-1">
        <p className="text-xs font-semibold text-[#1C1C1E] truncate" style={{ fontFamily: 'Manrope, sans-serif' }}>{win.name}</p>
        <p className="text-[10px] font-bold" style={{ color: config.color, fontFamily: 'Manrope, sans-serif' }}>{config.label}</p>
      </div>
    </div>
  );
}

function WaterLeakCard({ waterLeak }) {
  const isLeak = waterLeak.status === 'leak_detected';

  return (
    <div
      className={`rounded-2xl border p-5 hover:-translate-y-[1px] hover:shadow-lg transition-all duration-300 ${
        isLeak ? 'bg-[#FF3B30]/5 border-[#FF3B30]/20' : 'bg-white border-black/[0.04]'
      }`}
      data-testid="water-leak-card"
    >
      <div className="flex items-center gap-2 mb-3">
        {isLeak ? (
          <AlertTriangle className="w-4 h-4 text-[#FF3B30]" strokeWidth={2} />
        ) : (
          <Droplets className="w-4 h-4 text-[#34C759]" strokeWidth={2} />
        )}
        <span className="text-[10px] uppercase tracking-[0.15em] font-bold text-[#8E8E93]" style={{ fontFamily: 'Manrope, sans-serif' }}>Water</span>
      </div>
      <p
        className={`text-lg font-bold ${isLeak ? 'text-[#FF3B30]' : 'text-[#34C759]'}`}
        style={{ fontFamily: 'Outfit, sans-serif' }}
        data-testid="water-leak-status"
      >
        {isLeak ? 'Leak!' : 'Safe'}
      </p>
      <p className="text-[10px] text-[#8E8E93] mt-1" style={{ fontFamily: 'Manrope, sans-serif' }}>
        {waterLeak.location}
      </p>
    </div>
  );
}

function SoundCard({ sound }) {
  const isQuiet = sound.level_db < 50;

  return (
    <div
      className="bg-white rounded-2xl border border-black/[0.04] p-5 hover:-translate-y-[1px] hover:shadow-lg transition-all duration-300"
      data-testid="sound-card"
    >
      <div className="flex items-center gap-2 mb-3">
        {isQuiet ? (
          <VolumeX className="w-4 h-4 text-[#34C759]" strokeWidth={2} />
        ) : (
          <Volume2 className="w-4 h-4 text-[#FF9500]" strokeWidth={2} />
        )}
        <span className="text-[10px] uppercase tracking-[0.15em] font-bold text-[#8E8E93]" style={{ fontFamily: 'Manrope, sans-serif' }}>Noise</span>
      </div>
      <p className="text-lg font-bold text-[#1C1C1E]" style={{ fontFamily: 'Outfit, sans-serif' }} data-testid="sound-level">
        {sound.level_db} <span className="text-xs text-[#8E8E93] font-normal">dB</span>
      </p>
      <Badge
        className={`mt-2 text-[10px] font-semibold border-0 rounded-full ${
          isQuiet ? 'bg-[#34C759]/10 text-[#34C759]' : 'bg-[#FF9500]/10 text-[#FF9500]'
        }`}
        data-testid="sound-status-badge"
      >
        {sound.status}
      </Badge>
    </div>
  );
}

function OccupancyCard({ occupancy }) {
  const isOccupied = occupancy.status === 'occupied';

  return (
    <div
      className="bg-white rounded-2xl border border-black/[0.04] p-5 hover:-translate-y-[1px] hover:shadow-lg transition-all duration-300"
      data-testid="occupancy-card"
    >
      <div className="flex items-center gap-2 mb-3">
        {isOccupied ? (
          <Users className="w-4 h-4 text-[#007AFF]" strokeWidth={2} />
        ) : (
          <UserX className="w-4 h-4 text-[#8E8E93]" strokeWidth={2} />
        )}
        <span className="text-[10px] uppercase tracking-[0.15em] font-bold text-[#8E8E93]" style={{ fontFamily: 'Manrope, sans-serif' }}>Occupancy</span>
      </div>
      <p className="text-lg font-bold text-[#1C1C1E]" style={{ fontFamily: 'Outfit, sans-serif' }} data-testid="occupancy-status">
        {isOccupied ? `${occupancy.person_count} Persons` : 'Empty'}
      </p>
      <p className="text-[10px] text-[#8E8E93] mt-1" style={{ fontFamily: 'Manrope, sans-serif' }}>
        {isOccupied ? 'Motion detected' : 'No motion'}
      </p>
    </div>
  );
}
