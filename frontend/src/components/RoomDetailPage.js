import CompactHeader from "@/components/CompactHeader";
import DeviceGrid from "@/components/DeviceGrid";
import SystemPanels from "@/components/SystemPanels";
import { ArrowLeft } from "lucide-react";

export default function RoomDetailPage({ room, logs, automations, onUpdateThermostat, onToggleAutomation, onAcknowledgeAlert, onBack }) {
  return (
    <div className="min-h-screen" style={{ background: '#F2F2F7' }} data-testid="room-detail-page">
      {/* Back Button */}
      {onBack && (
        <div className="absolute top-3 left-3 z-30">
          <button
            onClick={onBack}
            className="glass flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold text-[#1C1C1E] hover:bg-white/90 transition-colors shadow-sm"
            style={{ fontFamily: 'Manrope, sans-serif' }}
            data-testid="back-button"
          >
            <ArrowLeft className="w-3.5 h-3.5" strokeWidth={2} />
            Back
          </button>
        </div>
      )}

      {/* Compact Header */}
      <CompactHeader room={room} onAcknowledgeAlert={onAcknowledgeAlert} />

      {/* Compact Device Grid */}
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
