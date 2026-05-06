

// 'use client';
// import { useEffect, useState } from "react";
// import axios from "axios";
// import {
//   Users, CalendarDays, ClipboardCheck, Trophy,
//   TrendingUp, Award, Star, Gem, CheckCircle, XCircle, Clock
// } from "lucide-react";
// import {
//   PieChart, Pie, Cell, Tooltip,
//   BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer
// } from "recharts";

// const COLORS = ["#1a56db", "#76a9fa", "#a4cafe", "#c3ddfd", "#e1effe"];
// const ADMIN_ID = 2;

// export default function AttendanceDashboard() {
//   const [stats, setStats] = useState(null);
//   const [badges, setBadges] = useState([]);
//   const [loading, setLoading] = useState(true);

//   // Mark Attendance state
//   const [events, setEvents] = useState([]);
//   const [selectedEventId, setSelectedEventId] = useState("");
//   const [volunteers, setVolunteers] = useState([]);
//   const [volunteersLoading, setVolunteersLoading] = useState(false);
//   const [savingId, setSavingId] = useState(null);
//   const [toast, setToast] = useState(null);

//   // Load dashboard stats + badges + events list
//   useEffect(() => {
//     Promise.all([
//       axios.get("http://localhost:5000/api/dashboard/stats"),
//       axios.get("http://localhost:5000/api/dashboard/badges"),
//       axios.get("http://localhost:5000/api/events/list"),
//     ]).then(([statsRes, badgesRes, eventsRes]) => {
//       setStats(statsRes.data);
//       setBadges(badgesRes.data);
//       setEvents(eventsRes.data);
//       setLoading(false);
//     }).catch(err => {
//       console.error(err);
//       setLoading(false);
//     });
//   }, []);

//   // Load volunteers when event is selected
//   useEffect(() => {
//     if (!selectedEventId) { setVolunteers([]); return; }
//     setVolunteersLoading(true);
//     axios.get(`http://localhost:5000/api/attendance/event/${selectedEventId}/volunteers`)
//       .then(res => { setVolunteers(res.data); setVolunteersLoading(false); })
//       .catch(err => { console.error(err); setVolunteersLoading(false); });
//   }, [selectedEventId]);

//   const showToast = (msg, type = "success") => {
//     setToast({ msg, type });
//     setTimeout(() => setToast(null), 3000);
//   };

//   const handleMark = async (application_id, volunteer_id, status) => {
//     setSavingId(application_id);
//     try {
//       await axios.post("http://localhost:5000/api/attendance/mark", {
//         application_id,
//         status,
//         marked_by: ADMIN_ID,
//         remarks: ""
//       });

//       // Update local state immediately 
//       setVolunteers(prev =>
//         prev.map(v =>
//           v.application_id === application_id
//             ? { ...v, attendance_status: status }
//             : v
//         )
//       );

//       // Refresh dashboard stats so Total Attendance updates
//       const statsRes = await axios.get("http://localhost:5000/api/dashboard/stats");
//       setStats(statsRes.data);

//       showToast(`Marked ${status} successfully`);
//     } catch (err) {
//       console.error(err);
//       showToast("Failed to mark attendance", "error");
//     }
//     setSavingId(null);
//   };

//   if (loading) return (
//     <div style={{ padding: "3rem", textAlign: "center", color: "#1a56db", fontFamily: "Segoe UI, sans-serif" }}>
//       Loading...
//     </div>
//   );

//   if (!stats) return (
//     <div style={{ padding: "3rem", textAlign: "center", color: "#ef4444", fontFamily: "Segoe UI, sans-serif" }}>
//       Failed to load stats.
//     </div>
//   );

