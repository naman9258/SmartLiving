
import { useState } from "react";

import {
  Zap,
  IndianRupee,
  TrendingDown,
  BarChart3,
  Lightbulb,
} from "lucide-react";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import "./EnergyAnalytics.css";

const defaultHours = {
  "Living Room Light": 5,
  "Bedroom Fan": 8,
  "Kitchen Light": 4,
  "Outdoor Light": 6,
  "Air Conditioner": 4,
  "Water Pump": 1,
};

export default function EnergyAnalytics({
  devices = [],
}) {
  const [tariff, setTariff] = useState(7);
  const [hours, setHours] = useState(defaultHours);
  const [days, setDays] = useState(30);

  const data = devices.map((device) => {
    const usageHours = hours[device.name] ?? 1;

    const dailyEnergy =
      (device.power_watts * usageHours) / 1000;

    const monthlyEnergy = dailyEnergy * days;

    return {
      id: device.id,
      name: device.name,
      power: device.power_watts,
      hours: usageHours,
      dailyEnergy,
      monthlyEnergy,
      cost: monthlyEnergy * tariff,
    };
  });

  const currentPower = devices.reduce(
    (total, device) =>
      total + (device.is_on ? device.power_watts : 0),
    0
  );

  const dailyEnergy = data.reduce(
    (total, device) => total + device.dailyEnergy,
    0
  );

  const monthlyEnergy = dailyEnergy * days;

  const monthlyBill = monthlyEnergy * tariff;

  const highestConsumer = [...data].sort(
    (a, b) => b.monthlyEnergy - a.monthlyEnergy
  )[0];

  const possibleSavings =
    highestConsumer && highestConsumer.hours >= 1
      ? (highestConsumer.power / 1000) * days * tariff
      : 0;

  return (
    <section id="energy" className="energy-panel">
      <div className="energy-heading">
        <div>
          <h2>
            <Zap size={24} /> Energy Analytics
          </h2>

          <p>
            Estimate household electricity consumption
            and optimize your energy budget.
          </p>
        </div>

        <span className="energy-label">
          SIMULATED ESTIMATES
        </span>
      </div>

      <div className="energy-settings">
        <div>
          <label htmlFor="tariff">
            Electricity tariff (₹/kWh)
          </label>

          <input
            id="tariff"
            type="number"
            min="0"
            max="100"
            step="0.5"
            value={tariff}
            onChange={(e) =>
              setTariff(
                Math.max(
                  0,
                  Math.min(100, Number(e.target.value))
                )
              )
            }
          />
        </div>

        <div>
          <label htmlFor="billing-days">
            Billing period (days)
          </label>

          <input
            id="billing-days"
            type="number"
            min="1"
            max="31"
            value={days}
            onChange={(e) =>
              setDays(
                Math.max(
                  1,
                  Math.min(31, Number(e.target.value))
                )
              )
            }
          />
        </div>
      </div>

      <div className="energy-stats">
        <div className="energy-stat">
          <Zap />
          <p>Current Load</p>
          <h2>{currentPower.toFixed(0)} W</h2>
          <small>Active virtual devices</small>
        </div>

        <div className="energy-stat">
          <BarChart3 />
          <p>Estimated Daily Usage</p>
          <h2>{dailyEnergy.toFixed(2)} kWh</h2>
          <small>Based on configured hours</small>
        </div>

        <div className="energy-stat">
          <Zap />
          <p>Billing Period Usage</p>
          <h2>{monthlyEnergy.toFixed(2)} kWh</h2>
          <small>{days}-day projection</small>
        </div>

        <div className="energy-stat">
          <IndianRupee />
          <p>Estimated Electricity Bill</p>
          <h2>₹{monthlyBill.toFixed(2)}</h2>
          <small>Energy charges only</small>
        </div>
      </div>

      <div className="energy-chart">
        <h3>Appliance-wise Energy Consumption</h3>

        <ResponsiveContainer width="100%" height={320}>
          <BarChart data={data}>
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="#304056"
            />

            <XAxis
              dataKey="name"
              stroke="#94a3b8"
              tick={{ fontSize: 10 }}
              interval={0}
              angle={-15}
              textAnchor="end"
              height={75}
            />

            <YAxis stroke="#94a3b8" />

            <Tooltip
              contentStyle={{
                background: "#131d2e",
                border: "1px solid #304056",
                borderRadius: "10px",
              }}
              formatter={(value) => [
                `${Number(value).toFixed(2)} kWh`,
                "Estimated usage",
              ]}
            />

            <Bar
              dataKey="monthlyEnergy"
              fill="#34d6ab"
              radius={[6, 6, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <h3>Appliance Usage Configuration</h3>

      <div className="energy-table-wrapper">
        <table className="energy-table">
          <thead>
            <tr>
              <th>Appliance</th>
              <th>Power</th>
              <th>Hours / Day</th>
              <th>Energy</th>
              <th>Estimated Cost</th>
            </tr>
          </thead>

          <tbody>
            {data.map((device) => (
              <tr key={device.id}>
                <td>{device.name}</td>

                <td>{device.power} W</td>

                <td>
                  <input
                    type="number"
                    min="0"
                    max="24"
                    step="0.5"
                    aria-label={`${device.name} hours per day`}
                    value={device.hours}
                    onChange={(e) =>
                      setHours((previous) => ({
                        ...previous,
                        [device.name]: Math.max(
                          0,
                          Math.min(
                            24,
                            Number(e.target.value)
                          )
                        ),
                      }))
                    }
                  />
                </td>

                <td>
                  {device.monthlyEnergy.toFixed(2)} kWh
                </td>

                <td>₹{device.cost.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {highestConsumer && (
        <div className="energy-recommendation">
          <Lightbulb size={28} />

          <div>
            <h3>Smart Energy Recommendation</h3>

            <p>
              {highestConsumer.name} has the highest
              projected electricity consumption.
            </p>

            <p>
              {highestConsumer.hours >= 1
                ? `Reducing its usage by one hour per day could save approximately ₹${possibleSavings.toFixed(2)} per billing period.`
                : "Review appliance usage to identify further saving opportunities."}
            </p>

            <strong>
              <TrendingDown size={18} />
              Potential savings: ₹
              {possibleSavings.toFixed(2)}
            </strong>
          </div>
        </div>
      )}

      <p className="energy-disclaimer">
        Estimates are based on rated appliance wattage,
        configured usage hours and a flat electricity
        tariff. Actual electricity bills may include
        slab rates, taxes and fixed charges.
      </p>
    </section>
  );
}
