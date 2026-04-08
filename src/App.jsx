import { useState, useEffect, useRef } from "react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell
} from "recharts";


/* ═══ SHARED DATA ═══ */
const GRID_EF = {
  "India":0.72,"United States":0.39,"United Kingdom":0.21,"Germany":0.35,
  "France":0.06,"China":0.58,"Australia":0.66,"Japan":0.47,"Brazil":0.07,
  "Canada":0.12,"Maldives":0.78,"Thailand":0.49,"Indonesia":0.72,
  "Mexico":0.43,"South Africa":0.93,"UAE":0.42,"Saudi Arabia":0.65,
  "Italy":0.26,"Spain":0.17,"Greece":0.35,"Turkey":0.47,"Kenya":0.09,
  "Costa Rica":0.02,"Sri Lanka":0.58,"Singapore":0.41,"Portugal":0.14
};
const ELEC = {
  "India":0.08,"United States":0.16,"United Kingdom":0.34,"Germany":0.38,
  "France":0.22,"China":0.08,"Australia":0.27,"Japan":0.26,"Brazil":0.14,
  "Canada":0.13,"Maldives":0.30,"Thailand":0.12,"Indonesia":0.10,
  "Mexico":0.09,"South Africa":0.10,"UAE":0.08,"Saudi Arabia":0.05,
  "Italy":0.29,"Spain":0.24,"Greece":0.22,"Turkey":0.09,"Kenya":0.17,
  "Costa Rica":0.11,"Sri Lanka":0.07,"Singapore":0.22,"Portugal":0.22
};
const ICOST = {
  "India":750,"United States":1400,"United Kingdom":1500,
  "Germany":1350,"China":650,"Australia":1100,"Maldives":2000,
  "Thailand":900,"UAE":1000,"default":1200
};
const WRATE = {"India":0.5,"United States":4,"United Kingdom":5.5,"Maldives":8,"UAE":7,"default":2.5};
const WBENCH = {
  luxury:{global:500,asia:550,europe:350},
  upscale:{global:380,asia:420,europe:280},
  midscale:{global:280,asia:320,europe:200}
};
const CBENCH = {
  luxury:{global:38.2,asia:35},
  upscale:{global:21.7,asia:18.9},
  midscale:{global:14.5,asia:12.8}
};
const FUEL_EF = {diesel:2.68,lpg:1.56,natural_gas:2.02};
const TEEB_V = {
  garden:{r:2400,c:3200,p:900,s:200},
  tropical_forest:{r:6120,c:3800,p:1200,s:380},
  wetland:{r:8500,c:4200,p:1600,s:500},
  grassland:{r:1800,c:1500,p:600,s:180}
};
const TURBINES = {
  small_5kw:{name:"Small (5 kW)",kw:5,dia:5.5,rated:11,hub:24,cost:6000},
  mid_10kw:{name:"Mid (10 kW)",kw:10,dia:7,rated:12,hub:30,cost:5000},
  large_20kw:{name:"Large (20 kW)",kw:20,dia:10,rated:12,hub:36,cost:4500}
};
const WSPD = {
  coastal:{tropical:5.8,temperate:6.5},
  urban:{tropical:3.2,temperate:3.8},
  mountain:{tropical:4.2,temperate:5.5},
  resort:{tropical:4.0,temperate:5.0},
  rural:{tropical:4.5,temperate:5.8}
};

function getPSH(lat) {
  const a = Math.abs(lat);
  if (a <= 15) return 5.4; if (a <= 25) return 4.9;
  if (a <= 35) return 4.1; if (a <= 45) return 3.3;
  return 2.5;
}
function getReg(c) {
  const asia = ["India","China","Japan","Thailand","Indonesia","Maldives",
    "Sri Lanka","Singapore","Malaysia","Philippines","Vietnam"];
  const eu = ["United Kingdom","Germany","France","Italy","Spain",
    "Greece","Turkey","Portugal"];
  if (asia.includes(c)) return "asia";
  if (eu.includes(c)) return "europe";
  return "global";
}
function getTier(s) {
  return s >= 5 ? "luxury" : s >= 4 ? "upscale" : "midscale";
}
function getClimate(c) {
  const trop = ["India","Maldives","Thailand","Indonesia","Sri Lanka",
    "Singapore","Malaysia","Philippines","Vietnam","Kenya","Costa Rica","Brazil"];
  return trop.includes(c) ? "tropical" : "temperate";
}

