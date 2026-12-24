const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "123456";
const DATA_FILE = path.join(__dirname, "locations.json");
const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "123456";
const DATA_FILE = path.join(__dirname, "locations.json");

app.use(express.json());
app.use(express.static(__dirname));

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

function readLocations() {
  try {
    if (!fs.existsSync(DATA_FILE)) return [];
    const content = fs.readFileSync(DATA_FILE, "utf8");
    return JSON.parse(content || "[]");
  } catch {
    return [];
  }
}

function writeLocations(items) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(items, null, 2), "utf8");
}

app.post("/api/location", (req, res) => {
  const { latitude, longitude, accuracy } = req.body || {};

  if (
    typeof latitude !== "number" ||
    typeof longitude !== "number" ||
    latitude < -90 || latitude > 90 ||
    longitude < -180 || longitude > 180
  ) {
    return res.status(400).json({ error: "مختصات نامعتبر است." });
  }

  const entry = {
    latitude,
    longitude,
    accuracy: typeof accuracy === "number" ? accuracy : null,
    receivedAt: new Date().toISOString()
  };

  const locations = readLocations();
  locations.unshift(entry);
  writeLocations(locations);

  res.status(201).json({ ok: true });
});

app.get("/api/locations", (req, res) => {
  const providedPassword = req.header("x-admin-password");
  if (!providedPassword || providedPassword !== ADMIN_PASSWORD) {
    return res.status(401).json({ error: "رمز اشتباه است." });
  }

  res.json(readLocations());
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});