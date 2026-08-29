import React, { useState, useEffect, useRef, useMemo } from "react";
import {
  ShoppingCart, Receipt, Package, Users, Calculator, Plus, Minus, X,
  Printer, Search, AlertTriangle, Trash2, Beef, Drumstick, Flame,
  ClipboardList, Check, ArrowLeft, Settings, Store, Download, Upload,
  Truck, ShoppingBag, Tag, Layers, Lock, Unlock, Fuel
} from "lucide-react";

// ---------- palette ----------
const C = {
  bg: "#F6F0E7",
  card: "#FFFDF9",
  ink: "#2B211B",
  inkSoft: "#6B5D50",
  maroon: "#7A2331",
  maroonDark: "#5A1A24",
  gold: "#B8873A",
  goldSoft: "#EDD9AE",
  line: "#E3D5C0",
  green: "#4C7A54",
  red: "#B5432F",
};

const CATS = [
  { key: "RES", label: "Res", icon: Beef, color: C.maroon },
  { key: "PUERCO", label: "Puerco", icon: Beef, color: "#C97B4A" },
  { key: "POLLO Y PESCADO", label: "Pollo y Pescado", icon: Drumstick, color: "#7A8F4C" },
  { key: "ASADA Y EXTRAS", label: "Asada y Extras", icon: Flame, color: C.gold },
];

function money(n) {
  const v = Number(n) || 0;
  return "$" + v.toLocaleString("es-MX", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}
function lineTotal(it) {
  return it.price * it.qty;
}
function uid(prefix = "id") {
  return prefix + "_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

// ---------- seed catalog (from ENTRADAS_CARNICERÍA_ORTIZ) ----------
const RES = [
  ["Bistek","B1",230],["Bistek picado","B2",230],["Espaldilla","E1",230],["Pulpa bola","P1",230],
  ["Pulpa blanca","P2",230],["Pulpa negra","P3",230],["Bistek preparado","B3",240],["Tasajo preparado","T1",240],
  ["Chuleta","C1",240],["Diesmillo","D1",230],["Filete","F1",270],["Lomo","L1",230],["Peinecillo","P4",230],
  ["Sirloin","S1",230],["Molida mixta","M1",190],["Molida res","M2",220],["Hígado","H1",90],["Pepena","P5",90],
  ["Chamberete","C2",190],["Costilla cargada","C3",180],["Platanillo","P6",200],["Cocido mixto","C4",190],
  ["Pecho","P7",220],["Carne para desebrar","CD1",220],["Pezcueso","P8",210],["Carne para birria","CB1",200],
  ["Menudo mixto","M3",110],["Pata","P9",100],["Panza","P10",120],["Hueso","H2",25],["Cebo","C5",25],
  ["Cabeza de res","CR1",900],["Tripa","TR1",100],["Menudo abuelo","M-ABUE",600],["Chocochuela","CHOCO-1",45],
  ["Chocochuela poor","CHOCO-2",40],["Cola de res","COL1",150],["Bofe","BOF1",25],["Hueso especial","HE1",40],
  ["Picaña","PIC1",230],["Gusano","GUS1",230],
];
const PUERCO = [
  ["Cabeza de puerco","CP1",160],["Adobada","A1",140],["Chamorro","CP2",70],["Chicharrón","CH1",380],
  ["Chuleta natural","CH2",140],["Chuleta ahumada","CH3",140],["Chorizo casero","CH4",120],["Chorizo corona","CH5",180],
  ["Costilla","CP3",140],["Lomo","LP1",140],["Pierna","PP1",140],["Espaldilla","EP1",130],["Cuero o piel","CP4",80],
  ["Espinazo","EP2",70],["Manteca","MP1",60],["Patas de puerco","PP2",80],["Lengua","LP2",90],["Buche","BP1",90],
  ["Asientos","A2",50],["Surrapas","S2",200],["Tripa de cerdo","TRP1",0],["Bolsa de chicharrón","BCP1",50],
  ["Tocino","TOP1",190],
];
const POLLO = [["Pechuga de pollo","PO1",150],["Pescado","PE1",85]];
const ASADA = [
  ["Asada Bistek","AB1",280],["Asada Tasajo","AT1",280],["Asada Cerdo","AC1",190],["Chorizo corona/asado","CHA1",25],
  ["Queso","Q1",160],["Carbón","CAR1",35],["Salsa","S3",10],["Chiles/asado","CHA2",0],["Cebollitas/asada","CA1",20],
  ["Frijoles puercos","FP1",40],["Dulces","DU1",15],["Paquete 2 (3/4)","PAQ2",220],["Paquete 3 (1/2)","PAQ3",160],
  ["Paquete 4 (800 gr)","PAQ4",280],["Paquete 5 (personal)","PAQ5",90],["Envío","ENV1",15],
  ["Filete asado","FIL1",320],["Filete asado (1/2)","FIL2",180],["Ocote","OCO1",8],
];

const UNITS = [
  { key: "kg", label: "Kg" },
  { key: "litro", label: "Litro" },
  { key: "pieza", label: "Pieza" },
];
const PIEZA_CLAVES = new Set([
  "CR1", "CP1", "PP2", "P9", "LP2", "BP1", "M-ABUE", "BCP1",
  "PAQ2", "PAQ3", "PAQ4", "PAQ5", "ENV1", "DU1", "OCO1",
]);
const LITRO_CLAVES = new Set(["S3"]);
function unitFor(clave) {
  if (PIEZA_CLAVES.has(clave)) return "pieza";
  if (LITRO_CLAVES.has(clave)) return "litro";
  return "kg";
}

function seedProducts() {
  const build = (arr, cat) => arr.map(([name, clave, price]) => ({
    id: uid("p"), category: cat, name, clave, price, stock: 0, unit: unitFor(clave),
  }));
  return [
    ...build(RES, "RES"),
    ...build(PUERCO, "PUERCO"),
    ...build(POLLO, "POLLO Y PESCADO"),
    ...build(ASADA, "ASADA Y EXTRAS"),
  ];
}

const PAY_METHODS = [
  { key: "EFECTIVO", label: "Efectivo" },
  { key: "TRANSFERENCIA", label: "Transferencia" },
  { key: "TARJETA", label: "Tarjeta" },
];

const REPARTIDORES = ["Repartidor 1", "Repartidor 2"];

// ---------- listas de precios especiales por cliente ----------
const SPECIAL_SEED = [
  ["ANTOJITOS", [["CHICHARRÓN", "C-ANTO", 360]]],
  ["ANA PRIMA MANUEL", [
    ["MOLIDA", "M-ANA", 150], ["BISTEK", "B-ANA", 215], ["CHULETA AHUMADA", "CH-ANA", 140],
    ["CABEZA RES", "C-ANA", 850], ["TRIPA", "T-ANA", 90], ["PIERNA", "P-ANA", 120],
  ]],
  ["FONSECA", [["HUESO", "H-FON", 15], ["BIRRIA", "B-FON", 170], ["CORTE", "C-FON", 200]]],
  ["ERICK CARNITAS", [
    ["ESPALDILLA", "E-ERI", 90], ["BUCHE", "B-ERI", 95], ["LENGUA", "L-ERI", 68],
    ["CUERO", "C-ERI", 150], ["TROMPA", "T-ERI", 45],
  ]],
  ["GEOVANNY", [
    ["CABEZA CERDO", "C-GEO", 150], ["PIEL", "P-GEO", 150], ["MANTECA", "M-GEO", 700], ["BUCHE", "B-GEO", 70],
  ]],
  ["GLORIA", [["TRIPA", "T-GLO", 90], ["BISTEK", "B-GLO", 210], ["MOLIDA", "M-GLO", 215]]],
  ["JANETT", [["PICADA", "P-JAN1", 210], ["PIERNA", "P-JAN2", 110], ["ADOBADA", "A-JAN", 130]]],
  ["MALAQUITA", [["BISTEK", "B-MAL", 215], ["CHULETA AHUMADA", "CH-MAL", 120], ["MOLIDA", "M-MAL", 200]]],
  ["MARCELA", [["BISTEK", "B-MAR1", 210], ["LENGUA", "L-MAR", 68], ["BIRRIA", "B-MAR2", 170]]],
  ["PABLO HERRERA", [["BIRRIA", "B-PAB", 150]]],
  ["TAVO HAMBURGUESAS", [
    ["MOLIDA", "M-TAV", 215], ["TOCINO", "T-TAV", 170], ["CHULETA AHUMADA", "CH-TAV1", 115], ["CHORIZO CORONA", "CH-TAV2", 15],
  ]],
  ["TIA DE NIXIA", [
    ["BISTEK", "B-TIA", 210], ["MOLIDA", "M-TIA", 180], ["ADOBADA", "A-TIA", 130], ["TRIPA", "T-TIA", 90], ["PIERNA", "P-TIA", 120],
  ]],
  ["MANUEL HARO", [["MOLIDA", "M-MAN", 150], ["TOCINO", "T-MAN", 190]]],
  ["PEPE ORTIZ", [["TRIPA GRUESA", "T-PEP", 70], ["CABEZA RES", "C-PEP", 800]]],
  ["VICTOR", [["MANTECA", "M-VIC", 650]]],
  ["DESAYUNOS COLINAS", [
    ["COSTILLA", "C-DES", 110], ["CHORIZO CASERO", "CH-COLI", 120], ["MENUDO", "M-COLI", 90],
    ["LOMO/PIERNA", "LP-COLI", 105], ["COSTILLA", "C-COLI", 110],
  ]],
  ["JUAN ORTIZ", [
    ["LARDO", "L-JUA", 44], ["PEPENA", "P-JUA", 65], ["ESPINAZO", "E-JUA", 45], ["BOTANA", "B-JUA", 30],
  ]],
  ["RAFA VERDIN", [["CEBO", "C-RAF", 3], ["HUESO", "H-RAF", 0]]],
  ["ELIAS PARIENTE", [["FILETE", "F-ELI", 250], ["PULPA BLANCA", "P-ELI", 210]]],
  ["DON DANY", [
    ["PIERNA", "P-DON", 130], ["SIRLOIN", "S-DON", 220], ["MOLIDA", "M-DON", 180], ["CHICHARRON", "CH-DON", 380],
  ]],
  ["MARITZA BARAJAS ABARROTES EL CANAL", [
    ["MOLIDA", "M-CAN", 180], ["COSTILLA", "C-CAN", 130], ["BISTEK", "B-CAN", 215],
  ]],
  ["PROVINCIA", [["BISTEK", "B-PROV", 220], ["MOLIDA MIXTA", "M-PROV", 180], ["TRIPA", "T-PROV", 90]]],
];
function seedSpecialLists() {
  return SPECIAL_SEED.map(([groupName, items]) => ({
    id: uid("sl"),
    groupName,
    items: items.map(([name, clave, price]) => ({ id: uid("sli"), name, clave, price })),
  }));
}

// ---------- storage helpers ----------
async function loadData() {
  try {
    const res = await window.storage.get("pos_data");
    if (res && res.value) return JSON.parse(res.value);
  } catch (e) { /* not found yet */ }
  return null;
}
async function saveData(data) {
  try {
    await window.storage.set("pos_data", JSON.stringify(data));
  } catch (e) {
    console.error("Error guardando datos", e);
  }
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppInner />
    </ErrorBoundary>
  );
}

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }
  static getDerivedStateFromError(error) {
    return { error };
  }
  componentDidCatch(error, info) {
    console.error("POS error:", error, info);
  }
  render() {
    if (this.state.error) {
      return (
        <div style={{ padding: 24, fontFamily: "system-ui", background: "#FCEEEA", color: "#7A2331", borderRadius: 12, margin: 12 }}>
          <div style={{ fontWeight: 800, fontSize: 16, marginBottom: 8 }}>Algo salió mal en el punto de venta</div>
          <div style={{ fontSize: 13, marginBottom: 10 }}>La pantalla se detuvo para evitar perder datos. Este es el detalle técnico del error:</div>
          <pre style={{ fontSize: 12, whiteSpace: "pre-wrap", background: "#fff", padding: 10, borderRadius: 8 }}>{String(this.state.error && (this.state.error.stack || this.state.error.message))}</pre>
          <button onClick={() => this.setState({ error: null })} style={{
            marginTop: 12, padding: "8px 16px", borderRadius: 9, border: "none", background: "#7A2331", color: "#fff", fontWeight: 700, cursor: "pointer",
          }}>Intentar de nuevo</button>
        </div>
      );
    }
    return this.props.children;
  }
}

