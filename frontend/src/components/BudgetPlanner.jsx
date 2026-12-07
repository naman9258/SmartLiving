
import { useState } from "react";

import {
  Wallet,
  Lightbulb,
  Plug,
  Scan,
  Flame,
  ShieldCheck,
  Droplets,
  Zap,
  Waves,
  Cpu,
  Plus,
  Minus,
  AlertTriangle,
  CheckCircle,
} from "lucide-react";

import "./BudgetPlanner.css";

const catalogue = [
  {
    id: 1,
    name: "Smart LED Bulb",
    category: "Automation",
    price: 750,
    icon: Lightbulb,
  },
  {
    id: 2,
    name: "Smart Plug",
    category: "Automation",
    price: 1000,
    icon: Plug,
  },
  {
    id: 3,
    name: "Motion Sensor",
    category: "Automation",
    price: 650,
    icon: Scan,
  },
  {
    id: 4,
    name: "Gas Detector",
    category: "Safety",
    price: 1200,
    icon: Flame,
  },
  {
    id: 5,
    name: "Smoke Alarm",
    category: "Safety",
    price: 1100,
    icon: ShieldCheck,
  },
  {
    id: 6,
    name: "Water Leak Sensor",
    category: "Safety",
    price: 700,
    icon: Droplets,
  },
  {
    id: 7,
    name: "Smart Energy Meter",
    category: "Utilities",
    price: 1800,
    icon: Zap,
  },
  {
    id: 8,
    name: "Water Level Monitor",
    category: "Utilities",
    price: 800,
    icon: Waves,
  },
  {
    id: 9,
    name: "Smart Hub",
    category: "Controller",
    price: 1500,
    icon: Cpu,
  },
];

const packages = {
  essential: {
    1: 1,
    4: 1,
    5: 1,
    6: 1,
  },

  comfort: {
    1: 2,
    2: 2,
    3: 1,
    4: 1,
    5: 1,
    6: 1,
  },

  advanced: {
    1: 3,
    2: 2,
    3: 2,
    4: 1,
    5: 2,
    6: 2,
    7: 1,
    8: 1,
    9: 1,
  },
};

