import os
import requests
from flask import Flask, jsonify, request
from flask_cors import CORS
from dotenv import load_dotenv

load_dotenv()
app = Flask(__name__)
origins = os.getenv("FRONTEND_ORIGINS", "http://localhost:5173").split(",")
CORS(app, resources={r"/api/*": {"origins": [x.strip() for x in origins]}})

NOMINATIM_URL = os.getenv("NOMINATIM_URL", "https://nominatim.openstreetmap.org")
OSRM_URL = os.getenv("OSRM_DRIVING_URL", "https://router.project-osrm.org")
HEADERS = {"User-Agent": "NavoraNavigation/1.0 (personal learning project)"}

def valid_point(point):
    return (isinstance(point, dict) and
            isinstance(point.get("lat"), (int, float)) and
            isinstance(point.get("lng"), (int, float)) and
            -90 <= point["lat"] <= 90 and -180 <= point["lng"] <= 180)

@app.get("/api/health")
def health():
    return jsonify({"status": "ok", "service": "NAVORA API"})

@app.get("/api/geocode")
def geocode():
    query = request.args.get("q", "").strip()
    if len(query) < 2:
        return jsonify({"error": "Enter at least two characters."}), 400
    try:
        response = requests.get(
            f"{NOMINATIM_URL.rstrip('/')}/search",
            params={"q": query, "format": "jsonv2", "limit": 6, "addressdetails": 1},
            headers=HEADERS, timeout=12
        )
        response.raise_for_status()
        results = [{
            "name": item.get("name") or item.get("display_name", "Place"),
            "address": item.get("display_name", ""),
            "lat": float(item["lat"]),
            "lng": float(item["lon"])
        } for item in response.json()]
        return jsonify({"results": results})
    except requests.RequestException:
        return jsonify({"error": "Place search is temporarily unavailable. Please try again."}), 502

@app.post("/api/route")
def route():
    data = request.get_json(silent=True) or {}
    start, end = data.get("start"), data.get("end")
    mode = data.get("mode", "driving")
    if not valid_point(start) or not valid_point(end):
        return jsonify({"error": "Valid start and destination coordinates are required."}), 400
    if mode != "driving":
        return jsonify({"error": "The configured public routing endpoint currently supports driving only. Configure a walking/cycling provider to enable this mode."}), 501
    coords = f'{start["lng"]},{start["lat"]};{end["lng"]},{end["lat"]}'
    try:
        response = requests.get(
            f"{OSRM_URL.rstrip('/')}/route/v1/driving/{coords}",
            params={"overview": "full", "geometries": "geojson", "steps": "true"},
            headers=HEADERS, timeout=20
        )
        response.raise_for_status()
        payload = response.json()
        if payload.get("code") != "Ok" or not payload.get("routes"):
            return jsonify({"error": "No driving route was found for these locations."}), 404
        r = payload["routes"][0]
        steps = []
        for leg in r.get("legs", []):
            for step in leg.get("steps", []):
                maneuver = step.get("maneuver", {})
                instruction = maneuver.get("type", "Continue").replace("-", " ").capitalize()
                modifier = maneuver.get("modifier")
                road = step.get("name")
                if modifier:
                    instruction += f" {modifier}"
                if road:
                    instruction += f" onto {road}"
                steps.append({"instruction": instruction, "distance": step.get("distance", 0)})
        return jsonify({
            "distance_m": r.get("distance", 0),
            "duration_s": r.get("duration", 0),
            "geometry": r.get("geometry", {}).get("coordinates", []),
            "steps": steps
        })
    except requests.RequestException:
        return jsonify({"error": "Routing service is unavailable. Please try again shortly."}), 502

if __name__ == "__main__":
    app.run(host="127.0.0.1", port=int(os.getenv("PORT", 5000)), debug=os.getenv("FLASK_DEBUG", "1") == "1")