function AppInner() {
  const [loaded, setLoaded] = useState(false);
  const [products, setProducts] = useState([]);
  const [sales, setSales] = useState([]);
  const [pedidos, setPedidos] = useState([]);
  const [specialLists, setSpecialLists] = useState([]);
  const [closedDays, setClosedDays] = useState([]);
  const [movements, setMovements] = useState([]);
  const [tab, setTab] = useState("venta");
  const [ticketWidth, setTicketWidth] = useState(80);
  const [lastTicket, setLastTicket] = useState(null);
  const [toast, setToast] = useState(null);
  const [lastBackupAt, setLastBackupAt] = useState(null);
  const [encargadoPin, setEncargadoPin] = useState("1234");
  const [isManager, setIsManager] = useState(false);

  useEffect(() => {
    (async () => {
      const data = await loadData();
      if (data) {
        setProducts(data.products?.length ? data.products : seedProducts());
        setSales(data.sales || []);
        setPedidos(data.pedidos || data.accounts || []);
        setSpecialLists(data.specialLists?.length ? data.specialLists : seedSpecialLists());
        setClosedDays(data.closedDays || []);
        setMovements(data.movements || []);
        setTicketWidth(data.ticketWidth || 80);
        setLastBackupAt(data.lastBackupAt || null);
        setEncargadoPin(data.encargadoPin || "1234");
      } else {
        setProducts(seedProducts());
        setSpecialLists(seedSpecialLists());
      }
      setLoaded(true);
    })();
  }, []);

  useEffect(() => {
    if (!loaded) return;
    saveData({ products, sales, pedidos, specialLists, closedDays, movements, ticketWidth, lastBackupAt, encargadoPin });
  }, [products, sales, pedidos, specialLists, closedDays, movements, ticketWidth, lastBackupAt, encargadoPin, loaded]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2200);
    return () => clearTimeout(t);
  }, [toast]);

  function notify(msg) { setToast(msg); }

  function adjustStock(items, sign) {
    setProducts((prev) => prev.map((p) => {
      const line = items.find((it) => it.productId === p.id);
      if (!line) return p;
      return { ...p, stock: Number((p.stock + sign * line.qty).toFixed(3)) };
    }));
  }

  function recordSale(sale) {
    setSales((prev) => [sale, ...prev]);
  }

  async function resetAllData() {
    setProducts(seedProducts());
    setSales([]);
    setPedidos([]);
    setSpecialLists(seedSpecialLists());
    setClosedDays([]);
    setMovements([]);
    setEncargadoPin("1234");
    setIsManager(false);
    try { await window.storage.set("pos_data", JSON.stringify({})); } catch (e) { /* ignore */ }
    notify("Datos restablecidos");
  }

  function createBackup() {
    const now = new Date();
    const payload = {
      _tipo: "respaldo_carniceria_ortiz",
      _version: 2,
      exportadoEl: now.toISOString(),
      products, sales, pedidos, specialLists, closedDays, movements, ticketWidth, encargadoPin,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const pad = (n) => String(n).padStart(2, "0");
    const filename = `respaldo_carniceria_ortiz_${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}_${pad(now.getHours())}${pad(now.getMinutes())}.json`;
    const a = document.createElement("a");
    a.href = url; a.download = filename;
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setLastBackupAt(now.toISOString());
    notify("Respaldo descargado: " + filename);
  }

  function restoreBackup(file) {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target.result);
        if (data._tipo !== "respaldo_carniceria_ortiz") {
          notify("Ese archivo no parece un respaldo válido");
          return;
        }
        setProducts(data.products || []);
        setSales(data.sales || []);
        setPedidos(data.pedidos || data.accounts || []);
        setSpecialLists(data.specialLists?.length ? data.specialLists : seedSpecialLists());
        setClosedDays(data.closedDays || []);
        setMovements(data.movements || []);
        setTicketWidth(data.ticketWidth || 80);
        setEncargadoPin(data.encargadoPin || "1234");
        notify("Respaldo restaurado correctamente");
      } catch (err) {
        notify("No se pudo leer el archivo de respaldo");
      }
    };
    reader.readAsText(file);
  }
  function printTicket(ticket) {
    setLastTicket(ticket);
    setTimeout(() => window.print(), 150);
  }

  if (!loaded) {
    return (
      <div style={{ background: C.bg, color: C.ink, minHeight: 500, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "system-ui" }}>
        Cargando punto de venta…
      </div>
    );
  }

  return (
    <div style={{ background: C.bg, color: C.ink, minHeight: 600, fontFamily: "system-ui, -apple-system, Segoe UI, sans-serif" }}>
      <style>{`
        .pos-btn { transition: transform .06s ease, box-shadow .06s ease; }
        .pos-btn:active { transform: scale(0.97); }
        .pos-card { transition: transform .12s ease, box-shadow .12s ease; }
        .pos-card:hover { transform: translateY(-2px); box-shadow: 0 6px 16px rgba(90,26,36,.12); }
        ::-webkit-scrollbar { width: 8px; height: 8px; }
        ::-webkit-scrollbar-thumb { background: ${C.line}; border-radius: 4px; }
        @media print {
          body * { visibility: hidden; }
          #ticket-print, #ticket-print * { visibility: visible; }
          #ticket-print {
            position: absolute !important; left: 0 !important; top: 0 !important;
            display: block !important; width: ${ticketWidth}mm !important;
          }
        }
      `}</style>

      <TicketPrintable ticket={lastTicket} width={ticketWidth} />

      <Header
        tab={tab} setTab={setTab} ticketWidth={ticketWidth} setTicketWidth={setTicketWidth}
        onResetData={resetAllData} onBackup={createBackup} onRestore={restoreBackup} lastBackupAt={lastBackupAt}
        isManager={isManager} setIsManager={setIsManager} encargadoPin={encargadoPin} setEncargadoPin={setEncargadoPin}
        notify={notify}
      />

      <div style={{ padding: "16px 20px 40px" }}>
        {tab === "venta" && (
          <VentaRapida
            products={products} specialLists={specialLists}
            onSell={(sale, items) => {
              adjustStock(items, -1);
              recordSale(sale);
              printTicket(sale);
              notify("Venta registrada — imprimiendo ticket");
            }}
          />
        )}
        {tab === "pedidos" && (
          <Pedidos
            products={products} specialLists={specialLists}
            pedidos={pedidos} setPedidos={setPedidos}
            onAddItem={(items) => adjustStock(items, -1)}
            onClosePedido={(sale, items) => {
              recordSale(sale);
              printTicket(sale);
              notify("Pedido entregado — imprimiendo ticket");
            }}
            onSendOrder={printTicket}
            notify={notify}
          />
        )}
        {tab === "inventario" && (
          <Inventario products={products} setProducts={setProducts} specialLists={specialLists} setSpecialLists={setSpecialLists} notify={notify} isManager={isManager} />
        )}
        {tab === "corte" && (
          <CorteCaja
            sales={sales} setSales={setSales} products={products} pedidos={pedidos}
            closedDays={closedDays} setClosedDays={setClosedDays}
            movements={movements} setMovements={setMovements}
            notify={notify} onBackup={createBackup}
          />
        )}
      </div>

      {toast && (
        <div style={{
          position: "fixed", bottom: 20, left: "50%", transform: "translateX(-50%)",
          background: C.ink, color: "#fff", padding: "10px 18px", borderRadius: 999,
          fontSize: 14, boxShadow: "0 8px 24px rgba(0,0,0,.25)", zIndex: 50,
        }}>
          {toast}
        </div>
      )}
    </div>
  );
}

