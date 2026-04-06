import { useState, useEffect, useCallback } from "react";
import "@/App.css";
import { BrowserRouter, Routes, Route, useNavigate } from "react-router-dom";
import axios from "axios";
import CompactWidget from "@/components/CompactWidget";
import RoomDetailPage from "@/components/RoomDetailPage";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

function WidgetPage() {
  const navigate = useNavigate();
  const [room, setRoom] = useState(null);
  const [config, setConfig] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchRoom = useCallback(async () => {
    try {
      const [roomRes, configRes] = await Promise.all([
        axios.get(`${API}/rooms/room-6`),
        axios.get(`${API}/rooms/room-6/config`)
      ]);
      setRoom(roomRes.data);
      setConfig(configRes.data);
    } catch (e) {
      console.error("Failed to fetch:", e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchRoom(); }, [fetchRoom]);

  const applyConfig = async (newConfig) => {
    try {
      setLoading(true);
      await axios.post(`${API}/rooms/room-6/configure`, newConfig);
      await fetchRoom();
    } catch (e) {
      console.error("Failed to configure:", e);
    } finally {
      setLoading(false);
    }
  };

  const handleWidgetClick = () => {
    navigate("/room/room-6");
  };

  if (loading && !room) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: '#F2F2F7' }}>
        <div className="flex flex-col items-center gap-3" data-testid="loading-spinner">
          <div className="w-8 h-8 border-2 border-black/10 border-t-black rounded-full animate-spin" />
          <p className="text-xs text-[#8E8E93] font-medium" style={{ fontFamily: 'Manrope, sans-serif' }}>Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ background: '#F2F2F7' }} data-testid="widget-page">
      <div className="w-full max-w-[420px]">
        <p className="text-[10px] uppercase tracking-[0.2em] text-[#8E8E93] font-semibold mb-3 text-center" style={{ fontFamily: 'Manrope, sans-serif' }}>
          CLICK WIDGET TO VIEW ROOM DETAILS
        </p>
        <CompactWidget
          room={room}
          config={config}
          onConfigChange={applyConfig}
          onClick={handleWidgetClick}
          loading={loading}
        />
      </div>
    </div>
  );
}

function DetailPage() {
  const navigate = useNavigate();
  const [room, setRoom] = useState(null);
  const [logs, setLogs] = useState([]);
  const [automations, setAutomations] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchRoom = useCallback(async () => {
    try {
      const res = await axios.get(`${API}/rooms/room-6`);
      setRoom(res.data);
    } catch (e) {
      console.error(e);
    }
  }, []);

  const fetchLogs = useCallback(async () => {
    try {
      const res = await axios.get(`${API}/rooms/room-6/logs`);
      setLogs(res.data);
    } catch (e) { console.error(e); }
  }, []);

  const fetchAutomations = useCallback(async () => {
    try {
      const res = await axios.get(`${API}/rooms/room-6/automations`);
      setAutomations(res.data);
    } catch (e) { console.error(e); }
  }, []);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      await Promise.all([fetchRoom(), fetchLogs(), fetchAutomations()]);
      setLoading(false);
    };
    load();
  }, [fetchRoom, fetchLogs, fetchAutomations]);

  const updateThermostat = async (id, updates) => {
    await axios.put(`${API}/rooms/room-6/thermostats/${id}`, updates);
    await fetchRoom();
  };

  const toggleAutomation = async (id, enabled) => {
    await axios.put(`${API}/rooms/room-6/automations/${id}`, { enabled });
    await fetchAutomations();
  };

  const acknowledgeAlert = async (id) => {
    await axios.put(`${API}/rooms/room-6/alerts/${id}/acknowledge`);
    await fetchRoom();
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: '#F2F2F7' }}>
        <div className="w-8 h-8 border-2 border-black/10 border-t-black rounded-full animate-spin" />
      </div>
    );
  }

  if (!room) return null;

  return (
    <RoomDetailPage
      room={room}
      logs={logs}
      automations={automations}
      onUpdateThermostat={updateThermostat}
      onToggleAutomation={toggleAutomation}
      onAcknowledgeAlert={acknowledgeAlert}
      onBack={() => navigate("/")}
    />
  );
}

function App() {
  return (
    <div className="App">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<WidgetPage />} />
          <Route path="/room/:roomId" element={<DetailPage />} />
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;
