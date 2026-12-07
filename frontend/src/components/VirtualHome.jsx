
import {
  House,
  Lightbulb,
  Fan,
  Wind,
  Droplets,
  Flame,
  Sofa,
  BedDouble,
  CookingPot,
  Trees,
  AlertTriangle,
} from "lucide-react";

import "./VirtualHome.css";

export default function VirtualHome({
  devices = [],
  sensors = {},
  onToggle,
  busy = false,
}) {
  function findDevice(name) {
    return devices.find((device) => device.name === name);
  }

  function isOn(name) {
    return Boolean(findDevice(name)?.is_on);
  }

  function DeviceButton({ name, Icon, label }) {
    const device = findDevice(name);

    return (
      <button
        className={`home-device ${
          device?.is_on ? "device-on" : ""
        }`}
        disabled={!device || busy}
        aria-pressed={Boolean(device?.is_on)}
        onClick={() => onToggle(device)}
      >
        <Icon
          size={28}
          className={
            name === "Bedroom Fan" && device?.is_on
              ? "spinning-fan"
              : ""
          }
        />

        <span>{label}</span>

        <small>
          {device ? (device.is_on ? "ON" : "OFF") : "Unavailable"}
        </small>
      </button>
    );
  }

  return (
    <section id="virtual-home" className="virtual-home">
      <div className="virtual-header">
        <div>
          <h2>
            <House size={24} /> Virtual Smart Home
          </h2>
          <p>Interact with your virtual appliances.</p>
        </div>

        <span className="virtual-label">
          DIGITAL TWIN SIMULATION
        </span>
      </div>

      <div className="floor-plan">

        {/* Living room */}
        <div className={`room living-room ${
          isOn("Living Room Light") ? "illuminated" : ""
        }`}>
          <div className="room-heading">
            <Sofa />
            <h3>Living Room</h3>
          </div>

          <div className="room-furniture">🛋️</div>

          <DeviceButton
            name="Living Room Light"
            Icon={Lightbulb}
            label="Light"
          />

          <span className="room-status">
            {sensors.motion_detected
              ? "Motion detected"
              : "No motion"}
          </span>
        </div>

        {/* Bedroom */}
        <div className="room bedroom">
          <div className="room-heading">
            <BedDouble />
            <h3>Bedroom</h3>
          </div>

          <div className="room-furniture">🛏️</div>

          <div className="room-devices">
            <DeviceButton
              name="Bedroom Fan"
              Icon={Fan}
              label="Fan"
            />

            <DeviceButton
              name="Air Conditioner"
              Icon={Wind}
              label="AC"
            />
          </div>

          <span className="room-status">
            {sensors.temperature ?? "--"}°C
          </span>
        </div>

        {/* Kitchen */}
        <div className={`room kitchen ${
          isOn("Kitchen Light") ? "illuminated" : ""
        } ${
          sensors.gas_detected || sensors.smoke_detected
            ? "room-danger"
            : ""
        }`}>
          <div className="room-heading">
            <CookingPot />
            <h3>Kitchen</h3>
          </div>

          <div className="room-furniture">🍳</div>

          <DeviceButton
            name="Kitchen Light"
            Icon={Lightbulb}
            label="Light"
          />

          <span className="room-status">
            <Flame size={16} />
            {sensors.gas_detected
              ? "Gas alert"
              : sensors.smoke_detected
              ? "Smoke alert"
              : "No simulated threat"}
          </span>
        </div>

        {/* Utility room */}
        <div className={`room utility ${
          sensors.water_leak ? "room-danger" : ""
        }`}>
          <div className="room-heading">
            <Droplets />
            <h3>Utility Room</h3>
          </div>

          <div className="virtual-tank">
            <div
              className="tank-water"
              style={{
                height: `${sensors.water_tank_level ?? 0}%`,
              }}
            />

            <strong>
              {sensors.water_tank_level ?? 0}%
            </strong>
          </div>

          <DeviceButton
            name="Water Pump"
            Icon={Droplets}
            label="Pump"
          />

          <span className="room-status">
            {sensors.water_leak
              ? "Water leakage detected"
              : "No leakage detected"}
          </span>
        </div>

        {/* Outdoor area */}
        <div className={`room outdoor ${
          isOn("Outdoor Light") ? "illuminated" : ""
        }`}>
          <div className="room-heading">
            <Trees />
            <h3>Outdoor Area</h3>
          </div>

          <div className="garden">🌳 🌿 🌳 🌿 🌳</div>

          <DeviceButton
            name="Outdoor Light"
            Icon={Lightbulb}
            label="Garden Light"
          />

          <span className="room-status">
            Light intensity: {sensors.light_intensity ?? "--"}%
          </span>
        </div>
      </div>

      {(sensors.gas_detected ||
        sensors.smoke_detected ||
        sensors.water_leak) && (
        <div className="home-warning">
          <AlertTriangle size={22} />
          Simulated safety threat detected. Check Safety Centre.
        </div>
      )}

      <p className="home-caption">
        Click appliances to control them. Change readings
        in the Simulation Lab to test automatic responses.
      </p>
    </section>
  );
}