// ================= Header =================
function Header({ tab, setTab, ticketWidth, setTicketWidth, onResetData, onBackup, onRestore, lastBackupAt, isManager, setIsManager, encargadoPin, setEncargadoPin, notify }) {
  const [showSettings, setShowSettings] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [confirmRestore, setConfirmRestore] = useState(null);
  const [showPinBox, setShowPinBox] = useState(false);
  const [pinInput, setPinInput] = useState("");
  const [pinError, setPinError] = useState(false);
  const [newPin, setNewPin] = useState("");
  const [newPinError, setNewPinError] = useState("");
  const fileInputRef = useRef(null);
  const tabs = [
    { key: "venta", label: "Venta Rápida", icon: ShoppingCart },
    { key: "pedidos", label: "Pedidos", icon: ClipboardList },
    { key: "inventario", label: "Inventario", icon: Package },
    { key: "corte", label: "Corte de Caja", icon: Calculator },
  ];
  const backupIsStale = !lastBackupAt || (Date.now() - new Date(lastBackupAt).getTime()) > 24 * 60 * 60 * 1000;

  function submitPin() {
    if (pinInput.trim() === String(encargadoPin).trim()) {
      setIsManager(true);
      setShowPinBox(false);
      setPinInput("");
      setPinError(false);
    } else {
      setPinError(true);
    }
  }

  function savePin() {
    const clean = newPin.trim();
    if (clean.length < 4) {
      setNewPinError("El PIN debe tener al menos 4 caracteres");
      return;
    }
    setEncargadoPin(clean);
    setNewPin("");
    setNewPinError("");
    notify && notify("PIN de encargado actualizado a " + clean);
  }

  return (
    <div style={{ background: C.maroonDark, color: "#fff", padding: "14px 20px", position: "sticky", top: 0, zIndex: 100, boxShadow: "0 3px 10px rgba(0,0,0,.18)" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 38, height: 38, borderRadius: 10, background: C.gold, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Store size={20} color={C.maroonDark} />
          </div>
          <div>
            <div style={{ fontWeight: 800, fontSize: 18, letterSpacing: 0.3 }}>Carnicería Ortiz</div>
            <div style={{ fontSize: 11.5, color: C.goldSoft, letterSpacing: 0.5, textTransform: "uppercase" }}>Punto de venta</div>
          </div>
        </div>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
          {tabs.map((t) => {
            const Icon = t.icon;
            const active = tab === t.key;
            return (
              <button key={t.key} className="pos-btn" onClick={() => setTab(t.key)} style={{
                display: "flex", alignItems: "center", gap: 6, padding: "8px 14px", borderRadius: 10,
                border: "none", cursor: "pointer", fontSize: 13.5, fontWeight: 600,
                background: active ? C.gold : "rgba(255,255,255,0.08)",
                color: active ? C.maroonDark : "#fff",
              }}>
                <Icon size={15} /> {t.label}
              </button>
            );
          })}
          <div style={{ position: "relative" }}>
            <button
              className="pos-btn"
              onClick={() => { if (isManager) { setIsManager(false); } else { setShowPinBox((s) => !s); setPinError(false); } }}
              style={{
                display: "flex", alignItems: "center", gap: 6, padding: "8px 12px", borderRadius: 10,
                border: "none", cursor: "pointer", fontSize: 12.5, fontWeight: 700,
                background: isManager ? C.green : "rgba(255,255,255,0.08)", color: "#fff",
              }}
              title={isManager ? "Modo encargado activo — clic para bloquear" : "Entrar en modo encargado"}
            >
              {isManager ? <Unlock size={14} /> : <Lock size={14} />} {isManager ? "Encargado" : "Cajera"}
            </button>
            {showPinBox && !isManager && (
              <div style={{
                position: "absolute", top: "calc(100% + 8px)", right: 0, background: "#fff", color: C.ink,
                borderRadius: 12, padding: 14, boxShadow: "0 8px 24px rgba(0,0,0,.25)", width: 220, zIndex: 200,
              }}>
                <div style={{ fontWeight: 800, fontSize: 13, marginBottom: 8 }}>PIN de encargado</div>
                <input
                  type="password" value={pinInput} autoFocus
                  onChange={(e) => { setPinInput(e.target.value); setPinError(false); }}
                  onKeyDown={(e) => { if (e.key === "Enter") submitPin(); }}
                  placeholder="••••"
                  style={{ width: "100%", padding: "8px 10px", borderRadius: 8, border: `1px solid ${C.line}`, fontSize: 14, boxSizing: "border-box", marginBottom: 8 }}
                />
                {pinError && <div style={{ color: C.red, fontSize: 12, fontWeight: 700, marginBottom: 8 }}>PIN incorrecto</div>}
                <button onClick={submitPin} className="pos-btn" style={{
                  width: "100%", padding: "8px", borderRadius: 8, border: "none", cursor: "pointer",
                  background: C.maroon, color: "#fff", fontWeight: 700, fontSize: 13,
                }}>Entrar</button>
              </div>
            )}
          </div>
          <button className="pos-btn" onClick={() => setShowSettings((s) => !s)} style={{
            padding: "8px 10px", borderRadius: 10, border: "none", cursor: "pointer",
            background: "rgba(255,255,255,0.08)", color: "#fff", position: "relative",
          }} title={backupIsStale ? "Ajustes — te recomendamos hacer un respaldo" : "Ajustes de ticket"}>
            <Settings size={15} />
            {backupIsStale && (
              <span style={{
                position: "absolute", top: -2, right: -2, width: 9, height: 9, borderRadius: "50%",
                background: C.gold, border: `1.5px solid ${C.maroonDark}`,
              }} />
            )}
          </button>
        </div>
      </div>
      {showSettings && (
        <div style={{ marginTop: 10, background: "rgba(255,255,255,0.08)", borderRadius: 10, padding: 10, fontSize: 13, display: "flex", flexDirection: "column", gap: 10 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            <span>Ancho de rollo del ticket:</span>
            {[58, 80].map((w) => (
              <button key={w} onClick={() => setTicketWidth(w)} className="pos-btn" style={{
                padding: "5px 12px", borderRadius: 8, border: "none", cursor: "pointer", fontWeight: 700,
                background: ticketWidth === w ? C.gold : "rgba(255,255,255,0.15)",
                color: ticketWidth === w ? C.maroonDark : "#fff",
              }}>{w}mm</button>
            ))}
          </div>
          {isManager && (
            <div style={{ borderTop: "1px solid rgba(255,255,255,0.15)", paddingTop: 10, display: "flex", flexDirection: "column", gap: 6 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                <span>PIN de encargado actual: <strong>{encargadoPin}</strong></span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                <span>Nuevo PIN:</span>
                <input
                  type="text" value={newPin}
                  onChange={(e) => { setNewPin(e.target.value); setNewPinError(""); }}
                  onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); savePin(); } }}
                  placeholder="mín. 4 caracteres"
                  style={{ width: 130, padding: "5px 8px", borderRadius: 8, border: "none", fontSize: 13, background: "#fff", color: C.ink }}
                />
                <button onClick={savePin} className="pos-btn" style={{
                  padding: "5px 12px", borderRadius: 8, border: "none", cursor: "pointer", fontWeight: 700, background: C.gold, color: C.maroonDark, fontSize: 12,
                }}>Guardar PIN</button>
              </div>
              {newPinError && <div style={{ color: "#FFD3CC", fontSize: 12, fontWeight: 700 }}>{newPinError}</div>}
            </div>
          )}
          <div style={{ borderTop: "1px solid rgba(255,255,255,0.15)", paddingTop: 10, display: "flex", flexDirection: "column", gap: 8 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 8 }}>
              <div>
                <div style={{ fontWeight: 800, fontSize: 13 }}>Base de datos</div>
                <div style={{ fontSize: 11, color: backupIsStale ? "#FFD37A" : C.goldSoft, fontWeight: backupIsStale ? 700 : 400 }}>
                  {lastBackupAt ? `Último respaldo: ${new Date(lastBackupAt).toLocaleString("es-MX")}` : "Aún no has hecho un respaldo"}
                  {backupIsStale ? " — te recomendamos hacer uno hoy" : ""}
                </div>
              </div>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                <button onClick={onBackup} className="pos-btn" style={{
                  padding: "6px 12px", borderRadius: 8, border: "none", cursor: "pointer", fontWeight: 700, fontSize: 12,
                  background: C.gold, color: C.maroonDark, display: "flex", alignItems: "center", gap: 5,
                }}><Download size={13} /> Crear respaldo</button>
                <button onClick={() => fileInputRef.current && fileInputRef.current.click()} className="pos-btn" style={{
                  padding: "6px 12px", borderRadius: 8, border: "none", cursor: "pointer", fontWeight: 700, fontSize: 12,
                  background: "rgba(255,255,255,0.15)", color: "#fff", display: "flex", alignItems: "center", gap: 5,
                }}><Upload size={13} /> Restaurar respaldo</button>
                <input
                  ref={fileInputRef} type="file" accept="application/json" style={{ display: "none" }}
                  onChange={(e) => { const f = e.target.files && e.target.files[0]; if (f) setConfirmRestore(f); e.target.value = ""; }}
                />
              </div>
            </div>
            <div style={{ fontSize: 11, color: C.goldSoft }}>Guarda el respaldo en una USB de vez en cuando — si esta computadora falla, es la única forma de recuperar tu información.</div>
            {confirmRestore && (
              <div style={{ display: "flex", alignItems: "center", gap: 8, background: "rgba(181,67,47,0.25)", padding: "8px 10px", borderRadius: 8, flexWrap: "wrap" }}>
                <span style={{ fontSize: 12, fontWeight: 700 }}>⚠️ Restaurar "{confirmRestore.name}" reemplazará TODOS los datos actuales. ¿Continuar?</span>
                <button onClick={() => { onRestore(confirmRestore); setConfirmRestore(null); }} className="pos-btn" style={{
                  padding: "5px 12px", borderRadius: 8, border: "none", cursor: "pointer", fontWeight: 700, background: C.red, color: "#fff", fontSize: 12,
                }}>Sí, restaurar</button>
                <button onClick={() => setConfirmRestore(null)} className="pos-btn" style={{
                  padding: "5px 12px", borderRadius: 8, border: "none", cursor: "pointer", fontWeight: 700, background: "rgba(255,255,255,0.15)", color: "#fff", fontSize: 12,
                }}>Cancelar</button>
              </div>
            )}
          </div>
          <div style={{ borderTop: "1px solid rgba(255,255,255,0.15)", paddingTop: 10, display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <span style={{ color: C.goldSoft, fontSize: 12 }}>¿La app se ve rara o atorada? Restablece los datos guardados de este navegador:</span>
            {!confirmReset ? (
              <button onClick={() => setConfirmReset(true)} className="pos-btn" style={{
                padding: "5px 12px", borderRadius: 8, border: "none", cursor: "pointer", fontWeight: 700,
                background: "rgba(181,67,47,0.85)", color: "#fff", fontSize: 12,
              }}>Restablecer datos</button>
            ) : (
              <>
                <span style={{ fontSize: 12, fontWeight: 700 }}>¿Seguro? Se borrará todo (ventas, cuentas, inventario, historial).</span>
                <button onClick={() => { onResetData(); setConfirmReset(false); }} className="pos-btn" style={{
                  padding: "5px 12px", borderRadius: 8, border: "none", cursor: "pointer", fontWeight: 700,
                  background: C.red, color: "#fff", fontSize: 12,
                }}>Sí, borrar todo</button>
                <button onClick={() => setConfirmReset(false)} className="pos-btn" style={{
                  padding: "5px 12px", borderRadius: 8, border: "none", cursor: "pointer", fontWeight: 700,
                  background: "rgba(255,255,255,0.15)", color: "#fff", fontSize: 12,
                }}>Cancelar</button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// ================= Product picker (shared) =================
function ProductPicker({ products, onPick }) {
  const [cat, setCat] = useState("RES");
  const [q, setQ] = useState("");
  const filtered = useMemo(() => {
    return products.filter((p) => p.category === cat &&
      (q.trim() === "" || p.name.toLowerCase().includes(q.toLowerCase()) || p.clave.toLowerCase().includes(q.toLowerCase())));
  }, [products, cat, q]);

  return (
    <div>
      <div style={{ display: "flex", gap: 8, marginBottom: 10, flexWrap: "wrap" }}>
        {CATS.map((c) => (
          <button key={c.key} className="pos-btn" onClick={() => setCat(c.key)} style={{
            padding: "8px 14px", borderRadius: 10, border: "none", cursor: "pointer", fontWeight: 700, fontSize: 13,
            background: cat === c.key ? c.color : C.card, color: cat === c.key ? "#fff" : C.ink,
            boxShadow: cat === c.key ? "none" : `inset 0 0 0 1px ${C.line}`,
          }}>{c.label}</button>
        ))}
      </div>
      <div style={{ position: "relative", marginBottom: 12 }}>
        <Search size={15} style={{ position: "absolute", left: 10, top: 10, color: C.inkSoft }} />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar producto o clave…" style={{
          width: "100%", padding: "9px 12px 9px 32px", borderRadius: 10, border: `1px solid ${C.line}`,
          background: C.card, fontSize: 14, boxSizing: "border-box",
        }} />
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))", gap: 8, maxHeight: 420, overflowY: "auto", paddingRight: 4 }}>
        {filtered.map((p) => (
          <button key={p.id} className="pos-btn" onClick={() => onPick(p)} style={{
            textAlign: "left", padding: "10px 10px", borderRadius: 10, border: `1px solid ${C.line}`,
            background: C.card, cursor: "pointer",
          }}>
            <div style={{ fontSize: 10.5, color: C.gold, fontWeight: 800, letterSpacing: 0.5 }}>{p.clave}</div>
            <div style={{ fontSize: 13.5, fontWeight: 700, lineHeight: 1.25, margin: "2px 0 6px" }}>{p.name}</div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontWeight: 800, color: C.maroon }}>{money(p.price)}<span style={{ fontWeight: 600, fontSize: 10.5, color: C.inkSoft }}>/{p.unit || "kg"}</span></span>
              {p.stock <= 0 ? (
                <span style={{ fontSize: 10, color: C.red, fontWeight: 700 }}>sin stock</span>
              ) : p.stock <= 5 ? (
                <span style={{ fontSize: 10, color: C.gold, fontWeight: 700 }}>{p.stock} rest.</span>
              ) : null}
            </div>
          </button>
        ))}
        {filtered.length === 0 && (
          <div style={{ color: C.inkSoft, fontSize: 13, padding: 10 }}>No hay productos en esta categoría.</div>
        )}
      </div>
    </div>
  );
}

function CartLines({ items, setItems }) {
  function setQty(lineId, qty) {
    setItems((prev) => prev.map((it) => it.lineId === lineId ? { ...it, qty: Math.max(0.01, qty) } : it));
  }
  function remove(lineId) {
    setItems((prev) => prev.filter((it) => it.lineId !== lineId));
  }
  if (items.length === 0) {
    return <div style={{ color: C.inkSoft, fontSize: 13.5, padding: "20px 4px" }}>Toca un producto para agregarlo.</div>;
  }
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      {items.map((it) => {
        const total = it.price * it.qty;
        return (
          <div key={it.lineId} style={{ display: "flex", alignItems: "center", gap: 8, background: C.bg, borderRadius: 10, padding: "8px 10px" }}>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 13.5, fontWeight: 700 }}>{it.name}{it.special && <Tag size={11} style={{ marginLeft: 5, verticalAlign: -1, color: C.gold }} />}</div>
              <div style={{ fontSize: 11.5, color: C.inkSoft }}>{money(it.price)} / {it.unit || "kg"}</div>
            </div>
            <input
              type="number" step="0.01" value={it.qty}
              onChange={(e) => setQty(it.lineId, parseFloat(e.target.value) || 0.01)}
              style={{ width: 56, padding: "5px 6px", borderRadius: 8, border: `1px solid ${C.line}`, textAlign: "center", fontSize: 13, background: "#fff", color: C.ink }}
            />
            <span style={{ fontSize: 11, color: C.inkSoft, width: 32 }}>{it.unit || "kg"}</span>
            <div style={{ width: 70, textAlign: "right", fontWeight: 700, fontSize: 13.5 }}>{money(total)}</div>
            <button onClick={() => remove(it.lineId)} style={{ border: "none", background: "transparent", cursor: "pointer", color: C.red }}>
              <X size={16} />
            </button>
          </div>
        );
      })}
    </div>
  );
}

// ================= Venta Rápida =================
function VentaRapida({ products, specialLists, onSell }) {
  const [items, setItems] = useState([]);
  const [specialListId, setSpecialListId] = useState("");
  const [payment, setPayment] = useState("EFECTIVO");

  function pick(p) {
    setItems((prev) => {
      const found = prev.find((it) => it.productId === p.id);
      if (found) return prev.map((it) => it.productId === p.id ? { ...it, qty: it.qty + 1 } : it);
      return [...prev, { lineId: uid("cl"), productId: p.id, name: p.name, clave: p.clave, price: p.price, unit: p.unit || "kg", qty: 1 }];
    });
  }

  function pickSpecial(item) {
    setItems((prev) => {
      const found = prev.find((it) => it.clave === item.clave && it.special);
      if (found) return prev.map((it) => (it.clave === item.clave && it.special) ? { ...it, qty: it.qty + 1 } : it);
      return [...prev, { lineId: uid("cl"), productId: null, name: item.name, clave: item.clave, price: item.price, unit: "kg", qty: 1, special: true }];
    });
  }

  const specialGroup = specialLists.find((g) => g.id === specialListId);
  const special = specialGroup ? specialGroup.items : null;
  const subtotal = items.reduce((s, it) => s + lineTotal(it), 0);
  const total = subtotal;

  function cobrar() {
    if (items.length === 0) return;
    const sale = {
      id: uid("v"), kind: "venta", type: "Venta rápida", date: new Date().toISOString(),
      items, clientName: specialGroup ? specialGroup.groupName : null, discountPct: 0,
      subtotal, discount: 0, total, payment,
    };
    onSell(sale, items);
    setItems([]); setSpecialListId(""); setPayment("EFECTIVO");
  }

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1.5fr 1fr", gap: 18 }}>
      <div style={{ background: C.card, borderRadius: 14, padding: 14, boxShadow: "0 1px 3px rgba(0,0,0,.06)" }}>
        <div style={{ marginBottom: 14 }}>
          <label style={{ fontSize: 11.5, color: C.inkSoft, fontWeight: 700, textTransform: "uppercase" }}>Lista de precios especiales (opcional)</label>
          <select value={specialListId} onChange={(e) => setSpecialListId(e.target.value)} style={{
            width: "100%", maxWidth: 320, padding: "8px 10px", borderRadius: 10, border: `1px solid ${C.line}`, marginTop: 4, fontSize: 13.5, background: "#fff", color: C.ink, display: "block",
          }}>
            <option value="">Ninguna — catálogo normal</option>
            {specialLists.map((g) => <option key={g.id} value={g.id}>{g.groupName}</option>)}
          </select>
        </div>
        {special && special.length > 0 && (
          <div style={{ marginBottom: 16, background: C.goldSoft, borderRadius: 12, padding: 12 }}>
            <div style={{ fontWeight: 800, fontSize: 12.5, color: C.maroonDark, marginBottom: 8, display: "flex", alignItems: "center", gap: 6 }}>
              <Tag size={14} /> Precios especiales — {specialGroup.groupName}
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))", gap: 8 }}>
              {special.map((it) => (
                <button key={it.id} onClick={() => pickSpecial(it)} className="pos-btn" style={{
                  textAlign: "left", padding: "8px 10px", borderRadius: 9, border: "none", background: "#fff", cursor: "pointer",
                }}>
                  <div style={{ fontSize: 10, color: C.gold, fontWeight: 800 }}>{it.clave}</div>
                  <div style={{ fontSize: 12.5, fontWeight: 700 }}>{it.name}</div>
                  <div style={{ fontSize: 12.5, fontWeight: 800, color: C.maroon }}>{money(it.price)}</div>
                </button>
              ))}
            </div>
          </div>
        )}
        <ProductPicker products={products} onPick={pick} />
      </div>
      <div style={{ background: C.card, borderRadius: 14, padding: 16, boxShadow: "0 1px 3px rgba(0,0,0,.06)", height: "fit-content", position: "sticky", top: 88 }}>
        <div style={{ fontWeight: 800, fontSize: 15, marginBottom: 10, display: "flex", alignItems: "center", gap: 6 }}>
          <ShoppingCart size={16} /> Venta actual
        </div>

        <CartLines items={items} setItems={setItems} />

        <div style={{ borderTop: `1px dashed ${C.line}`, marginTop: 12, paddingTop: 10 }}>
          <Row label="Total" value={money(total)} bold />
        </div>

        <div style={{ margin: "12px 0" }}>
          <label style={{ fontSize: 11.5, color: C.inkSoft, fontWeight: 700, textTransform: "uppercase" }}>Forma de pago</label>
          <div style={{ display: "flex", gap: 6, marginTop: 5 }}>
            {PAY_METHODS.map((m) => (
              <button key={m.key} onClick={() => setPayment(m.key)} className="pos-btn" style={{
                flex: 1, padding: "8px 4px", borderRadius: 9, border: "none", cursor: "pointer", fontSize: 12.5, fontWeight: 700,
                background: payment === m.key ? C.maroon : C.bg, color: payment === m.key ? "#fff" : C.ink,
              }}>{m.label}</button>
            ))}
          </div>
        </div>

        <button onClick={cobrar} disabled={items.length === 0} className="pos-btn" style={{
          width: "100%", padding: "12px", borderRadius: 12, border: "none", cursor: items.length ? "pointer" : "not-allowed",
          background: items.length ? C.gold : C.line, color: C.maroonDark, fontWeight: 800, fontSize: 15,
          display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
        }}>
          <Printer size={17} /> Cobrar e imprimir ticket
        </button>
      </div>
    </div>
  );
}