//   return (
//     <div style={{ padding: "2rem", fontFamily: "Segoe UI, sans-serif", color: "#1e3a5f", background: "#f0f4ff", minHeight: "100vh" }}>

  
//       {toast && (
//         <div style={{
//           position: "fixed", top: "1.5rem", right: "1.5rem", zIndex: 9999,
//           background: toast.type === "error" ? "#fee2e2" : "#dcfce7",
//           color: toast.type === "error" ? "#dc2626" : "#16a34a",
//           border: `1px solid ${toast.type === "error" ? "#fca5a5" : "#86efac"}`,
//           borderRadius: "10px", padding: "0.75rem 1.25rem",
//           fontWeight: "600", fontSize: "0.9rem",
//           boxShadow: "0 4px 12px rgba(0,0,0,0.1)"
//         }}>
//           {toast.msg}
//         </div>
//       )}

      
//       <div style={{ marginBottom: "2rem" }}>
//         <h2 style={{ fontSize: "1.5rem", fontWeight: "700", margin: 0 }}>Attendance Overview</h2>
//         <p style={{ color: "#6b7280", margin: "4px 0 0", fontSize: "0.9rem" }}>Track volunteer attendance and participation</p>
//       </div>

    
//       <div style={{ display: "flex", gap: "1.5rem", marginBottom: "2rem", flexWrap: "wrap" }}>
//         <ScoreCard label="Total Volunteers" value={stats.total_volunteers} Icon={Users} color="#1a56db" />
//         <ScoreCard label="Total Events" value={stats.total_events} Icon={CalendarDays} color="#0e9f6e" />
//         <ScoreCard label="Total Attendance" value={stats.total_attendance} Icon={ClipboardCheck} color="#7e3af2" />
//       </div>

    
//       <div style={{ ...cardStyle, marginBottom: "2rem" }}>
//         <div style={cardHeader}>
//           <ClipboardCheck size={18} color="#1a56db" />
//           <div>
//             <h3 style={cardTitle}>Mark Attendance</h3>
//             <p style={cardSub}>Select an event to mark volunteer attendance</p>
//           </div>
//         </div>

      
//         <select
//           value={selectedEventId}
//           onChange={e => setSelectedEventId(e.target.value)}
//           style={{
//             marginTop: "1rem", width: "100%", maxWidth: "400px",
//             padding: "0.6rem 1rem", borderRadius: "8px",
//             border: "1.5px solid #bfdbfe", fontSize: "0.9rem",
//             color: "#1e3a5f", background: "#fff", cursor: "pointer",
//             outline: "none"
//           }}
//         >
//           <option value="">-- Select an Event --</option>
//           {events.map(e => (
//             <option key={e.event_id} value={e.event_id}>
//               {e.title} ({e.event_date})
//             </option>
//           ))}
//         </select>

//         {/* Volunteers Table */}
//         {selectedEventId && (
//           <div style={{ marginTop: "1.25rem" }}>
//             {volunteersLoading ? (
//               <p style={{ color: "#6b7280", fontSize: "0.9rem" }}>Loading volunteers...</p>
//             ) : volunteers.length === 0 ? (
//               <p style={{ color: "#6b7280", fontSize: "0.9rem" }}>No approved volunteers for this event.</p>
//             ) : (
//               <table style={{ width: "100%", borderCollapse: "collapse" }}>
//                 <thead>
//                   <tr style={{ background: "#ebf3ff" }}>
//                     <th style={thStyle}>Sn</th>
//                     <th style={thStyle}>Volunteer Name</th>
//                     <th style={thStyle}>Status</th>
//                     <th style={thStyle}>Action</th>
//                   </tr>
//                 </thead>
//                 <tbody>
//                   {volunteers.map((v, i) => (
//                     <tr key={v.application_id} style={{ borderBottom: "1px solid #dbeafe" }}>
//                       <td style={tdStyle}>{i + 1}</td>
//                       <td style={tdStyle}>{v.volunteer_name}</td>
//                       <td style={tdStyle}>
//                         <StatusBadge status={v.attendance_status} />
//                       </td>
//                       <td style={tdStyle}>
//                         <div style={{ display: "flex", gap: "0.5rem" }}>
//                           <button
//                             disabled={savingId === v.application_id || v.attendance_status === "present"}
//                             onClick={() => handleMark(v.application_id, v.volunteer_id, "present")}
//                             style={{
//                               ...actionBtn,
//                               background: v.attendance_status === "present" ? "#dcfce7" : "#f0fdf4",
//                               color: "#16a34a",
//                               border: "1.5px solid #86efac",
//                               opacity: savingId === v.application_id ? 0.6 : 1,
//                               cursor: v.attendance_status === "present" ? "default" : "pointer"
//                             }}
//                           >
//                             <CheckCircle size={14} /> Present
//                           </button>
//                           <button
//                             disabled={savingId === v.application_id || v.attendance_status === "absent"}
//                             onClick={() => handleMark(v.application_id, v.volunteer_id, "absent")}
//                             style={{
//                               ...actionBtn,
//                               background: v.attendance_status === "absent" ? "#fee2e2" : "#fff5f5",
//                               color: "#dc2626",
//                               border: "1.5px solid #fca5a5",
//                               opacity: savingId === v.application_id ? 0.6 : 1,
//                               cursor: v.attendance_status === "absent" ? "default" : "pointer"
//                             }}
//                           >
//                             <XCircle size={14} /> Absent
//                           </button>
//                         </div>
//                       </td>
//                     </tr>
//                   ))}
//                 </tbody>
//               </table>
//             )}
//           </div>
//         )}
//       </div>

