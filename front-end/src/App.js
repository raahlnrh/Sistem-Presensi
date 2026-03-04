import React, { useState, useEffect } from "react";
import "./App.css";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import Stats from "./components/Stats";
import About from "./components/About";
import VisionMission from "./components/VisionMission";
import Programs from "./components/Programs";
import Facilities from "./components/Facilities";
import Achievements from "./components/Achievements";
import Extracurricular from "./components/Extracurricular";
import Gallery from "./components/Gallery";
import Contact from "./components/Contact";
import Footer from "./components/Footer";
import LoginPage from "./components/LoginPage";
import AdminApp from "./admin/AdminApp";

function App() {
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(() => {
    const auth = localStorage.getItem("authData");
    if (auth) return "admin";
    return localStorage.getItem("currentPage") || "home";
  });

  useEffect(() => {
    localStorage.setItem("currentPage", page);
  }, [page]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(false);

      if (page === "home") {
        const hash = window.location.hash;
        if (hash) {
          setTimeout(() => {
            const el = document.querySelector(hash);
            if (el) el.scrollIntoView({ behavior: "smooth" });
          }, 100);
        }
      }
    }, 1800);

    return () => clearTimeout(timer);
  }, [page]);

  // ================= LOADING SCREEN =================
  if (loading) {
    return (
      <div
        className="fixed inset-0 flex flex-col items-center justify-center z-50"
        style={{
          background:
            "linear-gradient(135deg, #0f172a, #1e3a8a, #1d4ed8)",
        }}
      >
        <div className="flex flex-col items-center gap-6">
          <div className="relative w-24 h-24">
            <div className="absolute inset-0 border-4 border-white/20 rounded-full" />
            <div className="absolute inset-0 border-4 border-t-white border-r-transparent border-b-transparent border-l-transparent rounded-full animate-spin" />
            <div className="absolute inset-3 border-4 border-white/10 rounded-full" />
            <div
              className="absolute inset-3 border-4 border-b-sky-300 border-t-transparent border-r-transparent border-l-transparent rounded-full animate-spin"
              style={{
                animationDirection: "reverse",
                animationDuration: "0.8s",
              }}
            />
            <div className="absolute inset-6 bg-white rounded-full flex items-center justify-center">
              <span className="text-blue-700 font-extrabold text-xs">
                SMAN
              </span>
            </div>
          </div>

          <div className="text-center">
            <h2 className="text-white font-bold text-2xl tracking-widest">
              SMAN 1 PAYANGAN
            </h2>
            <p className="text-sky-200 text-sm mt-1 tracking-wider">
              Jember · Jawa Timur
            </p>
          </div>

          <div className="flex gap-2 mt-2">
            {[0, 1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="w-2 h-2 bg-white rounded-full animate-bounce"
                style={{ animationDelay: `${i * 0.12}s` }}
              />
            ))}
          </div>
        </div>
      </div>
    );
  }

  // ================= ADMIN =================
  if (page === "admin") {
    const authData = localStorage.getItem("authData");

    if (!authData) {
      return (
        <LoginPage
          onBack={() => setPage("home")}
          onSuccess={() => setPage("admin")}
        />
      );
    }

    return (
      <AdminApp
        onLogout={() => {
          localStorage.removeItem("authData");
          localStorage.removeItem("currentPage");
          setPage("login");
        }}
      />
    );
  }

  // ================= LOGIN =================
  if (page === "login") {
    return (
      <LoginPage
        onBack={() => setPage("home")}
        onSuccess={() => setPage("admin")}
      />
    );
  }

  // ================= MAIN WEBSITE =================
  return (
    <div className="font-sans">
      <Navbar onLoginClick={() => setPage("login")} />
      <Hero />
      <Stats />
      <About />
      <VisionMission />
      <Programs />
      <Facilities />
      <Achievements />
      <Extracurricular />
      <Gallery />
      <Contact />
      <Footer />
    </div>
  );
}

export default App;