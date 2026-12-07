
import axios from "axios";

const API = axios.create({
  baseURL: "http://127.0.0.1:8000",
  timeout: 10000,
});

export const getDashboard = () => API.get("/dashboard");

export const getDevices = () => API.get("/devices");

export const getSensors = () => API.get("/sensors");

export const getActivity = () => API.get("/activity");

export const updateDevice = (id, is_on) =>
  API.patch(`/devices/${id}`, { is_on });

export const updateSensors = (data) =>
  API.patch("/sensors", data);

export const resetSensors = () =>
  API.post("/sensors/reset");

export const updateAutomation = (enabled) =>
  API.post("/automation", { enabled });
