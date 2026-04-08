import { motion } from "framer-motion";
import { Zap } from "lucide-react";

interface LogoProps {
  size?: "sm" | "md" | "lg";
}

export function Logo({ size = "md" }: LogoProps) {
  const sizes = {
    sm: { icon: 16, text: "text-base" },
    md: { icon: 20, text: "text-xl" },
    lg: { icon: 28, text: "text-3xl" },
  };

  return (
    <div className="flex items-center gap-2">
      <div
        className="flex items-center justify-center rounded-lg bg-indigo-500/20 border border-indigo-500/40"
        style={{
          width: sizes[size].icon * 1.8,
          height: sizes[size].icon * 1.8,
          boxShadow: "0 0 12px rgba(99, 102, 241, 0.4)",
        }}
      >
        <Zap size={sizes[size].icon} className="text-indigo-400" fill="currentColor" />
      </div>
      <span
        className={`font-semibold tracking-tight ${sizes[size].text}`}
        style={{
          fontFamily: "'JetBrains Mono', monospace",
          background: "linear-gradient(135deg, #fff 0%, #94A3B8 100%)",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
          backgroundClip: "text",
        }}
      >
        IncidentIQ
      </span>
    </div>
  );
}
