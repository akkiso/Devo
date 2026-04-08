import { Severity, Difficulty } from "@/data/scenarios";

interface SeverityBadgeProps {
  severity: Severity;
}

export function SeverityBadge({ severity }: SeverityBadgeProps) {
  const config = {
    high: {
      label: "HIGH",
      color: "text-red-400",
      bg: "bg-red-500/15",
      border: "border-red-500/30",
      glow: "0 0 10px rgba(239, 68, 68, 0.4)",
    },
    medium: {
      label: "MEDIUM",
      color: "text-amber-400",
      bg: "bg-amber-500/15",
      border: "border-amber-500/30",
      glow: "0 0 10px rgba(245, 158, 11, 0.4)",
    },
    low: {
      label: "LOW",
      color: "text-emerald-400",
      bg: "bg-emerald-500/15",
      border: "border-emerald-500/30",
      glow: "0 0 10px rgba(52, 211, 153, 0.4)",
    },
  };

  const c = config[severity];

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold border ${c.color} ${c.bg} ${c.border}`}
      style={{ boxShadow: c.glow, fontFamily: "'JetBrains Mono', monospace", letterSpacing: "0.08em" }}
    >
      <span
        className="w-1.5 h-1.5 rounded-full"
        style={{ background: c.color.replace("text-", "").includes("red") ? "#ef4444" : c.color.includes("amber") ? "#f59e0b" : "#34d399" }}
      />
      {c.label}
    </span>
  );
}

interface DifficultyBadgeProps {
  difficulty: Difficulty;
}

export function DifficultyBadge({ difficulty }: DifficultyBadgeProps) {
  const config = {
    Junior: { color: "text-emerald-400", bg: "bg-emerald-500/10", border: "border-emerald-500/20" },
    Mid: { color: "text-cyan-400", bg: "bg-cyan-500/10", border: "border-cyan-500/20" },
    Senior: { color: "text-indigo-400", bg: "bg-indigo-500/10", border: "border-indigo-500/20" },
    Staff: { color: "text-purple-400", bg: "bg-purple-500/10", border: "border-purple-500/20" },
  };

  const c = config[difficulty];

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border ${c.color} ${c.bg} ${c.border}`}
      style={{ fontFamily: "'JetBrains Mono', monospace" }}
    >
      {difficulty}
    </span>
  );
}
