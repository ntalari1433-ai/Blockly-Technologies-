let map, marker, polyline;
let routeData = [];
let currentIndex = 0;
let playing = false;
let intervalId = null;

async function initMap() {
  // Load dummy data
  const response = await fetch("dummy-route.json");
  routeData = await response.json();

  if (!routeData.length) return alert("No route data found!");

  // Initialize map
  const firstPoint = [routeData[0].latitude, routeData[0].longitude];
  map = L.map("map").setView(firstPoint, 15);

  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "© OpenStreetMap contributors",
  }).addTo(map);

  // Draw route outline
  const latlngs = routeData.map(p => [p.latitude, p.longitude]);
  polyline = L.polyline([latlngs[0]], { color: "blue", weight: 4 }).addTo(map);

  // Vehicle marker
  marker = L.marker(firstPoint).addTo(map);

  // Initialize controls
  document.getElementById("playPauseBtn").addEventListener("click", togglePlayPause);
  updateInfo(routeData[0]);
}

function togglePlayPause() {
  playing = !playing;
  document.getElementById("playPauseBtn").textContent = playing ? "⏸ Pause" : "▶️ Play";

  if (playing) startSimulation();
  else stopSimulation();
}

function startSimulation() {
  intervalId = setInterval(moveVehicle, 2000); // Update every 2s
}

function stopSimulation() {
  clearInterval(intervalId);
}

function moveVehicle() {
  if (currentIndex >= routeData.length - 1) {
    stopSimulation();
    return;
  }

  currentIndex++;
  const point = routeData[currentIndex];
  const latLng = [point.latitude, point.longitude];

  marker.setLatLng(latLng);
  polyline.addLatLng(latLng);
  map.panTo(latLng, { animate: true });

  updateInfo(point);
}

function updateInfo(point) {
  document.getElementById("coords").textContent = `${point.latitude.toFixed(6)}, ${point.longitude.toFixed(6)}`;
  document.getElementById("timestamp").textContent = point.timestamp || "N/A";

  if (currentIndex > 0) {
    const prev = routeData[currentIndex - 1];
    const timeDiff = (new Date(point.timestamp) - new Date(prev.timestamp)) / 1000;
    const dist = map.distance(
      [prev.latitude, prev.longitude],
      [point.latitude, point.longitude]
    );
    const speed = (dist / timeDiff).toFixed(2);
    document.getElementById("speed").textContent = `${speed} m/s`;
  } else {
    document.getElementById("speed").textContent = "—";
  }
}

initMap();