function Row({ label, value, bold, color }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", padding: "3px 0", fontSize: bold ? 16 : 13.5, fontWeight: bold ? 800 : 500, color: color || C.ink }}>
      <span>{label}</span><span>{value}</span>
    </div>
  );
}

// ================= Pedidos =================
function Pedidos({ products, specialLists, pedidos, setPedidos, onAddItem, onClosePedido, onSendOrder, notify }) {
  const [openId, setOpenId] = useState(null);
  const [newName, setNewName] = useState("");
  const [newTipo, setNewTipo] = useState("RECOGER");
  const [newRepartidor, setNewRepartidor] = useState(REPARTIDORES[0]);
  const active = pedidos.find((a) => a.id === openId);

  function createPedido() {
    const name = newName.trim();
    if (!name) return;
    const pedido = {
      id: uid("ped"), name, items: [], createdAt: new Date().toISOString(),
      tipo: newTipo, repartidor: newTipo === "REPARTIDOR" ? newRepartidor : null,
      specialListId: "",
    };
    setPedidos((prev) => [pedido, ...prev]);
    setNewName("");
    setOpenId(pedido.id);
  }

  function pick(p) {
    setPedidos((prev) => prev.map((a) => {
      if (a.id !== openId) return a;
      const found = a.items.find((it) => it.productId === p.id);
      const items = found
        ? a.items.map((it) => it.productId === p.id ? { ...it, qty: it.qty + 1 } : it)
        : [...a.items, { lineId: uid("cl"), productId: p.id, name: p.name, clave: p.clave, price: p.price, unit: p.unit || "kg", qty: 1, sentQty: 0 }];
      return { ...a, items };
    }));
    onAddItem([{ productId: p.id, qty: 1 }]);
  }

  function pickSpecial(item) {
    setPedidos((prev) => prev.map((a) => {
      if (a.id !== openId) return a;
      const found = a.items.find((it) => it.clave === item.clave && it.special);
      const items = found
        ? a.items.map((it) => (it.clave === item.clave && it.special) ? { ...it, qty: it.qty + 1 } : it)
        : [...a.items, { lineId: uid("cl"), productId: null, name: item.name, clave: item.clave, price: item.price, unit: "kg", qty: 1, sentQty: 0, special: true }];
      return { ...a, items };
    }));
  }

  function setItems(updater) {
    setPedidos((prev) => prev.map((a) => a.id === openId ? { ...a, items: typeof updater === "function" ? updater(a.items) : updater } : a));
  }

  function setTipoRepartidor(tipo, repartidor) {
    setPedidos((prev) => prev.map((a) => a.id === openId ? { ...a, tipo, repartidor: tipo === "REPARTIDOR" ? repartidor : null } : a));
  }

  function setSpecialListId(specialListId) {
    setPedidos((prev) => prev.map((a) => a.id === openId ? { ...a, specialListId } : a));
  }

  function sendOrder() {
    if (!active) return;
    const pending = active.items
      .map((it) => ({ ...it, qty: Number(((it.qty || 0) - (it.sentQty || 0)).toFixed(3)) }))
      .filter((it) => it.qty > 0.001);
    if (pending.length === 0) { notify("No hay productos nuevos para enviar"); return; }
    const ticket = {
      id: uid("o"), kind: "pedido-envio", type: "Pedido: " + active.name, date: new Date().toISOString(),
      items: pending, clientName: null,
    };
    onSendOrder(ticket);
    setPedidos((prev) => prev.map((a) => a.id === active.id
      ? { ...a, items: a.items.map((it) => ({ ...it, sentQty: it.qty })) }
      : a));
    notify("Pedido enviado a imprimir");
  }

  function closePedido(payment) {
    if (!active) return;
    const specialGroup = specialLists.find((g) => g.id === active.specialListId);
    const subtotal = active.items.reduce((s, it) => s + lineTotal(it), 0);
    const total = subtotal;
    const tipoLabel = active.tipo === "REPARTIDOR" ? `Pedido (${active.repartidor})` : "Pedido (Recoger)";
    const sale = {
      id: uid("v"), kind: "pedido", type: `${tipoLabel}: ${active.name}`, date: new Date().toISOString(),
      items: active.items, clientName: specialGroup ? specialGroup.groupName : null, discountPct: 0,
      subtotal, discount: 0, total, payment, pedidoTipo: active.tipo, repartidor: active.repartidor,
    };
    onClosePedido(sale, active.items);
    setPedidos((prev) => prev.filter((a) => a.id !== active.id));
    setOpenId(null);
  }

  function deletePedido(id) {
    setPedidos((prev) => prev.filter((a) => a.id !== id));
    if (openId === id) setOpenId(null);
  }

  if (active) {
    return <PedidoDetail pedido={active} products={products} specialLists={specialLists}
      onPick={pick} onPickSpecial={pickSpecial} setItems={setItems} onBack={() => setOpenId(null)} onClose={closePedido}
      onDelete={() => deletePedido(active.id)} onSend={sendOrder} onSetTipo={setTipoRepartidor}
      onSetSpecialListId={setSpecialListId} />;
  }

  const recoger = pedidos.filter((p) => p.tipo !== "REPARTIDOR");
  const conRepartidor = pedidos.filter((p) => p.tipo === "REPARTIDOR");

  return (
    <div>
      <div style={{
        background: C.card, borderRadius: 16, padding: 20, marginBottom: 20,
        boxShadow: "0 1px 3px rgba(0,0,0,.06)", border: `1px solid ${C.line}`,
      }}>
        <div style={{ fontWeight: 800, fontSize: 15.5, marginBottom: 4, display: "flex", alignItems: "center", gap: 8 }}>
          <ClipboardList size={18} color={C.maroon} /> Nuevo pedido
        </div>
        <div style={{ fontSize: 12.5, color: C.inkSoft, marginBottom: 12 }}>Ponle el nombre del cliente y elige si lo va a recoger o si lo lleva un repartidor.</div>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
          <input
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Nombre del cliente…"
            onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); createPedido(); } }}
            style={{
              flex: 1, minWidth: 200, padding: "12px 14px", borderRadius: 12, border: `1.5px solid ${C.line}`,
              fontSize: 15, background: "#fff", boxSizing: "border-box",
            }}
          />
          <div style={{ display: "flex", gap: 6 }}>
            <button type="button" onClick={() => setNewTipo("RECOGER")} className="pos-btn" style={{
              padding: "10px 14px", borderRadius: 10, border: "none", cursor: "pointer", fontWeight: 700, fontSize: 13,
              background: newTipo === "RECOGER" ? C.maroon : C.bg, color: newTipo === "RECOGER" ? "#fff" : C.ink,
              display: "flex", alignItems: "center", gap: 6,
            }}><ShoppingBag size={14} /> Para recoger</button>
            <button type="button" onClick={() => setNewTipo("REPARTIDOR")} className="pos-btn" style={{
              padding: "10px 14px", borderRadius: 10, border: "none", cursor: "pointer", fontWeight: 700, fontSize: 13,
              background: newTipo === "REPARTIDOR" ? C.maroon : C.bg, color: newTipo === "REPARTIDOR" ? "#fff" : C.ink,
              display: "flex", alignItems: "center", gap: 6,
            }}><Truck size={14} /> Con repartidor</button>
          </div>
          {newTipo === "REPARTIDOR" && (
            <select value={newRepartidor} onChange={(e) => setNewRepartidor(e.target.value)} style={{
              padding: "10px 12px", borderRadius: 10, border: `1px solid ${C.line}`, fontSize: 13.5, background: "#fff",
            }}>
              {REPARTIDORES.map((r) => <option key={r} value={r}>{r}</option>)}
            </select>
          )}
          <button
            type="button" onClick={createPedido} disabled={!newName.trim()} className="pos-btn"
            style={{
              padding: "12px 20px", borderRadius: 12, border: "none",
              cursor: newName.trim() ? "pointer" : "not-allowed",
              background: newName.trim() ? C.gold : C.line,
              color: C.maroonDark,
              fontWeight: 800, fontSize: 14.5, display: "flex", alignItems: "center", gap: 8, whiteSpace: "nowrap",
            }}
          >
            <Plus size={18} /> Crear pedido
          </button>
        </div>
      </div>

      {pedidos.length === 0 ? (
        <div style={{
          display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
          padding: "50px 20px", color: C.inkSoft, textAlign: "center",
        }}>
          <div style={{ width: 56, height: 56, borderRadius: "50%", background: C.goldSoft, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 12 }}>
            <ClipboardList size={26} color={C.maroonDark} />
          </div>
          <div style={{ fontWeight: 700, fontSize: 15, color: C.ink, marginBottom: 4 }}>No hay pedidos activos</div>
          <div style={{ fontSize: 13 }}>Usa el formulario de arriba para crear el primero.</div>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <PedidosSection title="Para recoger ahí" icon={ShoppingBag} list={recoger} onOpen={setOpenId} onDelete={deletePedido} />
          {REPARTIDORES.map((r) => (
            <PedidosSection
              key={r} title={`Con repartidor · ${r}`} icon={Truck}
              list={conRepartidor.filter((p) => p.repartidor === r)}
              onOpen={setOpenId} onDelete={deletePedido}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function PedidosSection({ title, icon: Icon, list, onOpen, onDelete }) {
  return (
    <div>
      <div style={{ fontWeight: 800, fontSize: 14, color: C.maroonDark, textTransform: "uppercase", letterSpacing: 0.4, margin: "0 0 12px", display: "flex", alignItems: "center", gap: 7 }}>
        <Icon size={16} /> {title} <span style={{ color: C.inkSoft, fontWeight: 700 }}>({list.length})</span>
      </div>
      {list.length === 0 ? (
        <div style={{ fontSize: 13, color: C.inkSoft, padding: "6px 2px 4px" }}>Sin pedidos aquí por ahora.</div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: 16 }}>
          {list.map((a) => {
            const total = a.items.reduce((s, it) => s + it.price * it.qty, 0);
            const mins = Math.max(0, Math.round((Date.now() - new Date(a.createdAt).getTime()) / 60000));
            const elapsed = mins < 60 ? `${mins} min` : `${Math.floor(mins / 60)} h ${mins % 60} min`;
            return (
              <div key={a.id} onClick={() => onOpen(a.id)} className="pos-btn pos-card" style={{
                background: C.card, borderRadius: 16, padding: "18px 20px", cursor: "pointer",
                boxShadow: "0 2px 6px rgba(0,0,0,.07)", borderLeft: `6px solid ${C.gold}`,
                border: `1px solid ${C.line}`, borderLeftWidth: 6, borderLeftColor: C.gold,
              }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start" }}>
                  <div style={{ fontWeight: 800, fontSize: 17.5, lineHeight: 1.2 }}>{a.name}</div>
                  <button onClick={(e) => { e.stopPropagation(); onDelete(a.id); }} style={{ border: "none", background: "transparent", color: C.red, cursor: "pointer", padding: 4, borderRadius: 6 }} title="Eliminar pedido">
                    <Trash2 size={16} />
                  </button>
                </div>
                <div style={{ fontSize: 13, color: C.inkSoft, margin: "8px 0 14px", display: "flex", alignItems: "center", gap: 6 }}>
                  <span>{a.items.length} producto{a.items.length === 1 ? "" : "s"}</span>
                  <span style={{ width: 3, height: 3, borderRadius: "50%", background: C.inkSoft, display: "inline-block" }} />
                  <span>hace {elapsed}</span>
                </div>
                <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between" }}>
                  <div style={{ fontWeight: 800, fontSize: 23, color: C.maroon }}>{money(total)}</div>
                  <div style={{ fontSize: 12, color: C.gold, fontWeight: 700 }}>Ver pedido →</div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function PedidoDetail({ pedido, products, specialLists, onPick, onPickSpecial, setItems, onBack, onClose, onDelete, onSend, onSetTipo, onSetSpecialListId }) {
  const [payment, setPayment] = useState("EFECTIVO");
  const specialGroup = specialLists.find((g) => g.id === pedido.specialListId);
  const subtotal = pedido.items.reduce((s, it) => s + lineTotal(it), 0);
  const total = subtotal;
  const pendingCount = pedido.items.reduce((s, it) => s + Math.max(0, (it.qty || 0) - (it.sentQty || 0)), 0);
  const special = specialGroup ? specialGroup.items : null;

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14, flexWrap: "wrap" }}>
        <button onClick={onBack} className="pos-btn" style={{ border: "none", background: C.card, borderRadius: 9, padding: 8, cursor: "pointer", boxShadow: `inset 0 0 0 1px ${C.line}` }}>
          <ArrowLeft size={16} />
        </button>
        <div style={{ fontWeight: 800, fontSize: 18 }}>{pedido.name}</div>
        <div style={{ display: "flex", gap: 6, marginLeft: 4 }}>
          <button onClick={() => onSetTipo("RECOGER", null)} className="pos-btn" style={{
            padding: "6px 10px", borderRadius: 8, border: "none", cursor: "pointer", fontWeight: 700, fontSize: 12,
            background: pedido.tipo !== "REPARTIDOR" ? C.maroon : C.bg, color: pedido.tipo !== "REPARTIDOR" ? "#fff" : C.ink,
            display: "flex", alignItems: "center", gap: 5,
          }}><ShoppingBag size={12} /> Recoger</button>
          {REPARTIDORES.map((r) => (
            <button key={r} onClick={() => onSetTipo("REPARTIDOR", r)} className="pos-btn" style={{
              padding: "6px 10px", borderRadius: 8, border: "none", cursor: "pointer", fontWeight: 700, fontSize: 12,
              background: pedido.tipo === "REPARTIDOR" && pedido.repartidor === r ? C.maroon : C.bg,
              color: pedido.tipo === "REPARTIDOR" && pedido.repartidor === r ? "#fff" : C.ink,
              display: "flex", alignItems: "center", gap: 5,
            }}><Truck size={12} /> {r}</button>
          ))}
        </div>
        <button onClick={onDelete} className="pos-btn" style={{ marginLeft: "auto", border: "none", background: "transparent", color: C.red, cursor: "pointer", fontSize: 13, display: "flex", alignItems: "center", gap: 4 }}>
          <Trash2 size={14} /> Eliminar pedido
        </button>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1.5fr 1fr", gap: 18 }}>
        <div style={{ background: C.card, borderRadius: 14, padding: 14, boxShadow: "0 1px 3px rgba(0,0,0,.06)" }}>
          <div style={{ marginBottom: 14 }}>
            <label style={{ fontSize: 11.5, color: C.inkSoft, fontWeight: 700, textTransform: "uppercase" }}>Lista de precios especiales (opcional)</label>
            <select value={pedido.specialListId || ""} onChange={(e) => onSetSpecialListId(e.target.value)} style={{
              width: "100%", maxWidth: 320, padding: "8px 10px", borderRadius: 10, border: `1px solid ${C.line}`, marginTop: 4, fontSize: 13.5, background: "#fff", color: C.ink, display: "block",
            }}>
              <option value="">Ninguna — catálogo normal</option>
              {specialLists.map((g) => <option key={g.id} value={g.id}>{g.groupName}</option>)}
            </select>
          </div>
          {special && special.length > 0 && (
            <div style={{ marginBottom: 16, background: C.goldSoft, borderRadius: 12, padding: 12 }}>
              <div style={{ fontWeight: 800, fontSize: 12.5, color: C.maroonDark, marginBottom: 8, display: "flex", alignItems: "center", gap: 6 }}>
                <Tag size={14} /> Precios especiales — {specialGroup.groupName}
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))", gap: 8 }}>
                {special.map((it) => (
                  <button key={it.id} onClick={() => onPickSpecial(it)} className="pos-btn" style={{
                    textAlign: "left", padding: "8px 10px", borderRadius: 9, border: "none", background: "#fff", cursor: "pointer",
                  }}>
                    <div style={{ fontSize: 10, color: C.gold, fontWeight: 800 }}>{it.clave}</div>
                    <div style={{ fontSize: 12.5, fontWeight: 700 }}>{it.name}</div>
                    <div style={{ fontSize: 12.5, fontWeight: 800, color: C.maroon }}>{money(it.price)}</div>
                  </button>
                ))}
              </div>
            </div>
          )}
          <ProductPicker products={products} onPick={onPick} />
        </div>
        <div style={{ background: C.card, borderRadius: 14, padding: 16, boxShadow: "0 1px 3px rgba(0,0,0,.06)", height: "fit-content", position: "sticky", top: 88 }}>
          <CartLines items={pedido.items} setItems={setItems} />

          <button onClick={onSend} className="pos-btn" style={{
            width: "100%", padding: "10px", borderRadius: 12, border: "none", cursor: "pointer", marginTop: 10,
            background: pendingCount > 0.001 ? C.green : C.bg, color: pendingCount > 0.001 ? "#fff" : C.inkSoft,
            fontWeight: 800, fontSize: 14, display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
          }}>
            <Printer size={16} /> Enviar comanda{pendingCount > 0.001 ? ` (${pendingCount})` : ""}
          </button>

          <div style={{ borderTop: `1px dashed ${C.line}`, marginTop: 12, paddingTop: 10 }}>
            <Row label="Total" value={money(total)} bold />
          </div>

          <div style={{ marginBottom: 12 }}>
            <label style={{ fontSize: 11.5, color: C.inkSoft, fontWeight: 700, textTransform: "uppercase" }}>Forma de pago al entregar</label>
            <div style={{ display: "flex", gap: 6, marginTop: 5 }}>
              {PAY_METHODS.map((m) => (
                <button key={m.key} onClick={() => setPayment(m.key)} className="pos-btn" style={{
                  flex: 1, padding: "8px 4px", borderRadius: 9, border: "none", cursor: "pointer", fontSize: 12.5, fontWeight: 700,
                  background: payment === m.key ? C.maroon : C.bg, color: payment === m.key ? "#fff" : C.ink,
                }}>{m.label}</button>
              ))}
            </div>
          </div>
          <button onClick={() => onClose(payment)} disabled={pedido.items.length === 0} className="pos-btn" style={{
            width: "100%", padding: "12px", borderRadius: 12, border: "none", cursor: pedido.items.length ? "pointer" : "not-allowed",
            background: pedido.items.length ? C.gold : C.line, color: C.maroonDark, fontWeight: 800, fontSize: 15,
            display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
          }}>
            <Check size={17} /> {pedido.tipo === "REPARTIDOR" ? "Entregado y cobrado" : "Recogido y cobrado"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ================= Inventario =================
function Inventario({ products, setProducts, specialLists, setSpecialLists, notify, isManager }) {
  const [form, setForm] = useState({ category: "RES", name: "", clave: "", price: "", stock: "", unit: "kg" });
  const [filterCat, setFilterCat] = useState("TODAS");
  const [showSpecial, setShowSpecial] = useState(false);

  function addProduct() {
    if (!form.name.trim() || !form.clave.trim()) { notify("Falta nombre o clave"); return; }
    setProducts((prev) => [...prev, {
      id: uid("p"), category: form.category, name: form.name.trim(), clave: form.clave.trim(),
      price: Number(form.price) || 0, stock: Number(form.stock) || 0, unit: form.unit,
    }]);
    setForm({ category: form.category, name: "", clave: "", price: "", stock: "", unit: form.unit });
    notify("Producto agregado");
  }
  function update(id, field, value) {
    setProducts((prev) => prev.map((p) => p.id === id ? { ...p, [field]: field === "price" || field === "stock" ? Number(value) || 0 : value } : p));
  }
  function remove(id) {
    setProducts((prev) => prev.filter((p) => p.id !== id));
  }

  const shown = products.filter((p) => filterCat === "TODAS" || p.category === filterCat);

  if (showSpecial) {
    return <PreciosEspeciales specialLists={specialLists} setSpecialLists={setSpecialLists} notify={notify} onBack={() => setShowSpecial(false)} isManager={isManager} />;
  }

  return (
    <div>
      {!isManager && (
        <div style={{ display: "flex", alignItems: "center", gap: 8, background: C.goldSoft, border: `1px solid ${C.gold}`, borderRadius: 12, padding: "10px 14px", marginBottom: 16 }}>
          <Lock size={15} color={C.maroonDark} />
          <span style={{ fontSize: 13, fontWeight: 700, color: C.maroonDark }}>Modo cajera: puedes ver el inventario, pero solo el encargado puede editarlo (candado arriba a la derecha).</span>
        </div>
      )}
      <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 12 }}>
        <button onClick={() => setShowSpecial(true)} className="pos-btn" style={{
          padding: "9px 16px", borderRadius: 10, border: "none", cursor: "pointer", fontWeight: 800, fontSize: 13.5,
          background: C.maroonDark, color: "#fff", display: "flex", alignItems: "center", gap: 7,
        }}><Tag size={15} /> Productos y precios especiales</button>
      </div>

      {isManager && (
        <div style={{ background: C.card, borderRadius: 14, padding: 16, marginBottom: 18, boxShadow: "0 1px 3px rgba(0,0,0,.06)" }}>
          <div style={{ fontWeight: 800, marginBottom: 10 }}>Agregar producto</div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} style={inputStyle}>
              {CATS.map((c) => <option key={c.key} value={c.key}>{c.label}</option>)}
            </select>
            <input placeholder="Nombre" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} style={{ ...inputStyle, flex: 1, minWidth: 160 }} />
            <input placeholder="Clave" value={form.clave} onChange={(e) => setForm({ ...form, clave: e.target.value })} style={{ ...inputStyle, width: 90 }} />
            <input placeholder="Precio" type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} style={{ ...inputStyle, width: 100 }} />
            <select value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} style={{ ...inputStyle, width: 90 }}>
              {UNITS.map((u) => <option key={u.key} value={u.key}>{u.label}</option>)}
            </select>
            <input placeholder="Stock" type="number" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} style={{ ...inputStyle, width: 90 }} />
            <button onClick={addProduct} className="pos-btn" style={{ padding: "8px 16px", borderRadius: 9, border: "none", background: C.maroon, color: "#fff", fontWeight: 700, cursor: "pointer" }}>Agregar</button>
          </div>
        </div>
      )}

      <div style={{ display: "flex", gap: 8, marginBottom: 12, flexWrap: "wrap" }}>
        <button onClick={() => setFilterCat("TODAS")} className="pos-btn" style={{
          padding: "6px 12px", borderRadius: 8, border: "none", cursor: "pointer", fontSize: 12.5, fontWeight: 700,
          background: filterCat === "TODAS" ? C.ink : C.card, color: filterCat === "TODAS" ? "#fff" : C.ink,
        }}>Todas</button>
        {CATS.map((c) => (
          <button key={c.key} onClick={() => setFilterCat(c.key)} className="pos-btn" style={{
            padding: "6px 12px", borderRadius: 8, border: "none", cursor: "pointer", fontSize: 12.5, fontWeight: 700,
            background: filterCat === c.key ? c.color : C.card, color: filterCat === c.key ? "#fff" : C.ink,
          }}>{c.label}</button>
        ))}
      </div>

      <div style={{ background: C.card, borderRadius: 14, overflow: "hidden", boxShadow: "0 1px 3px rgba(0,0,0,.06)" }}>
        <div style={{ display: "grid", gridTemplateColumns: isManager ? "1.3fr 90px 80px 90px 80px 90px 40px" : "1.3fr 90px 80px 90px 80px 90px", padding: "10px 14px", fontSize: 11.5, fontWeight: 800, color: C.inkSoft, textTransform: "uppercase", borderBottom: `1px solid ${C.line}` }}>
          <span>Producto</span><span>Categoría</span><span>Clave</span><span>Precio</span><span>Unidad</span><span>Stock</span>{isManager && <span></span>}
        </div>
        {shown.map((p) => (
          <div key={p.id} style={{ display: "grid", gridTemplateColumns: isManager ? "1.3fr 90px 80px 90px 80px 90px 40px" : "1.3fr 90px 80px 90px 80px 90px", padding: "8px 14px", alignItems: "center", borderBottom: `1px solid ${C.line}`, fontSize: 13.5 }}>
            <input value={p.name} onChange={(e) => update(p.id, "name", e.target.value)} style={cellInput} readOnly={!isManager} />
            <span style={{ fontSize: 11.5, color: C.inkSoft }}>{CATS.find((c) => c.key === p.category)?.label}</span>
            <input value={p.clave} onChange={(e) => update(p.id, "clave", e.target.value)} style={cellInput} readOnly={!isManager} />
            <input type="number" value={p.price} onChange={(e) => update(p.id, "price", e.target.value)} style={cellInput} readOnly={!isManager} />
            {isManager ? (
              <select value={p.unit || "kg"} onChange={(e) => update(p.id, "unit", e.target.value)} style={{ ...cellInput, background: "transparent" }}>
                {UNITS.map((u) => <option key={u.key} value={u.key}>{u.label}</option>)}
              </select>
            ) : (
              <span style={{ fontSize: 12.5 }}>{UNITS.find((u) => u.key === (p.unit || "kg"))?.label}</span>
            )}
            <input type="number" value={p.stock} readOnly={!isManager} onChange={(e) => update(p.id, "stock", e.target.value)}
              style={{ ...cellInput, color: p.stock <= 0 ? C.red : p.stock <= 5 ? C.gold : C.ink, fontWeight: 700 }} />
            {isManager && <button onClick={() => remove(p.id)} style={{ border: "none", background: "transparent", color: C.red, cursor: "pointer" }}><Trash2 size={14} /></button>}
          </div>
        ))}
      </div>
    </div>
  );
}

function PreciosEspeciales({ specialLists, setSpecialLists, notify, onBack, isManager }) {
  const [newGroup, setNewGroup] = useState("");

  function addGroup() {
    const name = newGroup.trim();
    if (!name) return;
    setSpecialLists((prev) => [...prev, { id: uid("sl"), groupName: name, items: [] }]);
    setNewGroup("");
  }
  function removeGroup(id) {
    setSpecialLists((prev) => prev.filter((g) => g.id !== id));
  }
  function updateGroupName(id, name) {
    setSpecialLists((prev) => prev.map((g) => g.id === id ? { ...g, groupName: name } : g));
  }
  function addItem(groupId, item) {
    if (!item.name.trim() || !item.clave.trim()) { notify("Falta nombre o clave"); return; }
    setSpecialLists((prev) => prev.map((g) => g.id === groupId
      ? { ...g, items: [...g.items, { id: uid("sli"), name: item.name.trim(), clave: item.clave.trim(), price: Number(item.price) || 0 }] }
      : g));
  }
  function updateItem(groupId, itemId, field, value) {
    setSpecialLists((prev) => prev.map((g) => g.id !== groupId ? g : {
      ...g, items: g.items.map((it) => it.id === itemId ? { ...it, [field]: field === "price" ? (Number(value) || 0) : value } : it),
    }));
  }
  function removeItem(groupId, itemId) {
    setSpecialLists((prev) => prev.map((g) => g.id !== groupId ? g : { ...g, items: g.items.filter((it) => it.id !== itemId) }));
  }

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16, flexWrap: "wrap" }}>
        <button onClick={onBack} className="pos-btn" style={{ border: "none", background: C.card, borderRadius: 9, padding: 8, cursor: "pointer", boxShadow: `inset 0 0 0 1px ${C.line}` }}>
          <ArrowLeft size={16} />
        </button>
        <div style={{ fontWeight: 800, fontSize: 18, display: "flex", alignItems: "center", gap: 8 }}>
          <Tag size={18} color={C.maroon} /> Productos y precios especiales
        </div>
      </div>
      <div style={{ fontSize: 12.5, color: C.inkSoft, marginBottom: 16 }}>
        Cada grupo aparece como opción en el desplegable "Lista de precios especiales" al cobrar en Venta Rápida o en un Pedido — así seleccionas cuál usar sin tener que registrar clientes por separado.
      </div>

      {!isManager && (
        <div style={{ display: "flex", alignItems: "center", gap: 8, background: C.goldSoft, border: `1px solid ${C.gold}`, borderRadius: 12, padding: "10px 14px", marginBottom: 16 }}>
          <Lock size={15} color={C.maroonDark} />
          <span style={{ fontSize: 13, fontWeight: 700, color: C.maroonDark }}>Modo cajera: solo el encargado puede editar estos precios especiales.</span>
        </div>
      )}

      {isManager && (
        <div style={{ display: "flex", gap: 8, marginBottom: 20 }}>
          <input value={newGroup} onChange={(e) => setNewGroup(e.target.value)} placeholder="Nombre del nuevo grupo / cliente…"
            onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addGroup(); } }}
            style={{ ...inputStyle, flex: 1, maxWidth: 320 }} />
          <button onClick={addGroup} className="pos-btn" style={{ padding: "8px 16px", borderRadius: 9, border: "none", background: C.maroon, color: "#fff", fontWeight: 700, cursor: "pointer", display: "flex", alignItems: "center", gap: 6 }}>
            <Plus size={15} /> Nuevo grupo
          </button>
        </div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px,1fr))", gap: 16 }}>
        {specialLists.map((g) => (
          <SpecialGroupCard key={g.id} group={g} isManager={isManager}
            onRemoveGroup={() => removeGroup(g.id)}
            onRenameGroup={(name) => updateGroupName(g.id, name)}
            onAddItem={(item) => addItem(g.id, item)}
            onUpdateItem={(itemId, field, value) => updateItem(g.id, itemId, field, value)}
            onRemoveItem={(itemId) => removeItem(g.id, itemId)}
          />
        ))}
      </div>
    </div>
  );
}

