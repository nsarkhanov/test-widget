import ThermostatTile from "@/components/tiles/ThermostatTile";
import AirQualityTile from "@/components/tiles/AirQualityTile";
import WindowTile from "@/components/tiles/WindowTile";
import WaterLeakTile from "@/components/tiles/WaterLeakTile";
import OccupancyTile from "@/components/tiles/OccupancyTile";
import NoiseTile from "@/components/tiles/NoiseTile";
import AlertsPanel from "@/components/AlertsPanel";
import SystemPanels from "@/components/SystemPanels";

export default function DeviceGrid({ room, onUpdateThermostat, logs, automations, onToggleAutomation, onAcknowledgeAlert }) {
  const thermostats = room.thermostats || [];
  const aqSensors = room.air_quality_sensors || [];
  const windows = room.windows || [];
  const waterLeaks = room.water_leak_sensors || [];
  const occupancy = room.occupancy_sensors || [];
  const noise = room.noise_sensor;
  const alerts = room.alerts?.filter(a => !a.acknowledged) || [];

  // Thermostat grid: each tile fills equal width regardless of count
  const thermoGridCols = {
    1: 'grid-cols-1',
    2: 'grid-cols-1 sm:grid-cols-2',
    3: 'grid-cols-1 sm:grid-cols-3',
    4: 'grid-cols-2 sm:grid-cols-4',
  }[thermostats.length] || 'grid-cols-2 sm:grid-cols-4';

  const aqGridCols = aqSensors.length <= 1 ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2';

  // Build left column (windows) and right column (water leak, noise, occupancy)
  const leftSensors = windows;
  const rightSensors = [
    ...waterLeaks.map(wl => ({ type: 'water', data: wl })),
    ...(noise ? [{ type: 'noise', data: noise }] : []),
    ...occupancy.map(occ => ({ type: 'occupancy', data: occ })),
  ];

  // Interleave into 2-col grid rows
  const maxRows = Math.max(leftSensors.length, rightSensors.length);

  return (
    <div className="space-y-4" data-testid="device-grid">
      {/* ROW 1: Thermostats + Air Quality — items-stretch for equal height */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-stretch">
        {/* Thermostats Container */}
        {thermostats.length > 0 && (
          <div className="lg:col-span-2 bg-white/50 rounded-2xl border border-black/[0.03] p-3 flex flex-col" data-testid="thermostats-group">
            <p className="text-[9px] uppercase tracking-[0.2em] text-[#8E8E93] font-bold mb-2 px-1" style={{ fontFamily: 'Manrope, sans-serif' }}>
              THERMOSTATS ({thermostats.length})
            </p>
            <div className={`grid ${thermoGridCols} gap-3 flex-1`}>
              {thermostats.map(t => (
                <ThermostatTile key={t.id} thermostat={t} onUpdate={onUpdateThermostat} compact={thermostats.length > 2} />
              ))}
            </div>
          </div>
        )}

        {/* Air Quality Container — stretches to match thermostat height */}
        {aqSensors.length > 0 && (
          <div className="lg:col-span-1 bg-white/50 rounded-2xl border border-black/[0.03] p-3 flex flex-col" data-testid="air-quality-group">
            <p className="text-[10px] uppercase tracking-[0.15em] text-[#8E8E93] font-bold mb-3 px-1" style={{ fontFamily: 'Manrope, sans-serif' }}>
              AIR QUALITY ({aqSensors.length})
            </p>
            <div className={`grid ${aqGridCols} gap-3 flex-1`}>
              {aqSensors.map(aq => (
                <AirQualityTile key={aq.id} sensor={aq} compact={aqSensors.length > 1} />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* ROW 2: Combined Sensors | Alerts | Logs & Automations */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Combined Sensors — 2-col grid: windows left, others right */}
        <div className="sm:col-span-2 bg-white/50 rounded-2xl border border-black/[0.03] p-3" data-testid="sensors-group">
          <p className="text-[10px] uppercase tracking-[0.15em] text-[#8E8E93] font-bold mb-3 px-1" style={{ fontFamily: 'Manrope, sans-serif' }}>
            SENSORS ({windows.length + waterLeaks.length + occupancy.length + (noise ? 1 : 0)})
          </p>
          <div className="grid grid-cols-2 gap-2">
            {Array.from({ length: maxRows }).map((_, i) => (
              <SensorRow key={i} left={leftSensors[i]} right={rightSensors[i]} />
            ))}
          </div>
        </div>

        {/* Alerts Column */}
        <AlertsPanel alerts={alerts} onAcknowledge={onAcknowledgeAlert} />

        {/* Activity & Automations Column */}
        <SystemPanels logs={logs} automations={automations} onToggleAutomation={onToggleAutomation} />
      </div>
    </div>
  );
}

function SensorRow({ left, right }) {
  return (
    <>
      <div>
        {left ? <WindowTile window={left} /> : <div />}
      </div>
      <div>
        {right ? (
          right.type === 'water' ? <WaterLeakTile sensor={right.data} /> :
          right.type === 'noise' ? <NoiseTile sensor={right.data} /> :
          right.type === 'occupancy' ? <OccupancyTile sensor={right.data} /> :
          null
        ) : <div />}
      </div>
    </>
  );
}
