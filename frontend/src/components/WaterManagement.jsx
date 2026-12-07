
import { useState, useEffect } from "react";

import {
  Droplets,
  AlertTriangle,
  Power,
  Clock,
  Lightbulb,
} from "lucide-react";

import "./WaterManagement.css";


export default function WaterManagement({
  devices = [],
  sensors = {},
  onSensorChange,
  onToggle,
  busy = false,
}) {
  const [capacity, setCapacity] = useState(1000);
  const [dailyUsage, setDailyUsage] = useState(400);
  const [leakRate, setLeakRate] = useState(5);

  const level = sensors.water_tank_level ?? 0;

  const availableWater = (capacity * level) / 100;

  const leakDetected = Boolean(sensors.water_leak);

  const dailyWaste = leakDetected
    ? leakRate * 24
    : 0;

  const totalDailyUsage = dailyUsage + dailyWaste;

  const remainingDays =
    totalDailyUsage > 0
      ? availableWater / totalDailyUsage
      : Infinity;

  const pump = devices.find(
    (device) => device.device_type === "pump"
  );
useEffect(() => {
  if (!pump?.is_on || leakDetected || busy || level >= 100) {
    return;
  }

  const timer = setTimeout(() => {
    const newLevel = Math.min(100, level + 5);

    onSensorChange("water_tank_level", newLevel);
  }, 2000);

  return () => clearTimeout(timer);
}, [
  pump?.is_on,
  leakDetected,
  level,
  busy,
  onSensorChange
]);
  async function simulateUsage() {
    const newWater = Math.max(
      0,
      availableWater - dailyUsage - dailyWaste
    );

    const newLevel = (newWater / capacity) * 100;

    onSensorChange(
      "water_tank_level",
      Number(newLevel.toFixed(2))
    );
  }

  function refillTank() {
    if (leakDetected) return;

    onSensorChange("water_tank_level", 100);
  }

  return (
    <section id="water" className="water-panel">

      <div className="water-heading">
        <div>
          <h2>
            <Droplets size={24} />
            Water Management
          </h2>

          <p>
            Monitor and manage virtual household
            water resources.
          </p>
        </div>

        <span className="water-badge">
          SIMULATION MODE
        </span>
      </div>

      {/* WATER STATISTICS */}

      <div className="water-stats">

        <div className="water-stat">
          <Droplets />
          <p>Available Water</p>
          <h2>{availableWater.toFixed(0)} L</h2>
        </div>

        <div className="water-stat">
          <Clock />
          <p>Remaining Supply</p>
          <h2>
            {Number.isFinite(remainingDays)
              ? `${remainingDays.toFixed(2)} Days`
              : "Unlimited"}
          </h2>
        </div>

        <div className="water-stat">
          <Power />
          <p>Water Pump</p>
          <h2>
            {pump
              ? pump.is_on
                ? "ON"
                : "OFF"
              : "Unavailable"}
          </h2>
        </div>

        <div className="water-stat">
          <AlertTriangle />
          <p>Estimated Daily Wastage</p>
          <h2>{dailyWaste.toFixed(0)} L</h2>
        </div>

      </div>

      {/* VISUAL WATER TANK */}

      <div className="water-main">

        <div className="tank-container">

          <div className="tank-cap" />

          <div className="large-tank">

            <div
              className="large-tank-fill"
              style={{ height: `${level}%` }}
            />

            <div className="tank-markings">
              <span>100%</span>
              <span>75%</span>
              <span>50%</span>
              <span>25%</span>
              <span>0%</span>
            </div>

            <div className="tank-value">
              <h1>{level.toFixed(1)}%</h1>

              <p>
                {availableWater.toFixed(0)} litres
              </p>
            </div>

          </div>

          <p>{capacity} L Tank Capacity</p>

        </div>

        {/* WATER CONFIGURATION */}

        <div className="water-controls">

          <label>Tank Capacity (Litres)</label>

          <input
            type="number"
            min="100"
            max="10000"
            value={capacity}
            onChange={(e) =>
              setCapacity(
                Math.max(
                  100,
                  Math.min(10000, Number(e.target.value))
                )
              )
            }
          />

          <label>Estimated Daily Consumption (L)</label>

          <input
            type="number"
            min="0"
            max="10000"
            value={dailyUsage}
            onChange={(e) =>
              setDailyUsage(
                Math.max(
                  0,
                  Math.min(10000, Number(e.target.value))
                )
              )
            }
          />

          <label>Simulated Leakage Rate (L/hour)</label>

          <input
            type="number"
            min="0"
            max="100"
            value={leakRate}
            onChange={(e) =>
              setLeakRate(
                Math.max(
                  0,
                  Math.min(100, Number(e.target.value))
                )
              )
            }
          />

          <button
            disabled={busy}
            className="water-button"
            onClick={simulateUsage}
          >
            Simulate One Day of Water Usage
          </button>

          <button
            disabled={busy || leakDetected}
            className="water-button"
            onClick={refillTank}
          >
            Simulate Tank Refill
          </button>

          <button
            disabled={busy || !pump || leakDetected}
            className="water-button"
            onClick={() => onToggle(pump)}
          >
            {pump?.is_on
              ? "Switch Pump OFF"
              : "Switch Pump ON"}
          </button>

          <button
            disabled={busy}
            className={
              leakDetected
                ? "leak-button leak-active"
                : "leak-button"
            }
            onClick={() =>
              onSensorChange(
                "water_leak",
                !leakDetected
              )
            }
          >
            {leakDetected
              ? "Reset Leakage"
              : "Simulate Water Leakage"}
          </button>

        </div>

      </div>

      {/* WATER SAFETY */}

      {leakDetected && (
        <div className="water-alert">
          <AlertTriangle />

          <div>
            <h3>Water Leakage Detected</h3>

            <p>
              Estimated additional wastage:
              {" "}{dailyWaste} litres per day.
            </p>

            <p>
              Pump status:
              {" "}{pump?.is_on ? "ON" : "OFF"}.
              Enable automation for automatic
              pump shutdown.
            </p>
          </div>
        </div>
      )}

      {/* RECOMMENDATIONS */}

      <div className="water-recommendation">

        <Lightbulb size={26} />

        <div>
          <h3>Smart Water Recommendations</h3>

          {leakDetected ? (
            <p>
              Address the simulated leakage to
              prevent further water wastage.
            </p>
          ) : level < 20 ? (
            <p>
              Water level is low. Refill the tank
              and reduce unnecessary water usage.
            </p>
          ) : (
            <p>
              Tank level is within the normal
              operating range.
            </p>
          )}

          <p>
            Reducing daily water consumption by
            10% could save approximately
            {" "}{(dailyUsage * 0.1 * 30).toFixed(0)}
            {" "}litres over 30 days.
          </p>

        </div>

      </div>

      <p className="water-disclaimer">
        All water quantities are simulated estimates.
        Tank refill and daily usage are demonstration
        actions, not physical measurements.
      </p>

    </section>
  );
}