function SpecialGroupCard({ group, onRemoveGroup, onRenameGroup, onAddItem, onUpdateItem, onRemoveItem, isManager }) {
  const [item, setItem] = useState({ name: "", clave: "", price: "" });
  return (
    <div style={{ background: C.card, borderRadius: 14, padding: 16, boxShadow: "0 1px 3px rgba(0,0,0,.06)" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
        <input value={group.groupName} onChange={(e) => onRenameGroup(e.target.value)} readOnly={!isManager} style={{ ...cellInput, fontWeight: 800, fontSize: 14.5, textTransform: "uppercase" }} />
        {isManager && <button onClick={onRemoveGroup} style={{ border: "none", background: "transparent", color: C.red, cursor: "pointer" }}><Trash2 size={15} /></button>}
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 5, marginBottom: 10 }}>
        {group.items.map((it) => (
          <div key={it.id} style={{ display: "grid", gridTemplateColumns: isManager ? "1fr 70px 70px 26px" : "1fr 70px 70px", gap: 6, alignItems: "center", background: C.bg, borderRadius: 8, padding: "5px 8px" }}>
            <input value={it.name} onChange={(e) => onUpdateItem(it.id, "name", e.target.value)} readOnly={!isManager} style={{ ...cellInput, fontWeight: 600 }} />
            <input value={it.clave} onChange={(e) => onUpdateItem(it.id, "clave", e.target.value)} readOnly={!isManager} style={{ ...cellInput, fontSize: 11.5, color: C.gold, fontWeight: 700 }} />
            <input type="number" value={it.price} onChange={(e) => onUpdateItem(it.id, "price", e.target.value)} readOnly={!isManager} style={{ ...cellInput, fontWeight: 700 }} />
            {isManager && <button onClick={() => onRemoveItem(it.id)} style={{ border: "none", background: "transparent", color: C.red, cursor: "pointer" }}><X size={13} /></button>}
          </div>
        ))}
        {group.items.length === 0 && <div style={{ fontSize: 12, color: C.inkSoft }}>Sin productos todavía.</div>}
      </div>
      {isManager && (
        <div style={{ display: "flex", gap: 5 }}>
          <input placeholder="Producto" value={item.name} onChange={(e) => setItem({ ...item, name: e.target.value })} style={{ ...inputStyle, flex: 1, padding: "6px 8px", fontSize: 12.5 }} />
          <input placeholder="Clave" value={item.clave} onChange={(e) => setItem({ ...item, clave: e.target.value })} style={{ ...inputStyle, width: 64, padding: "6px 8px", fontSize: 12.5 }} />
          <input placeholder="$" type="number" value={item.price} onChange={(e) => setItem({ ...item, price: e.target.value })} style={{ ...inputStyle, width: 64, padding: "6px 8px", fontSize: 12.5 }} />
          <button onClick={() => { onAddItem(item); setItem({ name: "", clave: "", price: "" }); }} className="pos-btn" style={{
            padding: "6px 10px", borderRadius: 8, border: "none", background: C.gold, color: C.maroonDark, fontWeight: 800, cursor: "pointer", fontSize: 12.5,
          }}>+</button>
        </div>
      )}
    </div>
  );
}
const inputStyle = { padding: "8px 10px", borderRadius: 9, border: `1px solid ${C.line}`, fontSize: 13.5, background: "#fff" };
const cellInput = { border: "none", background: "transparent", fontSize: 13.5, width: "100%", fontFamily: "inherit", color: "inherit" };