function money(value) {
  return Number(value).toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  });
}
function packageCost(name) {
  return catalogue.reduce(
    (total, device) =>
      total + device.price * (packages[name][device.id] || 0),
    0
  );
}
export default function BudgetPlanner() {
  const [budget, setBudget] = useState(5000);
  const [installation, setInstallation] = useState(0);
  const [quantities, setQuantities] = useState({});
  const [category, setCategory] = useState("All");

  const selectedDevices = catalogue.filter(
    (device) => (quantities[device.id] || 0) > 0
  );

  const deviceCount = catalogue.reduce(
    (total, device) =>
      total + (quantities[device.id] || 0),
    0
  );

  const subtotal = catalogue.reduce(
    (total, device) =>
      total +
      device.price * (quantities[device.id] || 0),
    0
  );

  const total = subtotal + installation;
  const remaining = budget - total;

  const percentage =
    budget > 0 ? (total / budget) * 100 : 0;

  const overBudget = total > budget;

  function changeQuantity(id, amount) {
    setQuantities((previous) => ({
      ...previous,
      [id]: Math.max(
        0,
        Math.min(
          50,
          (previous[id] || 0) + amount
        )
      ),
    }));
  }

  function loadPackage(name) {
    setQuantities({ ...packages[name] });
  }

  const filteredCatalogue =
    category === "All"
      ? catalogue
      : catalogue.filter(
          (device) => device.category === category
        );

  const safetySelected = selectedDevices.some(
    (device) => device.category === "Safety"
  );

  return (
    <section id="budget" className="budget-panel">

      <div className="budget-heading">
        <div>
          <h2>
            <Wallet size={25} />
            Smart Home Budget Planner
          </h2>

          <p>
            Plan an affordable smart home based on
            your requirements and available budget.
          </p>
        </div>

        <span className="budget-label">
          COST ESTIMATION
        </span>
      </div>

      {/* BUDGET SETTINGS */}

      <div className="budget-settings">

        <div>
          <label htmlFor="household-budget">
            Available Budget (₹)
          </label>

          <input
            id="household-budget"
            type="number"
            min="0"
            max="1000000"
            value={budget}
            onChange={(e) =>
              setBudget(
                Math.max(
                  0,
                  Math.min(
                    1000000,
                    Number(e.target.value)
                  )
                )
              )
            }
          />
        </div>

        <div>
          <label htmlFor="installation-cost">
            Estimated Installation Cost (₹)
          </label>

          <input
            id="installation-cost"
            type="number"
            min="0"
            max="100000"
            value={installation}
            onChange={(e) =>
              setInstallation(
                Math.max(
                  0,
                  Math.min(
                    100000,
                    Number(e.target.value)
                  )
                )
              )
            }
          />
        </div>

      </div>

      {/* BUDGET STATISTICS */}

      <div className="budget-stats">

        <div className="budget-stat">
          <Wallet />
          <p>Available Budget</p>
          <h2>{money(budget)}</h2>
        </div>

        <div className="budget-stat">
          <Zap />
          <p>Estimated Total</p>
          <h2>{money(total)}</h2>
        </div>

        <div className="budget-stat">
          <Cpu />
          <p>Selected Devices</p>
          <h2>{deviceCount}</h2>
        </div>

        <div className="budget-stat">
          {overBudget
            ? <AlertTriangle />
            : <CheckCircle />}

          <p>
            {overBudget
              ? "Amount Over Budget"
              : "Remaining Budget"}
          </p>

          <h2
            style={{
              color: overBudget
                ? "#fda4af"
                : "#34d6ab",
            }}
          >
            {money(Math.abs(remaining))}
          </h2>
        </div>

      </div>

      <div className="budget-progress">
        <div className="budget-progress-heading">
          <span>Budget Utilisation</span>

          <strong>
            {budget > 0
              ? `${percentage.toFixed(1)}%`
              : "Set a budget"}
          </strong>
        </div>

        <div className="budget-track">
          <div
            className={
              overBudget
                ? "budget-fill over-budget"
                : "budget-fill"
            }
            style={{
              width: `${
                budget === 0 && total > 0
                  ? 100
                  : Math.min(100, percentage)
              }%`,
            }}
          />
        </div>
      </div>

      {/* PACKAGES */}

      <h3>Smart Home Packages</h3>

      <div className="package-grid">

        <div className="package-card">
          <ShieldCheck />
          <h3>Essential</h3>

          <p>
            Basic lighting and household safety.
          </p>

          <strong>{money(packageCost("essential"))}</strong>

          <button
            onClick={() =>
              loadPackage("essential")
            }
          >
            Select Package
          </button>
        </div>

        <div className="package-card">
          <Lightbulb />
          <h3>Comfort</h3>

          <p>
            Convenience, automation and safety.
          </p>

          <strong>{money(packageCost("comfort"))}</strong>

          <button
            onClick={() =>
              loadPackage("comfort")
            }
          >
            Select Package
          </button>
        </div>

        <div className="package-card">
          <Cpu />
          <h3>Advanced</h3>

          <p>
            Expanded automation and utilities.
          </p>

          <strong>{money(packageCost("advanced"))}</strong>

          <button
            onClick={() =>
              loadPackage("advanced")
            }
          >
            Select Package
          </button>
        </div>

      </div>

      {/* DEVICE CATALOGUE */}

      <div className="catalogue-heading">
        <h3>Smart Device Catalogue</h3>

        <select
          aria-label="Filter device category"
          value={category}
          onChange={(e) =>
            setCategory(e.target.value)
          }
        >
          {[
            "All",
            "Automation",
            "Safety",
            "Utilities",
            "Controller",
          ].map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </div>

      <div className="catalogue-grid">

        {filteredCatalogue.map((device) => {
          const Icon = device.icon;
          const quantity =
            quantities[device.id] || 0;

          return (
            <div
              key={device.id}
              className={`catalogue-card ${
                quantity > 0
                  ? "catalogue-selected"
                  : ""
              }`}
            >
              <div className="catalogue-icon">
                <Icon size={28} />
              </div>

              <span className="catalogue-category">
                {device.category}
              </span>

              <h3>{device.name}</h3>

              <strong>
                {money(device.price)}
              </strong>

              <div className="quantity-control">

                <button
                  disabled={quantity === 0}
                  aria-label={`Remove ${device.name}`}
                  onClick={() =>
                    changeQuantity(device.id, -1)
                  }
                >
                  <Minus size={17} />
                </button>

                <span>{quantity}</span>

                <button
                  disabled={quantity >= 50}
                  aria-label={`Add ${device.name}`}
                  onClick={() =>
                    changeQuantity(device.id, 1)
                  }
                >
                  <Plus size={17} />
                </button>

              </div>
            </div>
          );
        })}

      </div>

      {/* COST SUMMARY */}

      <div className="budget-summary">

        <h3>Estimated Cost Summary</h3>

        {selectedDevices.length === 0 && (
          <p>No devices selected.</p>
        )}

        {selectedDevices.map((device) => (
          <div
            key={device.id}
            className="budget-summary-row"
          >
            <span>
              {device.name}
              {" × "}
              {quantities[device.id]}
            </span>

            <strong>
              {money(
                device.price *
                quantities[device.id]
              )}
            </strong>
          </div>
        ))}

        <div className="budget-summary-row">
          <span>Device subtotal</span>
          <strong>{money(subtotal)}</strong>
        </div>

        <div className="budget-summary-row">
          <span>Installation estimate</span>
          <strong>{money(installation)}</strong>
        </div>

        <div className="budget-total">
          <span>Estimated Total</span>
          <strong>{money(total)}</strong>
        </div>

        <button
          className="budget-reset"
          onClick={() => {
            setQuantities({});
            setInstallation(0);
          }}
        >
          Reset Selection
        </button>

      </div>

      {/* SMART RECOMMENDATIONS */}

      <div
        className={`budget-advice ${
          overBudget ? "budget-warning" : ""
        }`}
      >
        {overBudget
          ? <AlertTriangle size={26} />
          : <Lightbulb size={26} />}

        <div>
          <h3>Affordability Recommendation</h3>

          {overBudget ? (
            <p>
              Your selection exceeds the budget by
              {" "}{money(Math.abs(remaining))}.
              Consider reducing non-essential devices
              or upgrading your home in phases.
            </p>
          ) : (
            <p>
              Your current selection is within the
              configured budget.
            </p>
          )}

          {!safetySelected && (
            <p>
              Consider prioritising appropriate
              certified household safety devices.
            </p>
          )}

          <p>
            Confirm device compatibility, electrical
            safety ratings and installation requirements
            before any actual purchase.
          </p>
        </div>
      </div>

      <p className="budget-disclaimer">
        All prices are illustrative planning estimates,
        not verified market quotations. Actual products,
        taxes and installation charges may vary.
        SmartLiving itself requires no hardware purchases.
      </p>

    </section>
  );
}
