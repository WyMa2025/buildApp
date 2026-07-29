#!/usr/bin/env node
/**
 * Zeigt die WLAN-URL für den Handy-Zugriff an.
 * Voraussetzung: Handy und PC im gleichen WLAN, Server mit npm run dev:mobile gestartet.
 */
const os = require("os");

const nets = os.networkInterfaces();
const ips = [];

for (const name of Object.keys(nets)) {
  for (const net of nets[name] || []) {
    if (net.family === "IPv4" && !net.internal) {
      ips.push({ name, address: net.address });
    }
  }
}

console.log("");
console.log("📱 RechnungsKI – Handy-Zugriff im WLAN");
console.log("=====================================");
console.log("");
console.log("Voraussetzungen:");
console.log("  • PC und Handy im GLEICHEN WLAN");
console.log("  • Kein Mobilfunk/VPN auf dem Handy");
console.log("  • Firewall am PC: Port 3000 erlauben");
console.log("");

if (ips.length === 0) {
  console.log("⚠️  Keine WLAN-IP gefunden. Bitte mit --hostname 0.0.0.0 starten.");
} else {
  console.log("Diese URL im Handy-Browser öffnen:");
  console.log("");
  for (const { name, address } of ips) {
    console.log(`  → http://${address}:3000  (${name})`);
  }
}

console.log("");
console.log("Demo-Login: demo@rechnungski.de / Demo1234!");
console.log("");
