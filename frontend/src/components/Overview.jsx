
import {
  House,
  Lightbulb,
  Zap,
  Droplets,
  ShieldCheck,
  Workflow,
  Wallet,
  SlidersHorizontal,
  ArrowUpRight,
  AlertTriangle,
} from "lucide-react";

const modules = [
  {
    title: "Virtual Home",
    description: "Explore and control your virtual house.",
    icon: House,
    page: "virtual-home",
  },
  {
    title: "Smart Devices",
    description: "Manage all household appliances.",
    icon: Lightbulb,
    page: "devices",
  },
  {
    title: "Energy Analytics",
    description: "Estimate electricity usage and bills.",
    icon: Zap,
    page: "energy",
  },
  {
    title: "Water Management",
    description: "Monitor water supply and leakage.",
    icon: Droplets,
    page: "water",
  },
  {
    title: "Safety Centre",
    description: "Monitor simulated household risks.",
    icon: ShieldCheck,
    page: "safety",
  },
  {
    title: "Automation Studio",
    description: "Create intelligent IF–THEN rules.",
    icon: Workflow,
    page: "rules",
  },
  {
    title: "Simulation Lab",
    description: "Experiment with virtual sensors.",
    icon: SlidersHorizontal,
    page: "simulation",
  },
  {
    title: "Budget Planner",
    description: "Plan affordable smart-home upgrades.",
    icon: Wallet,
    page: "budget",
  },
];

export default function Overview({
  sensors = {},
  devices = [],
  connected = false,
  automationEnabled = null,
}) {
  const alerts = [
    sensors.gas_detected && "Gas leakage",
    sensors.smoke_detected && "Smoke detection",
    sensors.water_leak && "Water leakage",
  ].filter(Boolean);

  return (
    <section id="overview">

      <div className="overview-hero">
        <div className="overview-hero-content">

          <span className="overview-tag">
            INTELLIGENT LIVING
          </span>

          <h2>
            A smarter home.
            <br />
            A better tomorrow.
          </h2>

          <p>
            Experience affordable home automation,
            intelligent safety monitoring and sustainable
            resource management — entirely through software.
          </p>

          <a
            href="#virtual-home"
            className="overview-primary"
          >
            Explore Virtual Home
            <ArrowUpRight size={18} />
          </a>

        </div>

        <House
          className="overview-hero-icon"
          strokeWidth={0.8}
        />
      </div>

      <div className="overview-status">

        <div className="overview-status-item">
          <ShieldCheck size={24} />

          <div>
            <small>System Status</small>
            <h3>
              {!connected
                ? "Offline"
                : alerts.length
                ? "Attention Required"
                : "Normal"}
            </h3>
          </div>
        </div>

        <div className="overview-status-item">
          <Workflow size={24} />

          <div>
            <small>Automation</small>
            <h3>
              {automationEnabled === null
                ? "Unknown"
                : automationEnabled
                ? "Enabled"
                : "Disabled"}
            </h3>
          </div>
        </div>

        <div className="overview-status-item">
          <Droplets size={24} />

          <div>
            <small>Water Tank</small>
            <h3>
              {sensors.water_tank_level ?? "--"}%
            </h3>
          </div>
        </div>

      </div>

      {connected && alerts.length > 0 && (
        <div className="overview-alert">
          <AlertTriangle />

          <div>
            <strong>Simulated Safety Alert</strong>
            <p>{alerts.join(", ")}</p>
          </div>

          <a href="#safety">
            View Safety Centre
          </a>
        </div>
      )}

      <div className="section-heading">
        <h2>Explore Your Smart Home</h2>

        <p>
          Access all management and simulation tools.
        </p>
      </div>

      <div className="overview-module-grid">

        {modules.map((module) => {
          const Icon = module.icon;

          return (
            <a
              href={`#${module.page}`}
              className="overview-module"
              key={module.page}
            >
              <div className="overview-module-top">
                <div className="overview-module-icon">
                  <Icon size={25} />
                </div>

                <ArrowUpRight size={19} />
              </div>

              <h3>{module.title}</h3>

              <p>{module.description}</p>
            </a>
          );
        })}

      </div>

      <div className="panel">

        <h2>About SmartLiving</h2>

        <p>
          SmartLiving is a software-based smart-home
          simulation developed to demonstrate accessible
          home automation, safety awareness and efficient
          management of household resources.
        </p>

        <p>
          The platform currently manages {devices.length}
          {" "}virtual appliances using a Python backend,
          React interface and SQLite database.
        </p>

        <p style={{ color: "#34d6ab" }}>
          Zero hardware requirements. Zero software
          development fees.
        </p>

      </div>

    </section>
  );
}
