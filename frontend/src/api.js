
import axios from "axios";

const API = axios.create({
 baseURL: import.meta.env.VITE_API_URL || "http://127.0.0.1:8000",
  timeout: 10000,
});

// DASHBOARD

export const getDashboard = () =>
  API.get("/dashboard");

// DEVICES

export const getDevices = () =>
  API.get("/devices");

export const updateDevice = (id, is_on) =>
  API.patch(`/devices/${id}`, { is_on });

// SENSORS

export const getSensors = () =>
  API.get("/sensors");

export const updateSensors = (data) =>
  API.patch("/sensors", data);

export const resetSensors = () =>
  API.post("/sensors/reset");

// ACTIVITY

export const getActivity = () =>
  API.get("/activity");

// AUTOMATION

export const updateAutomation = (enabled) =>
  API.post("/automation", { enabled });

export const getAutomationStatus = () =>
  API.get("/automation/status");

// CUSTOM RULES

export const getRules = () =>
  API.get("/rules");

export const createRule = (data) =>
  API.post("/rules", data);

export const updateRule = (id, enabled) =>
  API.patch(`/rules/${id}`, { enabled });

export const deleteRule = (id) =>
  API.delete(`/rules/${id}`);
