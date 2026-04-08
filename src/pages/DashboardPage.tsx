import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { motion, useMotionValue, useTransform } from "framer-motion";
import { Navbar } from "@/components/Navbar";
import { SeverityBadge, DifficultyBadge } from "@/components/Badges";
import { Logo } from "@/components/Logo";
import { scenarios, scenarioCategories, type Category } from "@/data/scenarios";
import {
  LayoutDashboard, BookOpen, Trophy, Settings, ChevronLeft, ChevronRight,
  Flame, TrendingUp, Star, Clock, Zap, User, Filter
} from "lucide-react";

function TiltCard({ children, glowColor = "indigo" }: { children: React.ReactNode; glowColor?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotateX = useTransform(y, [-0.5, 0.5], [5, -5]);
  const rotateY = useTransform(x, [-0.5, 0.5], [-5, 5]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    x.set(nx);
    y.set(ny);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ rotateX, rotateY, perspective: 1000, transformStyle: "preserve-3d" }}
      className="cursor-default"
    >
      {children}
    </motion.div>
  );
}

function StatCard({ label, value, icon: Icon, glowColor, subtext }: {
  label: string;
  value: string | number;
  icon: React.ElementType;
  glowColor: "indigo" | "amber" | "emerald";
  subtext?: string;
}) {
  const colors = {
    indigo: { text: "text-indigo-400", bg: "bg-indigo-500/10", border: "border-indigo-500/20", glow: "rgba(99,102,241,0.3)" },
    amber: { text: "text-amber-400", bg: "bg-amber-500/10", border: "border-amber-500/20", glow: "rgba(245,158,11,0.3)" },
    emerald: { text: "text-emerald-400", bg: "bg-emerald-500/10", border: "border-emerald-500/20", glow: "rgba(52,211,153,0.3)" },
  };
  const c = colors[glowColor];

  return (
    <TiltCard glowColor={glowColor}>
      <div
        className="glass-card rounded-2xl p-6 h-full"
        style={{ boxShadow: `0 0 30px ${c.glow}, 0 25px 50px -12px rgba(0,0,0,0.5)` }}
      >
        <div className="flex items-start justify-between mb-4">
          <div className={`w-10 h-10 rounded-xl ${c.bg} border ${c.border} flex items-center justify-center`}>
            <Icon size={18} className={c.text} />
          </div>
          {subtext && (
            <span className={`text-xs ${c.text} bg-${glowColor}-500/10 px-2 py-0.5 rounded`}>{subtext}</span>
          )}
        </div>
        <div
          className={`text-4xl font-medium ${c.text} mb-1`}
          style={{ fontFamily: "'JetBrains Mono', monospace" }}
        >
          {value}
        </div>
        <div className="text-sm text-slate-500">{label}</div>
      </div>
    </TiltCard>
  );
}

function ScenarioCard({ scenario, onStart }: { scenario: typeof scenarios[0]; onStart: () => void }) {
  const severityColors = {
    high: "text-red-400 bg-red-500/10 border-red-500/20",
    medium: "text-amber-400 bg-amber-500/10 border-amber-500/20",
    low: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      whileHover={{ y: -4 }}
      className="glass-card rounded-xl p-5 cursor-pointer transition-cinematic group"
      style={{ border: "1px solid rgba(255,255,255,0.06)" }}
      onClick={onStart}
    >
      <div className="flex items-start justify-between mb-3">
        <SeverityBadge severity={scenario.severity} />
        <span className="text-xs text-slate-600 border border-white/5 px-2 py-0.5 rounded" style={{ fontFamily: "'JetBrains Mono', monospace" }}>
          {scenario.category}
        </span>
      </div>

      <h3 className="text-white font-medium mb-2 group-hover:text-indigo-300 transition-cinematic leading-snug">
        {scenario.title}
      </h3>
      <p className="text-sm text-slate-500 mb-4 leading-relaxed line-clamp-2">{scenario.description}</p>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <DifficultyBadge difficulty={scenario.difficulty} />
          <div className="flex items-center gap-1 text-xs text-slate-500">
            <Clock size={11} />
            {Math.floor(scenario.timeLimit / 60)}m
          </div>
        </div>
        <div className="flex items-center gap-1 text-sm font-medium text-cyan-400" style={{ fontFamily: "'JetBrains Mono', monospace" }}>
          <Zap size={12} />
          {scenario.points} pts
        </div>
      </div>
    </motion.div>
  );
}