// ================= Corte de Caja =================
function computeTotals(list) {
  const totals = { EFECTIVO: 0, TRANSFERENCIA: 0, TARJETA: 0 };
  list.forEach((s) => { totals[s.payment] = (totals[s.payment] || 0) + s.total; });
  const grand = list.reduce((s, x) => s + x.total, 0);
  return { totals, grand };
}

function SalesTable({ list }) {
  return (
    <div style={{ background: C.card, borderRadius: 14, overflow: "hidden", boxShadow: "0 1px 3px rgba(0,0,0,.06)" }}>
      <div style={{ display: "grid", gridTemplateColumns: "80px 1fr 110px 100px 100px", padding: "10px 14px", fontSize: 11.5, fontWeight: 800, color: C.inkSoft, textTransform: "uppercase", borderBottom: `1px solid ${C.line}` }}>
        <span>Hora</span><span>Tipo / Cliente</span><span>Pago</span><span>Artículos</span><span>Total</span>
      </div>
      {list.length === 0 && <div style={{ padding: 20, color: C.inkSoft, fontSize: 13.5 }}>Sin ventas registradas.</div>}
      {list.map((s) => (
        <div key={s.id} style={{ display: "grid", gridTemplateColumns: "80px 1fr 110px 100px 100px", padding: "9px 14px", borderBottom: `1px solid ${C.line}`, fontSize: 13 }}>
          <span>{new Date(s.date).toLocaleTimeString("es-MX", { hour: "2-digit", minute: "2-digit" })}</span>
          <span>{s.type}{s.clientName ? ` · ${s.clientName}` : ""}</span>
          <span>{PAY_METHODS.find((m) => m.key === s.payment)?.label}</span>
          <span>{s.items.length}</span>
          <span style={{ fontWeight: 700 }}>{money(s.total)}</span>
        </div>
      ))}
    </div>
  );
}

function TotalsRow({ totals, grand, count }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px,1fr))", gap: 10, marginBottom: 18 }}>
      {PAY_METHODS.map((m) => (
        <div key={m.key} style={{ background: C.card, borderRadius: 12, padding: 14, boxShadow: "0 1px 3px rgba(0,0,0,.06)" }}>
          <div style={{ fontSize: 11.5, color: C.inkSoft, fontWeight: 700, textTransform: "uppercase" }}>{m.label}</div>
          <div style={{ fontSize: 20, fontWeight: 800, color: C.maroon }}>{money(totals[m.key] || 0)}</div>
        </div>
      ))}
      <div style={{ background: C.maroonDark, borderRadius: 12, padding: 14, color: "#fff" }}>
        <div style={{ fontSize: 11.5, fontWeight: 700, textTransform: "uppercase", color: C.goldSoft }}>Total en caja</div>
        <div style={{ fontSize: 22, fontWeight: 800 }}>{money(grand)}</div>
        <div style={{ fontSize: 11.5, color: C.goldSoft, marginTop: 2 }}>{count} venta(s)</div>
      </div>
    </div>
  );
}

function MovementsPanel({ title, icon: Icon, color, kind, movements, setMovements, notify, readOnly }) {
  const [amount, setAmount] = useState("");
  const [motivo, setMotivo] = useState("");
  const list = movements.filter((m) => m.kind === kind);
  const total = list.reduce((s, m) => s + m.amount, 0);

  function add() {
    const amt = Number(amount);
    if (!amt || amt <= 0) { notify("Ingresa un monto válido"); return; }
    if (!motivo.trim()) { notify("Ingresa el motivo"); return; }
    setMovements((prev) => [{ id: uid("mv"), kind, amount: amt, motivo: motivo.trim(), date: new Date().toISOString() }, ...prev]);
    setAmount(""); setMotivo("");
  }
  function remove(id) {
    setMovements((prev) => prev.filter((m) => m.id !== id));
  }

  return (
    <div style={{ background: C.card, borderRadius: 14, padding: 16, boxShadow: "0 1px 3px rgba(0,0,0,.06)" }}>
      <div style={{ fontWeight: 800, fontSize: 14.5, marginBottom: 10, display: "flex", alignItems: "center", gap: 6, color }}>
        <Icon size={16} /> {title}
      </div>

      {!readOnly && (
        <div style={{ display: "flex", gap: 8, marginBottom: 10, flexWrap: "wrap" }}>
          <input type="number" placeholder="Monto" value={amount} onChange={(e) => setAmount(e.target.value)} style={{ ...inputStyle, width: 100 }} />
          <input placeholder="Motivo / descripción" value={motivo} onChange={(e) => setMotivo(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); add(); } }}
            style={{ ...inputStyle, flex: 1, minWidth: 140 }} />
          <button onClick={add} className="pos-btn" style={{ padding: "8px 14px", borderRadius: 9, border: "none", background: color, color: "#fff", fontWeight: 700, cursor: "pointer" }}>Agregar</button>
        </div>
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: 6, maxHeight: 180, overflowY: "auto" }}>
        {list.length === 0 && <div style={{ fontSize: 12.5, color: C.inkSoft }}>Sin movimientos.</div>}
        {list.map((m) => (
          <div key={m.id} style={{ display: "flex", alignItems: "center", gap: 8, background: C.bg, borderRadius: 9, padding: "7px 10px" }}>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 13, fontWeight: 700 }}>{m.motivo}</div>
              <div style={{ fontSize: 11, color: C.inkSoft }}>{new Date(m.date).toLocaleTimeString("es-MX", { hour: "2-digit", minute: "2-digit" })}</div>
            </div>
            <div style={{ fontWeight: 800, fontSize: 13.5, color }}>{money(m.amount)}</div>
            {!readOnly && (
              <button onClick={() => remove(m.id)} style={{ border: "none", background: "transparent", color: C.red, cursor: "pointer" }}><X size={14} /></button>
            )}
          </div>
        ))}
      </div>

      <div style={{ borderTop: `1px dashed ${C.line}`, marginTop: 10, paddingTop: 8, display: "flex", justifyContent: "space-between", fontWeight: 800, fontSize: 14 }}>
        <span>Total</span><span style={{ color }}>{money(total)}</span>
      </div>
    </div>
  );
}

