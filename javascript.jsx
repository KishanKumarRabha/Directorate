import { useState, useMemo } from "react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, RadarChart, Radar, PolarGrid, PolarAngleAxis,
  LineChart, Line, AreaChart, Area
} from "recharts";

const CATEGORIES = [
  { id: "director", label: "Director", short: "DIR", level: "Grade A" },
  { id: "joint_director", label: "Joint Director", short: "JD", level: "Grade A" },
  { id: "statistical_officer", label: "Statistical Officer", short: "SO", level: "Grade B" },
  { id: "inspector", label: "Inspector of Statistics", short: "IS", level: "Grade B" },
  { id: "sub_inspector", label: "Sub-Inspector of Statistics", short: "SIS", level: "Grade C" },
  { id: "primary_investigator", label: "Primary Investigator", short: "PI", level: "Grade C" },
  { id: "registrar", label: "Registrar", short: "REG", level: "Grade B" },
  { id: "superintendent", label: "Superintendent", short: "SUPT", level: "Grade C" },
  { id: "accountant", label: "Accountant", short: "ACCT", level: "Grade C" },
  { id: "uda", label: "UDA", short: "UDA", level: "Grade D" },
  { id: "lda", label: "LDA", short: "LDA", level: "Grade D" },
  { id: "typist", label: "Typist", short: "TYP", level: "Grade D" },
  { id: "peon", label: "Peon", short: "PEON", level: "Grade E" },
  { id: "other", label: "Other", short: "OTH", level: "Various" },
];

const INITIAL_DATA = {
  director: { sanctioned: 1, inPosition: 1, vacant: 0, male: 1, female: 0 },
  joint_director: { sanctioned: 3, inPosition: 2, vacant: 1, male: 2, female: 0 },
  statistical_officer: { sanctioned: 12, inPosition: 9, vacant: 3, male: 6, female: 3 },
  inspector: { sanctioned: 25, inPosition: 20, vacant: 5, male: 13, female: 7 },
  sub_inspector: { sanctioned: 40, inPosition: 32, vacant: 8, male: 20, female: 12 },
  primary_investigator: { sanctioned: 60, inPosition: 48, vacant: 12, male: 28, female: 20 },
  registrar: { sanctioned: 2, inPosition: 2, vacant: 0, male: 1, female: 1 },
  superintendent: { sanctioned: 8, inPosition: 6, vacant: 2, male: 4, female: 2 },
  accountant: { sanctioned: 5, inPosition: 4, vacant: 1, male: 2, female: 2 },
  uda: { sanctioned: 18, inPosition: 14, vacant: 4, male: 8, female: 6 },
  lda: { sanctioned: 22, inPosition: 16, vacant: 6, male: 9, female: 7 },
  typist: { sanctioned: 10, inPosition: 7, vacant: 3, male: 3, female: 4 },
  peon: { sanctioned: 15, inPosition: 12, vacant: 3, male: 10, female: 2 },
  other: { sanctioned: 8, inPosition: 5, vacant: 3, male: 3, female: 2 },
};

const PALETTE = [
  "#0F4C75","#1B6CA8","#2196F3","#64B5F6","#039BE5",
  "#00897B","#43A047","#7CB342","#F9A825","#FB8C00",
  "#E53935","#8E24AA","#3949AB","#00ACC1"
];

const MONTHS = ["Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec","Jan","Feb","Mar"];

const generateMonthlyTrend = () =>
  MONTHS.map((m, i) => ({
    month: m,
    present: Math.floor(155 + Math.random() * 15 - i * 0.3),
    onLeave: Math.floor(10 + Math.random() * 8),
    onTour: Math.floor(5 + Math.random() * 5),
  }));

