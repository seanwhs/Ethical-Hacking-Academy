import { useEffect } from "react";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { StrictMode, Suspense, lazy } from "react";
import { createRoot } from "react-dom/client";
import { RigorProvider } from "@/components/RigorContext";
import { createMastery } from "@/lib/mastery";
import { Layout } from "@/components/Layout";
import Home from "./pages/Home";
import Library from "./pages/Library";
import Reader from "./pages/Reader";
import Downloads from "./pages/Downloads";
import LiveDemo from "./pages/LiveDemo";
import Uploader from "./pages/Uploader";
import Mastery from "./pages/Mastery";
import About from "./pages/About";
import NotFound from "./pages/NotFound";
import "./index.css";

// License: MIT — Ethical Hacking Academy portal.
// 3D route is lazy: the R3F bundle loads only when the simulation is visited.
const Simulation = lazy(() => import("./pages/Simulation"));

function ScrollAndTrack() {
  const location = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
    const m = location.pathname.match(/^\/read\/(.+)$/);
    if (m && m[1]) createMastery().markVisited(decodeURIComponent(m[1]));
  }, [location.pathname]);
  return null;
}

function App() {
  return (
    <RigorProvider>
      <Layout>
        <ScrollAndTrack />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/library" element={<Library />} />
          <Route path="/read/:docId" element={<Reader />} />
          <Route path="/downloads" element={<Downloads />} />
          <Route path="/live-demo" element={<LiveDemo />} />
          <Route
            path="/simulation"
            element={
              <Suspense fallback={<div className="py-24 text-center text-sm text-muted-foreground">Loading 3D simulation…</div>}>
                <Simulation />
              </Suspense>
            }
          />
          <Route path="/uploader" element={<Uploader />} />
          <Route path="/mastery" element={<Mastery />} />
          <Route path="/about" element={<About />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Layout>
    </RigorProvider>
  );
}

createRoot(document.getElementById("root") ?? document.body).render(
  <StrictMode>
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <App />
    </BrowserRouter>
  </StrictMode>
);