/* ═══ HOTEL DB ═══ */
const HOTEL_DB = [
  {name:"Taj Mahal Palace",city:"Mumbai",country:"India",
   latitude:18.92,longitude:72.83,rooms:285,type:"urban",stars:5,roof:4000},
  {name:"Our Native Village",city:"Bengaluru",country:"India",
   latitude:13.14,longitude:77.48,rooms:50,type:"resort",stars:4,roof:600},
  {name:"ITC Grand Chola",city:"Chennai",country:"India",
   latitude:13.01,longitude:80.22,rooms:600,type:"urban",stars:5,roof:6000},
  {name:"The Oberoi Udaivilas",city:"Udaipur",country:"India",
   latitude:24.57,longitude:73.68,rooms:87,type:"resort",stars:5,roof:2000},
  {name:"The Leela Palace",city:"New Delhi",country:"India",
   latitude:28.58,longitude:77.21,rooms:254,type:"urban",stars:5,roof:3500},
  {name:"JW Marriott Juhu",city:"Mumbai",country:"India",
   latitude:19.10,longitude:72.83,rooms:355,type:"coastal",stars:5,roof:4500},
  {name:"Wildflower Hall",city:"Shimla",country:"India",
   latitude:31.10,longitude:77.18,rooms:85,type:"mountain",stars:5,roof:1000},
  {name:"Evolve Back Kabini",city:"Nagarhole",country:"India",
   latitude:11.93,longitude:76.22,rooms:28,type:"resort",stars:5,roof:800},
  {name:"Soneva Fushi",city:"Baa Atoll",country:"Maldives",
   latitude:5.11,longitude:72.96,rooms:63,type:"coastal",stars:5,roof:1500},
  {name:"Six Senses Laamu",city:"Laamu Atoll",country:"Maldives",
   latitude:1.95,longitude:73.42,rooms:97,type:"coastal",stars:5,roof:1200},
  {name:"Six Senses Yao Noi",city:"Phang Nga",country:"Thailand",
   latitude:8.16,longitude:98.63,rooms:56,type:"coastal",stars:5,roof:900},
  {name:"Mandarin Oriental",city:"Bangkok",country:"Thailand",
   latitude:13.72,longitude:100.52,rooms:331,type:"urban",stars:5,roof:3500},
  {name:"Burj Al Arab",city:"Dubai",country:"UAE",
   latitude:25.14,longitude:55.19,rooms:202,type:"coastal",stars:5,roof:5000},
  {name:"The Savoy",city:"London",country:"United Kingdom",
   latitude:51.51,longitude:-0.12,rooms:267,type:"urban",stars:5,roof:4000},
  {name:"1 Hotel Central Park",city:"New York",country:"United States",
   latitude:40.77,longitude:-73.98,rooms:229,type:"urban",stars:5,roof:3000},
  {name:"The Brando",city:"Tetiaroa",country:"France",
   latitude:-17.01,longitude:-149.58,rooms:35,type:"coastal",stars:5,roof:800},
  {name:"Alila Uluwatu",city:"Bali",country:"Indonesia",
   latitude:-8.84,longitude:115.10,rooms:84,type:"coastal",stars:5,roof:1200},
  {name:"Marina Bay Sands",city:"Singapore",country:"Singapore",
   latitude:1.28,longitude:103.86,rooms:2561,type:"urban",stars:5,roof:25000},
  {name:"Heritance Kandalama",city:"Dambulla",country:"Sri Lanka",
   latitude:7.87,longitude:80.70,rooms:152,type:"resort",stars:5,roof:1800},
  {name:"Hotel Xcaret Arte",city:"Playa del Carmen",country:"Mexico",
   latitude:20.58,longitude:-87.12,rooms:900,type:"resort",stars:5,roof:8000},
  {name:"Amanzoe",city:"Porto Heli",country:"Greece",
   latitude:37.32,longitude:23.15,rooms:38,type:"resort",stars:5,roof:800},
  {name:"Hotel Arts",city:"Barcelona",country:"Spain",
   latitude:41.39,longitude:2.20,rooms:483,type:"coastal",stars:5,roof:5000},
  {name:"Bardessono",city:"Napa Valley",country:"United States",
   latitude:38.40,longitude:-122.36,rooms:62,type:"boutique",stars:5,roof:1500},
  {name:"Lapa Rios Lodge",city:"Osa Peninsula",country:"Costa Rica",
   latitude:8.43,longitude:-83.45,rooms:17,type:"resort",stars:4,roof:350},
  {name:"The Tamara Coorg",city:"Coorg",country:"India",
   latitude:12.28,longitude:75.75,rooms:56,type:"resort",stars:5,roof:800},
  {name:"The Tamara Kodai",city:"Kodaikanal",country:"India",
   latitude:10.23,longitude:77.49,rooms:53,type:"mountain",stars:5,roof:700},
  {name:"O by Tamara",city:"Trivandrum",country:"India",
   latitude:8.52,longitude:76.94,rooms:152,type:"urban",stars:4,roof:2400},
  {name:"O by Tamara Coimbatore",city:"Coimbatore",country:"India",
   latitude:11.01,longitude:76.97,rooms:141,type:"urban",stars:4,roof:2200},
  {name:"Barut Hemera",city:"Side, Antalya",country:"Turkey",
   latitude:36.77,longitude:31.39,rooms:384,type:"coastal",stars:5,roof:5000},
  {name:"Ciragan Palace Kempinski",city:"Istanbul",country:"Turkey",
   latitude:41.04,longitude:29.02,rooms:310,type:"urban",stars:5,roof:4500},
  {name:"Four Seasons Sultanahmet",city:"Istanbul",country:"Turkey",
   latitude:41.01,longitude:28.98,rooms:65,type:"urban",stars:5,roof:1200},
  {name:"Four Seasons Bosphorus",city:"Istanbul",country:"Turkey",
   latitude:41.05,longitude:29.03,rooms:170,type:"coastal",stars:5,roof:3000},
  {name:"Mandarin Oriental Bodrum",city:"Bodrum",country:"Turkey",
   latitude:37.07,longitude:27.42,rooms:109,type:"coastal",stars:5,roof:2000},
  {name:"Amanruya",city:"Bodrum",country:"Turkey",
   latitude:37.10,longitude:27.37,rooms:37,type:"coastal",stars:5,roof:800},
  {name:"Rixos Premium Belek",city:"Belek, Antalya",country:"Turkey",
   latitude:36.86,longitude:31.05,rooms:377,type:"resort",stars:5,roof:5500},
  {name:"Maxx Royal Kemer",city:"Kemer, Antalya",country:"Turkey",
   latitude:36.60,longitude:30.54,rooms:432,type:"resort",stars:5,roof:6000},
  {name:"The Peninsula Istanbul",city:"Istanbul",country:"Turkey",
   latitude:41.02,longitude:28.97,rooms:177,type:"urban",stars:5,roof:3200},
  {name:"Museum Hotel Cappadocia",city:"Uchisar, Nevsehir",country:"Turkey",
   latitude:38.63,longitude:34.80,rooms:34,type:"boutique",stars:5,roof:500},
  {name:"Argos in Cappadocia",city:"Uchisar, Nevsehir",country:"Turkey",
   latitude:38.63,longitude:34.81,rooms:51,type:"boutique",stars:5,roof:700},
  {name:"Cullinan Belek",city:"Belek, Antalya",country:"Turkey",
   latitude:36.85,longitude:31.06,rooms:600,type:"resort",stars:5,roof:8000},
  {name:"Caresse Bodrum",city:"Bodrum",country:"Turkey",
   latitude:37.02,longitude:27.40,rooms:74,type:"coastal",stars:5,roof:1400},
  {name:"D Maris Bay",city:"Marmaris",country:"Turkey",
   latitude:36.74,longitude:28.04,rooms:200,type:"coastal",stars:5,roof:3500},
  {name:"Raffles Istanbul",city:"Istanbul",country:"Turkey",
   latitude:41.07,longitude:29.01,rooms:181,type:"urban",stars:5,roof:3000},
];

function searchLocal(q) {
  if (!q || q.length < 2) return [];
  const s = q.toLowerCase();
  return HOTEL_DB.filter(h =>
    h.name.toLowerCase().includes(s) ||
    h.city.toLowerCase().includes(s) ||
    h.country.toLowerCase().includes(s)
  ).slice(0, 6);
}


/* ═══ GEOCODING ═══ */
async function geocodeLocation(query) {
  try {
    const url = "https://nominatim.openstreetmap.org/search"
      + "?q=" + encodeURIComponent(query)
      + "&format=json&limit=1&addressdetails=1";
    const res = await fetch(url, {
      headers: { "Accept": "application/json" }
    });
    if (!res.ok) return null;
    const data = await res.json();
    if (data && data.length > 0) {
      return {
        lat: parseFloat(data[0].lat),
        lng: parseFloat(data[0].lon)
      };
    }
    return null;
  } catch (e) { return null; }
}

/* ═══ CALC 1: SOLAR ═══ */
function calcSolar(i) {
  const psh = getPSH(i.lat);
  const kw = (i.roof * (i.usable || 60) / 100) / 4.7;
  const y1 = kw * psh * 0.86 * 0.96 * 365;
  const off = i.kwh > 0 ? Math.min(100, y1 / i.kwh * 100) : 0;
  const cost = kw * (ICOST[i.country] || 1200);
  let cum = 0, pb = null;
  for (let y = 1; y <= 25; y++) {
    const s = Math.min(y1 * Math.pow(0.995, y-1), i.kwh)
      * (ELEC[i.country] || 0.12) * Math.pow(1.03, y-1);
    cum += s;
    if (!pb && cum >= cost) pb = y;
  }
  const co2 = y1 * (GRID_EF[i.country] || 0.5) / 1000;
  return {
    kw: Math.round(kw * 10) / 10,
    kwh: Math.round(y1),
    off: Math.round(off * 10) / 10,
    cost: Math.round(cost),
    y1sav: Math.round(Math.min(y1, i.kwh) * (ELEC[i.country] || 0.12)),
    pb: pb || ">25",
    total: Math.round(cum),
    roi: cost > 0 ? Math.round((cum - cost) / cost * 100) : 0,
    co2: Math.round(co2 * 10) / 10,
    panels: Math.round(kw / 0.4),
    psh
  };
}

/* ═══ CALC 2: WATER ═══ */
function calcWater(i) {
  const direct = (i.metered || 0) + (i.delivered || 0) + (i.desal || 0);
  let laundry = i.outsourceLaundry
    ? (i.laundryT > 0 ? i.laundryT * 20 : (i.orn || 1) * 4.5 / 1000 * 20)
    : 0;
  const irrig = i.hasIrrigation ? (i.irrigArea || 0) * 31 * 52 / 1000 : 0;
  const tot = direct + laundry + irrig;
  const grPct = i.totalArea > 0 ? (i.grArea || 0) / i.totalArea : 0.5;
  const adj = Math.max(0, tot - (
    i.hasPrivate && i.totalArea > 0
      ? tot * ((i.privArea || 0) / i.totalArea)
      : 0
  ));
  const lpr = i.orn > 0 ? (adj * 1000) / i.orn : 0;
  const tier = getTier(i.stars || 4);
  const region = getReg(i.country);
  const bench = WBENCH[tier]?.[region] || WBENCH[tier]?.global || 380;
  const wRate = WRATE[i.country] || WRATE["default"];
  const srcChart = [
    { name: "Municipal", value: Math.round(i.metered || 0) },
    { name: "Delivered", value: Math.round(i.delivered || 0) },
    { name: "Laundry", value: Math.round(laundry) },
    { name: "Irrigation", value: Math.round(irrig) },
  ].filter(s => s.value > 0);
  const opps = [];
  if (lpr > bench * 0.8)
    opps.push({ action: "Low-flow fixtures", saving: Math.round(adj * 0.12), cost: "$" });
  opps.push({ action: "Linen reuse", saving: Math.round(adj * 0.05), cost: "$" });
  opps.push({ action: "Greywater recycling", saving: Math.round(adj * 0.15), cost: "$$$" });
  opps.push({ action: "Leak detection", saving: Math.round(adj * 0.05), cost: "$$" });
  opps.sort((a, b) => b.saving - a.saving);
  return {
    tot: Math.round(tot), adj: Math.round(adj),
    lpr: Math.round(lpr), lpg: Math.round(lpr / 1.3),
    bench, benchPct: bench > 0 ? Math.round(lpr / bench * 100) : 100,
    tier, cost: Math.round(tot * wRate), wRate,
    srcChart, opps
  };
}