export default function Dashboard() {
  const [data, setData] = useState(INITIAL_DATA);
  const [activeTab, setActiveTab] = useState("overview");
  const [editRow, setEditRow] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [search, setSearch] = useState("");
  const [filterLevel, setFilterLevel] = useState("All");
  const [monthlyTrend] = useState(generateMonthlyTrend);

  const totals = useMemo(() => {
    let sanctioned = 0, inPosition = 0, vacant = 0, male = 0, female = 0;
    Object.values(data).forEach(d => {
      sanctioned += d.sanctioned;
      inPosition += d.inPosition;
      vacant += d.vacant;
      male += d.male;
      female += d.female;
    });
    return { sanctioned, inPosition, vacant, male, female };
  }, [data]);

  const tableRows = useMemo(() => {
    return CATEGORIES.filter(c => {
      const matchSearch = c.label.toLowerCase().includes(search.toLowerCase());
      const matchLevel = filterLevel === "All" || c.level === filterLevel;
      return matchSearch && matchLevel;
    }).map(c => ({ ...c, ...data[c.id] }));
  }, [data, search, filterLevel]);

  const pieData = CATEGORIES.map((c, i) => ({
    name: c.short,
    fullName: c.label,
    value: data[c.id].inPosition,
    fill: PALETTE[i],
  }));

  const barData = CATEGORIES.map((c, i) => ({
    name: c.short,
    Sanctioned: data[c.id].sanctioned,
    "In Position": data[c.id].inPosition,
    Vacant: data[c.id].vacant,
  }));

  const genderData = CATEGORIES.map((c, i) => ({
    subject: c.short,
    Male: data[c.id].male,
    Female: data[c.id].female,
  }));

  const openEdit = (row) => {
    setEditRow(row.id);
    setEditForm({
      sanctioned: row.sanctioned,
      inPosition: row.inPosition,
      vacant: row.vacant,
      male: row.male,
      female: row.female,
    });
  };

  const saveEdit = () => {
    setData(prev => ({
      ...prev,
      [editRow]: {
        sanctioned: +editForm.sanctioned,
        inPosition: +editForm.inPosition,
        vacant: +editForm.sanctioned - +editForm.inPosition,
        male: +editForm.male,
        female: +editForm.female,
      }
    }));
    setEditRow(null);
  };

  const levels = ["All", "Grade A", "Grade B", "Grade C", "Grade D", "Grade E", "Various"];
  const vacancyRate = ((totals.vacant / totals.sanctioned) * 100).toFixed(1);
  const fillRate = ((totals.inPosition / totals.sanctioned) * 100).toFixed(1);
  const femaleRatio = ((totals.female / totals.inPosition) * 100).toFixed(1);

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div style={{ background: "#0a1628", border: "1px solid #1e3a5f", borderRadius: 8, padding: "10px 14px" }}>
          <p style={{ color: "#64B5F6", fontWeight: 700, margin: "0 0 6px" }}>{label}</p>
          {payload.map((p, i) => (
            <p key={i} style={{ color: p.fill || p.stroke, margin: "2px 0", fontSize: 13 }}>
              {p.name}: <strong>{p.value}</strong>
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div style={{
      fontFamily: "'Outfit', 'Trebuchet MS', sans-serif",
      background: "#060d1a",
      minHeight: "100vh",
      color: "#e8eef8",
      padding: 0,
    }}>
      <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&display=swap" rel="stylesheet" />
      <style>{`
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { width: 6px; height: 6px; }
        ::-webkit-scrollbar-track { background: #0a1628; }
        ::-webkit-scrollbar-thumb { background: #1e3a5f; border-radius: 3px; }
        .stat-card { background: linear-gradient(135deg, #0d1f3c 0%, #0a1628 100%); border: 1px solid #1a3050; border-radius: 12px; padding: 20px; transition: all 0.3s; position: relative; overflow: hidden; }
        .stat-card::before { content: ''; position: absolute; top: 0; left: 0; right: 0; height: 3px; }
        .stat-card:hover { transform: translateY(-3px); box-shadow: 0 8px 24px rgba(0,0,0,0.4); border-color: #2196F3; }
        .tab-btn { background: transparent; border: 1px solid #1a3050; color: #7a9bbf; padding: 8px 20px; border-radius: 8px; cursor: pointer; font-family: inherit; font-size: 13px; font-weight: 500; transition: all 0.2s; }
        .tab-btn.active { background: #1565C0; border-color: #2196F3; color: #fff; }
        .tab-btn:hover:not(.active) { border-color: #2196F3; color: #90CAF9; }
        .chart-card { background: #0d1f3c; border: 1px solid #1a3050; border-radius: 12px; padding: 20px; }
        .chart-title { font-size: 14px; font-weight: 600; color: #90CAF9; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 16px; }
        tr:hover td { background: rgba(33, 150, 243, 0.05) !important; }
        .badge { display: inline-block; padding: 3px 10px; border-radius: 20px; font-size: 11px; font-weight: 600; }
        input[type=number] { background: #0a1628; border: 1px solid #1e3a5f; color: #e8eef8; padding: 6px 10px; border-radius: 6px; width: 70px; font-family: inherit; font-size: 13px; }
        input[type=number]:focus { outline: none; border-color: #2196F3; }
        .progress-bar { height: 6px; background: #0a1628; border-radius: 3px; overflow: hidden; }
        .progress-fill { height: 100%; border-radius: 3px; transition: width 1s ease; }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        .fade-in { animation: fadeIn 0.4s ease forwards; }
        @keyframes pulse { 0%,100% { opacity:1 } 50% { opacity:0.6 } }
        .blink { animation: pulse 2s infinite; }
      `}</style>

      {/* HEADER */}
      <div style={{ background: "linear-gradient(90deg, #0a1f40 0%, #0d2a50 50%, #0a1f40 100%)", borderBottom: "1px solid #1a3050", padding: "0 28px" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", height: 70 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div style={{ width: 44, height: 44, background: "linear-gradient(135deg, #1565C0, #0288D1)", borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}>📊</div>
            <div>
              <div style={{ fontSize: 15, fontWeight: 700, color: "#E3F2FD", letterSpacing: 0.5 }}>Directorate of Economics & Statistics, Meghalaya</div>
              <div style={{ fontSize: 11, color: "#4a7aaa", letterSpacing: 1.5, textTransform: "uppercase" }}>Human Resource Management Dashboard</div>
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontSize: 11, color: "#4a7aaa" }}>Financial Year</div>
              <div style={{ fontSize: 14, fontWeight: 700, color: "#64B5F6" }}>2024 – 2025</div>
            </div>
            <div style={{ width: 1, height: 36, background: "#1a3050" }} />
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <span className="blink" style={{ width: 8, height: 8, background: "#4CAF50", borderRadius: "50%", display: "inline-block" }} />
              <span style={{ fontSize: 12, color: "#66BB6A" }}>Live Data</span>
            </div>
          </div>
        </div>

        {/* TABS */}
        <div style={{ display: "flex", gap: 8, paddingBottom: 14 }}>
          {[
            { id: "overview", icon: "🏠", label: "Overview" },
            { id: "strength", icon: "📋", label: "Strength Register" },
            { id: "charts", icon: "📈", label: "Analytics" },
            { id: "gender", icon: "👥", label: "Gender Profile" },
            { id: "trend", icon: "📅", label: "Trend Analysis" },
          ].map(t => (
            <button key={t.id} className={`tab-btn ${activeTab === t.id ? "active" : ""}`}
              onClick={() => setActiveTab(t.id)}>
              {t.icon} {t.label}
            </button>
          ))}
        </div>
      </div>

      <div style={{ padding: 28 }}>

        {/* OVERVIEW TAB */}
        {activeTab === "overview" && (
          <div className="fade-in">
            {/* KPI Cards */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 16, marginBottom: 24 }}>
              {[
                { label: "Sanctioned Strength", value: totals.sanctioned, icon: "📌", color: "#2196F3", sub: "Total Posts" },
                { label: "In Position", value: totals.inPosition, icon: "✅", color: "#4CAF50", sub: `Fill Rate: ${fillRate}%` },
                { label: "Vacant Posts", value: totals.vacant, icon: "⚠️", color: "#FF9800", sub: `Vacancy: ${vacancyRate}%` },
                { label: "Male Employees", value: totals.male, icon: "👨", color: "#64B5F6", sub: `${((totals.male/totals.inPosition)*100).toFixed(1)}% of total` },
                { label: "Female Employees", value: totals.female, icon: "👩", color: "#F48FB1", sub: `${femaleRatio}% of total` },
              ].map((k, i) => (
                <div key={i} className="stat-card" style={{ "--accent": k.color }}>
                  <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 3, background: k.color }} />
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                    <div>
                      <div style={{ fontSize: 11, color: "#4a7aaa", textTransform: "uppercase", letterSpacing: 1, marginBottom: 8 }}>{k.label}</div>
                      <div style={{ fontSize: 36, fontWeight: 800, color: k.color, lineHeight: 1 }}>{k.value}</div>
                      <div style={{ fontSize: 11, color: "#7a9bbf", marginTop: 6 }}>{k.sub}</div>
                    </div>
                    <div style={{ fontSize: 28, opacity: 0.6 }}>{k.icon}</div>
                  </div>
                  <div className="progress-bar" style={{ marginTop: 14 }}>
                    <div className="progress-fill" style={{ width: `${Math.min(100, (k.value/totals.sanctioned)*100)}%`, background: k.color }} />
                  </div>
                </div>
              ))}
            </div>

            {/* Category Cards Grid */}
            <div style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: "#90CAF9", textTransform: "uppercase", letterSpacing: 1, marginBottom: 14 }}>
                📂 Category-wise Snapshot
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 10 }}>
                {CATEGORIES.map((c, i) => {
                  const d = data[c.id];
                  const pct = ((d.inPosition / d.sanctioned) * 100).toFixed(0);
                  const col = PALETTE[i];
                  return (
                    <div key={c.id} style={{ background: "#0d1f3c", border: `1px solid ${col}30`, borderRadius: 10, padding: "14px 12px", cursor: "pointer", transition: "all 0.2s" }}
                      onMouseEnter={e => { e.currentTarget.style.borderColor = col; e.currentTarget.style.transform = "translateY(-2px)"; }}
                      onMouseLeave={e => { e.currentTarget.style.borderColor = `${col}30`; e.currentTarget.style.transform = "translateY(0)"; }}>
                      <div style={{ width: 32, height: 32, background: `${col}20`, borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 8 }}>
                        <span style={{ fontSize: 12, fontWeight: 700, color: col }}>{c.short}</span>
                      </div>
                      <div style={{ fontSize: 10, color: "#4a7aaa", marginBottom: 4, lineHeight: 1.3 }}>{c.label}</div>
                      <div style={{ fontSize: 22, fontWeight: 800, color: col }}>{d.inPosition}</div>
                      <div style={{ fontSize: 10, color: "#4a7aaa" }}>of {d.sanctioned}</div>
                      <div className="progress-bar" style={{ marginTop: 8 }}>
                        <div className="progress-fill" style={{ width: `${pct}%`, background: col }} />
                      </div>
                      <div style={{ fontSize: 10, color: pct < 70 ? "#FF9800" : "#4CAF50", marginTop: 4, fontWeight: 600 }}>{pct}% filled</div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Bottom Charts Row */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
              <div className="chart-card">
                <div className="chart-title">Strength vs Vacancy Overview</div>
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={barData.slice(0, 7)} barSize={16}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1a3050" />
                    <XAxis dataKey="name" tick={{ fill: "#4a7aaa", fontSize: 11 }} axisLine={false} />
                    <YAxis tick={{ fill: "#4a7aaa", fontSize: 11 }} axisLine={false} />
                    <Tooltip content={<CustomTooltip />} />
                    <Bar dataKey="Sanctioned" fill="#1565C0" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="In Position" fill="#4CAF50" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="Vacant" fill="#FF9800" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="chart-card">
                <div className="chart-title">Distribution by Category</div>
                <ResponsiveContainer width="100%" height={220}>
                  <PieChart>
                    <Pie data={pieData} cx="50%" cy="50%" outerRadius={85} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={{ stroke: "#1a3050" }} fontSize={10}>
                      {pieData.map((entry, i) => <Cell key={i} fill={entry.fill} />)}
                    </Pie>
                    <Tooltip formatter={(v, n, p) => [v, p.payload.fullName]} contentStyle={{ background: "#0a1628", border: "1px solid #1e3a5f", borderRadius: 8 }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}

        {/* STRENGTH REGISTER TAB */}
        {activeTab === "strength" && (
          <div className="fade-in">
            <div style={{ display: "flex", gap: 12, marginBottom: 18, alignItems: "center" }}>
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="🔍  Search designation..."
                style={{ background: "#0d1f3c", border: "1px solid #1a3050", color: "#e8eef8", padding: "9px 14px", borderRadius: 8, fontSize: 13, width: 260, outline: "none", fontFamily: "inherit" }}
              />
              <select value={filterLevel} onChange={e => setFilterLevel(e.target.value)}
                style={{ background: "#0d1f3c", border: "1px solid #1a3050", color: "#e8eef8", padding: "9px 14px", borderRadius: 8, fontSize: 13, fontFamily: "inherit", cursor: "pointer" }}>
                {levels.map(l => <option key={l} value={l}>{l}</option>)}
              </select>
              <div style={{ marginLeft: "auto", fontSize: 12, color: "#4a7aaa" }}>
                Showing {tableRows.length} of {CATEGORIES.length} designations
              </div>
            </div>
            <div style={{ background: "#0d1f3c", border: "1px solid #1a3050", borderRadius: 12, overflow: "hidden" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
                <thead>
                  <tr style={{ background: "#0a1628" }}>
                    {["#", "Designation", "Grade", "Sanctioned", "In Position", "Vacant", "Male", "Female", "Fill %", "Actions"].map(h => (
                      <th key={h} style={{ padding: "13px 14px", textAlign: h === "#" ? "center" : "left", color: "#4a7aaa", fontWeight: 600, fontSize: 11, textTransform: "uppercase", letterSpacing: 0.8, borderBottom: "1px solid #1a3050" }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {tableRows.map((row, i) => {
                    const col = PALETTE[CATEGORIES.findIndex(c => c.id === row.id)];
                    const fillPct = ((row.inPosition / row.sanctioned) * 100).toFixed(0);
                    const isEditing = editRow === row.id;
                    return (
                      <tr key={row.id} style={{ borderBottom: "1px solid #0f2040" }}>
                        <td style={{ padding: "12px 14px", textAlign: "center", color: "#4a7aaa" }}>{i + 1}</td>
                        <td style={{ padding: "12px 14px" }}>
                          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                            <span style={{ width: 6, height: 6, background: col, borderRadius: "50%", display: "inline-block" }} />
                            <span style={{ color: "#e8eef8", fontWeight: 500 }}>{row.label}</span>
                          </div>
                        </td>
                        <td style={{ padding: "12px 14px" }}>
                          <span className="badge" style={{ background: `${col}20`, color: col }}>{row.level}</span>
                        </td>
                        {isEditing ? (
                          <>
                            <td style={{ padding: "8px 14px" }}><input type="number" value={editForm.sanctioned} onChange={e => setEditForm(f => ({ ...f, sanctioned: e.target.value }))} /></td>
                            <td style={{ padding: "8px 14px" }}><input type="number" value={editForm.inPosition} onChange={e => setEditForm(f => ({ ...f, inPosition: e.target.value }))} /></td>
                            <td style={{ padding: "8px 14px", color: "#FF9800" }}>{+editForm.sanctioned - +editForm.inPosition}</td>
                            <td style={{ padding: "8px 14px" }}><input type="number" value={editForm.male} onChange={e => setEditForm(f => ({ ...f, male: e.target.value }))} /></td>
                            <td style={{ padding: "8px 14px" }}><input type="number" value={editForm.female} onChange={e => setEditForm(f => ({ ...f, female: e.target.value }))} /></td>
                            <td style={{ padding: "8px 14px" }}></td>
                          </>
                        ) : (
                          <>
                            <td style={{ padding: "12px 14px", color: "#2196F3", fontWeight: 600 }}>{row.sanctioned}</td>
                            <td style={{ padding: "12px 14px", color: "#4CAF50", fontWeight: 600 }}>{row.inPosition}</td>
                            <td style={{ padding: "12px 14px", color: row.vacant > 0 ? "#FF9800" : "#4CAF50", fontWeight: 600 }}>{row.vacant}</td>
                            <td style={{ padding: "12px 14px", color: "#64B5F6" }}>{row.male}</td>
                            <td style={{ padding: "12px 14px", color: "#F48FB1" }}>{row.female}</td>
                            <td style={{ padding: "12px 14px" }}>
                              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                                <div className="progress-bar" style={{ width: 50 }}>
                                  <div className="progress-fill" style={{ width: `${fillPct}%`, background: +fillPct < 70 ? "#FF9800" : "#4CAF50" }} />
                                </div>
                                <span style={{ fontSize: 11, color: +fillPct < 70 ? "#FF9800" : "#4CAF50" }}>{fillPct}%</span>
                              </div>
                            </td>
                          </>
                        )}
                        <td style={{ padding: "12px 14px" }}>
                          {isEditing ? (
                            <div style={{ display: "flex", gap: 6 }}>
                              <button onClick={saveEdit} style={{ background: "#1B5E20", border: "none", color: "#4CAF50", padding: "5px 10px", borderRadius: 6, cursor: "pointer", fontSize: 12, fontFamily: "inherit" }}>✓ Save</button>
                              <button onClick={() => setEditRow(null)} style={{ background: "#1a0a00", border: "none", color: "#FF9800", padding: "5px 10px", borderRadius: 6, cursor: "pointer", fontSize: 12, fontFamily: "inherit" }}>✕</button>
                            </div>
                          ) : (
                            <button onClick={() => openEdit(row)} style={{ background: "#0a1f40", border: "1px solid #1a3050", color: "#64B5F6", padding: "5px 12px", borderRadius: 6, cursor: "pointer", fontSize: 12, fontFamily: "inherit", transition: "all 0.2s" }}
                              onMouseEnter={e => e.target.style.borderColor = "#2196F3"}
                              onMouseLeave={e => e.target.style.borderColor = "#1a3050"}>
                              ✏️ Edit
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                  {/* Totals Row */}
                  <tr style={{ background: "#081525", borderTop: "2px solid #1565C0" }}>
                    <td colSpan={3} style={{ padding: "13px 14px", color: "#90CAF9", fontWeight: 700, fontSize: 12, textTransform: "uppercase", letterSpacing: 1 }}>TOTAL</td>
                    <td style={{ padding: "13px 14px", color: "#2196F3", fontWeight: 800, fontSize: 15 }}>{totals.sanctioned}</td>
                    <td style={{ padding: "13px 14px", color: "#4CAF50", fontWeight: 800, fontSize: 15 }}>{totals.inPosition}</td>
                    <td style={{ padding: "13px 14px", color: "#FF9800", fontWeight: 800, fontSize: 15 }}>{totals.vacant}</td>
                    <td style={{ padding: "13px 14px", color: "#64B5F6", fontWeight: 800, fontSize: 15 }}>{totals.male}</td>
                    <td style={{ padding: "13px 14px", color: "#F48FB1", fontWeight: 800, fontSize: 15 }}>{totals.female}</td>
                    <td colSpan={2} style={{ padding: "13px 14px" }}>
                      <span style={{ fontSize: 14, fontWeight: 700, color: "#4CAF50" }}>{fillRate}% Filled</span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ANALYTICS TAB */}
        {activeTab === "charts" && (
          <div className="fade-in">
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
              <div className="chart-card">
                <div className="chart-title">Full Strength Comparison</div>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={barData} barSize={10}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1a3050" />
                    <XAxis dataKey="name" tick={{ fill: "#4a7aaa", fontSize: 10 }} axisLine={false} />
                    <YAxis tick={{ fill: "#4a7aaa", fontSize: 10 }} axisLine={false} />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend wrapperStyle={{ color: "#7a9bbf", fontSize: 12 }} />
                    <Bar dataKey="Sanctioned" fill="#1565C0" radius={[3, 3, 0, 0]} />
                    <Bar dataKey="In Position" fill="#43A047" radius={[3, 3, 0, 0]} />
                    <Bar dataKey="Vacant" fill="#FB8C00" radius={[3, 3, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="chart-card">
                <div className="chart-title">Category Distribution (In Position)</div>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie data={pieData} cx="45%" cy="50%" innerRadius={60} outerRadius={100} dataKey="value" paddingAngle={2}>
                      {pieData.map((entry, i) => <Cell key={i} fill={entry.fill} />)}
                    </Pie>
                    <Tooltip formatter={(v, n, p) => [v, p.payload.fullName]} contentStyle={{ background: "#0a1628", border: "1px solid #1e3a5f", borderRadius: 8 }} />
                    <Legend iconType="circle" wrapperStyle={{ fontSize: 11, color: "#7a9bbf" }} formatter={(v, e) => e.payload.fullName} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
            <div className="chart-card">
              <div className="chart-title">Vacancy Situation by Post</div>
              <ResponsiveContainer width="100%" height={180}>
                <AreaChart data={barData}>
                  <defs>
                    <linearGradient id="vGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#FF9800" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#FF9800" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="pGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#4CAF50" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#4CAF50" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1a3050" />
                  <XAxis dataKey="name" tick={{ fill: "#4a7aaa", fontSize: 10 }} axisLine={false} />
                  <YAxis tick={{ fill: "#4a7aaa", fontSize: 10 }} axisLine={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend wrapperStyle={{ color: "#7a9bbf", fontSize: 12 }} />
                  <Area type="monotone" dataKey="In Position" stroke="#4CAF50" fill="url(#pGrad)" strokeWidth={2} />
                  <Area type="monotone" dataKey="Vacant" stroke="#FF9800" fill="url(#vGrad)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* GENDER PROFILE TAB */}
        {activeTab === "gender" && (
          <div className="fade-in">
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
              <div className="chart-card">
                <div className="chart-title">Gender Distribution by Post</div>
                <ResponsiveContainer width="100%" height={320}>
                  <BarChart data={genderData} barSize={14}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1a3050" />
                    <XAxis dataKey="subject" tick={{ fill: "#4a7aaa", fontSize: 10 }} axisLine={false} />
                    <YAxis tick={{ fill: "#4a7aaa", fontSize: 10 }} axisLine={false} />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend wrapperStyle={{ color: "#7a9bbf", fontSize: 12 }} />
                    <Bar dataKey="Male" fill="#42A5F5" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="Female" fill="#EC407A" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="chart-card">
                <div className="chart-title">Overall Gender Ratio</div>
                <ResponsiveContainer width="100%" height={320}>
                  <PieChart>
                    <Pie data={[{ name: "Male", value: totals.male }, { name: "Female", value: totals.female }]}
                      cx="50%" cy="50%" innerRadius={80} outerRadius={120} dataKey="value" paddingAngle={4}
                      label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(1)}%`}>
                      <Cell fill="#42A5F5" />
                      <Cell fill="#EC407A" />
                    </Pie>
                    <Tooltip contentStyle={{ background: "#0a1628", border: "1px solid #1e3a5f", borderRadius: 8 }} />
                  </PieChart>
                </ResponsiveContainer>
                <div style={{ display: "flex", justifyContent: "center", gap: 32, marginTop: 8 }}>
                  <div style={{ textAlign: "center" }}>
                    <div style={{ fontSize: 28, fontWeight: 800, color: "#42A5F5" }}>{totals.male}</div>
                    <div style={{ fontSize: 11, color: "#4a7aaa" }}>Male Employees</div>
                  </div>
                  <div style={{ textAlign: "center" }}>
                    <div style={{ fontSize: 28, fontWeight: 800, color: "#EC407A" }}>{totals.female}</div>
                    <div style={{ fontSize: 11, color: "#4a7aaa" }}>Female Employees</div>
                  </div>
                </div>
              </div>
            </div>
            <div className="chart-card">
              <div className="chart-title">Gender Breakdown Table</div>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
                <thead>
                  <tr style={{ borderBottom: "1px solid #1a3050" }}>
                    {["Designation", "Total In-Position", "Male", "Female", "Female %"].map(h => (
                      <th key={h} style={{ padding: "10px 14px", textAlign: "left", color: "#4a7aaa", fontSize: 11, textTransform: "uppercase", letterSpacing: 0.8 }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {CATEGORIES.map((c, i) => {
                    const d = data[c.id];
                    const fp = d.inPosition > 0 ? ((d.female / d.inPosition) * 100).toFixed(0) : 0;
                    return (
                      <tr key={c.id} style={{ borderBottom: "1px solid #0f2040" }}>
                        <td style={{ padding: "10px 14px", color: "#e8eef8" }}>
                          <span style={{ width: 8, height: 8, background: PALETTE[i], borderRadius: "50%", display: "inline-block", marginRight: 8 }} />
                          {c.label}
                        </td>
                        <td style={{ padding: "10px 14px", color: "#90CAF9", fontWeight: 600 }}>{d.inPosition}</td>
                        <td style={{ padding: "10px 14px", color: "#42A5F5" }}>{d.male}</td>
                        <td style={{ padding: "10px 14px", color: "#EC407A" }}>{d.female}</td>
                        <td style={{ padding: "10px 14px" }}>
                          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                            <div className="progress-bar" style={{ width: 60 }}>
                              <div className="progress-fill" style={{ width: `${fp}%`, background: "#EC407A" }} />
                            </div>
                            <span style={{ color: "#EC407A", fontSize: 11 }}>{fp}%</span>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TREND TAB */}
        {activeTab === "trend" && (
          <div className="fade-in">
            <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 16, marginBottom: 16 }}>
              <div className="chart-card">
                <div className="chart-title">Monthly Attendance Trend (FY 2024–25)</div>
                <ResponsiveContainer width="100%" height={280}>
                  <AreaChart data={monthlyTrend}>
                    <defs>
                      <linearGradient id="presGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#2196F3" stopOpacity={0.5} />
                        <stop offset="95%" stopColor="#2196F3" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="leaveGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#FF9800" stopOpacity={0.5} />
                        <stop offset="95%" stopColor="#FF9800" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="tourGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#9C27B0" stopOpacity={0.5} />
                        <stop offset="95%" stopColor="#9C27B0" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1a3050" />
                    <XAxis dataKey="month" tick={{ fill: "#4a7aaa", fontSize: 11 }} axisLine={false} />
                    <YAxis tick={{ fill: "#4a7aaa", fontSize: 11 }} axisLine={false} />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend wrapperStyle={{ color: "#7a9bbf", fontSize: 12 }} />
                    <Area type="monotone" dataKey="present" name="Present" stroke="#2196F3" fill="url(#presGrad)" strokeWidth={2} />
                    <Area type="monotone" dataKey="onLeave" name="On Leave" stroke="#FF9800" fill="url(#leaveGrad)" strokeWidth={2} />
                    <Area type="monotone" dataKey="onTour" name="On Tour" stroke="#9C27B0" fill="url(#tourGrad)" strokeWidth={2} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
              <div className="chart-card">
                <div className="chart-title">Summary Metrics</div>
                <div style={{ display: "flex", flexDirection: "column", gap: 14, marginTop: 8 }}>
                  {[
                    { label: "Sanctioned Strength", value: totals.sanctioned, color: "#2196F3" },
                    { label: "Working Strength", value: totals.inPosition, color: "#4CAF50" },
                    { label: "Vacant Posts", value: totals.vacant, color: "#FF9800" },
                    { label: "Fill Rate", value: `${fillRate}%`, color: "#00BCD4" },
                    { label: "Vacancy Rate", value: `${vacancyRate}%`, color: "#F44336" },
                    { label: "Female Representation", value: `${femaleRatio}%`, color: "#EC407A" },
                    { label: "No. of Categories", value: CATEGORIES.length, color: "#9C27B0" },
                  ].map((m, i) => (
                    <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 14px", background: "#0a1628", borderRadius: 8, borderLeft: `3px solid ${m.color}` }}>
                      <span style={{ fontSize: 12, color: "#7a9bbf" }}>{m.label}</span>
                      <span style={{ fontSize: 16, fontWeight: 700, color: m.color }}>{m.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div className="chart-card">
              <div className="chart-title">Attendance Line Chart</div>
              <ResponsiveContainer width="100%" height={180}>
                <LineChart data={monthlyTrend}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1a3050" />
                  <XAxis dataKey="month" tick={{ fill: "#4a7aaa", fontSize: 11 }} axisLine={false} />
                  <YAxis tick={{ fill: "#4a7aaa", fontSize: 11 }} axisLine={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend wrapperStyle={{ color: "#7a9bbf", fontSize: 12 }} />
                  <Line type="monotone" dataKey="present" name="Present" stroke="#2196F3" strokeWidth={2.5} dot={{ fill: "#2196F3", r: 4 }} />
                  <Line type="monotone" dataKey="onLeave" name="On Leave" stroke="#FF9800" strokeWidth={2} dot={{ fill: "#FF9800", r: 3 }} strokeDasharray="5 3" />
                  <Line type="monotone" dataKey="onTour" name="On Tour" stroke="#9C27B0" strokeWidth={2} dot={{ fill: "#9C27B0", r: 3 }} strokeDasharray="5 3" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

      </div>

      {/* FOOTER */}
      <div style={{ borderTop: "1px solid #1a3050", padding: "14px 28px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span style={{ fontSize: 11, color: "#2a4a6a" }}>Directorate of Economics & Statistics, Meghalaya — HR Dashboard v1.0</span>
        <span style={{ fontSize: 11, color: "#2a4a6a" }}>Data as of March 2025 | For Internal Use Only</span>
      </di