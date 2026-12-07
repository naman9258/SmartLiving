
import { useEffect, useState } from "react";
import {
  House,
  LayoutDashboard,
  Lightbulb,
  Fan,
  Wind,
  Droplets,
  Thermometer,
  Zap,
  ShieldCheck,
  AlertTriangle,
  Activity,
  SlidersHorizontal,
  Sun,
  Power,
  RefreshCw,
} from "lucide-react";

import {
  getDashboard,
  getDevices,
  getSensors,
  getActivity,
  updateDevice,
  updateSensors,
  resetSensors,
} from "./api";

import "./App.css";

function App() {
  const [dashboard, setDashboard] = useState({});
  const [devices, setDevices] = useState([]);
  const [sensors, setSensors] = useState({});
  const [logs, setLogs] = useState([]);
  const [connected, setConnected] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function loadData() {
    try {
      const [d, v, s, a] = await Promise.all([
        getDashboard(),
        getDevices(),
        getSensors(),
        getActivity(),
      ]);

      setDashboard(d.data);
      setDevices(v.data);
      setSensors(s.data);
      setLogs(a.data);
      setConnected(true);
      setError("");
    } catch {
      setConnected(false);
      setError("Unable to connect to SmartLiving backend.");
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  async function performAction(action) {
    setBusy(true);

    try {
      await action();
      await loadData();
    } catch {
      setError("Action failed. Please check the backend.");
    } finally {
      setBusy(false);
    }
  }

  function toggleDevice(device) {
    performAction(() =>
      updateDevice(device.id, !device.is_on)
    );
  }

  function changeSensor(key, value) {
    performAction(() =>
      updateSensors({ [key]: value })
    );
  }

  const alerts = [
    sensors.gas_detected && "Gas leakage detected",
    sensors.smoke_detected && "Smoke detected",
    sensors.water_leak && "Water leakage detected",
  ].filter(Boolean);

  function DeviceIcon({ type }) {
    if (type === "fan") return <Fan size={26} />;
    if (type === "ac") return <Wind size={26} />;
    if (type === "pump") return <Droplets size={26} />;
    return <Lightbulb size={26} />;
  }

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="brand">
          <House size={30} />
          <div>
            <h2>SmartLiving</h2>
            <small>Intelligent Home</small>
          </div>
        </div>

        <p className="menu-title">WORKSPACE</p>

        <nav>
          <a href="#dashboard">
            <LayoutDashboard size={20} /> Dashboard
          </a>
          <a href="#devices">
            <Lightbulb size={20} /> Smart Devices
          </a>
          <a href="#simulation">
            <SlidersHorizontal size={20} /> Simulation Lab
          </a>
          <a href="#safety">
            <ShieldCheck size={20} /> Safety Centre
          </a>
          <a href="#activity">
            <Activity size={20} /> Activity Logs
          </a>
        </nav>

        <div className="sidebar-bottom">
          <span className="simulation-badge">
            SOFTWARE SIMULATION
          </span>
          <p>No physical hardware required.</p>
        </div>
      </aside>

      <main className="main-content">
        <header id="dashboard" className="topbar">
          <div>
            <p className="eyebrow">SMART HOME MANAGEMENT</p>
            <h1>Home Dashboard</h1>
            <p>Monitor and manage your virtual home.</p>
          </div>

          <div className="header-actions">
            <span className={connected ? "online" : "offline"}>
              {connected ? "● System Online" : "● Offline"}
            </span>

            <button
              className="icon-button"
              onClick={loadData}
              aria-label="Refresh"
              disabled={busy}
            >
              <RefreshCw size={20} />
            </button>
          </div>
        </header>

        {error && <div className="error-banner">{error}</div>}

        <section className="stats-grid">
          <div className="stat-card">
            <Thermometer />
            <p>Temperature</p>
            <h2>{sensors.temperature ?? "--"}°C</h2>
            <small>Virtual room sensor</small>
          </div>

          <div className="stat-card">
            <Droplets />
            <p>Humidity</p>
            <h2>{sensors.humidity ?? "--"}%</h2>
            <small>Indoor environment</small>
          </div>

          <div className="stat-card">
            <Zap />
            <p>Current Power</p>
            <h2>{dashboard.current_power_watts ?? 0} W</h2>
            <small>Calculated appliance load</small>
          </div>

          <div className="stat-card">
            <Power />
            <p>Active Devices</p>
            <h2>
              {dashboard.active_devices ?? 0}/
              {dashboard.total_devices ?? 0}
            </h2>
            <small>Virtual appliances</small>
          </div>
        </section>

        <section id="devices">
          <div className="section-heading">
            <h2>Smart Devices</h2>
            <p>Manage appliances across your home.</p>
          </div>

          <div className="device-grid">
            {devices.map((device) => (
              <div
                key={device.id}
                className={`device-card ${
                  device.is_on ? "active" : ""
                }`}
              >
                <div className="device-top">
                  <div className="device-icon">
                    <DeviceIcon type={device.device_type} />
                  </div>

                  <button
                    className={`toggle ${
                      device.is_on ? "on" : ""
                    }`}
                    disabled={busy}
                    role="switch"
                    aria-checked={device.is_on}
                    aria-label={device.name}
                    onClick={() => toggleDevice(device)}
                  >
                    <span />
                  </button>
                </div>

                <h3>{device.name}</h3>
                <p>{device.room}</p>

                <div className="device-footer">
                  <span>{device.power_watts} W rated</span>
                  <strong>
                    {device.is_on ? "ON" : "OFF"}
                  </strong>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section id="simulation" className="panel">
          <div className="section-heading">
            <h2>Simulation Lab</h2>
            <p>Change virtual sensor readings to test automation.</p>
          </div>

          <div className="sensor-grid">
            {[
              ["temperature", "Temperature", 15, 45, "°C"],
              ["humidity", "Humidity", 0, 100, "%"],
              ["light_intensity", "Light Intensity", 0, 100, "%"],
              ["water_tank_level", "Water Tank", 0, 100, "%"],
            ].map(([key, label, min, max, unit]) => (
              <div className="sensor-control" key={key}>
                <div className="sensor-label">
                  <label htmlFor={key}>{label}</label>
                  <strong>{sensors[key] ?? min}{unit}</strong>
                </div>

                <input
                  id={key}
                  type="range"
                  min={min}
                  max={max}
                  value={sensors[key] ?? min}
                  onChange={(e) => {
                    setSensors((previous) => ({
                      ...previous,
                      [key]: Number(e.target.value),
                    }));
                  }}
                />

                <button
                  className="apply-button"
                  disabled={busy}
                  onClick={() => changeSensor(key, sensors[key])}
                >
                  Apply Reading
                </button>
              </div>
            ))}
          </div>

          <div className="event-buttons">
            {[
              ["motion_detected", "Motion"],
              ["gas_detected", "Gas Leak"],
              ["smoke_detected", "Smoke"],
              ["water_leak", "Water Leak"],
            ].map(([key, label]) => (
              <button
                key={key}
                disabled={busy}
                className={sensors[key] ? "event active-event" : "event"}
                onClick={() => changeSensor(key, !sensors[key])}
              >
                {sensors[key] ? "Reset" : "Simulate"} {label}
              </button>
            ))}

            <button
              className="reset-button"
              disabled={busy}
              onClick={() => performAction(resetSensors)}
            >
              Reset Sensors
            </button>
          </div>
        </section>

        <section id="safety" className="panel">
          <h2>Safety Centre</h2>

          <div className={alerts.length ? "safety alert" : "safety normal"}>
            {alerts.length ? <AlertTriangle /> : <ShieldCheck />}
            <div>
              <h3>
                {alerts.length
                  ? "Safety alert detected"
                  : "All Systems Normal"}
              </h3>

              {alerts.length ? (
                alerts.map((alert) => (
                  <p key={alert}>{alert} — simulated</p>
                ))
              ) : (
                <p>No active simulated safety threats.</p>
              )}
            </div>
          </div>

          <div className="water-section">
            <div className="sensor-label">
              <span>Water Tank Level</span>
              <strong>{sensors.water_tank_level ?? 0}%</strong>
            </div>

            <div className="progress-track">
              <div
                className="progress-fill"
                style={{
                  width: `${sensors.water_tank_level ?? 0}%`,
                }}
              />
            </div>
          </div>
        </section>

        <section id="activity" className="panel">
          <h2>Recent Activity</h2>

          {logs.length === 0 && <p>No automation events yet.</p>}

          {logs.slice(0, 10).map((log, index) => (
            <div className="log-row" key={index}>
              <Activity size={18} />
              <div>
                <p>{log.message}</p>
                <small>
                  {new Date(log.timestamp).toLocaleString()}
                </small>
              </div>
            </div>
          ))}
        </section>

        <footer>
          SmartLiving © 2026 · Academic Software Prototype
        </footer>
      </main>
    </div>
  );
}

export default App;
