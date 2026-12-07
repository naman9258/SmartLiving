
import { useEffect, useState } from "react";

import {
  Workflow,
  Plus,
  Trash2,
  ArrowDown,
  Zap,
  CheckCircle,
  AlertTriangle,
} from "lucide-react";

import {
  getRules,
  createRule,
  updateRule,
  deleteRule,
} from "../api";

import "./AutomationStudio.css";

const sensorOptions = [
  {
    key: "temperature",
    label: "Temperature",
    unit: "°C",
    min: -10,
    max: 60,
  },
  {
    key: "humidity",
    label: "Humidity",
    unit: "%",
    min: 0,
    max: 100,
  },
  {
    key: "light_intensity",
    label: "Light Intensity",
    unit: "%",
    min: 0,
    max: 100,
  },
  {
    key: "water_tank_level",
    label: "Water Tank Level",
    unit: "%",
    min: 0,
    max: 100,
  },
];

const initialForm = {
  name: "",
  sensor: "temperature",
  operator: ">",
  threshold: 35,
  device_id: "",
  action: true,
};

export default function AutomationStudio({
  devices = [],
  sensors = {},
  onRefresh,
  busy = false,
}) {
  const [rules, setRules] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const selectedSensor = sensorOptions.find(
    (sensor) => sensor.key === form.sensor
  );

  async function loadRules() {
    try {
      const response = await getRules();
      setRules(response.data);
    } catch {
      setError("Unable to load automation rules.");
    }
  }

  useEffect(() => {
    loadRules();
  }, []);

  function updateForm(key, value) {
    setForm((previous) => ({
      ...previous,
      [key]: value,
    }));
  }

  async function performRuleAction(action, message) {
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      await action();
      await loadRules();
      await onRefresh?.();
      setSuccess(message);
    } catch (err) {
      const detail = err.response?.data?.detail;

      setError(
        typeof detail === "string"
          ? detail
          : "Action failed. Check the backend."
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleCreate(event) {
    event.preventDefault();

    if (!form.name.trim()) {
      setError("Please enter a rule name.");
      return;
    }

    if (!form.device_id) {
      setError("Please select an appliance.");
      return;
    }

    if (String(form.threshold).trim() === "") {
      setError("Please enter a threshold.");
      return;
    }

    const threshold = Number(form.threshold);

    if (
      !Number.isFinite(threshold) ||
      threshold < selectedSensor.min ||
      threshold > selectedSensor.max
    ) {
      setError("Threshold outside sensor range.");
      return;
    }

    await performRuleAction(async () => {
      await createRule({
        ...form,
        name: form.name.trim(),
        device_id: Number(form.device_id),
        threshold,
        enabled: true,
      });

      setForm(initialForm);
    }, "Automation rule created successfully.");
  }

  function sensorLabel(key) {
    return (
      sensorOptions.find((s) => s.key === key)?.label ||
      key
    );
  }

  function sensorUnit(key) {
    return (
      sensorOptions.find((s) => s.key === key)?.unit ||
      ""
    );
  }

  function deviceName(id) {
    return (
      devices.find((device) => device.id === id)?.name ||
      "Unknown device"
    );
  }

  function matchesCondition(rule) {
    const value = sensors[rule.sensor];

    if (typeof value !== "number") return false;

    switch (rule.operator) {
      case ">":
        return value > rule.threshold;

      case "<":
        return value < rule.threshold;

      case ">=":
        return value >= rule.threshold;

      case "<=":
        return value <= rule.threshold;

      case "==":
        return value === rule.threshold;

      default:
        return false;
    }
  }

  const disabled = busy || loading;

  return (
    <section id="rules" className="studio-panel">

      <div className="studio-heading">
        <div>
          <h2>
            <Workflow size={25} />
            Automation Studio
          </h2>

          <p>
            Create custom IF–THEN rules for your
            virtual smart home.
          </p>
        </div>

        <span className="studio-label">
          RULE-BASED INTELLIGENCE
        </span>
      </div>

      <div className="studio-stats">

        <div className="studio-stat">
          <Workflow />
          <p>Total Rules</p>
          <h2>{rules.length}</h2>
        </div>

        <div className="studio-stat">
          <CheckCircle />
          <p>Enabled Rules</p>
          <h2>
            {rules.filter((rule) => rule.enabled).length}
          </h2>
        </div>

        <div className="studio-stat">
          <Zap />
          <p>Matching Conditions</p>
          <h2>
            {
              rules.filter(
                (rule) =>
                  rule.enabled &&
                  matchesCondition(rule)
              ).length
            }
          </h2>
        </div>

      </div>

      {error && (
        <div className="studio-error" role="alert">
          <AlertTriangle size={20} />
          {error}
        </div>
      )}

      {success && (
        <div className="studio-success" role="status">
          <CheckCircle size={20} />
          {success}
        </div>
      )}

      <form
        className="studio-form"
        onSubmit={handleCreate}
      >

        <h3>Create New Rule</h3>

        <label htmlFor="rule-name">Rule Name</label>

        <input
          id="rule-name"
          placeholder="Example: Automatic AC cooling"
          maxLength={100}
          value={form.name}
          required
          onChange={(e) =>
            updateForm("name", e.target.value)
          }
        />

        <div className="rule-builder">

          {/* IF CONDITION */}

          <div className="rule-step">

            <span className="rule-step-label">
              IF
            </span>

            <h3>Sensor Condition</h3>

            <label htmlFor="rule-sensor">
              Select Sensor
            </label>

            <select
              id="rule-sensor"
              value={form.sensor}
              onChange={(e) => {
                const key = e.target.value;

                setForm((previous) => ({
                  ...previous,
                  sensor: key,
                  threshold:
                    key === "temperature" ? 30 : 50,
                }));
              }}
            >
              {sensorOptions.map((sensor) => (
                <option
                  key={sensor.key}
                  value={sensor.key}
                >
                  {sensor.label}
                </option>
              ))}
            </select>

            <label htmlFor="rule-operator">
              Condition
            </label>

            <select
              id="rule-operator"
              value={form.operator}
              onChange={(e) =>
                updateForm("operator", e.target.value)
              }
            >
              <option value=">">Greater than</option>
              <option value="<">Less than</option>

              <option value=">=">
                Greater than or equal
              </option>

              <option value="<=">
                Less than or equal
              </option>

              <option value="==">Equal to</option>
            </select>

            <label htmlFor="rule-threshold">
              Threshold ({selectedSensor.unit})
            </label>

            <input
              id="rule-threshold"
              type="number"
              min={selectedSensor.min}
              max={selectedSensor.max}
              step="any"
              required
              value={form.threshold}
              onChange={(e) =>
                updateForm("threshold", e.target.value)
              }
            />

            <p className="current-reading">
              Current reading:{" "}
              {sensors[form.sensor] ?? "--"}
              {selectedSensor.unit}
            </p>

          </div>

          <div className="rule-arrow">
            <ArrowDown size={30} />
          </div>

          {/* THEN ACTION */}

          <div className="rule-step">

            <span className="rule-step-label">
              THEN
            </span>

            <h3>Device Action</h3>

            <label htmlFor="rule-device">
              Select Appliance
            </label>

            <select
              id="rule-device"
              value={form.device_id}
              required
              onChange={(e) =>
                updateForm("device_id", e.target.value)
              }
            >
              <option value="">
                Choose an appliance
              </option>

              {devices.map((device) => (
                <option
                  key={device.id}
                  value={device.id}
                >
                  {device.name}
                </option>
              ))}
            </select>

            <label htmlFor="rule-action">
              Action
            </label>

            <select
              id="rule-action"
              value={String(form.action)}
              onChange={(e) =>
                updateForm(
                  "action",
                  e.target.value === "true"
                )
              }
            >
              <option value="true">
                Switch ON
              </option>

              <option value="false">
                Switch OFF
              </option>
            </select>

          </div>

        </div>

        <button
          type="submit"
          className="create-rule-button"
          disabled={disabled}
        >
          <Plus size={20} />

          {loading
            ? "Processing..."
            : "Create Automation Rule"}
        </button>

      </form>

      {/* SAVED RULES */}

      <div className="saved-rules">

        <h3>Configured Automation Rules</h3>

        {rules.length === 0 && (
          <div className="empty-rules">
            <Workflow size={35} />

            <p>No custom rules created yet.</p>

            <small>
              Create your first rule using the form above.
            </small>
          </div>
        )}

        {rules.map((rule) => (
          <div
            key={rule.id}
            className={`saved-rule ${
              rule.enabled ? "rule-enabled" : ""
            }`}
          >

            <div className="saved-rule-icon">
              <Workflow />
            </div>

            <div className="saved-rule-content">

              <h3>{rule.name}</h3>

              <p>
                IF {sensorLabel(rule.sensor)}{" "}
                {rule.operator} {rule.threshold}
                {sensorUnit(rule.sensor)}
              </p>

              <p>
                THEN {deviceName(rule.device_id)} →{" "}
                {rule.action ? "ON" : "OFF"}
              </p>

              <span className="rule-match">
                {!rule.enabled
                  ? "Rule disabled"
                  : matchesCondition(rule)
                  ? "Condition currently matches"
                  : "Waiting for condition"}
              </span>

            </div>

            <div className="saved-rule-actions">

              <button
                type="button"
                className={
                  rule.enabled
                    ? "rule-status enabled"
                    : "rule-status"
                }
                disabled={disabled}
                onClick={() =>
                  performRuleAction(
                    () =>
                      updateRule(
                        rule.id,
                        !rule.enabled
                      ),
                    "Rule status updated."
                  )
                }
              >
                {rule.enabled
                  ? "Enabled"
                  : "Disabled"}
              </button>

              <button
                type="button"
                className="delete-rule-button"
                aria-label={`Delete ${rule.name}`}
                disabled={disabled}
                onClick={() => {
                  if (
                    window.confirm(
                      `Delete rule "${rule.name}"?`
                    )
                  ) {
                    performRuleAction(
                      () => deleteRule(rule.id),
                      "Rule deleted successfully."
                    );
                  }
                }}
              >
                <Trash2 size={19} />
              </button>

            </div>

          </div>
        ))}

      </div>

      <p className="studio-disclaimer">
        Rules are saved in SQLite and evaluated when
        sensor readings or rule settings change.
        Global automation must be enabled for custom
        rules to operate. A matching condition does not
        necessarily mean an action has been executed.
      </p>

    </section>
  );
}