function Sidebar({ collapsed, onToggle }: { collapsed: boolean; onToggle: () => void }) {
  const navigate = useNavigate();
  const navItems = [
    { icon: LayoutDashboard, label: "Dashboard", active: true },
    { icon: BookOpen, label: "Scenarios", active: false },
    { icon: Trophy, label: "Leaderboard", active: false },
    { icon: User, label: "Profile", active: false },
    { icon: Settings, label: "Settings", active: false },
  ];

  return (
    <motion.div
      animate={{ width: collapsed ? 68 : 240 }}
      transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
      className="flex-shrink-0 flex flex-col border-r border-white/5 overflow-hidden"
      style={{ background: "rgba(8, 12, 20, 0.8)" }}
    >
      {/* Sidebar header */}
      <div className="flex items-center justify-between p-4 border-b border-white/5 h-[64px]">
        {!collapsed && <Logo size="sm" />}
        <button
          onClick={onToggle}
          className="p-1.5 rounded-lg hover:bg-white/5 text-slate-500 hover:text-white transition-cinematic flex-shrink-0"
        >
          {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
      </div>

      {/* Nav items */}
      <nav className="flex-1 p-3 space-y-1">
        {navItems.map((item) => (
          <div key={item.label} className="relative group">
            <button
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-cinematic text-left ${
                item.active
                  ? "text-white bg-indigo-500/15 border-l-2 border-indigo-500"
                  : "text-slate-500 hover:text-white hover:bg-white/5"
              }`}
              style={item.active ? { boxShadow: "0 0 20px rgba(99,102,241,0.15)" } : {}}
            >
              <item.icon size={18} className="flex-shrink-0" />
              {!collapsed && (
                <span className="text-sm font-medium whitespace-nowrap">{item.label}</span>
              )}
            </button>
            {/* Tooltip in collapsed state */}
            {collapsed && (
              <div className="absolute left-full ml-2 top-1/2 -translate-y-1/2 px-2.5 py-1.5 rounded-lg bg-slate-800 text-white text-xs whitespace-nowrap opacity-0 group-hover:opacity-100 transition-cinematic pointer-events-none z-50 border border-white/10">
                {item.label}
              </div>
            )}
          </div>
        ))}
      </nav>

      {/* User avatar at bottom */}
      <div className="p-3 border-t border-white/5">
        <div className={`flex items-center gap-3 p-2 rounded-xl hover:bg-white/5 cursor-pointer transition-cinematic ${collapsed ? "justify-center" : ""}`}>
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-cyan-500 flex items-center justify-center flex-shrink-0">
            <span className="text-xs font-semibold text-white">JD</span>
          </div>
          {!collapsed && (
            <div className="min-w-0">
              <div className="text-sm text-white font-medium truncate">John Dev</div>
              <div className="text-xs text-slate-500">Pro Plan</div>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}

export function DashboardPage() {
  const navigate = useNavigate();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [activeCategory, setActiveCategory] = useState<Category | "All">("All");

  const filtered = activeCategory === "All"
    ? scenarios
    : scenarios.filter((s) => s.category === activeCategory);

  const handleStartScenario = (scenarioId: string) => {
    navigate(`/scenario/${scenarioId}`);
  };

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: "linear-gradient(135deg, #0A0F1C 0%, #050811 100%)" }}>
      <Sidebar collapsed={sidebarCollapsed} onToggle={() => setSidebarCollapsed(!sidebarCollapsed)} />

      {/* Main content */}
      <div className="flex-1 overflow-y-auto">
        {/* Top bar */}
        <div className="sticky top-0 z-10 flex items-center justify-between px-8 py-4 border-b border-white/5" style={{ background: "rgba(5,8,17,0.8)", backdropFilter: "blur(20px)" }}>
          <div>
            <h1 className="text-xl font-medium text-white" style={{ letterSpacing: "-0.02em" }}>Dashboard</h1>
            <p className="text-xs text-slate-500 mt-0.5">Welcome back, John — ready to train?</p>
          </div>
          <div className="flex items-center gap-2">
            <div
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-indigo-500/30 bg-indigo-500/10"
              style={{ fontFamily: "'JetBrains Mono', monospace" }}
            >
              <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-xs text-indigo-300">Ranked #2,841</span>
            </div>
          </div>
        </div>

        <div className="px-8 py-8 max-w-6xl">
          {/* Stat cards */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="grid grid-cols-3 gap-6 mb-10"
          >
            <StatCard label="Overall Score" value="8,420" icon={TrendingUp} glowColor="indigo" subtext="+340 this week" />
            <StatCard label="Current Streak" value="12" icon={Flame} glowColor="amber" subtext="days 🔥" />
            <StatCard label="Global Ranking" value="#2,841" icon={Star} glowColor="emerald" subtext="Top 15%" />
          </motion.div>

          {/* Scenario Library */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-medium text-white">Scenario Library</h2>
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <Filter size={12} />
                {filtered.length} scenarios
              </div>
            </div>

            {/* Category filter pills */}
            <div className="flex flex-wrap gap-2 mb-6">
              <button
                onClick={() => setActiveCategory("All")}
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition-cinematic ${
                  activeCategory === "All"
                    ? "bg-indigo-500/20 border-indigo-500/50 text-indigo-300"
                    : "border-white/10 text-slate-500 hover:text-white hover:border-white/20"
                }`}
              >
                All
              </button>
              {scenarioCategories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition-cinematic ${
                    activeCategory === cat
                      ? "bg-indigo-500/20 border-indigo-500/50 text-indigo-300"
                      : "border-white/10 text-slate-500 hover:text-white hover:border-white/20"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Scenario grid */}
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filtered.map((s) => (
                <ScenarioCard
                  key={s.id}
                  scenario={s}
                  onStart={() => handleStartScenario(s.id)}
                />
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
