import { useState, useEffect } from "react";
import CompactHeader from "@/components/CompactHeader";
import DeviceGrid from "@/components/DeviceGrid";
import SystemPanels from "@/components/SystemPanels";

export default function RoomDetailPage({ room, logs, automations, onUpdateThermostat, onToggleAutomation, onAcknowledgeAlert }) {
  return (
    <div className="min-h-screen" style={{ background: '#F2F2F7' }} data-testid="room-detail-page">
      {/* Compact Header */}
      <CompactHeader room={room} onAcknowledgeAlert={onAcknowledgeAlert} />

      {/* Compact Device Grid - THE MAIN AREA */}
      <div className="max-w-[1400px] mx-auto px-3 sm:px-4 lg:px-6 pb-4 -mt-4 relative z-10">
        <DeviceGrid room={room} onUpdateThermostat={onUpdateThermostat} />

        {/* System Panels */}
        <div className="mt-4">
          <SystemPanels logs={logs} automations={automations} onToggleAutomation={onToggleAutomation} />
        </div>
      </div>
    </div>
  );
}