//       {/* Charts Row */}
//       <div style={{ display: "flex", gap: "1.5rem", flexWrap: "wrap", marginBottom: "2rem" }}>
//         <div style={cardStyle}>
//           <div style={cardHeader}>
//             <TrendingUp size={18} color="#1a56db" />
//             <div>
//               <h3 style={cardTitle}>Event Status Distribution</h3>
//               <p style={cardSub}>Overview of event statuses</p>
//             </div>
//           </div>
//           <ResponsiveContainer width="100%" height={250}>
//             <PieChart>
//               <Pie data={stats.event_status_distribution} dataKey="count" nameKey="status"
//                 cx="50%" cy="50%" innerRadius={60} outerRadius={100}
//                 label={({ name, value }) => `${name}: ${value}`}>
//                 {stats.event_status_distribution.map((_, i) => (
//                   <Cell key={i} fill={COLORS[i % COLORS.length]} />
//                 ))}
//               </Pie>
//               <Tooltip />
//             </PieChart>
//           </ResponsiveContainer>
//         </div>

//         <div style={{ ...cardStyle, flex: 2 }}>
//           <div style={cardHeader}>
//             <TrendingUp size={18} color="#1a56db" />
//             <div>
//               <h3 style={cardTitle}>Monthly Volunteer Participation</h3>
//               <p style={cardSub}>Number of volunteers per month</p>
//             </div>
//           </div>
//           <ResponsiveContainer width="100%" height={250}>
//             <BarChart data={stats.monthly_participation}>
//               <CartesianGrid strokeDasharray="3 3" stroke="#e0eaf5" />
//               <XAxis dataKey="month" />
//               <YAxis />
//               <Tooltip formatter={(value) => [`${value}`, "volunteers"]} />
//               <Bar dataKey="volunteers" fill="#1a56db" radius={[4, 4, 0, 0]} />
//             </BarChart>
//           </ResponsiveContainer>
//         </div>
//       </div>

//       {/* Badge Criteria */}
//       {badges.length > 0 && (
//         <div style={{ ...cardStyle, marginBottom: "1.5rem" }}>
//           <div style={cardHeader}>
//             <Award size={18} color="#1a56db" />
//             <div>
//               <h3 style={cardTitle}>Badge Criteria</h3>
//               <p style={cardSub}>Badges awarded based on events attended</p>
//             </div>
//           </div>
//           <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap", marginTop: "1rem" }}>
//             {badges.map((badge, i) => {
//               const meta = [
//                 { Icon: Award, color: "#cf875a", bg: "#fdf6ee", border: "#d7974f", iconBg: "#fffae6" },
//                 { Icon: Star,  color: "#1a56db", bg: "#eff6ff", border: "#93c5fd", iconBg: "#dbeafe" },
//                 { Icon: Gem,   color: "#b45309", bg: "#fffbeb", border: "#f7b100", iconBg: "#fef3c7" },
//               ];
//               const m = meta[i] || { Icon: Trophy, color: "#1a56db", bg: "#ebf3ff", border: "#bfdbfe", iconBg: "#dbeafe" };
//               const { Icon } = m;
//               return (
//                 <div key={i} style={{
//                   flex: 1, minWidth: "200px", background: m.bg,
//                   border: `1.5px solid ${m.border}`, borderRadius: "14px",
//                   padding: "1.25rem 1.5rem", display: "flex", alignItems: "center",
//                   gap: "1rem", boxShadow: "0 2px 8px rgba(0,0,0,0.04)"
//                 }}>
//                   <div style={{ background: m.iconBg, borderRadius: "12px", padding: "0.75rem", display: "flex", flexShrink: 0, border: `1px solid ${m.border}` }}>
//                     <Icon size={24} color={m.color} strokeWidth={2} />
//                   </div>
//                   <div>
//                     <div style={{ fontWeight: "700", fontSize: "1rem", color: m.color }}>{badge.badge_name}</div>
//                     <div style={{ fontSize: "0.82rem", color: "#6b7280", margin: "2px 0" }}>{badge.description}</div>
//                     <div style={{ display: "inline-flex", alignItems: "center", gap: "4px", marginTop: "6px", background: "#fff", border: `1px solid ${m.border}`, borderRadius: "999px", padding: "2px 10px", fontSize: "0.78rem", fontWeight: "600", color: m.color }}>
//                       <CalendarDays size={11} color={m.color} />
//                       {badge.criteria_events} events required
//                     </div>
//                   </div>
//                 </div>
//               );
//             })}
//           </div>
//         </div>
//       )}

