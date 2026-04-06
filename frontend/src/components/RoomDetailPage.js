import RoomHeader from "@/components/RoomHeader";
import ThermostatCard from "@/components/ThermostatCard";
import AirQualityCard from "@/components/AirQualityCard";
import SensorGrid from "@/components/SensorGrid";
import BookingStatus from "@/components/BookingStatus";
import SystemPanels from "@/components/SystemPanels";

export default function RoomDetailPage({ room, logs, automations, onUpdateThermostat, onToggleAutomation, onAcknowledgeAlert }) {
  return (
    <div className="min-h-screen" style={{ background: '#F2F2F7' }} data-testid="room-detail-page">
      {/* Header */}
      <RoomHeader room={room} onAcknowledgeAlert={onAcknowledgeAlert} />

      {/* Main Content Grid */}
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 pb-12 -mt-6 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">

          {/* Thermostats - span 2 cols on lg */}
          <div className="lg:col-span-2 space-y-6 animate-fade-in-up animation-delay-100" style={{ opacity: 0 }}>
            <SectionLabel label="CLIMATE CONTROL" />
            {room.thermostats.map((thermo) => (
              <ThermostatCard
                key={thermo.id}
                thermostat={thermo}
                onUpdate={onUpdateThermostat}
              />
            ))}
          </div>

          {/* Air Quality - span 2 cols on lg */}
          <div className="lg:col-span-2 animate-fade-in-up animation-delay-200" style={{ opacity: 0 }}>
            <SectionLabel label="AIR QUALITY" />
            <AirQualityCard airQuality={room.air_quality} />
          </div>

          {/* Sensors - span 2 cols */}
          <div className="lg:col-span-2 animate-fade-in-up animation-delay-300" style={{ opacity: 0 }}>
            <SectionLabel label="SENSORS & DEVICES" />
            <SensorGrid
              windows={room.windows}
              waterLeak={room.water_leak}
              sound={room.sound}
              occupancy={room.occupancy}
            />
          </div>

          {/* Booking + Quick Status - span 2 cols */}
          <div className="lg:col-span-2 space-y-6 animate-fade-in-up animation-delay-400" style={{ opacity: 0 }}>
            <SectionLabel label="ROOM STATUS" />
            <BookingStatus booking={room.booking} occupancy={room.occupancy} />
          </div>

          {/* System Panels - full width */}
          <div className="lg:col-span-4 animate-fade-in-up animation-delay-500" style={{ opacity: 0 }}>
            <SectionLabel label="SYSTEM" />
            <SystemPanels
              logs={logs}
              automations={automations}
              onToggleAutomation={onToggleAutomation}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function SectionLabel({ label }) {
  return (
    <p
      className="text-[10px] font-semibold tracking-[0.2em] text-[#8E8E93] mb-3 uppercase"
      style={{ fontFamily: 'Manrope, sans-serif' }}
    >
      {label}
    </p>
  );
}