/* ═══ CALC 3: WIND ═══ */
function calcWind(i) {
  const climate = getClimate(i.country);
  const terrain = i.terrain || i.type || "urban";
  const tKey = WSPD[terrain] ? terrain : "urban";
  const ref = WSPD[tKey]?.[climate] || 4.5;
  const alpha = terrain === "urban" ? 0.33 : terrain === "coastal" ? 0.14 : 0.25;
  const t = TURBINES[i.turbine] || TURBINES.small_5kw;
  const hub = i.hubH || t.hub;
  const hubV = i.windSpeed > 0 ? i.windSpeed : ref * Math.pow(hub / 50, alpha);
  const cf = Math.min(0.45, Math.max(0.03,
    (1 - Math.exp(-Math.PI / 4 * Math.pow(hubV / t.rated, 2))) * 0.95
  ));
  const aep = t.kw * 8760 * cf * (i.num || 1);
  const cost = t.kw * t.cost * (i.num || 1);
  const om = cost * 0.02;
  const elec = ELEC[i.country] || 0.12;
  let cum = 0, pb = null;
  for (let y = 1; y <= 20; y++) {
    const s = aep * Math.pow(0.99, y-1) * elec * Math.pow(1.03, y-1) - om;
    cum += s;
    if (!pb && cum >= cost) pb = y;
  }
  const co2 = aep * (GRID_EF[i.country] || 0.5) / 1000;
  const viab = hubV >= 7 ? "Excellent" : hubV >= 5.5 ? "Good"
    : hubV >= 4 ? "Marginal" : "Poor";
  const vCol = hubV >= 7 ? "#059669" : hubV >= 5.5 ? "#0891B2"
    : hubV >= 4 ? "#D97706" : "#DC2626";
  return {
    hubV: Math.round(hubV * 10) / 10, ref: Math.round(ref * 10) / 10,
    terrain: tKey, cf: Math.round(cf * 1000) / 10,
    aep: Math.round(aep),
    off: i.kwh > 0 ? Math.round(aep / i.kwh * 100 * 10) / 10 : 0,
    cost: Math.round(cost), om: Math.round(om),
    y1sav: Math.round(aep * elec - om),
    pb: pb || ">20", total: Math.round(cum),
    co2: Math.round(co2 * 10) / 10, viab, vCol,
    turbine: t, num: i.num || 1
  };
}

const C = {
  bg: "#F8FAFB", surface: "#FFF", alt: "#F1F5F9", border: "#E2E8F0",
  text: "#0F172A", mid: "#475569", light: "#94A3B8",
  pri: "#059669", priL: "#D1FAE5", priD: "#047857",
  acc: "#D97706", accL: "#FEF3C7",
  blue: "#4F46E5", blueL: "#EEF2FF",
  cyan: "#0891B2", cyanL: "#ECFEFF",
  red: "#DC2626", redL: "#FEE2E2"
};
const PC = ["#10B981","#F59E0B","#6366F1","#06B6D4","#8B5CF6","#F43F5E"];
const ttS = { background: "#FFF", border: "1px solid #E2E8F0", borderRadius: 8, fontSize: 11 };
const inp = {
  width: "100%", padding: "9px 12px", borderRadius: 8,
  border: "1.5px solid #E2E8F0", background: "#FFF",
  color: "#0F172A", fontSize: 13, outline: "none",
  boxSizing: "border-box", fontFamily: "'Nunito Sans',sans-serif"
};

const autoInp = {
  width: "100%", padding: "9px 12px", borderRadius: 8,
  border: "1.5px solid #E2E8F0", background: "#F1F5F9",
  color: "#64748B", fontSize: 13, outline: "none",
  boxSizing: "border-box",
  fontFamily: "'Nunito Sans',sans-serif"
};

function Card({ children, style, className }) {
  return (
    <div className={className || ""} style={{
      background: C.surface, border: `1px solid ${C.border}`,
      borderRadius: 14, padding: 20, marginBottom: 14,
      overflow: "visible", ...(style || {})
    }}>
      {children}
    </div>
  );
}

function Tag({ children, color }) {
  const m = {
    green: [C.priL, C.priD], amber: [C.accL, C.acc],
    blue: [C.blueL, C.blue], cyan: [C.cyanL, C.cyan],
    red: [C.redL, C.red]
  };
  const [bg, fg] = m[color || "green"] || m.green;
  return (
    <span style={{
      display: "inline-block", padding: "2px 8px", borderRadius: 5,
      fontSize: 10, fontWeight: 700, background: bg, color: fg
    }}>
      {children}
    </span>
  );
}

function Stat({ value, label, color, sub }) {
  return (
    <div style={{
      background: C.surface, border: `1px solid ${C.border}`,
      borderRadius: 12, padding: "12px 8px", textAlign: "center"
    }}>
      <div style={{
        fontSize: 20, fontWeight: 800,
        color: color || C.pri,
        fontFamily: "'Source Serif 4',Georgia,serif"
      }}>
        {value}
      </div>
      <div style={{
        fontSize: 9, color: C.light,
        textTransform: "uppercase", letterSpacing: 0.5,
        fontWeight: 600, marginTop: 2
      }}>
        {label}
      </div>
      {sub && (
        <div style={{ fontSize: 9, color: C.mid, marginTop: 2 }}>
          {sub}
        </div>
      )}
    </div>
  );
}

function Info({ tip }) {
  const [show, setShow] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    if (!show) return;
    const fn = (e) => {
      if (ref.current && !ref.current.contains(e.target))
        setShow(false);
    };
    document.addEventListener("mousedown", fn);
    return () => document.removeEventListener("mousedown", fn);
  }, [show]);
  return (
    <span ref={ref} style={{
      position: "relative", display: "inline-flex", marginLeft: 4
    }}>
      <span onClick={() => setShow(!show)} style={{
        cursor: "pointer", fontSize: 11, width: 16, height: 16,
        borderRadius: 8,
        background: show ? C.pri : "#E2E8F0",
        color: show ? "#fff" : C.mid,
        display: "inline-flex", alignItems: "center",
        justifyContent: "center", fontWeight: 700,
        fontStyle: "italic", fontFamily: "Georgia,serif"
      }}>i</span>
      {show && (
        <div style={{
          position: "absolute", bottom: "calc(100% + 6px)",
          left: -8, zIndex: 200, width: 260,
          padding: "10px 12px", background: "#0F172A",
          color: "#E2E8F0", borderRadius: 8, fontSize: 11,
          lineHeight: 1.5,
          boxShadow: "0 4px 16px rgba(0,0,0,0.2)"
        }}>
          {tip}
        </div>
      )}
    </span>
  );
}

function Field({ label, info, auto, children }) {
  return (
    <div style={{ marginBottom: 10 }}>
      <label style={{
        display: "flex", alignItems: "center", gap: 2,
        fontSize: 10, fontWeight: 700, color: C.light,
        marginBottom: 4, letterSpacing: 0.4,
        textTransform: "uppercase"
      }}>
        {label}
        {info && <Info tip={info} />}
        {auto && (
          <span style={{
            marginLeft: 6, fontSize: 8, padding: "1px 5px",
            borderRadius: 4, background: "#E2E8F0",
            color: C.mid, fontWeight: 600
          }}>AUTO</span>
        )}
      </label>
      {children}
    </div>
  );
}

function Btn({ children, primary, onClick, disabled, style }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        padding: "10px 22px", borderRadius: 10, border: "none",
        fontSize: 13, fontWeight: 700,
        cursor: disabled ? "not-allowed" : "pointer",
        opacity: disabled ? 0.5 : 1,
        background: primary ? C.pri : C.alt,
        color: primary ? "#fff" : C.mid,
        fontFamily: "'Nunito Sans',sans-serif",
        ...(style || {})
      }}
    >
      {children}
    </button>
  );
}