//       {/* Top Volunteers */}
//       <div style={cardStyle}>
//         <div style={cardHeader}>
//           <Trophy size={18} color="#1a56db" />
//           <div>
//             <h3 style={cardTitle}>Top Volunteers</h3>
//             <p style={cardSub}>Most present attendance</p>
//           </div>
//         </div>
//         <table style={{ width: "100%", borderCollapse: "collapse", marginTop: "1rem" }}>
//           <thead>
//             <tr style={{ background: "#ebf3ff" }}>
//               <th style={thStyle}>Rank</th>
//               <th style={thStyle}>Name</th>
//               <th style={thStyle}>Events Attended</th>
//             </tr>
//           </thead>
//           <tbody>
//             {stats.top_volunteers.map((v, i) => (
//               <tr key={v.volunteer_id} style={{ borderBottom: "1px solid #dbeafe" }}>
//                 <td style={tdStyle}>
//                   <span style={{
//                     background: i === 0 ? "#fef3c7" : i === 1 ? "#f3f4f6" : "#fff7ed",
//                     color: i === 0 ? "#d97706" : i === 1 ? "#6b7280" : "#ea580c",
//                     fontWeight: "700", padding: "2px 10px", borderRadius: "999px", fontSize: "0.85rem"
//                   }}>#{i + 1}</span>
//                 </td>
//                 <td style={tdStyle}>{v.name}</td>
//                 <td style={tdStyle}>
//                   <span style={{ background: "#ebf3ff", color: "#1a56db", padding: "2px 10px", borderRadius: "999px", fontSize: "0.85rem", fontWeight: "600" }}>
//                     {v.present_count} events
//                   </span>
//                 </td>
//               </tr>
//             ))}
//           </tbody>
//         </table>
//       </div>
//     </div>
//   );
// }

// // ── Helper Components ──

// function StatusBadge({ status }) {
//   const map = {
//     present: { bg: "#dcfce7", color: "#16a34a", icon: <CheckCircle size={13} />, label: "Present" },
//     absent:  { bg: "#fee2e2", color: "#dc2626", icon: <XCircle size={13} />,    label: "Absent"  },
//     pending: { bg: "#fef9c3", color: "#ca8a04", icon: <Clock size={13} />,       label: "Pending" },
//   };
//   const s = map[status] || map.pending;
//   return (
//     <span style={{ display: "inline-flex", alignItems: "center", gap: "4px", background: s.bg, color: s.color, padding: "3px 10px", borderRadius: "999px", fontSize: "0.8rem", fontWeight: "600" }}>
//       {s.icon} {s.label}
//     </span>
//   );
// }

// function ScoreCard({ label, value, Icon, color }) {
//   return (
//     <div style={{ flex: 1, minWidth: "180px", background: "#fff", border: "1px solid #dbeafe", borderRadius: "12px", padding: "1.5rem", display: "flex", alignItems: "center", gap: "1rem", boxShadow: "0 2px 8px rgba(26,86,219,0.07)" }}>
//       <div style={{ background: `${color}18`, borderRadius: "10px", padding: "0.75rem", display: "flex" }}>
//         <Icon size={24} color={color} />
//       </div>
//       <div>
//         <div style={{ fontSize: "1.8rem", fontWeight: "700", color: color, lineHeight: 1 }}>{value}</div>
//         <div style={{ fontSize: "0.85rem", color: "#6b7280", marginTop: "4px" }}>{label}</div>
//       </div>
//     </div>
//   );
// }

// // ── Styles ──
// const cardStyle = { flex: 1, minWidth: "300px", background: "#fff", border: "1px solid #dbeafe", borderRadius: "12px", padding: "1.5rem", boxShadow: "0 2px 8px rgba(26,86,219,0.07)" };
// const cardHeader = { display: "flex", alignItems: "flex-start", gap: "0.75rem", marginBottom: "0.5rem" };
// const cardTitle = { margin: "0 0 2px", fontSize: "1rem", fontWeight: "600" };
// const cardSub = { margin: 0, fontSize: "0.82rem", color: "#6b7280" };
// const thStyle = { padding: "0.75rem 1rem", textAlign: "left", fontWeight: "600", color: "#1e3a5f", fontSize: "0.9rem" };
// const tdStyle = { padding: "0.75rem 1rem", color: "#374151", fontSize: "0.9rem" };
// const actionBtn = { display: "inline-flex", alignItems: "center", gap: "5px", padding: "5px 12px", borderRadius: "8px", fontSize: "0.82rem", fontWeight: "600", transition: "opacity 0.2s" };


// ========================================