function buildCategoryTotals(sales, products) {
  const productCat = {};
  products.forEach((p) => { productCat[p.id] = p.category; });
  const catKeys = ["RES", "PUERCO", "POLLO Y PESCADO", "ASADA Y EXTRAS"];
  const data = {};
  catKeys.forEach((k) => { data[k] = { efectivo: 0, cuenta: 0 }; });
  let pedidosEfectivo = 0, pedidosCuenta = 0;
  let clientesEfectivo = 0, clientesCuenta = 0;

  sales.forEach((sale) => {
    const isEfectivo = sale.payment === "EFECTIVO";
    const ratio = sale.subtotal > 0 ? (sale.total / sale.subtotal) : 1;
    if (sale.kind === "pedido") {
      if (isEfectivo) pedidosEfectivo += sale.total; else pedidosCuenta += sale.total;
    } else {
      sale.items.forEach((it) => {
        const cat = it.productId ? productCat[it.productId] : null;
        const amt = it.price * it.qty * ratio;
        if (cat && data[cat]) {
          if (isEfectivo) data[cat].efectivo += amt; else data[cat].cuenta += amt;
        }
      });
    }
    if (sale.clientName) {
      if (isEfectivo) clientesEfectivo += sale.total; else clientesCuenta += sale.total;
    }
  });

  const rows = [
    { label: "VENTA DE RES", efectivo: data.RES.efectivo, cuenta: data.RES.cuenta },
    { label: "VENTA DE PUERCO", efectivo: data.PUERCO.efectivo, cuenta: data.PUERCO.cuenta },
    { label: "VENTA DE POLLO Y PESCADO", efectivo: data["POLLO Y PESCADO"].efectivo, cuenta: data["POLLO Y PESCADO"].cuenta },
    { label: "VENTA DE ASADA Y EXTRAS", efectivo: data["ASADA Y EXTRAS"].efectivo, cuenta: data["ASADA Y EXTRAS"].cuenta },
    { label: "PEDIDOS", efectivo: pedidosEfectivo, cuenta: pedidosCuenta },
  ];
  const total = rows.reduce((s, r) => s + r.efectivo + r.cuenta, 0);
  return { rows, clientesEfectivo, clientesCuenta, total };
}

function CategoryTotalsTable({ catTotals, pendientes }) {
  const cell = { padding: "9px 12px", fontSize: 13 };
  return (
    <div style={{ background: C.card, borderRadius: 14, overflow: "hidden", boxShadow: "0 1px 3px rgba(0,0,0,.06)" }}>
      <div style={{ display: "grid", gridTemplateColumns: "1.6fr 1fr 1fr", background: C.maroonDark, color: "#fff" }}>
        <div style={{ ...cell, fontWeight: 800 }}>TOTALES</div>
        <div style={{ ...cell, fontWeight: 800, textAlign: "right" }}>EFECTIVO</div>
        <div style={{ ...cell, fontWeight: 800, textAlign: "right" }}>CUENTA</div>
      </div>
      {catTotals.rows.map((r, i) => (
        <div key={r.label} style={{ display: "grid", gridTemplateColumns: "1.6fr 1fr 1fr", background: i % 2 === 0 ? C.goldSoft : "#fff", borderBottom: `1px solid ${C.line}` }}>
          <div style={{ ...cell, fontWeight: 700 }}>{r.label}</div>
          <div style={{ ...cell, textAlign: "right" }}>{money(r.efectivo)}</div>
          <div style={{ ...cell, textAlign: "right" }}>{money(r.cuenta)}</div>
        </div>
      ))}
      <div style={{ display: "grid", gridTemplateColumns: "1.6fr 1fr 1fr", background: C.goldSoft, borderBottom: `1px solid ${C.line}` }}>
        <div style={{ ...cell, fontWeight: 700 }}>PEDIDOS CLIENTES</div>
        <div style={{ ...cell, textAlign: "right" }}>{money(catTotals.clientesEfectivo)}</div>
        <div style={{ ...cell, textAlign: "right" }}>{money(catTotals.clientesCuenta)}</div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1.6fr 1fr 1fr", background: C.gold, color: C.maroonDark }}>
        <div style={{ ...cell, fontWeight: 800 }}>TOTAL</div>
        <div style={{ ...cell, fontWeight: 800, textAlign: "right", gridColumn: "span 2" }}>{money(catTotals.total)}</div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1.6fr 1fr 1fr", background: C.maroonDark, color: "#fff", marginTop: 2 }}>
        <div style={{ ...cell, fontWeight: 800 }}>NOTAS PENDIENTES</div>
        <div style={{ ...cell, fontWeight: 800, textAlign: "right" }}>CANTIDAD</div>
        <div style={{ ...cell, fontWeight: 800, textAlign: "right" }}>FECHA</div>
      </div>
      {(!pendientes || pendientes.length === 0) ? (
        <div style={{ ...cell, color: C.inkSoft }}>Sin pedidos pendientes.</div>
      ) : pendientes.map((p, i) => (
        <div key={p.id} style={{ display: "grid", gridTemplateColumns: "1.6fr 1fr 1fr", background: i % 2 === 0 ? C.goldSoft : "#fff", borderBottom: `1px solid ${C.line}` }}>
          <div style={{ ...cell, fontWeight: 700 }}>{p.name} {p.tipo === "REPARTIDOR" ? `(${p.repartidor})` : "(Recoger)"}</div>
          <div style={{ ...cell, textAlign: "right" }}>{p.items.length}</div>
          <div style={{ ...cell, textAlign: "right" }}>{new Date(p.createdAt).toLocaleDateString("es-MX", { day: "2-digit", month: "2-digit" })}</div>
        </div>
      ))}
    </div>
  );
}

function CashPanel({
  totalVentasEfectivo, totalVentasCuenta, totalEnCaja, gastos, gasolina, totalEntradas, efectivoConRepartidores,
  billetes, setBilletes, monedas, setMonedas, totalEntregado, readOnly,
}) {
  const cell = { padding: "10px 12px", fontSize: 13, fontWeight: 700 };
  const diferencia = totalEntregado - totalEnCaja;
  return (
    <div style={{ background: C.card, borderRadius: 14, overflow: "hidden", boxShadow: "0 1px 3px rgba(0,0,0,.06)" }}>
      <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr" }}>
        <div style={{ ...cell, background: C.maroonDark, color: "#fff" }}>Columna1</div>
        <div style={{ ...cell, background: C.maroonDark, color: "#fff", textAlign: "right" }}>Columna2</div>
      </div>
      <Line label="TOTAL DE VENTAS EFECTIVO =" value={money(totalVentasEfectivo)} />
      <Line label="TOTAL DE VENTAS CUENTA =" value={money(totalVentasCuenta)} bg="#FFF176" />
      {!!efectivoConRepartidores && (
        <Line label="Efectivo con repartidores (no está en tu caja)" value={money(efectivoConRepartidores)} color={C.red} />
      )}
      <Line label="TOTAL EN CAJA =" value={money(totalEnCaja)} bold />
      <Line label="GASTOS" value={money(gastos)} color={C.red} />
      <Line label="GASOLINA" value={money(gasolina || 0)} color={C.red} />
      <Line label="TOTAL DE ENTRADAS" value={money(totalEntradas)} bg="#F0A6D8" />
      <div style={{ ...cell, background: C.bg, borderBottom: `1px solid ${C.line}` }}>SE ENTREGAN:</div>
      <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr", borderBottom: `1px solid ${C.line}`, alignItems: "center" }}>
        <div style={{ ...cell, background: C.goldSoft }}>BILLETES</div>
        <div style={{ padding: "4px 10px", background: C.goldSoft }}>
          {readOnly ? <span style={{ fontWeight: 700 }}>{money(billetes)}</span> : (
            <input type="number" value={billetes} onChange={(e) => setBilletes(e.target.value)} placeholder="0.00" style={{
              width: "100%", padding: "6px 8px", borderRadius: 7, border: `1px solid ${C.line}`, fontSize: 13, textAlign: "right", boxSizing: "border-box",
            }} />
          )}
        </div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr", borderBottom: `1px solid ${C.line}`, alignItems: "center" }}>
        <div style={{ ...cell, background: "#fff" }}>MONEDAS</div>
        <div style={{ padding: "4px 10px", background: "#fff" }}>
          {readOnly ? <span style={{ fontWeight: 700 }}>{money(monedas)}</span> : (
            <input type="number" value={monedas} onChange={(e) => setMonedas(e.target.value)} placeholder="0.00" style={{
              width: "100%", padding: "6px 8px", borderRadius: 7, border: `1px solid ${C.line}`, fontSize: 13, textAlign: "right", boxSizing: "border-box",
            }} />
          )}
        </div>
      </div>
      <Line label="TOTAL ENTREGADO" value={money(totalEntregado)} bg="#7FD8E8" />

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, padding: 12 }}>
        <div style={{ background: "#F0A6D8", borderRadius: 10, padding: "10px 12px" }}>
          <div style={{ fontSize: 11, fontWeight: 800, color: C.maroonDark }}>LO QUE DEBE HABER</div>
          <div style={{ fontSize: 17, fontWeight: 800 }}>{money(totalEnCaja)}</div>
        </div>
        <div style={{ background: "#7FD8E8", borderRadius: 10, padding: "10px 12px" }}>
          <div style={{ fontSize: 11, fontWeight: 800, color: C.maroonDark }}>LO QUE HAY</div>
          <div style={{ fontSize: 17, fontWeight: 800 }}>{money(totalEntregado)}</div>
        </div>
      </div>
      <div style={{ padding: "0 12px 12px" }}>
        <div style={{
          borderRadius: 10, padding: "8px 12px", fontSize: 13, fontWeight: 800, textAlign: "center",
          background: Math.abs(diferencia) < 0.01 ? "#DCF0DE" : "#FCE0DC",
          color: Math.abs(diferencia) < 0.01 ? C.green : C.red,
        }}>
          {Math.abs(diferencia) < 0.01 ? "✅ La caja cuadra" : diferencia > 0 ? `Sobran ${money(diferencia)}` : `Faltan ${money(Math.abs(diferencia))}`}
        </div>
      </div>
    </div>
  );
}

function buildRepartidoresTotals(sales) {
  const map = {};
  REPARTIDORES.forEach((r) => { map[r] = { efectivo: 0, cuenta: 0, count: 0 }; });
  sales.forEach((s) => {
    if (s.kind === "pedido" && s.pedidoTipo === "REPARTIDOR" && s.repartidor) {
      if (!map[s.repartidor]) map[s.repartidor] = { efectivo: 0, cuenta: 0, count: 0 };
      if (s.payment === "EFECTIVO") map[s.repartidor].efectivo += s.total;
      else map[s.repartidor].cuenta += s.total;
      map[s.repartidor].count += 1;
    }
  });
  const totalEfectivo = Object.values(map).reduce((s, r) => s + r.efectivo, 0);
  return { map, totalEfectivo };
}

function RepartidoresPanel({ repartidoresTotals }) {
  const cell = { padding: "9px 12px", fontSize: 13 };
  const entries = Object.entries(repartidoresTotals.map);
  return (
    <div style={{ background: C.card, borderRadius: 14, overflow: "hidden", boxShadow: "0 1px 3px rgba(0,0,0,.06)" }}>
      <div style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr 1fr", background: C.maroonDark, color: "#fff" }}>
        <div style={{ ...cell, fontWeight: 800, display: "flex", alignItems: "center", gap: 6 }}><Truck size={14} /> REPARTIDOR</div>
        <div style={{ ...cell, fontWeight: 800, textAlign: "right" }}>ENTREGAS</div>
        <div style={{ ...cell, fontWeight: 800, textAlign: "right" }}>TE DEBE (EFECTIVO)</div>
      </div>
      {entries.map(([name, r], i) => (
        <div key={name} style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr 1fr", background: i % 2 === 0 ? "#FDE9F2" : "#fff", borderBottom: `1px solid ${C.line}` }}>
          <div style={{ ...cell, fontWeight: 700 }}>{name}</div>
          <div style={{ ...cell, textAlign: "right" }}>{r.count}</div>
          <div style={{ ...cell, textAlign: "right", fontWeight: 800, color: r.efectivo > 0 ? C.red : C.ink }}>{money(r.efectivo)}</div>
        </div>
      ))}
      <div style={{ padding: "10px 12px", fontSize: 11.5, color: C.inkSoft, background: C.bg }}>
        Este efectivo lo tienen los repartidores, no está en tu caja — por eso no se cuenta en "Total de ventas efectivo". Cóbraselo aparte.
      </div>
    </div>
  );
}

function Line({ label, value, bg, bold, color }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr", borderBottom: `1px solid ${C.line}` }}>
      <div style={{ padding: "9px 12px", fontSize: 13, fontWeight: bold ? 800 : 600, background: bg || C.bg }}>{label}</div>
      <div style={{ padding: "9px 12px", fontSize: 13, fontWeight: 800, textAlign: "right", background: bg || "#fff", color: color || C.ink }}>{value}</div>
    </div>
  );
}