export default function App() {
  const [view, setView] = useState("home");
  const [sq, setSq] = useState("");
  const [sugg, setSugg] = useState([]);
  const [selH, setSelH] = useState(null);
  const [showS, setShowS] = useState(false);
  const sRef = useRef(null);
  const [recent, setRecent] = useState([]);
  const [rLoaded, setRLoaded] = useState(false);
  const [dirOpen, setDirOpen] = useState(false);
  const [enTab, setEnTab] = useState("solar");
  const [geoStatus, setGeoStatus] = useState("");
  const [saved, setSaved] = useState(false);

  const [hotel, setHotel] = useState({
    name: "", city: "", country: "India",
    lat: 12.97, lng: 77.59,
    rooms: 100, type: "urban", stars: 4, roof: 1200,
    kwh: 800000, occPct: 70,
    totalArea: 5000, grArea: 2500, meetArea: 300
  });
  const [en, setEn] = useState({
    usable: 60, metered: 8000, delivered: 0, desal: 0,
    outsourceLaundry: false, laundryT: 0,
    hasIrrigation: false, irrigArea: 0,
    terrain: "", turbine: "small_5kw",
    windNum: 1, windSpeed: 0, hubH: 0
  });
  const [sR, setSR] = useState(null);
  const [wR, setWR] = useState(null);
  const [wiR, setWiR] = useState(null);

  const uH = (k, v) => setHotel(p => ({ ...p, [k]: v }));
  const uE = (k, v) => setEn(p => ({ ...p, [k]: v }));
  const orn = Math.round(
    hotel.rooms * 365 * (hotel.occPct / 100)
  );

  useEffect(() => {
    (async () => {
      try {
        const r = await window.storage.get("rec-hotels-bff");
        if (r && r.value) setRecent(JSON.parse(r.value));
      } catch (e) {}
      setRLoaded(true);
    })();
  }, []);

  const saveR = async (h) => {
    try {
      let l = [...recent].filter(x => x.name !== h.name);
      l.unshift({ ...h, at: new Date().toISOString() });
      l = l.slice(0, 8);
      setRecent(l);
      await window.storage.set(
        "rec-hotels-bff", JSON.stringify(l)
      );
    } catch (e) {}
  };

  const onSrch = (v) => {
    setSq(v); setSelH(null);
    if (v === "bff:admin") {
      setSq(""); setShowS(false);
      setView("admin"); loadAdminSubs();
      return;
    }
    if (v.length >= 2) {
      const r = searchLocal(v);
      setSugg(r); setShowS(r.length > 0);
    } else { setSugg([]); setShowS(false); }
  };

  const pickH = (h) => {
    setSelH(h); setSq(h.name); setShowS(false);
    const r = h.rooms || 100;
    setHotel({
      name: h.name, city: h.city,
      country: h.country || "India",
      lat: h.latitude || 0, lng: h.longitude || 0,
      rooms: r, type: h.type || "urban",
      stars: h.stars || 4,
      roof: h.roof || r * 12, kwh: r * 25 * 365,
      occPct: 70, totalArea: Math.round(r * 46),
      grArea: Math.round(r * 23),
      meetArea: Math.round(r * 3)
    });
    uE("metered", Math.round(r * 80));
    saveR(h);
  };

  useEffect(() => {
    const fn = (e) => {
      if (sRef.current && !sRef.current.contains(e.target))
        setShowS(false);
    };
    document.addEventListener("mousedown", fn);
    return () => document.removeEventListener("mousedown", fn);
  }, []);

  const doGeocode = async () => {
    const q = (hotel.name || "") + " " + (hotel.city || "");
    if (!q.trim()) return;
    setGeoStatus("Looking up...");
    const result = await geocodeLocation(q);
    if (result) {
      uH("lat", Math.round(result.lat * 100) / 100);
      uH("lng", Math.round(result.lng * 100) / 100);
      setGeoStatus("Found");
    } else {
      setGeoStatus("Not found");
    }
    setTimeout(() => setGeoStatus(""), 3000);
  };

  const runAll = () => {
    setSR(calcSolar({
      lat: hotel.lat, roof: hotel.roof,
      usable: en.usable, kwh: hotel.kwh,
      country: hotel.country
    }));
    setWR(calcWater({
      metered: en.metered, delivered: en.delivered,
      desal: en.desal,
      outsourceLaundry: en.outsourceLaundry,
      laundryT: en.laundryT,
      hasIrrigation: en.hasIrrigation,
      irrigArea: en.irrigArea,
      totalArea: hotel.totalArea,
      grArea: hotel.grArea,
      meetArea: hotel.meetArea, orn: orn,
      stars: hotel.stars, country: hotel.country
    }));
    setWiR(calcWind({
      terrain: en.terrain, type: hotel.type,
      turbine: en.turbine, num: en.windNum,
      windSpeed: en.windSpeed, hubH: en.hubH,
      country: hotel.country, kwh: hotel.kwh,
      lat: hotel.lat
    }));
  };

  const totalOff = sR && wiR
    ? Math.round(sR.off + (wiR.off || 0)) : 0;
  const totalCo2 = sR && wiR
    ? Math.round((sR.co2 + wiR.co2) * 10) / 10 : 0;
  const waterSav = wR
    ? wR.opps.reduce((a, o) => a + o.saving, 0) : 0;
  const waterSavCost = wR
    ? Math.round(waterSav * wR.wRate) : 0;

  const solarRec = [];
  if (sR) {
    if (sR.off < 30) solarRec.push("Solar offset of " + sR.off + "% suggests untapped potential. Consider expanding usable roof area through canopy or carport installations.");
    if (sR.off >= 30 && sR.off < 60) solarRec.push("At " + sR.off + "% offset, strong progress. Battery storage (100-200 kWh) could capture excess daytime generation and cut remaining grid dependence.");
    if (sR.off >= 60) solarRec.push("Exceptional potential at " + sR.off + "% offset. With battery storage, this property could approach net-zero electricity.");
    if (typeof sR.pb === "number" && sR.pb <= 5) solarRec.push("Payback of " + sR.pb + " years is outstanding. Recommend immediate procurement.");
  }

  const waterRec = [];
  if (wR) {
    if (wR.benchPct > 100) waterRec.push("Water intensity of " + wR.lpr + " L/room is " + (wR.benchPct - 100) + "% above the " + wR.tier + " benchmark. Priority: low-flow fixtures, linen reuse.");
    else waterRec.push("Water intensity of " + wR.lpr + " L/room is below " + wR.tier + " benchmark. Strong performance.");
  }

  const windRec = [];
  if (wiR) {
    if (wiR.viab === "Poor") windRec.push("Wind at " + wiR.hubV + " m/s is not viable. Redirect budget to solar PV.");
    else if (wiR.viab === "Marginal") windRec.push("Wind at " + wiR.hubV + " m/s is marginal. Install anemometer before investing.");
    else windRec.push("Wind at " + wiR.hubV + " m/s is " + wiR.viab + ". Combined offset: " + totalOff + "%.");
  }

  const genPdf = () => {
    if (!sR || !wR || !wiR) return;
    const w = window.open("", "_blank");
    if (!w) return;
    const h = [];
    h.push("<!DOCTYPE html><html><head><meta charset='utf-8'><title>" + hotel.name + " - Report</title>");
    h.push("<style>body{font-family:Arial;margin:40px;color:#1e293b;line-height:1.6}h1{font-size:22px;border-bottom:3px solid #059669;padding-bottom:8px}h2{font-size:16px;color:#059669;margin-top:28px}h3{font-size:14px;color:#4f46e5;margin-top:18px}.kpi{display:inline-block;text-align:center;padding:12px 20px;margin:4px;border-radius:8px;background:#f1f5f9}.kpi .v{font-size:22px;font-weight:800}.kpi .l{font-size:9px;color:#94a3b8;text-transform:uppercase}.rec{border-left:4px solid #4f46e5;padding:10px 14px;margin:10px 0;background:#eef2ff;font-size:13px}.ins{border-left:4px solid #059669;padding:10px 14px;margin:10px 0;background:#f0fdf4;font-size:13px}table{border-collapse:collapse;width:100%;margin:10px 0}th,td{border:1px solid #e2e8f0;padding:8px 12px;text-align:left;font-size:12px}th{background:#0f172a;color:white}</style></head><body>");
    h.push("<div style='text-align:center;margin-bottom:30px'><h1>" + hotel.name + "</h1><div style='color:#64748b;font-size:12px'>" + hotel.city + ", " + hotel.country + " | " + hotel.rooms + " rooms</div></div>");
    h.push("<h2>1. Solar Energy</h2><table><tr><th>Metric</th><th>Value</th></tr>");
    h.push("<tr><td>System</td><td>" + sR.kw + " kW (" + sR.panels + " panels)</td></tr><tr><td>Year 1</td><td>" + (sR.kwh/1000).toFixed(0) + " MWh</td></tr><tr><td>Offset</td><td>" + sR.off + "%</td></tr><tr><td>Payback</td><td>" + sR.pb + " years</td></tr><tr><td>ROI</td><td>" + sR.roi + "%</td></tr><tr><td>CO2 Avoided</td><td>" + sR.co2 + " t/yr</td></tr></table>");
    h.push("<h3>Consulting Insight</h3>");
    solarRec.forEach(function(r) { h.push("<div class='rec'>" + r + "</div>"); });
    h.push("<h2>2. Water Footprint</h2><table><tr><th>Metric</th><th>Value</th></tr><tr><td>Total</td><td>" + wR.tot.toLocaleString() + " m3/yr</td></tr><tr><td>Per Room</td><td>" + wR.lpr + " L</td></tr><tr><td>Benchmark</td><td>" + wR.bench + " L (" + wR.tier + ")</td></tr><tr><td>vs Bench</td><td>" + wR.benchPct + "%</td></tr></table>");
    h.push("<h3>Consulting Insight</h3>");
    waterRec.forEach(function(r) { h.push("<div class='rec'>" + r + "</div>"); });
    h.push("<h2>3. Wind Energy</h2><table><tr><th>Metric</th><th>Value</th></tr><tr><td>Speed</td><td>" + wiR.hubV + " m/s</td></tr><tr><td>Viability</td><td>" + wiR.viab + "</td></tr><tr><td>AEP</td><td>" + (wiR.aep/1000).toFixed(1) + " MWh</td></tr></table>");
    h.push("<h3>Consulting Insight</h3>");
    windRec.forEach(function(r) { h.push("<div class='rec'>" + r + "</div>"); });
    h.push("<h2>4. Strategic Recommendations</h2>");
    h.push("<div class='ins'><strong>Solar:</strong> " + (solarRec[0]||"") + "</div>");
    h.push("<div class='ins'><strong>Water:</strong> " + (waterRec[0]||"") + "</div>");
    h.push("<div class='ins'><strong>Wind:</strong> " + (windRec[0]||"") + "</div>");
    h.push("<div style='margin-top:40px;border-top:2px solid #e2e8f0;padding-top:12px;font-size:10px;color:#94a3b8'>Solar: NREL PVWatts V8 | Water: HWMI v1.1 | Wind: GWA 3.0 + NREL | Benchmarks: CHSB 2024, IEA 2024</div></body></html>");
    w.document.write(h.join("\n"));
    w.document.close();
    setTimeout(function() { w.print(); }, 500);
  };

  const [adminSubs, setAdminSubs] = useState([]);
  const [adminLoading, setAdminLoading] = useState(false);

  const saveSubmission = async () => {
    if (!sR || !wR || !wiR || saved) return;
    var id = hotel.name.replace(/\s+/g, "-") + "_" + Date.now();
    var record = { id, submittedAt: new Date().toISOString(), hotel: { name: hotel.name, city: hotel.city, country: hotel.country, rooms: hotel.rooms, type: hotel.type, stars: hotel.stars, lat: hotel.lat, lng: hotel.lng }, inputs: { roof: hotel.roof, usable: en.usable, kwh: hotel.kwh, occPct: hotel.occPct, metered: en.metered, delivered: en.delivered, desal: en.desal, terrain: en.terrain || hotel.type, turbine: en.turbine }, solar: { kw: sR.kw, kwh: sR.kwh, off: sR.off, cost: sR.cost, pb: sR.pb, roi: sR.roi, co2: sR.co2 }, water: { tot: wR.tot, lpr: wR.lpr, bench: wR.bench, benchPct: wR.benchPct, cost: wR.cost }, wind: { hubV: wiR.hubV, viab: wiR.viab, aep: wiR.aep, off: wiR.off, co2: wiR.co2 }, summary: { totalOff, totalCo2, waterSavings: waterSavCost } };
    try { await window.storage.set("sub:" + id, JSON.stringify(record), true); setSaved(true); } catch (e) {}
  };

  const loadAdminSubs = async () => {
    setAdminLoading(true);
    try {
      var keys = await window.storage.list("sub:", true);
      if (keys && keys.keys && keys.keys.length > 0) {
        var items = [];
        for (var j = 0; j < keys.keys.length; j++) { try { var r = await window.storage.get(keys.keys[j], true); if (r && r.value) items.push(JSON.parse(r.value)); } catch (e2) {} }
        items.sort((a, b) => b.submittedAt > a.submittedAt ? 1 : -1);
        setAdminSubs(items);
      } else setAdminSubs([]);
    } catch (e) { setAdminSubs([]); }
    setAdminLoading(false);
  };

  useEffect(() => { setSaved(false); }, [hotel.name]);
  useEffect(() => { if (view === "report" && sR && wR && wiR && !saved) saveSubmission(); }, [view, sR, wR, wiR]);

  return (
    <div style={{ fontFamily: "'Nunito Sans',sans-serif", background: C.bg, color: C.text, minHeight: "100vh", fontSize: 13 }}>
      <link href="https://fonts.googleapis.com/css2?family=Source+Serif+4:wght@400;600;700&family=Nunito+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
      <style>{".g2{display:grid;grid-template-columns:1fr 1fr;gap:12px}.g3{display:grid;grid-template-columns:1fr 1fr 1fr;gap:12px}.g4{display:grid;grid-template-columns:1fr 1fr 1fr 1fr;gap:10px}.subtabs{display:flex;gap:6px}@media(max-width:768px){.g3,.g2{grid-template-columns:1fr 1fr}.g4{grid-template-columns:1fr 1fr}.subtabs{flex-wrap:wrap}.subtabs button{flex:1 1 45%!important}}@media(max-width:480px){.g2,.g3{grid-template-columns:1fr}.subtabs button{flex:1 1 100%!important}}"}</style>

      <div style={{ background: C.surface, borderBottom: "1px solid " + C.border, padding: "12px 24px", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 8 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer" }} onClick={() => setView("home")}>
          <div style={{ width: 30, height: 30, borderRadius: 8, background: "linear-gradient(135deg,#F59E0B,#D97706)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, color: "#fff" }}>⚡</div>
          <div>
            <div style={{ fontFamily: "'Source Serif 4',Georgia,serif", fontSize: 16, fontWeight: 700 }}>HotelBFF</div>
            <div style={{ fontSize: 8, color: C.light, letterSpacing: 1, fontWeight: 600 }}>RENEWABLE ENERGY CALCULATOR</div>
          </div>
        </div>
        {view !== "home" && hotel.name && <span style={{ fontSize: 12, color: C.mid, fontWeight: 600 }}>{hotel.name}</span>}
      </div>

      {view !== "home" && (
        <div style={{ background: C.surface, borderBottom: "1px solid " + C.border, padding: "6px 24px", display: "flex", gap: 4, overflowX: "auto" }}>
          <button onClick={() => setView("home")} style={{ padding: "5px 10px", borderRadius: 6, border: "1px solid " + C.border, background: "transparent", fontSize: 11, cursor: "pointer", color: C.mid, fontFamily: "'Nunito Sans',sans-serif" }}>Home</button>
          {["setup","assess","report"].map(v => (
            <button key={v} onClick={() => setView(v)} style={{ padding: "5px 12px", borderRadius: 6, border: "1.5px solid " + (view === v ? C.pri : C.border), background: view === v ? C.priL : "transparent", fontSize: 11, fontWeight: 700, cursor: "pointer", color: view === v ? C.priD : C.mid, fontFamily: "'Nunito Sans',sans-serif" }}>{v.charAt(0).toUpperCase()+v.slice(1)}</button>
          ))}
        </div>
      )}

      <div style={{ maxWidth: 1050, margin: "0 auto", padding: "18px 22px 60px" }}>

        {view === "home" && (<>
          <div style={{ textAlign: "center", padding: "30px 20px 20px" }}>
            <div style={{ fontSize: 36, marginBottom: 6 }}>⚡</div>
            <div style={{ fontFamily: "'Source Serif 4',Georgia,serif", fontSize: 24, fontWeight: 700, marginBottom: 6 }}>Renewable Energy Calculator</div>
            <div style={{ fontSize: 13, color: C.mid, maxWidth: 520, margin: "0 auto" }}>Assess solar PV, water footprint, and wind energy viability for your hotel.</div>
          </div>
          <Card style={{ maxWidth: 660, margin: "0 auto" }}>
            <div ref={sRef} style={{ position: "relative" }}>
              <input style={{ ...inp, padding: "14px 16px", borderRadius: 12, fontSize: 15, background: C.alt }} placeholder="Type hotel name or city..." value={sq} onChange={e => onSrch(e.target.value)} />
              {showS && sugg.length > 0 && (
                <div style={{ position: "absolute", top: "calc(100% + 4px)", left: 0, right: 0, zIndex: 100, background: C.surface, border: "1.5px solid " + C.pri, borderRadius: 12, boxShadow: "0 8px 24px rgba(0,0,0,0.12)", maxHeight: 340, overflowY: "auto" }}>
                  {sugg.map((h, i) => (
                    <div key={i} onClick={() => pickH(h)} style={{ padding: "12px 14px", cursor: "pointer", borderTop: i > 0 ? "1px solid " + C.border : "none" }}>
                      <div style={{ fontWeight: 700, fontSize: 13 }}>{h.name}</div>
                      <div style={{ fontSize: 11, color: C.mid, marginTop: 3 }}>{h.city}, {h.country} | {h.rooms} rooms | {h.type} | {h.latitude},{h.longitude}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </Card>
          {selH && (
            <Card style={{ maxWidth: 660, margin: "12px auto 0", background: "#FFFBEB", border: "1.5px solid #FCD34D" }}>
              <div style={{ fontFamily: "'Source Serif 4',Georgia,serif", fontSize: 16, fontWeight: 700 }}>{selH.name}</div>
              <div style={{ fontSize: 12, color: C.mid, marginTop: 2, marginBottom: 8 }}>{selH.city}, {selH.country} | {selH.rooms} rooms | {selH.type}</div>
              <Btn primary onClick={() => setView("setup")}>Configure and Assess</Btn>
            </Card>
          )}
          {!selH && sq.length >= 2 && !showS && (
            <Card style={{ maxWidth: 660, margin: "12px auto 0", background: C.alt, border: "1.5px solid " + C.border }}>
              <div style={{ fontSize: 12, color: C.mid, marginBottom: 8 }}>Enter details of the hotel and click Proceed to move forward.</div>
              <Btn primary onClick={() => { setHotel(p => ({ ...p, name: sq })); setSelH({ name: sq }); setView("setup"); }}>Proceed with "{sq}"</Btn>
            </Card>
          )}
          {rLoaded && recent.length > 0 && (
            <div style={{ maxWidth: 660, margin: "24px auto 0" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: C.mid }}>RECENT</div>
                <button onClick={async () => { setRecent([]); try { await window.storage.delete("rec-hotels-bff"); } catch (e) {} }} style={{ padding: "3px 10px", borderRadius: 6, border: "1px solid " + C.border, background: "transparent", fontSize: 10, color: C.light, cursor: "pointer", fontFamily: "'Nunito Sans',sans-serif" }}>Clear</button>
              </div>
              <div className="g2">{recent.map((h, i) => (
                <div key={i} onClick={() => pickH(h)} style={{ padding: "10px 12px", borderRadius: 10, cursor: "pointer", background: C.surface, border: "1px solid " + C.border }}>
                  <div style={{ fontWeight: 700, fontSize: 12 }}>{h.name}</div>
                  <div style={{ fontSize: 10, color: C.mid }}>{h.city}, {h.country}</div>
                </div>
              ))}</div>
            </div>
          )}
        </>)}

        {view === "admin" && (<>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
            <div>
              <div style={{ fontFamily: "'Source Serif 4',Georgia,serif", fontSize: 20, fontWeight: 700 }}>Assessment Submissions</div>
              <div style={{ fontSize: 12, color: C.mid, marginTop: 2 }}>All hotel assessments submitted via tool</div>
            </div>
            <div style={{ display: "flex", gap: 8 }}><Btn onClick={loadAdminSubs}>Refresh</Btn><Btn onClick={() => setView("home")}>Back</Btn></div>
          </div>
          {adminLoading && <Card style={{ textAlign: "center" }}><div style={{ color: C.mid }}>Loading submissions...</div></Card>}
          {!adminLoading && adminSubs.length === 0 && <Card style={{ textAlign: "center" }}><div style={{ fontSize: 32, marginBottom: 8 }}>📋</div><div style={{ fontSize: 14, fontWeight: 700, marginBottom: 4 }}>No submissions yet</div><div style={{ fontSize: 12, color: C.mid }}>Assessments will appear here once hotels complete their evaluations.</div></Card>}
          {!adminLoading && adminSubs.length > 0 && (<>
            <div style={{ fontSize: 11, color: C.mid, marginBottom: 10 }}>{adminSubs.length} submission(s)</div>
            {adminSubs.map((s, i) => (
              <Card key={i}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 8 }}>
                  <div>
                    <div style={{ fontFamily: "'Source Serif 4',Georgia,serif", fontSize: 16, fontWeight: 700 }}>{s.hotel.name}</div>
                    <div style={{ fontSize: 12, color: C.mid, marginTop: 2 }}>{s.hotel.city}, {s.hotel.country} | {s.hotel.rooms} rooms | {s.hotel.type} | {s.hotel.stars} star</div>
                    <div style={{ fontSize: 10, color: C.light, marginTop: 2 }}>{s.hotel.lat}, {s.hotel.lng} | Submitted: {new Date(s.submittedAt).toLocaleString()}</div>
                  </div>
                  <Tag color="green">COMPLETED</Tag>
                </div>
                <div style={{ marginTop: 12, fontSize: 11, fontWeight: 700, color: C.mid, marginBottom: 6 }}>INPUTS</div>
                <div className="g4">
                  {[["Roof",s.inputs.roof+" m2"],["Energy",s.inputs.kwh.toLocaleString()+" kWh"],["Water",s.inputs.metered+" m3"],["Terrain",s.inputs.terrain]].map(([l,v],j) => (
                    <div key={j} style={{ background: C.alt, borderRadius: 8, padding: "6px 10px", fontSize: 11 }}><div style={{ color: C.light }}>{l}</div><div style={{ fontWeight: 700 }}>{v}</div></div>
                  ))}
                </div>
                <div style={{ marginTop: 12, fontSize: 11, fontWeight: 700, color: C.mid, marginBottom: 6 }}>RESULTS</div>
                <div className="g4">
                  <Stat value={s.solar.kw+" kW"} label="Solar" color="#F59E0B" />
                  <Stat value={s.solar.off+"%"} label="Offset" color="#10B981" />
                  <Stat value={s.water.lpr+" L"} label="Water/Room" color="#0891B2" />
                  <Stat value={s.wind.viab} label="Wind" color="#6366F1" />
                </div>
                <div className="g3" style={{ marginTop: 8 }}>
                  <Stat value={s.solar.roi+"%"} label="25-Yr ROI" color="#059669" />
                  <Stat value={s.summary.totalCo2+" t"} label="CO2/yr" color="#06B6D4" />
                  <Stat value={s.summary.totalOff+"%"} label="Total Offset" color="#8B5CF6" />
                </div>
              </Card>
            ))}
          </>)}
        </>)}

        {view === "setup" && (<>
          <Card>
            <div style={{ fontFamily: "'Source Serif 4',Georgia,serif", fontSize: 18, fontWeight: 700, marginBottom: 14 }}>Property Setup</div>
            <div className="g2">
              <Field label="Country" info="Sets electricity rates and grid emission factors.">
                <select style={inp} value={hotel.country} onChange={e => uH("country", e.target.value)}>
                  {Object.keys(ELEC).sort().map(c => <option key={c}>{c}</option>)}
                </select>
              </Field>
              <Field label="Number of Rooms" info="Total guest rooms.">
                <input style={inp} type="number" value={hotel.rooms} onChange={e => { const r = parseInt(e.target.value) || 0; uH("rooms", r); uH("kwh", r * 25 * 365); }} />
              </Field>
            </div>
            <div className="g4">
              <Field label="Stars" info="Determines benchmark tier."><input style={inp} type="number" min="1" max="5" value={hotel.stars} onChange={e => uH("stars", parseInt(e.target.value) || 4)} /></Field>
              <Field label="Occupancy (%)" info="Average annual occupancy."><input style={inp} type="number" value={hotel.occPct} onChange={e => uH("occPct", parseInt(e.target.value) || 70)} /></Field>
              <Field label="Latitude" info="Determines Peak Sun Hours."><input style={inp} type="number" step="0.01" value={hotel.lat} onChange={e => uH("lat", parseFloat(e.target.value) || 0)} /></Field>
              <Field label="Longitude" info="Geographic longitude."><input style={inp} type="number" step="0.01" value={hotel.lng} onChange={e => uH("lng", parseFloat(e.target.value) || 0)} /></Field>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
              <button onClick={doGeocode} style={{ padding: "6px 12px", borderRadius: 6, border: "1px solid " + C.border, background: C.surface, cursor: "pointer", fontSize: 10, color: C.mid, fontFamily: "'Nunito Sans',sans-serif" }}>Auto-detect Coordinates</button>
              {geoStatus && <span style={{ fontSize: 11, color: C.mid }}>{geoStatus}</span>}
            </div>
            <div className="g3">
              <Field label="Roof Area (m2)" info="Total flat roof for solar."><input style={inp} type="number" value={hotel.roof} onChange={e => uH("roof", parseInt(e.target.value) || 0)} /></Field>
              <Field label="Annual Energy (kWh)" info="Auto-estimated from rooms." auto><input style={autoInp} type="number" value={hotel.kwh} onChange={e => uH("kwh", parseInt(e.target.value) || 0)} /></Field>
              <Field label="Occupied Room Nights" info="Rooms x 365 x Occupancy%." auto><input style={autoInp} value={orn.toLocaleString()} readOnly /></Field>
            </div>
          </Card>
          <div style={{ display: "flex", justifyContent: "center", gap: 10 }}>
            <Btn onClick={() => setView("home")}>Back</Btn>
            <Btn primary onClick={() => { runAll(); setView("assess"); }}>Run Assessment</Btn>
          </div>
        </>)}

        {view === "assess" && (<>
          <div className="subtabs" style={{ marginBottom: 16 }}>
            {[["solar","Solar","#F59E0B","#FEF3C7","#D97706"],["water","Water","#0891B2","#ECFEFF","#0891B2"],["wind","Wind","#6366F1","#EEF2FF","#6366F1"]].map(([k,l,bc,bg,fc]) => (
              <button key={k} onClick={() => setEnTab(k)} style={{ flex: 1, padding: "12px 10px", borderRadius: 12, border: "2px solid " + (enTab === k ? bc : C.border), background: enTab === k ? bg : C.surface, cursor: "pointer", fontFamily: "'Nunito Sans',sans-serif", fontSize: 13, fontWeight: 700, color: enTab === k ? fc : C.mid }}>{l}</button>
            ))}
          </div>

          {enTab === "solar" && (<>
            <Card>
              <div style={{ fontFamily: "'Source Serif 4',Georgia,serif", fontSize: 17, fontWeight: 700, marginBottom: 14 }}>Solar PV - PVWatts V8</div>
              <div className="g3">
                <Field label="Roof Area (m2)" info="4.7 m2 per kW."><input style={inp} type="number" value={hotel.roof} onChange={e => uH("roof", parseInt(e.target.value) || 0)} /></Field>
                <Field label="Usable Roof (%)" info="Default 60%."><input style={inp} type="number" value={en.usable} onChange={e => uE("usable", parseInt(e.target.value) || 60)} /></Field>
                <Field label="Energy (kWh)" auto><input style={autoInp} type="number" value={hotel.kwh} onChange={e => uH("kwh", parseInt(e.target.value) || 0)} /></Field>
              </div>
              <div style={{ textAlign: "right", marginTop: 10 }}><Btn primary onClick={() => setSR(calcSolar({ lat: hotel.lat, roof: hotel.roof, usable: en.usable, kwh: hotel.kwh, country: hotel.country }))} style={{ background: "#F59E0B" }}>Calculate Solar</Btn></div>
            </Card>
            {sR && <div className="g4"><Stat value={sR.kw+" kW"} label="System" sub={sR.panels+" panels"} color="#F59E0B" /><Stat value={sR.off+"%"} label="Offset" color="#10B981" /><Stat value={sR.pb+" yrs"} label="Payback" color="#6366F1" /><Stat value={sR.roi+"%"} label="25-Yr ROI" color="#059669" /></div>}
          </>)}

          {enTab === "water" && (<>
            <Card>
              <div style={{ fontFamily: "'Source Serif 4',Georgia,serif", fontSize: 17, fontWeight: 700, marginBottom: 14 }}>Water - HWMI v1.1</div>
              <div className="g3">
                <Field label="Metered (m3)" info="Annual city supply."><input style={inp} type="number" value={en.metered} onChange={e => uE("metered", parseInt(e.target.value) || 0)} /></Field>
                <Field label="Delivered (m3)" info="Tanker water."><input style={inp} type="number" value={en.delivered} onChange={e => uE("delivered", parseInt(e.target.value) || 0)} /></Field>
                <Field label="Desalinated (m3)" info="On-site desalination."><input style={inp} type="number" value={en.desal} onChange={e => uE("desal", parseInt(e.target.value) || 0)} /></Field>
              </div>
              <div style={{ textAlign: "right", marginTop: 10 }}><Btn primary onClick={() => setWR(calcWater({ metered: en.metered, delivered: en.delivered, desal: en.desal, outsourceLaundry: en.outsourceLaundry, laundryT: en.laundryT, hasIrrigation: en.hasIrrigation, irrigArea: en.irrigArea, totalArea: hotel.totalArea, grArea: hotel.grArea, meetArea: hotel.meetArea, orn, stars: hotel.stars, country: hotel.country }))} style={{ background: "#0891B2" }}>Calculate Water</Btn></div>
            </Card>
            {wR && <div className="g4"><Stat value={wR.tot.toLocaleString()} label="m3/yr" color="#0891B2" /><Stat value={wR.lpr+" L"} label="Per Room" color="#4F46E5" /><Stat value={wR.bench+" L"} label="Benchmark" color={C.mid} /><Stat value={wR.benchPct+"%"} label="vs Bench" color={wR.benchPct <= 100 ? C.pri : C.red} /></div>}
          </>)}

          {enTab === "wind" && (<>
            <Card>
              <div style={{ fontFamily: "'Source Serif 4',Georgia,serif", fontSize: 17, fontWeight: 700, marginBottom: 14 }}>Wind - GWA + NREL</div>
              <div className="g3">
                <Field label="Terrain" info="Coastal=best. Urban=worst."><select style={inp} value={en.terrain || hotel.type} onChange={e => uE("terrain", e.target.value)}><option value="coastal">Coastal</option><option value="mountain">Mountain</option><option value="urban">Urban</option><option value="resort">Resort</option></select></Field>
                <Field label="Speed (m/s)" info="Leave 0 for estimates."><input style={inp} type="number" step="0.1" value={en.windSpeed} onChange={e => uE("windSpeed", parseFloat(e.target.value) || 0)} /></Field>
                <Field label="Turbine" info="5kW suits most hotels."><select style={inp} value={en.turbine} onChange={e => uE("turbine", e.target.value)}>{Object.entries(TURBINES).map(([k, t]) => <option key={k} value={k}>{t.name}</option>)}</select></Field>
              </div>
              <div style={{ textAlign: "right", marginTop: 10 }}><Btn primary onClick={() => setWiR(calcWind({ terrain: en.terrain, type: hotel.type, turbine: en.turbine, num: en.windNum, windSpeed: en.windSpeed, hubH: en.hubH, country: hotel.country, kwh: hotel.kwh, lat: hotel.lat }))} style={{ background: "#6366F1" }}>Assess Wind</Btn></div>
            </Card>
            {wiR && (<>
              <Card style={{ border: "2px solid " + wiR.vCol }}>
                <div style={{ fontSize: 15, fontWeight: 700, color: wiR.vCol }}>{wiR.viab} - {wiR.hubV} m/s</div>
                <div style={{ fontSize: 11, color: C.mid, marginTop: 4 }}>{wiR.viab === "Poor" ? "Not viable. Focus on solar." : wiR.viab === "Marginal" ? "May work with subsidies." : "Strong case for wind."}</div>
              </Card>
              <div className="g4"><Stat value={wiR.hubV+" m/s"} label="Speed" color="#6366F1" /><Stat value={(wiR.aep/1000).toFixed(1)+" MWh"} label="AEP" color="#10B981" /><Stat value={wiR.off+"%"} label="Offset" color="#6366F1" /><Stat value={wiR.co2+" t"} label="CO2/yr" color="#06B6D4" /></div>
            </>)}
          </>)}

          <div style={{ display: "flex", justifyContent: "space-between", marginTop: 12 }}>
            <Btn onClick={() => setView("setup")}>Back</Btn>
            <Btn primary onClick={() => setView("report")} disabled={!(sR && wR && wiR)}>View Report</Btn>
          </div>
        </>)}

        {view === "report" && sR && wR && wiR && (<>
          <div style={{ textAlign: "center", marginBottom: 20 }}>
            <Tag color="green">RENEWABLE ENERGY ASSESSMENT</Tag>
            <div style={{ fontFamily: "'Source Serif 4',Georgia,serif", fontSize: 22, fontWeight: 700, marginTop: 10 }}>{hotel.name}</div>
            <div style={{ fontSize: 12, color: C.mid, marginTop: 4 }}>{hotel.city}, {hotel.country} | {hotel.rooms} rooms</div>
            {saved && <div style={{ fontSize: 10, color: C.pri, marginTop: 6, fontWeight: 600 }}>Saved to database</div>}
          </div>
          <Card style={{ background: "#0F172A", border: "none" }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: "rgba(255,255,255,0.4)", letterSpacing: 1, marginBottom: 12 }}>EXECUTIVE SUMMARY</div>
            <div className="g4">
              {[[sR.kw+" kW","#F59E0B","SOLAR"],[(sR.kwh/1000).toFixed(0)+" MWh","#10B981","YEAR 1"],[wR.lpr+" L","#06B6D4","WATER/ROOM"],[totalOff+"%","#8B5CF6","OFFSET"]].map(([v,c,l],i) => (
                <div key={i} style={{ textAlign: "center" }}><div style={{ fontSize: 22, fontWeight: 800, color: c }}>{v}</div><div style={{ fontSize: 9, color: "rgba(255,255,255,0.4)" }}>{l}</div></div>
              ))}
            </div>
          </Card>
          <Card>
            <div style={{ fontSize: 14, fontWeight: 700, color: "#F59E0B", marginBottom: 10 }}>Section 1 - Solar Energy</div>
            <div className="g4"><Stat value={sR.kw+" kW"} label="Capacity" color="#F59E0B" /><Stat value={sR.off+"%"} label="Offset" color="#10B981" /><Stat value={sR.pb+" yrs"} label="Payback" color="#6366F1" /><Stat value={sR.roi+"%"} label="ROI" color="#059669" /></div>
            {solarRec.length > 0 && <div style={{ marginTop: 12, borderLeft: "4px solid #4F46E5", padding: "8px 14px", background: "#EEF2FF", borderRadius: "0 8px 8px 0", fontSize: 12, lineHeight: 1.6 }}><div style={{ fontSize: 10, fontWeight: 700, color: "#4F46E5", marginBottom: 4 }}>CONSULTING INSIGHT</div>{solarRec.map((r,i) => <div key={i}>{r}</div>)}</div>}
          </Card>
          <Card>
            <div style={{ fontSize: 14, fontWeight: 700, color: "#0891B2", marginBottom: 10 }}>Section 2 - Water Footprint</div>
            <div className="g4"><Stat value={wR.tot.toLocaleString()} label="m3/yr" color="#0891B2" /><Stat value={wR.lpr+" L"} label="Per Room" color="#4F46E5" /><Stat value={wR.bench+" L"} label="Benchmark" color={C.mid} /><Stat value={wR.benchPct+"%"} label="vs Bench" color={wR.benchPct <= 100 ? C.pri : C.red} /></div>
            {waterRec.length > 0 && <div style={{ marginTop: 12, borderLeft: "4px solid #4F46E5", padding: "8px 14px", background: "#EEF2FF", borderRadius: "0 8px 8px 0", fontSize: 12, lineHeight: 1.6 }}><div style={{ fontSize: 10, fontWeight: 700, color: "#4F46E5", marginBottom: 4 }}>CONSULTING INSIGHT</div>{waterRec.map((r,i) => <div key={i}>{r}</div>)}</div>}
          </Card>
          <Card>
            <div style={{ fontSize: 14, fontWeight: 700, color: "#6366F1", marginBottom: 10 }}>Section 3 - Wind Energy</div>
            <div className="g4"><Stat value={wiR.hubV+" m/s"} label="Speed" color="#6366F1" /><Stat value={wiR.viab} label="Viability" color={wiR.vCol} /><Stat value={(wiR.aep/1000).toFixed(1)+" MWh"} label="AEP" color="#10B981" /><Stat value={wiR.co2+" t"} label="CO2/yr" color="#06B6D4" /></div>
            {windRec.length > 0 && <div style={{ marginTop: 12, borderLeft: "4px solid #4F46E5", padding: "8px 14px", background: "#EEF2FF", borderRadius: "0 8px 8px 0", fontSize: 12, lineHeight: 1.6 }}><div style={{ fontSize: 10, fontWeight: 700, color: "#4F46E5", marginBottom: 4 }}>CONSULTING INSIGHT</div>{windRec.map((r,i) => <div key={i}>{r}</div>)}</div>}
          </Card>
          <Card style={{ background: "#059669", border: "none" }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: "rgba(255,255,255,0.6)", letterSpacing: 1, marginBottom: 10 }}>STRATEGIC RECOMMENDATIONS</div>
            {[["Solar",solarRec[0]],["Water",waterRec[0]],["Wind",windRec[0]]].map(([t,r],i) => (
              <div key={i} style={{ padding: "10px 14px", background: "rgba(255,255,255,0.15)", borderRadius: 8, marginBottom: 6, fontSize: 12, color: "#fff", lineHeight: 1.5 }}><strong>{t}:</strong> {r || "Run assessment first."}</div>
            ))}
          </Card>
          <Card style={{ background: C.priL, border: "1px solid #FCD34D" }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: C.priD, marginBottom: 8 }}>Financial Summary</div>
            <div className="g3"><Stat value={"$"+sR.y1sav.toLocaleString()} label="Solar/yr" color="#F59E0B" /><Stat value={"$"+waterSavCost.toLocaleString()} label="Water Savings" color="#0891B2" /><Stat value={totalCo2+" t"} label="CO2 Offset/yr" color={C.pri} /></div>
          </Card>
          <Card style={{ background: C.alt }}><div style={{ fontSize: 10, color: C.light, lineHeight: 1.7 }}>Solar: NREL PVWatts V8 | Water: HWMI v1.1 (SHA/WTTC) | Wind: GWA 3.0 + NREL | Benchmarks: CHSB 2024, IEA 2024</div></Card>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 8, flexWrap: "wrap", gap: 8 }}>
            <Btn onClick={() => setView("assess")}>Back</Btn>
            <div style={{ display: "flex", gap: 8 }}>
              <Btn onClick={genPdf} style={{ background: "#4F46E5", color: "#fff" }}>Export PDF</Btn>
              <Btn primary onClick={() => { setView("home"); setSR(null); setWR(null); setWiR(null); setSelH(null); setSq(""); }}>New Assessment</Btn>
            </div>
          </div>
        </>)}

      </div>
    </div>
  );
}
