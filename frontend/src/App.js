import { useState, useEffect, useCallback } from "react";
import "@/App.css";
import axios from "axios";
import RoomDetailPage from "@/components/RoomDetailPage";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

function App() {
  const [room, setRoom] = useState(null);
  const [logs, setLogs] = useState([]);
  const [automations, setAutomations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchRoom = useCallback(async () => {
    try {
      const res = await axios.get(`${API}/rooms/room-6`);
      setRoom(res.data);
      setError(null);
    } catch (e) {
      console.error("Failed to fetch room data:", e);
      setError("Failed to load room data");
    }
  }, []);

  const fetchLogs = useCallback(async () => {
    try {
      const res = await axios.get(`${API}/rooms/room-6/logs`);
      setLogs(res.data);
    } catch (e) {
      console.error("Failed to fetch logs:", e);
    }
  }, []);

  const fetchAutomations = useCallback(async () => {
    try {
      const res = await axios.get(`${API}/rooms/room-6/automations`);
      setAutomations(res.data);
    } catch (e) {
      console.error("Failed to fetch automations:", e);
    }
  }, []);

  useEffect(() => {
    const loadAll = async () => {
      setLoading(true);
      await Promise.all([fetchRoom(), fetchLogs(), fetchAutomations()]);
      setLoading(false);
    };
    loadAll();
  }, [fetchRoom, fetchLogs, fetchAutomations]);

  const updateThermostat = async (thermostatId, updates) => {
    try {
      await axios.put(`${API}/rooms/room-6/thermostats/${thermostatId}`, updates);
      await fetchRoom();
    } catch (e) {
      console.error("Failed to update thermostat:", e);
    }
  };

  const toggleAutomation = async (automationId, enabled) => {
    try {
      await axios.put(`${API}/rooms/room-6/automations/${automationId}`, { enabled });
      await fetchAutomations();
    } catch (e) {
      console.error("Failed to toggle automation:", e);
    }
  };

  const acknowledgeAlert = async (alertId) => {
    try {
      await axios.put(`${API}/rooms/room-6/alerts/${alertId}/acknowledge`);
      await fetchRoom();
    } catch (e) {
      console.error("Failed to acknowledge alert:", e);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: '#F2F2F7' }}>
        <div className="flex flex-col items-center gap-4" data-testid="loading-spinner">
          <div className="w-10 h-10 border-3 border-black/10 border-t-black rounded-full animate-spin" />
          <p className="text-sm text-[#8E8E93] font-medium" style={{ fontFamily: 'Manrope, sans-serif' }}>Loading room data...</p>
        </div>
      </div>
    );
  }

  if (error || !room) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: '#F2F2F7' }}>
        <div className="text-center" data-testid="error-state">
          <p className="text-lg font-semibold text-[#FF3B30]">{error || "Room not found"}</p>
          <button
            data-testid="retry-button"
            onClick={() => window.location.reload()}
            className="mt-4 px-6 py-2 bg-black text-white rounded-full text-sm font-medium hover:bg-black/80 transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <RoomDetailPage
      room={room}
      logs={logs}
      automations={automations}
      onUpdateThermostat={updateThermostat}
      onToggleAutomation={toggleAutomation}
      onAcknowledgeAlert={acknowledgeAlert}
    />
  );
}

export default App;
