import axios from "axios";
const api = axios.create({baseURL: import.meta.env.VITE_API_URL || "http://127.0.0.1:5000", timeout: 25000});
export async function searchPlaces(q) {
  const {data} = await api.get("/api/geocode", {params:{q}});
  return data.results || [];
}
export async function getRoute(start, end, mode) {
  const {data} = await api.post("/api/route", {start, end, mode});
  return data;
}
