
// "use client";
// import { useState, useEffect } from "react";
// import { useRouter } from "next/navigation";
// import { loginUser } from "../services/api";

// export default function LoginPage() {
//   const router = useRouter();
//   const [email, setEmail] = useState("");
//   const [password, setPassword] = useState("");

//   // CLEAR OLD AUTH DATA WHEN LOGIN PAGE LOADS
//   useEffect(() => {
//     localStorage.removeItem("token");
//     localStorage.removeItem("access_token");
//     localStorage.removeItem("user");
//     console.log(" Cleared old authentication data");
//   }, []);

//   const handleSubmit = async (e) => {
//     e.preventDefault();

//     try {
//       console.log(" Attempting login...");
      
      
//       localStorage.clear();
      
//       const data = await loginUser(email, password);
//       console.log("Login success:", data);
      
//       // Check if token was stored
//       const storedToken = localStorage.getItem("access_token") || localStorage.getItem("token");
//       console.log("Token in localStorage after login:", storedToken ? "Present" : "Missing");
      
//       if (!storedToken) {
//         console.error("Warning: Token was not saved to localStorage!");
//         alert("Authentication error. Please try again.");
//         return;
//       }

//       // Decode and log user info
//       try {
//         const payload = JSON.parse(atob(storedToken.split('.')[1]));
//         console.log(" Logged in as user ID:", payload.sub);
//         console.log(" Role:", payload.role);
//       } catch (e) {
//         console.error("Failed to decode token:", e);
//       }

      
//       router.push("/dashboard");
//     } catch (err) {
//       console.error(" Login error:", err);
//       alert(err.message);
//     }
//   };

//   return (
//     <div className="page-wrapper">
//       <div className="container">
//         <h2>Welcome Back</h2>
//         <p style={{ textAlign: "center", color: "#555" }}>
//           Sign in to continue making a difference
//         </p>

//         <form onSubmit={handleSubmit}>
//           <input
//             type="email"
//             placeholder="Email Address"
//             required
//             value={email}
//             onChange={(e) => setEmail(e.target.value)}
//           />

//           <input
//             type="password"
//             placeholder="Password"
//             required
//             value={password}
//             onChange={(e) => setPassword(e.target.value)}
//           />

//           <button type="submit">Sign In</button>

//           <small>
//             Don't have an account? <a href="/register">Register here</a>
//           </small>
//         </form>
//       </div>
//     </div>
//   );
// }





// ===================================

"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { loginUser } from "../services/api";
import "../css/style.css";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [particles, setParticles] = useState([]);

  useEffect(() => {
    localStorage.removeItem("token");
    localStorage.removeItem("access_token");
    localStorage.removeItem("user");

    const generated = [...Array(22)].map((_, i) => ({
      id: i,
      left: Math.random() * 100,
      top: Math.random() * 100,
      size: 3 + Math.random() * 4,
      delay: Math.random() * 8,
      duration: 6 + Math.random() * 8,
    }));
    setParticles(generated);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      localStorage.clear();
      const data = await loginUser(email, password);
      const storedToken = localStorage.getItem("access_token") || localStorage.getItem("token");
      if (!storedToken) { alert("Authentication error. Please try again."); return; }
      router.push("/dashboard");
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div className="page-wrapper">
      {particles.map(p => (
        <div key={p.id} className="particle" style={{
          left: `${p.left}%`,
          top: `${p.top}%`,
          width: `${p.size}px`,
          height: `${p.size}px`,
          animationDuration: `${p.duration}s`,
          animationDelay: `${p.delay}s`,
        }} />
      ))}

      <div className="container" style={{ maxWidth: '420px', margin: '0 auto' }}>
        <h2>Welcome Back</h2>
        <p className="page-subtitle">Sign in to continue making a difference</p>

        <form onSubmit={handleSubmit}>
          <input
            type="email"
            placeholder="Email Address"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <input
            type="password"
            placeholder="Password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <button type="submit">Sign In</button>
          <small>
            Don't have an account? <a href="/register">Register here</a>
          </small>
        </form>
      </div>
    </div>
  );
}