import { useState } from "react";
import ThermostatTile from "@/components/tiles/ThermostatTile";
import AirQualityTile from "@/components/tiles/AirQualityTile";
import WindowTile from "@/components/tiles/WindowTile";
import WaterLeakTile from "@/components/tiles/WaterLeakTile";
import OccupancyTile from "@/components/tiles/OccupancyTile";
import NoiseTile from "@/components/tiles/NoiseTile";
import BookingTile from "@/components/tiles/BookingTile";

/**
 * Dynamic compact grid that fits all devices as tiles.
 * Logic: fewer devices = tiles span more cols, more = compact single col tiles
 */
export default function DeviceGrid({ room, onUpdateThermostat }) {
  const thermostats = room.thermostats || [];
  const aqSensors = room.air_quality_sensors || [];
  const windows = room.windows || [];
  const waterLeaks = room.water_leak_sensors || [];
  const occupancy = room.occupancy_sensors || [];
  const noise = room.noise_sensor;
  const booking = room.booking;

  // Count total small tiles (windows, water, occupancy, noise, booking)
  const smallTileCount = windows.length + waterLeaks.length + occupancy.length + (noise ? 1 : 0) + (booking ? 1 : 0);

  // Determine grid columns for small tiles: fewer = wider
  const getSmallGridCols = () => {
    if (smallTileCount <= 3) return "grid-cols-1 sm:grid-cols-3";
    if (smallTileCount <= 6) return "grid-cols-2 sm:grid-cols-3 lg:grid-cols-6";
    return "grid-cols-3 sm:grid-cols-4 lg:grid-cols-6";
  };

  // Thermostat col spans
  const getThermoColSpan = () => {
    if (thermostats.length === 1) return "lg:col-span-2";
    return "lg:col-span-1";
  };

  // AQ col spans
  const getAqColSpan = () => {
    if (aqSensors.length === 1) return "lg:col-span-2";
    return "lg:col-span-1";
  };

  return (
    <div className="space-y-3" data-testid="device-grid">
      {/* Row 1: Thermostats + Air Quality in a 4-col grid */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-3">
        {thermostats.map((t) => (
          <div key={t.id} className={getThermoColSpan()}>
            <ThermostatTile thermostat={t} onUpdate={onUpdateThermostat} compact={thermostats.length > 2} />
          </div>
        ))}
        {aqSensors.map((aq) => (
          <div key={aq.id} className={getAqColSpan()}>
            <AirQualityTile sensor={aq} compact={aqSensors.length > 1} />
          </div>
        ))}
      </div>

      {/* Row 2: All small sensor tiles in a dynamic grid */}
      <div className={`grid ${getSmallGridCols()} gap-3`}>
        {windows.map((w) => (
          <WindowTile key={w.id} window={w} compact={windows.length > 2} />
        ))}
        {waterLeaks.map((wl) => (
          <WaterLeakTile key={wl.id} sensor={wl} compact={waterLeaks.length > 1} />
        ))}
        {occupancy.map((occ) => (
          <OccupancyTile key={occ.id} sensor={occ} compact={occupancy.length > 1} />
        ))}
        {noise && <NoiseTile sensor={noise} />}
        {booking && <BookingTile booking={booking} />}
      </div>
    </div>
  );
}
