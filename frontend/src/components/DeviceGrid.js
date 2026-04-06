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

  // Dynamic thermostat grid cols
  const thermoGridCols = thermostats.length <= 2 ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-2 sm:grid-cols-4';
  const aqGridCols = aqSensors.length <= 1 ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2';

  return (
    <div className="space-y-4" data-testid="device-grid">
      {/* ROW 1: Thermostats Group + Air Quality Group */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Thermostats Container */}
        {thermostats.length > 0 && (
          <div className="lg:col-span-2 bg-white/50 rounded-2xl border border-black/[0.03] p-3" data-testid="thermostats-group">
            <p className="text-[9px] uppercase tracking-[0.2em] text-[#8E8E93] font-bold mb-2 px-1" style={{ fontFamily: 'Manrope, sans-serif' }}>
              THERMOSTATS ({thermostats.length})
            </p>
            <div className={`grid ${thermoGridCols} gap-3`}>
              {thermostats.map(t => (
                <ThermostatTile key={t.id} thermostat={t} onUpdate={onUpdateThermostat} compact={thermostats.length > 2} />
              ))}
            </div>
          </div>
        )}

        {/* Air Quality Container */}
        {aqSensors.length > 0 && (
          <div className="lg:col-span-1 bg-white/50 rounded-2xl border border-black/[0.03] p-3" data-testid="air-quality-group">
            <p className="text-[9px] uppercase tracking-[0.2em] text-[#8E8E93] font-bold mb-2 px-1" style={{ fontFamily: 'Manrope, sans-serif' }}>
              AIR QUALITY ({aqSensors.length})
            </p>
            <div className={`grid ${aqGridCols} gap-3`}>
              {aqSensors.map(aq => (
                <AirQualityTile key={aq.id} sensor={aq} compact={aqSensors.length > 1} />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* ROW 2: Windows | Water Leak+Noise+Occupancy | Alerts | Logs+Automations */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Windows Column */}
        <div className="bg-white/50 rounded-2xl border border-black/[0.03] p-3" data-testid="windows-group">
          <p className="text-[9px] uppercase tracking-[0.2em] text-[#8E8E93] font-bold mb-2 px-1" style={{ fontFamily: 'Manrope, sans-serif' }}>
            WINDOWS ({windows.length})
          </p>
          <div className="space-y-2">
            {windows.map(w => <WindowTile key={w.id} window={w} />)}
            {windows.length === 0 && <p className="text-[10px] text-[#8E8E93] py-4 text-center">No windows</p>}
          </div>
        </div>

        {/* Water Leak + Noise + Occupancy Column */}
        <div className="bg-white/50 rounded-2xl border border-black/[0.03] p-3" data-testid="sensors-column">
          <p className="text-[9px] uppercase tracking-[0.2em] text-[#8E8E93] font-bold mb-2 px-1" style={{ fontFamily: 'Manrope, sans-serif' }}>
            SENSORS
          </p>
          <div className="space-y-2">
            {waterLeaks.map(wl => <WaterLeakTile key={wl.id} sensor={wl} />)}
            {noise && <NoiseTile sensor={noise} />}
            {occupancy.map(occ => <OccupancyTile key={occ.id} sensor={occ} />)}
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
