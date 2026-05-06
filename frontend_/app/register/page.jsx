

// "use client";
// import { useState } from "react";

// export default function RegisterPage() {
//   const [availability, setAvailability] = useState("");
//   const [skills, setSkills] = useState("");
//   const [interests, setInterests] = useState("");
//   const [fullname, setFullname] = useState("");
//   const [email, setEmail] = useState("");
//   const [phone, setPhone] = useState("");
//   const [password, setPassword] = useState("");
//   const [confirmPassword, setConfirmPassword] = useState("");
//   const [profile, setProfile] = useState(null);
//   const [gender, setGender] = useState("");

//   const handleSubmit = async (e) => {
//     e.preventDefault();

//     const emailRegex = /^[A-Za-z0-9]+@[A-Za-z0-9]+\.[A-Za-z]{2,}$/;
//     const phoneRegex = /^(97|98)[0-9]{8}$/;

//     if (!emailRegex.test(email)) return alert("Invalid email format");
//     if (!phoneRegex.test(phone)) return alert("Invalid phone number");
//     if (password.length <= 4) return alert("Password too short");
//     if (password !== confirmPassword) return alert("Passwords do not match");
//     if (!gender) return alert("Please select your gender");
//     if (!profile) return alert("Profile picture required");

//     const formData = new FormData();
//     formData.append("name", fullname);
//     formData.append("email", email);
//     formData.append("phone", phone);
//     formData.append("password", password);
//     formData.append("skills", skills);
//     formData.append("interests", interests);
//     formData.append("availability", availability);
//     formData.append("gender", gender);
//     formData.append("profile", profile);

//     try {
//       const res = await fetch("http://127.0.0.1:5000/auth/register", {
//         method: "POST",
//         body: formData,
//       });

//       const txt = await res.text();
//       let data = {};
//       try {
//         data = JSON.parse(txt);
//       } catch {
//         data.message = txt;
//       }

//       if (res.ok) {
//         localStorage.clear();

//         if (data.access_token) {
//           localStorage.setItem("token", data.access_token);
//           localStorage.setItem("user", JSON.stringify(data.user));
//           console.log("Registration successful! Token stored.");
//           console.log("New user ID:", data.user.id);
//         }

//         alert("Registration successful!");
//         window.location.href = "/login";
//       } else {
//         alert(data.message);
//       }
//     } catch (err) {
//       console.error("Registration error:", err);
//       alert("Network error");
//     }
//   };

//   return (
//     <div className="page-wrapper">
//       <div className="container">
//         <h2>Join Volunexus</h2>
//         <p style={{ textAlign: "center", color: "#555" }}>
//           Create your account and start making a difference
//         </p>

//         <form onSubmit={handleSubmit} encType="multipart/form-data">
//           <div className="row">
//             <input
//               type="text"
//               placeholder="Full Name"
//               required
//               value={fullname}
//               onChange={(e) => setFullname(e.target.value)}
//             />
//             <input
//               type="email"
//               placeholder="Email Address"
//               required
//               value={email}
//               onChange={(e) => setEmail(e.target.value)}
//             />
//           </div>

//           <div className="row">
//             <input
//               type="password"
//               placeholder="Password"
//               required
//               value={password}
//               onChange={(e) => setPassword(e.target.value)}
//             />
//             <input
//               type="password"
//               placeholder="Confirm Password"
//               required
//               value={confirmPassword}
//               onChange={(e) => setConfirmPassword(e.target.value)}
//             />
//           </div>

//           <input
//             type="text"
//             placeholder="Phone Number"
//             required
//             value={phone}
//             onChange={(e) => setPhone(e.target.value)}
//           />

//           <textarea
//             placeholder="Skills (e.g. Teamwork, Leadership, First Aid)"
//             required
//             value={skills}
//             onChange={(e) => setSkills(e.target.value)}
//           />

//           <textarea
//             placeholder="Interests (e.g. Education, Healthcare, Environment)"
//             required
//             value={interests}
//             onChange={(e) => setInterests(e.target.value)}
//           />

//           <input
//             type="text"
//             placeholder="Availability (weekdays or weekends)"
//             required
//             value={availability}
//             onChange={(e) => setAvailability(e.target.value)}
//           />

//           {/* Gender Selection */}
//           <div className="gender-group">
//             <label className="gender-label">Gender</label>
//             <div className="gender-options">
//               {[
//                 { label: "Male", value: "male" },
//                 { label: "Female", value: "female" },
//                 { label: "Other", value: "other" },
//               ].map((option) => (
//                 <div
//                   key={option.value}
//                   className={`gender-option ${gender === option.value ? "selected" : ""}`}
//                   onClick={() => setGender(option.value)}
//                 >
//                   <span className="gender-radio">
//                     {gender === option.value && <span className="gender-dot" />}
//                   </span>
//                   <span>{option.label}</span>
//                 </div>
//               ))}
//             </div>
//           </div>