function CorteCaja({ sales, setSales, products, pedidos, closedDays, setClosedDays, movements, setMovements, notify, onBackup }) {
  const [view, setView] = useState("hoy");
  const [confirming, setConfirming] = useState(false);
  const [openDayId, setOpenDayId] = useState(null);
  const [fondoInicial, setFondoInicial] = useState("");
  const [billetes, setBilletes] = useState("");
  const [monedas, setMonedas] = useState("");
  const [justClosed, setJustClosed] = useState(false);

  const { totals, grand } = computeTotals(sales);
  const catTotals = buildCategoryTotals(sales, products);
  const repartidoresTotals = buildRepartidoresTotals(sales);
  const fondo = Number(fondoInicial) || 0;
  const totalGastos = movements.filter((m) => m.kind === "gasto").reduce((s, m) => s + m.amount, 0);
  const totalGasolina = movements.filter((m) => m.kind === "gasolina").reduce((s, m) => s + m.amount, 0);
  const totalDepositos = movements.filter((m) => m.kind === "deposito").reduce((s, m) => s + m.amount, 0);
  const efectivoConRepartidores = repartidoresTotals.totalEfectivo;
  const totalVentasEfectivo = (totals.EFECTIVO || 0) - efectivoConRepartidores;
  const totalVentasCuenta = (totals.TRANSFERENCIA || 0) + (totals.TARJETA || 0);
  const totalEntradas = fondo + totalVentasEfectivo + totalDepositos;
  const totalEnCaja = totalEntradas - totalGastos - totalGasolina;
  const billetesNum = Number(billetes) || 0;
  const monedasNum = Number(monedas) || 0;
  const totalEntregado = billetesNum + monedasNum;

  function cerrarDia() {
    const now = new Date();
    const record = {
      id: uid("day"),
      dateLabel: now.toLocaleDateString("es-MX", { weekday: "long", year: "numeric", month: "long", day: "numeric" }),
      closedAt: now.toISOString(),
      sales,
      totals,
      grand,
      catTotals,
      repartidoresTotals,
      pendientes: pedidos,
      movements,
      totalGastos,
      totalGasolina,
      totalDepositos,
      fondoInicial: fondo,
      totalEntradas,
      totalEnCaja,
      totalVentasEfectivo,
      billetes: billetesNum,
      monedas: monedasNum,
      totalEntregado,
    };
    setClosedDays((prev) => [record, ...prev]);
    setSales([]);
    setMovements([]);
    setFondoInicial("");
    setBilletes("");
    setMonedas("");
    setConfirming(false);
    setJustClosed(true);
    notify("Día cerrado y archivado");
  }

  const openDay = closedDays.find((d) => d.id === openDayId);

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16, flexWrap: "wrap" }}>
        <button onClick={() => { setView("hoy"); setOpenDayId(null); }} className="pos-btn" style={{
          padding: "7px 14px", borderRadius: 9, border: "none", cursor: "pointer", fontWeight: 700, fontSize: 13,
          background: view === "hoy" ? C.maroon : C.card, color: view === "hoy" ? "#fff" : C.ink,
        }}>Corte de hoy</button>
        <button onClick={() => { setView("historial"); setOpenDayId(null); }} className="pos-btn" style={{
          padding: "7px 14px", borderRadius: 9, border: "none", cursor: "pointer", fontWeight: 700, fontSize: 13,
          background: view === "historial" ? C.maroon : C.card, color: view === "historial" ? "#fff" : C.ink,
        }}>Historial de días cerrados ({closedDays.length})</button>
      </div>

      {justClosed && view === "hoy" && sales.length === 0 && (
        <div style={{ display: "flex", alignItems: "center", gap: 10, background: C.goldSoft, border: `1px solid ${C.gold}`, borderRadius: 12, padding: "12px 16px", marginBottom: 16, flexWrap: "wrap" }}>
          <span style={{ fontSize: 13.5, fontWeight: 700, color: C.maroonDark, flex: 1 }}>
            ✅ Día cerrado y archivado. ¿Quieres hacer un respaldo ahora para guardarlo en tu USB?
          </span>
          <button onClick={() => { onBackup(); setJustClosed(false); }} className="pos-btn" style={{
            padding: "7px 14px", borderRadius: 9, border: "none", cursor: "pointer", fontWeight: 800, fontSize: 12.5,
            background: C.maroon, color: "#fff", display: "flex", alignItems: "center", gap: 6,
          }}><Download size={14} /> Crear respaldo</button>
          <button onClick={() => setJustClosed(false)} style={{ border: "none", background: "transparent", color: C.maroonDark, cursor: "pointer", fontSize: 12.5, fontWeight: 700 }}>Ahora no</button>
        </div>
      )}

      {view === "hoy" && (
        <>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px,1fr))", gap: 14, marginBottom: 18 }}>
            <MovementsPanel title="Gastos / Retiros" icon={Minus} color={C.red} kind="gasto" movements={movements} setMovements={setMovements} notify={notify} />
            <MovementsPanel title="Depósitos" icon={Plus} color={C.green} kind="deposito" movements={movements} setMovements={setMovements} notify={notify} />
            <MovementsPanel title="Gasolina" icon={Fuel} color={C.gold} kind="gasolina" movements={movements} setMovements={setMovements} notify={notify} />
          </div>

          <div style={{ marginBottom: 18 }}>
            <label style={{ fontSize: 11.5, color: C.inkSoft, fontWeight: 700, textTransform: "uppercase" }}>Fondo inicial (con el que abriste la caja)</label>
            <input type="number" value={fondoInicial} onChange={(e) => setFondoInicial(e.target.value)} placeholder="0.00" style={{
              width: 200, padding: "9px 10px", borderRadius: 9, border: `1px solid ${C.line}`, marginTop: 4, fontSize: 14, boxSizing: "border-box", display: "block",
            }} />
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr", gap: 18, alignItems: "start", marginBottom: 18 }}>
            <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
              <CategoryTotalsTable catTotals={catTotals} pendientes={pedidos} />
              <div>
                <div style={{ fontWeight: 800, fontSize: 13.5, color: C.maroonDark, marginBottom: 8, display: "flex", alignItems: "center", gap: 6 }}>
                  <Truck size={15} /> Corte de caja — Repartidores
                </div>
                <RepartidoresPanel repartidoresTotals={repartidoresTotals} />
              </div>
            </div>
            <CashPanel
              totalVentasEfectivo={totalVentasEfectivo} totalVentasCuenta={totalVentasCuenta}
              totalEnCaja={totalEnCaja} gastos={totalGastos} gasolina={totalGasolina} totalEntradas={totalEntradas}
              efectivoConRepartidores={efectivoConRepartidores}
              billetes={billetes} setBilletes={setBilletes} monedas={monedas} setMonedas={setMonedas}
              totalEntregado={totalEntregado}
            />
          </div>

          <div style={{ marginBottom: 14 }}>
            {!confirming ? (
              <button onClick={() => setConfirming(true)} disabled={sales.length === 0} className="pos-btn" style={{
                padding: "10px 18px", borderRadius: 10, border: "none", cursor: sales.length ? "pointer" : "not-allowed", fontWeight: 800, fontSize: 13.5,
                background: sales.length ? C.gold : C.line, color: C.maroonDark, display: "flex", alignItems: "center", gap: 6,
              }}><Calculator size={15} /> Cerrar y archivar día</button>
            ) : (
              <div style={{ display: "flex", alignItems: "center", gap: 8, background: C.bg, padding: "10px 12px", borderRadius: 10, flexWrap: "wrap" }}>
                <span style={{ fontSize: 12.5, fontWeight: 700 }}>
                  ¿Cerrar con {sales.length} venta(s)? Lo que debe haber: {money(totalEnCaja)} — lo que hay: {money(totalEntregado)}.
                </span>
                <button onClick={cerrarDia} className="pos-btn" style={{ padding: "6px 12px", borderRadius: 8, border: "none", background: C.green, color: "#fff", fontWeight: 700, fontSize: 12.5, cursor: "pointer" }}>Sí, cerrar</button>
                <button onClick={() => setConfirming(false)} className="pos-btn" style={{ padding: "6px 12px", borderRadius: 8, border: "none", background: C.card, color: C.ink, fontWeight: 700, fontSize: 12.5, cursor: "pointer" }}>Cancelar</button>
              </div>
            )}
          </div>

          <SalesTable list={sales} />
        </>
      )}

      {view === "historial" && !openDay && (
        closedDays.length === 0 ? (
          <div style={{ color: C.inkSoft, fontSize: 14, padding: 20 }}>Todavía no has cerrado ningún día. Cuando cierres el corte de hoy, aparecerá aquí archivado.</div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px,1fr))", gap: 12 }}>
            {closedDays.map((d) => (
              <div key={d.id} onClick={() => setOpenDayId(d.id)} className="pos-btn" style={{
                background: C.card, borderRadius: 14, padding: 16, cursor: "pointer", boxShadow: "0 1px 3px rgba(0,0,0,.06)",
                border: `1px solid ${C.line}`, textTransform: "capitalize",
              }}>
                <div style={{ fontWeight: 800, fontSize: 14.5 }}>{d.dateLabel}</div>
                <div style={{ fontSize: 12, color: C.inkSoft, margin: "4px 0 10px" }}>Cerrado {new Date(d.closedAt).toLocaleTimeString("es-MX", { hour: "2-digit", minute: "2-digit" })} · {d.sales.length} venta(s)</div>
                <div style={{ fontWeight: 800, fontSize: 19, color: C.maroon }}>{money(d.grand)}</div>
              </div>
            ))}
          </div>
        )
      )}

      {view === "historial" && openDay && (
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
            <button onClick={() => setOpenDayId(null)} className="pos-btn" style={{ border: "none", background: C.card, borderRadius: 9, padding: 8, cursor: "pointer", boxShadow: `inset 0 0 0 1px ${C.line}` }}>
              <ArrowLeft size={16} />
            </button>
            <div style={{ fontWeight: 800, fontSize: 16, textTransform: "capitalize" }}>{openDay.dateLabel}</div>
          </div>

          {openDay.catTotals ? (
            <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr", gap: 18, alignItems: "start", marginBottom: 18 }}>
              <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
                <CategoryTotalsTable catTotals={openDay.catTotals} pendientes={openDay.pendientes} />
                {openDay.repartidoresTotals && (
                  <div>
                    <div style={{ fontWeight: 800, fontSize: 13.5, color: C.maroonDark, marginBottom: 8, display: "flex", alignItems: "center", gap: 6 }}>
                      <Truck size={15} /> Corte de caja — Repartidores
                    </div>
                    <RepartidoresPanel repartidoresTotals={openDay.repartidoresTotals} />
                  </div>
                )}
              </div>
              <CashPanel
                totalVentasEfectivo={openDay.totalVentasEfectivo != null ? openDay.totalVentasEfectivo : (openDay.totals.EFECTIVO || 0)}
                totalVentasCuenta={(openDay.totals.TRANSFERENCIA || 0) + (openDay.totals.TARJETA || 0)}
                totalEnCaja={openDay.totalEnCaja || 0} gastos={openDay.totalGastos || 0} gasolina={openDay.totalGasolina || 0}
                totalEntradas={openDay.totalEntradas || 0} efectivoConRepartidores={openDay.repartidoresTotals ? openDay.repartidoresTotals.totalEfectivo : 0}
                billetes={openDay.billetes || 0} setBilletes={() => {}} monedas={openDay.monedas || 0} setMonedas={() => {}}
                totalEntregado={openDay.totalEntregado || 0} readOnly
              />
            </div>
          ) : (
            <TotalsRow totals={openDay.totals} grand={openDay.grand} count={openDay.sales.length} />
          )}

          {openDay.movements && openDay.movements.length > 0 && (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px,1fr))", gap: 14, marginBottom: 18 }}>
              <MovementsPanel title="Gastos / Retiros" icon={Minus} color={C.red} kind="gasto" movements={openDay.movements} setMovements={() => {}} notify={notify} readOnly />
              <MovementsPanel title="Depósitos" icon={Plus} color={C.green} kind="deposito" movements={openDay.movements} setMovements={() => {}} notify={notify} readOnly />
              <MovementsPanel title="Gasolina" icon={Fuel} color={C.gold} kind="gasolina" movements={openDay.movements} setMovements={() => {}} notify={notify} readOnly />
            </div>
          )}

          <SalesTable list={openDay.sales} />
        </div>
      )}
    </div>
  );
}

// ================= Ticket printable =================
function TicketPrintable({ ticket, width }) {
  return (
    <div id="ticket-print" style={{
      position: "absolute", left: -9999, top: 0, width: width + "mm",
      fontFamily: "Courier New, monospace", fontSize: 11, color: "#000", background: "#fff", padding: "4mm",
    }}>
      {ticket && (
        <>
          <div style={{ textAlign: "center", fontWeight: 800, fontSize: 14 }}>CARNICERÍA ORTIZ</div>
          <div style={{ textAlign: "center", fontSize: 10 }}>{ticket.type}</div>
          <div style={{ textAlign: "center", fontSize: 10 }}>{new Date(ticket.date).toLocaleString("es-MX")}</div>
          {ticket.clientName && <div style={{ textAlign: "center", fontSize: 10 }}>Cliente: {ticket.clientName}</div>}
          <div style={{ borderTop: "1px dashed #000", margin: "4px 0" }} />

          {ticket.kind === "pedido-envio" ? (
            <>
              <div style={{ textAlign: "center", fontWeight: 800, fontSize: 12, margin: "2px 0 6px" }}>*** PEDIDO ***</div>
              {ticket.items.map((it, i) => (
                <div key={i} style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 3 }}>
                  <span style={{ fontWeight: 800 }}>{it.qty}x</span>
                  <span style={{ flex: 1, marginLeft: 6 }}>{it.name}</span>
                </div>
              ))}
              <div style={{ borderTop: "1px dashed #000", margin: "4px 0" }} />
              <div style={{ textAlign: "center", fontSize: 10 }}>Sin precios — solo preparación</div>
            </>
          ) : (
            <>
              {ticket.items.map((it, i) => (
                <div key={i} style={{ marginBottom: 2 }}>
                  <div>{it.name}</div>
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <span>{it.qty} {it.unit || "kg"} x {money(it.price)}</span>
                    <span>{money(it.qty * it.price)}</span>
                  </div>
                </div>
              ))}
              <div style={{ borderTop: "1px dashed #000", margin: "4px 0" }} />
              <div style={{ display: "flex", justifyContent: "space-between" }}><span>Subtotal</span><span>{money(ticket.subtotal)}</span></div>
              {ticket.discount > 0 && (
                <div style={{ display: "flex", justifyContent: "space-between" }}><span>Descuento ({ticket.discountPct}%)</span><span>-{money(ticket.discount)}</span></div>
              )}
              <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 800, fontSize: 13 }}><span>TOTAL</span><span>{money(ticket.total)}</span></div>
              <div style={{ marginTop: 4 }}>Pago: {PAY_METHODS.find((m) => m.key === ticket.payment)?.label}</div>
              <div style={{ textAlign: "center", marginTop: 8, fontSize: 10 }}>¡Gracias por su compra!</div>
            </>
          )}
        </>
      )}
    </div>
  );
}
