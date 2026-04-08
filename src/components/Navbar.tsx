import { useNavigate, useLocation } from "react-router-dom";
import { Logo } from "@/components/Logo";
import { motion } from "framer-motion";
import { ChevronRight } from "lucide-react";

export function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const isLanding = location.pathname === "/";

  return (
    <nav
      className="fixed top-0 left-0 right-0 z-50 glass-nav"
      style={{ height: "64px" }}
    >
      <div className="max-w-7xl mx-auto px-6 h-full flex items-center justify-between">
        {/* Logo */}
        <button onClick={() => navigate("/")} className="flex-shrink-0">
          <Logo size="sm" />
        </button>

        {/* Nav links */}
        {isLanding && (
          <div className="hidden md:flex items-center gap-8">
            {["Features", "Scenarios", "Pricing"].map((item) => (
              <a
                key={item}
                href={`#${item.toLowerCase()}`}
                className="text-sm text-slate-400 hover:text-white transition-cinematic"
                style={{ fontFamily: "'Inter', sans-serif" }}
              >
                {item}
              </a>
            ))}
          </div>
        )}

        {/* CTA buttons */}
        <div className="flex items-center gap-3">
          {isLanding ? (
            <>
              <button
                onClick={() => navigate("/dashboard")}
                className="text-sm text-slate-400 hover:text-white transition-cinematic px-4 py-2"
              >
                Sign In
              </button>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => navigate("/dashboard")}
                className="flex items-center gap-1.5 text-sm font-medium px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white transition-cinematic"
                style={{ boxShadow: "0 0 20px rgba(99, 102, 241, 0.3)" }}
              >
                Start Training
                <ChevronRight size={14} />
              </motion.button>
            </>
          ) : (
            <button
              onClick={() => navigate("/dashboard")}
              className="text-sm text-slate-400 hover:text-white transition-cinematic px-3 py-1.5 rounded-lg hover:bg-white/5"
            >
              Dashboard
            </button>
          )}
        </div>
      </div>
    </nav>
  );
}