//           <label>Upload Profile Photo:</label>
//           <input
//             type="file"
//             accept="image/*"
//             required
//             onChange={(e) => setProfile(e.target.files?.[0] || null)}
//           />

//           <button type="submit">Create Account</button>

//           <small>
//             Already have an account? <a href="/login">Sign in here</a>
//           </small>
//         </form>
//       </div>
//     </div>
//   );
// }


"use client";
import { useState, useEffect } from "react";
import "../css/style.css";

export default function RegisterPage() {
  const [availability, setAvailability] = useState("");
  const [skills, setSkills] = useState("");
  const [interests, setInterests] = useState("");
  const [fullname, setFullname] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [profile, setProfile] = useState(null);
  const [gender, setGender] = useState("");
  const [particles, setParticles] = useState([]);

  useEffect(() => {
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
    const emailRegex = /^[A-Za-z0-9]+@[A-Za-z0-9]+\.[A-Za-z]{2,}$/;
    const phoneRegex = /^(97|98)[0-9]{8}$/;
    if (!emailRegex.test(email)) return alert("Invalid email format");
    if (!phoneRegex.test(phone)) return alert("Invalid phone number");
    if (password.length <= 4) return alert("Password too short");
    if (password !== confirmPassword) return alert("Passwords do not match");
    if (!gender) return alert("Please select your gender");
    if (!profile) return alert("Profile picture required");

    const formData = new FormData();
    formData.append("name", fullname);
    formData.append("email", email);
    formData.append("phone", phone);
    formData.append("password", password);
    formData.append("skills", skills);
    formData.append("interests", interests);
    formData.append("availability", availability);
    formData.append("gender", gender);
    formData.append("profile", profile);

    try {
      const res = await fetch("http://127.0.0.1:5000/auth/register", { method: "POST", body: formData });
      const txt = await res.text();
      let data = {};
      try { data = JSON.parse(txt); } catch { data.message = txt; }
      if (res.ok) {
        localStorage.clear();
        if (data.access_token) {
          localStorage.setItem("token", data.access_token);
          localStorage.setItem("user", JSON.stringify(data.user));
        }
        alert("Registration successful!");
        window.location.href = "/login";
      } else {
        alert(data.message);
      }
    } catch (err) {
      alert("Network error");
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

      <div className="container wide">
        <h2>Join Volunexus</h2>
        <p className="page-subtitle">Create your account and start making a difference</p>

        <form onSubmit={handleSubmit} encType="multipart/form-data">
          <div className="row">
            <input type="text" placeholder="Full Name" required value={fullname} onChange={e => setFullname(e.target.value)} />
            <input type="email" placeholder="Email Address" required value={email} onChange={e => setEmail(e.target.value)} />
          </div>

          <div className="row">
            <input type="password" placeholder="Password" required value={password} onChange={e => setPassword(e.target.value)} />
            <input type="password" placeholder="Confirm Password" required value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} />
          </div>

          <input type="text" placeholder="Phone Number" required value={phone} onChange={e => setPhone(e.target.value)} />

          <textarea placeholder="Skills (e.g. Teamwork, Leadership, First Aid)" required value={skills} onChange={e => setSkills(e.target.value)} />

          <textarea placeholder="Interests (e.g. Education, Healthcare, Environment)" required value={interests} onChange={e => setInterests(e.target.value)} />

          <input type="text" placeholder="Availability (weekdays or weekends)" required value={availability} onChange={e => setAvailability(e.target.value)} />

          <div className="gender-group">
            <label className="gender-label">Gender</label>
            <div className="gender-options">
              {[{label:'Male',value:'male'},{label:'Female',value:'female'},{label:'Other',value:'other'}].map(opt => (
                <div key={opt.value} className={`gender-option ${gender === opt.value ? 'selected' : ''}`} onClick={() => setGender(opt.value)}>
                  <span className="gender-radio">
                    {gender === opt.value && <span className="gender-dot" />}
                  </span>
                  <span>{opt.label}</span>
                </div>
              ))}
            </div>
          </div>

          <div>
            <label className="field-label">Profile Photo</label>
            <input type="file" accept="image/*" required onChange={e => setProfile(e.target.files?.[0] || null)} />
          </div>

          <button type="submit">Create Account</button>

          <small>
            Already have an account? <a href="/login">Sign in here</a>
          </small>
        </form>
      </div>
    </div>
  );
}