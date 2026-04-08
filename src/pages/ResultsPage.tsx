import { useNavigate, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { Navbar } from "@/components/Navbar";
import { ChevronRight, RotateCcw, Star, Zap, TrendingUp, CheckCircle, AlertCircle } from "lucide-react";

// ─── Skill Radar Chart ─────────────────────────────────────────────────────────
const AXES = [
  { label: "Diagnosis", angle: -90 },
  { label: "Speed", angle: -30 },
  { label: "Command Accuracy", angle: 30 },
  { label: "Decision Quality", angle: 90 },
  { label: "Communication", angle: 150 },
  { label: "Recovery", angle: 210 },
];

function RadarChart({ scores }: { scores: number[] }) {
  const [drawProgress, setDrawProgress] = useState(0);
  const cx = 200;
  const cy = 200;
  const maxRadius = 140;

  useEffect(() => {
    const timeout = setTimeout(() => {
      let progress = 0;
      const interval = setInterval(() => {
        progress += 0.015;
        if (progress >= 1) {
          progress = 1;
          clearInterval(interval);
        }
        setDrawProgress(progress);
      }, 16);
      return () => clearInterval(interval);
    }, 300);
    return () => clearTimeout(timeout);
  }, []);

  const eased = (t: number) => t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
  const ep = eased(drawProgress);

  const getPoint = (angle: number, radius: number) => {
    const rad = (angle * Math.PI) / 180;
    return {
      x: cx + radius * Math.cos(rad),
      y: cy + radius * Math.sin(rad),
    };
  };

  // Grid rings
  const rings = [0.25, 0.5, 0.75, 1];

  // Data polygon
  const dataPoints = AXES.map((axis, i) => {
    const score = scores[i] ?? 0.7;
    return getPoint(axis.angle, score * maxRadius * ep);
  });

  const polygonStr = dataPoints.map((p) => `${p.x},${p.y}`).join(" ");

  return (
    <svg viewBox="0 0 400 400" className="w-full max-w-sm mx-auto">
      {/* Grid rings */}
      {rings.map((r) => {
        const pts = AXES.map((axis) => getPoint(axis.angle, r * maxRadius));
        return (
          <polygon
            key={r}
            points={pts.map((p) => `${p.x},${p.y}`).join(" ")}
            fill="none"
            stroke="rgba(255,255,255,0.06)"
            strokeWidth="1"
          />
        );
      })}

      {/* Axis lines */}
      {AXES.map((axis, i) => {
        const end = getPoint(axis.angle, maxRadius);
        return (
          <line
            key={i}
            x1={cx} y1={cy}
            x2={end.x} y2={end.y}
            stroke="rgba(255,255,255,0.08)"
            strokeWidth="1"
          />
        );
      })}

      {/* Data polygon fill */}
      <polygon
        points={polygonStr}
        fill="rgba(99, 102, 241, 0.15)"
        stroke="#6366f1"
        strokeWidth="2"
        style={{ filter: "drop-shadow(0 0 8px rgba(99,102,241,0.4))" }}
      />

      {/* Data points */}
      {dataPoints.map((pt, i) => (
        <circle
          key={i}
          cx={pt.x} cy={pt.y} r={4}
          fill="#6366f1"
          style={{ filter: "drop-shadow(0 0 4px rgba(99,102,241,0.8))" }}
        />
      ))}

      {/* Axis labels */}
      {AXES.map((axis, i) => {
        const labelPt = getPoint(axis.angle, maxRadius + 24);
        const score = scores[i] ?? 0.7;
        return (
          <g key={i}>
            <text
              x={labelPt.x}
              y={labelPt.y}
              textAnchor="middle"
              dominantBaseline="middle"
              fill="rgba(148, 163, 184, 0.8)"
              fontSize="10"
              fontFamily="Inter, sans-serif"
            >
              {axis.label}
            </text>
            <text
              x={labelPt.x}
              y={labelPt.y + 13}
              textAnchor="middle"
              dominantBaseline="middle"
              fill="#6366f1"
              fontSize="10"
              fontFamily="JetBrains Mono, monospace"
            >
              {Math.round(score * 100)}%
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export function ResultsPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [visible, setVisible] = useState(false);

  const score = (location.state as any)?.score ?? 820;
  const scenarioId = (location.state as any)?.scenarioId;

  const radarScores = [0.88, 0.72, 0.91, 0.85, 0.65, 0.78];
  const grade = score >= 900 ? "S" : score >= 750 ? "A" : score >= 600 ? "B" : "C";
  const gradeColor = grade === "S" ? "#22D3EE" : grade === "A" ? "#6366f1" : grade === "B" ? "#f59e0b" : "#ef4444";

  const strongAreas = ["Identified root cause in first 2 commands", "Correct escalation path chosen", "Command syntax was accurate"];
  const focusAreas = ["Decision speed below average (47s)", "Communication notes were sparse", "Missed one key diagnostic step"];

  useEffect(() => {
    const t = setTimeout(() => setVisible(true), 100);
    return () => clearTimeout(t);
  }, []);

  return (
    <div
      className="noise-overlay min-h-screen pb-20"
      style={{ background: "linear-gradient(135deg, #0A0F1C 0%, #050811 100%)" }}
    >
      <Navbar />

      <div className="max-w-5xl mx-auto px-6 pt-28">
        {/* Score Hero */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16 relative"
        >
          {/* Radial glow */}
          <div
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 rounded-full pointer-events-none"
            style={{ background: `radial-gradient(circle, ${gradeColor}18 0%, transparent 70%)` }}
          />

          <div
            className="text-xs font-semibold tracking-widest text-slate-500 mb-2"
            style={{ fontFamily: "'JetBrains Mono', monospace" }}
          >
            SCENARIO COMPLETE
          </div>

          <div
            className="font-light text-white mb-2 relative"
            style={{
              fontSize: "80px",
              letterSpacing: "-0.03em",
              fontFamily: "'JetBrains Mono', monospace",
              color: gradeColor,
              textShadow: `0 0 30px ${gradeColor}60, 0 0 60px ${gradeColor}30`,
            }}
          >
            {score}
          </div>

          <div className="flex items-center justify-center gap-3 mb-4">
            <span className="text-slate-400">Total Score</span>
            <span
              className="px-3 py-1 rounded-full text-sm font-bold border"
              style={{
                color: gradeColor,
                borderColor: `${gradeColor}50`,
                background: `${gradeColor}15`,
                fontFamily: "'JetBrains Mono', monospace",
                boxShadow: `0 0 15px ${gradeColor}30`,
              }}
            >
              Grade {grade}
            </span>
          </div>

          <div className="flex items-center justify-center gap-6 text-sm text-slate-500">
            <div className="flex items-center gap-1.5">
              <Star size={14} className="text-amber-400" />
              Top 8% this week
            </div>
            <div className="flex items-center gap-1.5">
              <TrendingUp size={14} className="text-emerald-400" />
              +340 rating
            </div>
            <div className="flex items-center gap-1.5">
              <Zap size={14} className="text-cyan-400" />
              2:47 completion time
            </div>
          </div>
        </motion.div>

        {/* Radar + Feedback */}
        <div className="grid lg:grid-cols-[1fr_1.2fr] gap-8 mb-10">
          {/* Radar Chart */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="glass-card rounded-2xl p-8"
          >
            <h3 className="text-sm font-semibold text-slate-300 mb-1">Skill Breakdown</h3>
            <p className="text-xs text-slate-600 mb-6">Performance across 6 core dimensions</p>
            <RadarChart scores={radarScores} />
          </motion.div>

          {/* Feedback columns */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="space-y-6"
          >
            {/* Strong Areas */}
            <div className="glass-card rounded-2xl p-6">
              <div className="flex items-center gap-2 mb-4">
                <CheckCircle size={16} className="text-emerald-400" />
                <h3 className="text-sm font-semibold text-emerald-300">Strong Areas</h3>
              </div>
              <ul className="space-y-3">
                {strongAreas.map((area, i) => (
                  <motion.li
                    key={i}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.4 + i * 0.1 }}
                    className="flex items-start gap-2.5 text-sm text-slate-300"
                  >
                    <span
                      className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-1.5 flex-shrink-0"
                      style={{ boxShadow: "0 0 6px rgba(52,211,153,0.6)" }}
                    />
                    {area}
                  </motion.li>
                ))}
              </ul>
            </div>

            {/* Focus Areas */}
            <div className="glass-card rounded-2xl p-6">
              <div className="flex items-center gap-2 mb-4">
                <AlertCircle size={16} className="text-amber-400" />
                <h3 className="text-sm font-semibold text-amber-300">Focus Areas</h3>
              </div>
              <ul className="space-y-3">
                {focusAreas.map((area, i) => (
                  <motion.li
                    key={i}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.6 + i * 0.1 }}
                    className="flex items-start gap-2.5 text-sm text-slate-300"
                  >
                    <span
                      className="w-1.5 h-1.5 rounded-full bg-amber-400 mt-1.5 flex-shrink-0"
                      style={{ boxShadow: "0 0 6px rgba(245,158,11,0.6)" }}
                    />
                    {area}
                  </motion.li>
                ))}
              </ul>
            </div>
          </motion.div>
        </div>

        {/* Action CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.7 }}
          className="flex items-center justify-center gap-4"
        >
          <motion.button
            whileHover={{ scale: 1.02, y: -2 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate("/dashboard")}
            className="flex items-center gap-2 px-8 py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-sm transition-cinematic"
            style={{ boxShadow: "0 0 30px rgba(99, 102, 241, 0.4)" }}
          >
            Next Scenario
            <ChevronRight size={16} />
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.02, y: -2 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate(`/scenario/${scenarioId}`)}
            className="flex items-center gap-2 px-8 py-3.5 rounded-xl border border-indigo-500/40 text-indigo-300 hover:bg-indigo-500/10 font-medium text-sm transition-cinematic"
          >
            <RotateCcw size={15} />
            Try Again
          </motion.button>
        </motion.div>
      </div>
    </div>
  );
}
