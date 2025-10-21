import React, { useMemo, useState } from "react";

/*
  Taxi Fare Calculator (React)
  - Choose source and destination from dropdowns
  - Uses a hard-coded distance matrix (km) between locations
  - Fare = baseFare + (distance * perKmRate)
  - Shows a breakdown and prevents same-location trip
  - Easily extendable: replace matrix, add surge, night charges, or per-vehicle rates
*/

const LOCATIONS = ["Airport", "Downtown", "Station", "University", "Mall"];

// symmetric distance matrix in km (rows correspond to LOCATIONS order)
const DISTANCE_MATRIX = [
  /*Airport*/   [0,   18,  12,  25,  20],
  /*Downtown*/  [18,  0,   8,   10,  6 ],
  /*Station*/   [12,  8,   0,   15,  9 ],
  /*University*/[25, 10,  15,   0,  14],
  /*Mall*/      [20, 6,   9,   14,   0 ]
];

// default pricing parameters (easy to tweak)
const DEFAULT_PRICING = {
  baseFare: 50,     // fixed starting fare in ₹
  perKm: 12,        // per km charge in ₹
  waitingPerMin: 2  // optional waiting charge
};

export default function App() {
  const [sourceIdx, setSourceIdx] = useState(0);
  const [destIdx, setDestIdx] = useState(1);
  const [waitingMins, setWaitingMins] = useState(0);
  const [pricing, setPricing] = useState(DEFAULT_PRICING);

  // derived: distance in km (safe lookup)
  const distanceKm = useMemo(() => {
    if (sourceIdx === destIdx) return 0;
    return DISTANCE_MATRIX[sourceIdx][destIdx] ?? 0;
  }, [sourceIdx, destIdx]);

  // fare components
  const distanceCharge = useMemo(() => (distanceKm * pricing.perKm), [distanceKm, pricing.perKm]);
  const waitingCharge = useMemo(() => (Number(waitingMins) > 0 ? Number(waitingMins) * pricing.waitingPerMin : 0), [waitingMins, pricing.waitingPerMin]);
  const totalFare = useMemo(() => (pricing.baseFare + distanceCharge + waitingCharge), [pricing.baseFare, distanceCharge, waitingCharge]);

  const handleSwap = () => {
    setSourceIdx(destIdx);
    setDestIdx(sourceIdx);
  };

  return (
    <div style={styles.page}>
      <h2>Taxi Fare Calculator</h2>

      <div style={styles.row}>
        <label style={styles.label}>
          Source:
          <select value={sourceIdx} onChange={(e) => setSourceIdx(Number(e.target.value))} style={styles.select}>
            {LOCATIONS.map((loc, i) => <option value={i} key={loc}>{loc}</option>)}
          </select>
        </label>

        <button onClick={handleSwap} style={{ ...styles.btn, margin: "0 8px" }}>Swap</button>

        <label style={styles.label}>
          Destination:
          <select value={destIdx} onChange={(e) => setDestIdx(Number(e.target.value))} style={styles.select}>
            {LOCATIONS.map((loc, i) => <option value={i} key={loc}>{loc}</option>)}
          </select>
        </label>
      </div>

      <div style={styles.row}>
        <label style={styles.smallLabel}>
          Waiting time (minutes):
          <input
            type="number"
            min="0"
            value={waitingMins}
            onChange={(e) => setWaitingMins(e.target.value)}
            style={styles.input}
          />
        </label>

        <label style={styles.smallLabel}>
          Base fare (₹):
          <input
            type="number"
            min="0"
            value={pricing.baseFare}
            onChange={(e) => setPricing({ ...pricing, baseFare: Number(e.target.value) })}
            style={styles.input}
          />
        </label>

        <label style={styles.smallLabel}>
          Per km (₹):
          <input
            type="number"
            min="0"
            value={pricing.perKm}
            onChange={(e) => setPricing({ ...pricing, perKm: Number(e.target.value) })}
            style={styles.input}
          />
        </label>
      </div>

      <div style={styles.card}>
        <div style={styles.item}><strong>Distance:</strong> {distanceKm} km</div>
        <div style={styles.item}><strong>Base fare:</strong> ₹{pricing.baseFare.toFixed(2)}</div>
        <div style={styles.item}><strong>Distance charge ({pricing.perKm} × {distanceKm} km):</strong> ₹{distanceCharge.toFixed(2)}</div>
        <div style={styles.item}><strong>Waiting charge ({waitingMins} min × {pricing.waitingPerMin}):</strong> ₹{waitingCharge.toFixed(2)}</div>
        <hr />
        <div style={{ ...styles.item, fontSize: 18 }}><strong>Total Fare:</strong> ₹{totalFare.toFixed(2)}</div>
      </div>

      {sourceIdx === destIdx && (
        <div style={{ color: "darkred", marginTop: 10 }}>Source and destination are the same — distance is 0.</div>
      )}

      <div style={{ marginTop: 16, color: "#555" }}>
        
      </div>
    </div>
  );
}

const styles = {
  page: { maxWidth: 760, margin: "28px auto", fontFamily: "Arial, sans-serif", padding: 18 },
  row: { display: "flex", alignItems: "center", gap: 8, marginBottom: 12, flexWrap: "wrap" },
  label: { display: "flex", flexDirection: "column", gap: 6 },
  smallLabel: { display: "flex", flexDirection: "column", gap: 6, minWidth: 160 },
  select: { padding: 8, fontSize: 15, minWidth: 180 },
  input: { padding: 8, fontSize: 14, width: 120 },
  card: { border: "1px solid #ddd", padding: 12, borderRadius: 6, background: "#fafafa", marginTop: 8 },
  item: { marginBottom: 8 },
  btn: { padding: "8px 12px", cursor: "pointer" }
};
