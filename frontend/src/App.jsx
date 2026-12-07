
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
  Power,
  RefreshCw,
  Workflow,
} from "lucide-react";

import {
  getAutomationStatus,
  getDashboard,
  getDevices,
  getSensors,
  getActivity,
  updateDevice,
  updateSensors,
  resetSensors,
  updateAutomation,
} from "./api";

import VirtualHome from "./components/VirtualHome";
import EnergyAnalytics from "./components/EnergyAnalytics";

import WaterManagement from "./components/WaterManagement";
import AutomationStudio from "./components/AutomationStudio";
import BudgetPlanner from "./components/BudgetPlanner";
import Overview from "./components/Overview";
import "./App.css";

// ==========================================
// DEVICE ICONS
// ==========================================

function DeviceIcon({ type }) {
  if (type === "fan") return <Fan size={26} />;
  if (type === "ac") return <Wind size={26} />;
  if (type === "pump") return <Droplets size={26} />;

  return <Lightbulb size={26} />;
}

// ==========================================
// MAIN APPLICATION
// ==========================================

const PAGE_TITLES = {
  dashboard: "Home Dashboard",
  "virtual-home": "Virtual Smart Home",
  devices: "Smart Devices",
  energy: "Energy Analytics",
  water: "Water Management",
  automation: "Automation Control",
  rules: "Automation Studio",
  simulation: "Simulation Lab",
  safety: "Safety Centre",
  budget: "Budget Planner",
  activity: "Activity History",
};

function getCurrentPage() {
  const page = window.location.hash.slice(1);
  return Object.hasOwn(PAGE_TITLES, page)
    ? page
    : "dashboard";
}