'use client';
import { useEffect, useState } from "react";
import axios from "axios";
import {
  Users, CalendarDays, ClipboardCheck, Trophy,
  TrendingUp, Award, Star, Gem, CheckCircle, XCircle, Clock
} from "lucide-react";
import {
  PieChart, Pie, Cell, Tooltip,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer
} from "recharts";

const COLORS = ["#1a56db", "#76a9fa", "#a4cafe", "#c3ddfd", "#e1effe"];
const GENDER_COLORS = ["#6366f1", "#f472b6", "#a78bfa", "#94a3b8"];
const SKILL_COLOR = "#1a56db";
const ADMIN_ID = 2;

export default function AttendanceDashboard() {
  const [stats, setStats] = useState(null);
  const [badges, setBadges] = useState([]);
  const [loading, setLoading] = useState(true);

  const [events, setEvents] = useState([]);
  const [selectedEventId, setSelectedEventId] = useState("");
  const [volunteers, setVolunteers] = useState([]);
  const [volunteersLoading, setVolunteersLoading] = useState(false);
  const [savingId, setSavingId] = useState(null);
  const [toast, setToast] = useState(null);
  const COLORS = [
  "#6693f3",
  "#7ea6f5",
  "#5b84e8",
  "#9bbcff",
  "#4e6db0"];
  const GENDER_COLORS = [
  "#6693f3",
  "#7ea6f5",
  "#9bbcff",
  "#4e6db0"];
  const SKILL_COLOR = "#5b84e8";

  useEffect(() => {
    Promise.all([
      axios.get("http://localhost:5000/api/dashboard/stats"),
      axios.get("http://localhost:5000/api/dashboard/badges"),
      axios.get("http://localhost:5000/api/events/list"),
    ]).then(([statsRes, badgesRes, eventsRes]) => {
      setStats(statsRes.data);
      setBadges(badgesRes.data);
      setEvents(eventsRes.data);
      setLoading(false);
    }).catch(err => {
      console.error(err);
      setLoading(false);
    });
  }, []);

  useEffect(() => {
    if (!selectedEventId) { setVolunteers([]); return; }
    setVolunteersLoading(true);
    axios.get(`http://localhost:5000/api/attendance/event/${selectedEventId}/volunteers`)
      .then(res => { setVolunteers(res.data); setVolunteersLoading(false); })
      .catch(err => { console.error(err); setVolunteersLoading(false); });
  }, [selectedEventId]);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleMark = async (application_id, volunteer_id, status) => {
    setSavingId(application_id);
    try {
      await axios.post("http://localhost:5000/api/attendance/mark", {
        application_id,
        status,
        marked_by: ADMIN_ID,
        remarks: ""
      });

      setVolunteers(prev =>
        prev.map(v =>
          v.application_id === application_id
            ? { ...v, attendance_status: status }
            : v
        )
      );

      const statsRes = await axios.get("http://localhost:5000/api/dashboard/stats");
      setStats(statsRes.data);
      showToast(`Marked ${status} successfully`);
    } catch (err) {
      console.error(err);
      showToast("Failed to mark attendance", "error");
    }
    setSavingId(null);
  };

  if (loading) return (
    <div style={{ padding: "3rem", textAlign: "center", color: "#1a56db" }}>Loading...</div>
  );

  if (!stats) return (
    <div style={{ padding: "3rem", textAlign: "center", color: "#ef4444" }}>Failed to load stats.</div>
  );

  return (
    <div style={{ padding: "2rem", fontFamily: "Segoe UI, sans-serif", color: "#1e3a5f", background: "#f0f4ff", minHeight: "100vh" }}>

      {toast && (
        <div style={{
          position: "fixed", top: "1.5rem", right: "1.5rem", zIndex: 9999,
          background: toast.type === "error" ? "#fee2e2" : "#dcfce7",
          color: toast.type === "error" ? "#dc2626" : "#16a34a",
          border: `1px solid ${toast.type === "error" ? "#fca5a5" : "#86efac"}`,
          borderRadius: "10px", padding: "0.75rem 1.25rem",
          fontWeight: "600", fontSize: "0.9rem",
          boxShadow: "0 4px 12px rgba(0,0,0,0.1)"
        }}>
          {toast.msg}
        </div>
      )}

      <div style={{ marginBottom: "2rem" }}>
        <h2 style={{ fontSize: "1.5rem", fontWeight: "700", margin: 0 }}>Attendance Overview</h2>
        <p style={{ color: "#6b7280", margin: "4px 0 0", fontSize: "0.9rem" }}>Track volunteer attendance and participation</p>
      </div>

      <div style={{ display: "flex", gap: "1.5rem", marginBottom: "2rem", flexWrap: "wrap" }}>
        <ScoreCard label="Total Volunteers" value={stats.total_volunteers} Icon={Users} color="#1a56db" />
        <ScoreCard label="Total Events" value={stats.total_events} Icon={CalendarDays} color="#0e9f6e" />
        <ScoreCard label="Total Attendance" value={stats.total_attendance} Icon={ClipboardCheck} color="#7e3af2" />
      </div>

      {/* Mark Attendance */}
      <div style={{ ...cardStyle, marginBottom: "2rem" }}>
        <div style={cardHeader}>
          <ClipboardCheck size={18} color="#1a56db" />
          <div>
            <h3 style={cardTitle}>Mark Attendance</h3>
            <p style={cardSub}>Select an event to mark volunteer attendance</p>
          </div>
        </div>
        <select
          value={selectedEventId}
          onChange={e => setSelectedEventId(e.target.value)}
          style={{
            marginTop: "1rem", width: "100%", maxWidth: "400px",
            padding: "0.6rem 1rem", borderRadius: "8px",
            border: "1.5px solid #bfdbfe", fontSize: "0.9rem",
            color: "#1e3a5f", background: "#fff", cursor: "pointer", outline: "none"
          }}
        >
          <option value="">-- Select an Event --</option>
          {events.map(e => (
            <option key={e.event_id} value={e.event_id}>
              {e.title} ({e.event_date})
            </option>
          ))}
        </select>

        {selectedEventId && (
          <div style={{ marginTop: "1.25rem" }}>
            {volunteersLoading ? (
              <p style={{ color: "#6b7280", fontSize: "0.9rem" }}>Loading volunteers...</p>
            ) : volunteers.length === 0 ? (
              <p style={{ color: "#6b7280", fontSize: "0.9rem" }}>No approved volunteers for this event.</p>
            ) : (
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ background: "#ebf3ff" }}>
                    <th style={thStyle}>Sn</th>
                    <th style={thStyle}>Volunteer Name</th>
                    <th style={thStyle}>Status</th>
                    <th style={thStyle}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {volunteers.map((v, i) => (
                    <tr key={v.application_id} style={{ borderBottom: "1px solid #dbeafe" }}>
                      <td style={tdStyle}>{i + 1}</td>
                      <td style={tdStyle}>{v.volunteer_name}</td>
                      <td style={tdStyle}><StatusBadge status={v.attendance_status} /></td>
                      <td style={tdStyle}>
                        <div style={{ display: "flex", gap: "0.5rem" }}>
                          <button
                            disabled={savingId === v.application_id || v.attendance_status === "present"}
                            onClick={() => handleMark(v.application_id, v.volunteer_id, "present")}
                            style={{ ...actionBtn, background: v.attendance_status === "present" ? "#dcfce7" : "#f0fdf4", color: "#16a34a", border: "1.5px solid #86efac", opacity: savingId === v.application_id ? 0.6 : 1, cursor: v.attendance_status === "present" ? "default" : "pointer" }}
                          >
                            <CheckCircle size={14} /> Present
                          </button>
                          <button
                            disabled={savingId === v.application_id || v.attendance_status === "absent"}
                            onClick={() => handleMark(v.application_id, v.volunteer_id, "absent")}
                            style={{ ...actionBtn, background: v.attendance_status === "absent" ? "#fee2e2" : "#fff5f5", color: "#dc2626", border: "1.5px solid #fca5a5", opacity: savingId === v.application_id ? 0.6 : 1, cursor: v.attendance_status === "absent" ? "default" : "pointer" }}
                          >
                            <XCircle size={14} /> Absent
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </div>

      {/* Charts Row 1 — existing charts */}
      <div style={{ display: "flex", gap: "1.5rem", flexWrap: "wrap", marginBottom: "2rem" }}>
        <div style={cardStyle}>
          <div style={cardHeader}>
            <TrendingUp size={18} color="#1a56db" />
            <div>
              <h3 style={cardTitle}>Event Status Distribution</h3>
              <p style={cardSub}>Overview of event statuses</p>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie data={stats.event_status_distribution} dataKey="count" nameKey="status"
                cx="50%" cy="50%" innerRadius={60} outerRadius={100}
                label={({ name, value }) => `${name}: ${value}`}>
                {stats.event_status_distribution.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div style={{ ...cardStyle, flex: 2 }}>
          <div style={cardHeader}>
            <TrendingUp size={18} color="#1a56db" />
            <div>
              <h3 style={cardTitle}>Monthly Volunteer Participation</h3>
              <p style={cardSub}>Number of volunteers per month</p>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={stats.monthly_participation}>
              <CartesianGrid strokeDasharray="3 3" stroke="#eef4ff" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip formatter={(value) => [`${value}`, "volunteers"]} />
              <Bar dataKey="volunteers"  fill="#6693f3" 
  radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/*  Charts Row 2 — Skills + Gender */}
      <div style={{ display: "flex", gap: "1.5rem", flexWrap: "wrap", marginBottom: "2rem" }}>

        {/* Skills Distribution — horizontal bar chart */}
        <div style={{ ...cardStyle, flex: 2 }}>
          <div style={cardHeader}>
            <Users size={18} color="#1a56db" />
            <div>
              <h3 style={cardTitle}>Top Skills Among Volunteers</h3>
              <p style={cardSub}>Most common skills in your volunteer pool</p>
            </div>
          </div>
          {stats.skills_distribution && stats.skills_distribution.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart
                data={stats.skills_distribution}
                layout="vertical"
                margin={{ left: 20, right: 20 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#eef4ff" horizontal={false} />
                <XAxis type="number" allowDecimals={false} />
                <YAxis type="category" dataKey="skill" width={110} tick={{ fontSize: 12 }} />
                <Tooltip formatter={(value) => [`${value} volunteers`, "Count"]} />
                <Bar dataKey="count" fill={SKILL_COLOR} radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p style={{ color: "#6b7280", fontSize: "0.9rem", marginTop: "1rem" }}>No skills data available.</p>
          )}
        </div>

        {/* Gender Distribution — donut chart */}
        <div style={cardStyle}>
          <div style={cardHeader}>
            <Users size={18} color="#6366f1" />
            <div>
              <h3 style={cardTitle}>Volunteer Gender Distribution</h3>
              <p style={cardSub}>Breakdown of volunteers by gender</p>
            </div>
          </div>
          {stats.gender_distribution && stats.gender_distribution.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie
                    data={stats.gender_distribution}
                    dataKey="count"
                    nameKey="gender"
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={90}
                    label={({ name, value }) => `${name}: ${value}`}
                  >
                    {stats.gender_distribution.map((_, i) => (
                      <Cell key={i} fill={GENDER_COLORS[i % GENDER_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{
                      background: "#ffffff",
                      border: "1px solid #e3edff",
                      borderRadius: "8px"
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              {/* Legend */}
              <div style={{ display: "flex", justifyContent: "center", gap: "1rem", flexWrap: "wrap", marginTop: "0.5rem" }}>
                {stats.gender_distribution.map((item, i) => (
                  <div key={i} style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "0.82rem", color: "#374151" }}>
                    <div style={{ width: 10, height: 10, borderRadius: "50%", background: GENDER_COLORS[i % GENDER_COLORS.length] }} />
                    {item.gender}
                  </div>
                ))}
              </div>
            </>
          ) : (
            <p style={{ color: "#6b7280", fontSize: "0.9rem", marginTop: "1rem" }}>No gender data available.</p>
          )}
        </div>
      </div>

      {/* Badge Criteria */}
      {badges.length > 0 && (
        <div style={{ ...cardStyle, marginBottom: "1.5rem" }}>
          <div style={cardHeader}>
            <Award size={18} color="#1a56db" />
            <div>
              <h3 style={cardTitle}>Badge Criteria</h3>
              <p style={cardSub}>Badges awarded based on events attended</p>
            </div>
          </div>
          <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap", marginTop: "1rem" }}>
            {badges.map((badge, i) => {
              const meta = [
                { Icon: Award, color: "#cf875a", bg: "#fdf6ee", border: "#d7974f", iconBg: "#fffae6" },
                { Icon: Star,  color: "#1a56db", bg: "#eff6ff", border: "#93c5fd", iconBg: "#dbeafe" },
                { Icon: Gem,   color: "#b45309", bg: "#fffbeb", border: "#f7b100", iconBg: "#fef3c7" },
              ];
              const m = meta[i] || { Icon: Trophy, color: "#1a56db", bg: "#ebf3ff", border: "#bfdbfe", iconBg: "#dbeafe" };
              const { Icon } = m;
              return (
                <div key={i} style={{ flex: 1, minWidth: "200px", background: m.bg, border: `1.5px solid ${m.border}`, borderRadius: "14px", padding: "1.25rem 1.5rem", display: "flex", alignItems: "center", gap: "1rem", boxShadow: "0 2px 8px rgba(0,0,0,0.04)" }}>
                  <div style={{ background: m.iconBg, borderRadius: "12px", padding: "0.75rem", display: "flex", flexShrink: 0, border: `1px solid ${m.border}` }}>
                    <Icon size={24} color={m.color} strokeWidth={2} />
                  </div>
                  <div>
                    <div style={{ fontWeight: "700", fontSize: "1rem", color: m.color }}>{badge.badge_name}</div>
                    <div style={{ fontSize: "0.82rem", color: "#6b7280", margin: "2px 0" }}>{badge.description}</div>
                    <div style={{ display: "inline-flex", alignItems: "center", gap: "4px", marginTop: "6px", background: "#fff", border: `1px solid ${m.border}`, borderRadius: "999px", padding: "2px 10px", fontSize: "0.78rem", fontWeight: "600", color: m.color }}>
                      <CalendarDays size={11} color={m.color} />
                      {badge.criteria_events} events required
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Top Volunteers */}
      <div style={cardStyle}>
        <div style={cardHeader}>
          <Trophy size={18} color="#1a56db" />
          <div>
            <h3 style={cardTitle}>Top Volunteers</h3>
            <p style={cardSub}>Most present attendance</p>
          </div>
        </div>
        <table style={{ width: "100%", borderCollapse: "collapse", marginTop: "1rem" }}>
          <thead>
            <tr style={{ background: "#ebf3ff" }}>
              <th style={thStyle}>Rank</th>
              <th style={thStyle}>Name</th>
              <th style={thStyle}>Events Attended</th>
            </tr>
          </thead>
          <tbody>
            {stats.top_volunteers.map((v, i) => (
              <tr key={v.volunteer_id} style={{ borderBottom: "1px solid #dbeafe" }}>
                <td style={tdStyle}>
                  <span style={{ background: i === 0 ? "#fef3c7" : i === 1 ? "#f3f4f6" : "#fff7ed", color: i === 0 ? "#d97706" : i === 1 ? "#6b7280" : "#ea580c", fontWeight: "700", padding: "2px 10px", borderRadius: "999px", fontSize: "0.85rem" }}>
                    #{i + 1}
                  </span>
                </td>
                <td style={tdStyle}>{v.name}</td>
                <td style={tdStyle}>
                  <span style={{ background: "#ebf3ff", color: "#1a56db", padding: "2px 10px", borderRadius: "999px", fontSize: "0.85rem", fontWeight: "600" }}>
                    {v.present_count} events
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function StatusBadge({ status }) {
  const map = {
    present: { bg: "#dcfce7", color: "#16a34a", icon: <CheckCircle size={13} />, label: "Present" },
    absent:  { bg: "#fee2e2", color: "#dc2626", icon: <XCircle size={13} />,    label: "Absent"  },
    pending: { bg: "#fef9c3", color: "#ca8a04", icon: <Clock size={13} />,       label: "Pending" },
  };
  const s = map[status] || map.pending;
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: "4px", background: s.bg, color: s.color, padding: "3px 10px", borderRadius: "999px", fontSize: "0.8rem", fontWeight: "600" }}>
      {s.icon} {s.label}
    </span>
  );
}

function ScoreCard({ label, value, Icon, color }) {
  return (
    <div style={{ flex: 1, minWidth: "180px", background: "#fff", border: "1px solid #dbeafe", borderRadius: "12px", padding: "1.5rem", display: "flex", alignItems: "center", gap: "1rem", boxShadow: "0 2px 8px rgba(26,86,219,0.07)" }}>
      <div style={{ background: `${color}18`, borderRadius: "10px", padding: "0.75rem", display: "flex" }}>
        <Icon size={24} color={color} />
      </div>
      <div>
        <div style={{ fontSize: "1.8rem", fontWeight: "700", color: color, lineHeight: 1 }}>{value}</div>
        <div style={{ fontSize: "0.85rem", color: "#6b7280", marginTop: "4px" }}>{label}</div>
      </div>
    </div>
  );
}

const cardStyle = { flex: 1, minWidth: "300px", background: "#fff", border: "1px solid #dbeafe", borderRadius: "12px", padding: "1.5rem", boxShadow: "0 2px 8px rgba(26,86,219,0.07)" };
const cardHeader = { display: "flex", alignItems: "flex-start", gap: "0.75rem", marginBottom: "0.5rem" };
const cardTitle = { margin: "0 0 2px", fontSize: "1rem", fontWeight: "600" };
const cardSub = { margin: 0, fontSize: "0.82rem", color: "#6b7280" };
const thStyle = { padding: "0.75rem 1rem", textAlign: "left", fontWeight: "600", color: "#1e3a5f", fontSize: "0.9rem" };
const tdStyle = { padding: "0.75rem 1rem", color: "#374151", fontSize: "0.9rem" };
const actionBtn = { display: "inline-flex", alignItems: "center", gap: "5px", padding: "5px 12px", borderRadius: "8px", fontSize: "0.82rem", fontWeight: "600", transition: "opacity 0.2s" };