function App() {
  const [currentPage, setCurrentPage] =
    useState(getCurrentPage);

  useEffect(() => {
    function handleNavigation() {
      setCurrentPage(getCurrentPage());
      window.scrollTo(0, 0);
    }

    window.addEventListener(
      "hashchange",
      handleNavigation
    );

    return () => window.removeEventListener(
      "hashchange",
      handleNavigation
    );
  }, []);

  const [dashboard, setDashboard] = useState({});
  const [devices, setDevices] = useState([]);
  const [sensors, setSensors] = useState({});
  const [draftSensors, setDraftSensors] = useState({});
  const [logs, setLogs] = useState([]);
  const [connected, setConnected] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [automationEnabled, setAutomationEnabled] =
    useState(null);

  // ==========================================
  // LOAD BACKEND DATA
  // ==========================================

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
      setDraftSensors(s.data);
      setLogs(a.data);

      const status = await getAutomationStatus();
      setAutomationEnabled(status.data.automation_enabled);
      setConnected(true);
      setError("");
    } catch {
      setConnected(false);
      setError(
        "Unable to connect to SmartLiving backend. Make sure FastAPI is running."
      );
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  // ==========================================
  // BACKEND ACTIONS
  // ==========================================

  async function performAction(action) {
    setBusy(true);
    setError("");

    try {
      const response = await action();

      const automationStatus =
        response?.data?.automation?.automation_enabled ??
        response?.data?.automation_enabled;

      if (typeof automationStatus === "boolean") {
        setAutomationEnabled(automationStatus);
      }

      await loadData();
    } catch {
      setError(
        "Action failed. Please check the backend."
      );
    } finally {
      setBusy(false);
    }
  }

  function toggleDevice(device) {
    if (!device) return;

    performAction(() =>
      updateDevice(device.id, !device.is_on)
    );
  }

  function changeSensor(key, value) {
    performAction(() =>
      updateSensors({ [key]: value })
    );
  }

  function changeDraftSensor(key, value) {
    setDraftSensors((previous) => ({
      ...previous,
      [key]: value,
    }));
  }

  function toggleAutomation(enabled) {
    performAction(() =>
      updateAutomation(enabled)
    );
  }

  // ==========================================
  // SAFETY ALERTS
  // ==========================================

  const alerts = [
    sensors.gas_detected && "Gas leakage detected",
    sensors.smoke_detected && "Smoke detected",
    sensors.water_leak && "Water leakage detected",
  ].filter(Boolean);

  // ==========================================
  // WEBSITE INTERFACE
  // ==========================================

  return (
    <div className="app-layout" data-page={currentPage}>

      {/* SIDEBAR */}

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
          <a href="#dashboard" className={currentPage === "dashboard" ? "active-nav" : ""}>
            <LayoutDashboard size={20} />
            Dashboard
          </a>

          <a href="#virtual-home" className={currentPage === "virtual-home" ? "active-nav" : ""}>
            <House size={20} />
            Virtual Home
          </a>

          <a href="#devices" className={currentPage === "devices" ? "active-nav" : ""}>
            <Lightbulb size={20} />
            Smart Devices
          </a>

          <a href="#energy" className={currentPage === "energy" ? "active-nav" : ""}>
            <Zap size={20} />
            Energy Analytics
          </a>

          <a href="#water" className={currentPage === "water" ? "active-nav" : ""}><Droplets size={20} />Water Management</a><a href="#automation" className={currentPage === "automation" ? "active-nav" : ""}>
            <Workflow size={20} />
            Automation Control
          </a>

          <a href="#rules" className={currentPage === "rules" ? "active-nav" : ""}><Workflow size={20} />Automation Studio</a><a href="#simulation" className={currentPage === "simulation" ? "active-nav" : ""}>
            <SlidersHorizontal size={20} />
            Simulation Lab
          </a>

          <a href="#safety" className={currentPage === "safety" ? "active-nav" : ""}>
            <ShieldCheck size={20} />
            Safety Centre
          </a>

          <a href="#budget" className={currentPage === "budget" ? "active-nav" : ""}><Zap size={20} />Budget Planner</a><a href="#activity" className={currentPage === "activity" ? "active-nav" : ""}>
            <Activity size={20} />
            Activity Logs
          </a>
        </nav>

        <div className="sidebar-bottom">
          <span className="simulation-badge">
            SOFTWARE SIMULATION
          </span>

          <p>No physical hardware required.</p>
        </div>
      </aside>

      {/* MAIN CONTENT */}

      <main className="main-content">

        {/* DASHBOARD HEADER */}

        <header id="dashboard" className="topbar">
          <div>
            <p className="eyebrow">
              SMART HOME MANAGEMENT
            </p>

            <h1>{PAGE_TITLES[currentPage]}</h1>

            <p>
              Monitor and manage your virtual smart home.
            </p>
          </div>

          <div className="header-actions">
            <span className={connected ? "online" : "offline"}>
              {connected
                ? "● System Online"
                : "● Offline"}
            </span>

            <button
              className="icon-button"
              onClick={loadData}
              aria-label="Refresh dashboard"
              disabled={busy}
            >
              <RefreshCw size={20} />
            </button>
          </div>
        </header>

        {/* ERROR MESSAGE */}

        {error && (
          <div className="error-banner">
            {error}
          </div>
        )}

        {/* DASHBOARD STATISTICS */}

        <section className="stats-grid">
          <div className="stat-card">
            <Thermometer />

            <p>Temperature</p>

            <h2>
              {sensors.temperature ?? "--"}°C
            </h2>

            <small>Virtual room sensor</small>
          </div>

          <div className="stat-card">
            <Droplets />

            <p>Humidity</p>

            <h2>
              {sensors.humidity ?? "--"}%
            </h2>

            <small>Indoor environment</small>
          </div>

          <div className="stat-card">
            <Zap />

            <p>Current Power</p>

            <h2>
              {dashboard.current_power_watts ?? "--"} W
            </h2>

            <small>Calculated appliance load</small>
          </div>

          <div className="stat-card">
            <Power />

            <p>Active Devices</p>

            <h2>
              {dashboard.active_devices ?? "--"}/
              {dashboard.total_devices ?? "--"}
            </h2>

            <small>Virtual appliances</small>
          </div>
        </section>

        {/* INTERACTIVE VIRTUAL HOUSE */}

        <Overview
          sensors={sensors}
          devices={devices}
          connected={connected}
          automationEnabled={automationEnabled}
        />

        <VirtualHome
          devices={devices}
          sensors={sensors}
          onToggle={toggleDevice}
          busy={busy || !connected}
        />

        {/* SMART DEVICES */}

        <section id="devices">
          <div className="section-heading">
            <h2>Smart Devices</h2>

            <p>
              Manage appliances across your home.
            </p>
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
                    <DeviceIcon
                      type={device.device_type}
                    />
                  </div>

                  <button
                    className={`toggle ${
                      device.is_on ? "on" : ""
                    }`}
                    disabled={busy || !connected}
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
                  <span>
                    {device.power_watts} W rated
                  </span>

                  <strong>
                    {device.is_on ? "ON" : "OFF"}
                  </strong>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ENERGY ANALYTICS */}

        <EnergyAnalytics devices={devices} />
        <WaterManagement
          devices={devices}
          sensors={sensors}
          onSensorChange={changeSensor}
          onToggle={toggleDevice}
          busy={busy || !connected}
        />

        {/* AUTOMATION CONTROL */}

        <section id="automation" className="panel">
          <div className="section-heading">
            <h2>Automation Control</h2>

            <p>
              Enable or disable automatic appliance control.
            </p>
          </div>

          <p>
            Status:{" "}

            <strong
              style={{
                color:
                  automationEnabled === true
                    ? "#34d6ab"
                    : "#94a3b8",
              }}
            >
              {automationEnabled === null
                ? "Not yet confirmed"
                : automationEnabled
                ? "Enabled"
                : "Disabled"}
            </strong>
          </p>

          <div className="event-buttons">
            <button
              className="apply-button"
              disabled={busy || !connected}
              onClick={() => toggleAutomation(true)}
            >
              Enable Automation
            </button>

            <button
              className="event"
              disabled={busy || !connected}
              onClick={() => toggleAutomation(false)}
            >
              Disable Automation
            </button>
          </div>

          <div style={{ marginTop: "20px" }}>
            <p>
              • Temperature above 30°C → Fan ON
            </p>

            <p>
              • Light intensity below 25% → Outdoor light ON
            </p>

            <p>
              • Motion detected → Living room light ON
            </p>

            <p>
              • Water tank below 20% → Water pump ON
            </p>

            <p>
              • Water tank at 90% or above → Water pump OFF
            </p>

            <p>
              • Water leakage → Water pump OFF in automation mode
            </p>
          </div>
        </section>

        {/* SIMULATION LAB */}

        <AutomationStudio
          devices={devices}
          sensors={sensors}
          onRefresh={loadData}
          busy={busy || !connected}
        />

        <section id="simulation" className="panel">
          <div className="section-heading">
            <h2>Simulation Lab</h2>

            <p>
              Change virtual sensor readings to test
              intelligent automation.
            </p>
          </div>

          <div className="sensor-grid">
            {[
              [
                "temperature",
                "Temperature",
                15,
                45,
                "°C",
              ],
              [
                "humidity",
                "Humidity",
                0,
                100,
                "%",
              ],
              [
                "light_intensity",
                "Light Intensity",
                0,
                100,
                "%",
              ],
              [
                "water_tank_level",
                "Water Tank",
                0,
                100,
                "%",
              ],
            ].map(([key, label, min, max, unit]) => (
              <div
                className="sensor-control"
                key={key}
              >
                <div className="sensor-label">
                  <label htmlFor={key}>
                    {label}
                  </label>

                  <strong>
                    {draftSensors[key] ?? "--"}
                    {unit}
                  </strong>
                </div>

                <input
                  id={key}
                  type="range"
                  min={min}
                  max={max}
                  value={draftSensors[key] ?? min}
                  disabled={busy || !connected}
                  onChange={(e) =>
                    changeDraftSensor(
                      key,
                      Number(e.target.value)
                    )
                  }
                />

                <button
                  className="apply-button"
                  disabled={busy || !connected}
                  onClick={() =>
                    changeSensor(
                      key,
                      draftSensors[key] ?? min
                    )
                  }
                >
                  Apply Reading
                </button>
              </div>
            ))}
          </div>

          {/* SENSOR EVENTS */}

          <div className="event-buttons">
            {[
              ["motion_detected", "Motion"],
              ["gas_detected", "Gas Leak"],
              ["smoke_detected", "Smoke"],
              ["water_leak", "Water Leak"],
            ].map(([key, label]) => (
              <button
                key={key}
                disabled={busy || !connected}
                className={
                  sensors[key]
                    ? "event active-event"
                    : "event"
                }
                onClick={() =>
                  changeSensor(key, !sensors[key])
                }
              >
                {sensors[key]
                  ? "Reset"
                  : "Simulate"}{" "}
                {label}
              </button>
            ))}

            <button
              className="reset-button"
              disabled={busy || !connected}
              onClick={() =>
                performAction(resetSensors)
              }
            >
              Reset Sensors
            </button>
          </div>
        </section>

        {/* SAFETY CENTRE */}

        <section id="safety" className="panel">
          <div className="section-heading">
            <h2>Safety Centre</h2>

            <p>
              Monitor simulated household safety threats.
            </p>
          </div>

          <div
            className={
              alerts.length || !connected
                ? "safety alert"
                : "safety normal"
            }
          >
            {alerts.length || !connected
              ? <AlertTriangle />
              : <ShieldCheck />}

            <div>
              <h3>
                {!connected
                  ? "Safety Status Unavailable"
                  : alerts.length
                  ? "Safety Alert Detected"
                  : "All Systems Normal"}
              </h3>

              {!connected ? (
                <p>
                  Backend connection unavailable.
                </p>
              ) : alerts.length ? (
                alerts.map((alert) => (
                  <p key={alert}>
                    {alert} — simulated
                  </p>
                ))
              ) : (
                <p>
                  No active simulated safety threats.
                </p>
              )}
            </div>
          </div>

          {/* WATER TANK MONITORING */}

          <div className="water-section">
            <div className="sensor-label">
              <span>Water Tank Level</span>

              <strong>
                {sensors.water_tank_level ?? "--"}%
              </strong>
            </div>

            <div className="progress-track">
              <div
                className="progress-fill"
                style={{
                  width: `${
                    sensors.water_tank_level ?? 0
                  }%`,
                }}
              />
            </div>

            <p
              style={{
                marginTop: "12px",
                fontSize: "13px",
                color: "#94a3b8",
              }}
            >
              {!connected
                ? "Water level unavailable"
                : sensors.water_tank_level < 20
                ? "Low water level"
                : sensors.water_tank_level >= 90
                ? "Water tank nearly full"
                : "Water level normal"}
            </p>
          </div>
        </section>

        {/* ACTIVITY HISTORY */}

        <BudgetPlanner />

        <section id="activity" className="panel">
          <div className="section-heading">
            <h2>Recent Activity</h2>

            <p>
              Monitor automatic system actions.
            </p>
          </div>

          {logs.length === 0 && (
            <p>No automation events yet.</p>
          )}

          {logs.slice(0, 15).map((log, index) => (
            <div
              className="log-row"
              key={`${log.timestamp}-${index}`}
            >
              <Activity size={18} />

              <div>
                <p>{log.message}</p>

                <small>
                  {new Date(
                    log.timestamp
                  ).toLocaleString()}
                </small>
              </div>
            </div>
          ))}
        </section>

        {/* FOOTER */}

        <footer>
          SmartLiving © 2026 · Academic Software Prototype

          <br />
          <br />

          Innovation and Design Thinking Lab (AID 151)

          <br />
          <br />

          KCC Institute of Technology and Management

          <br />
          <br />

          Developed by Naman Gupta
        </footer>
      </main>
    </div>
  );
}

export default App;





