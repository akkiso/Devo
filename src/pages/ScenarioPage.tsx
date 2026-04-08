import { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { scenarios } from "@/data/scenarios";
import { SeverityBadge, DifficultyBadge } from "@/components/Badges";
import { Logo } from "@/components/Logo";
import { ChevronRight, Zap, Tag, AlertTriangle } from "lucide-react";

// ─── Circular Timer ───────────────────────────────────────────────────────────
function CircularTimer({ totalTime, timeLeft }: { totalTime: number; timeLeft: number }) {
  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  const progress = timeLeft / totalTime;
  const strokeDashoffset = circumference * (1 - progress);

  const isUrgent = timeLeft <= 60;
  const isCritical = timeLeft <= 30;

  const color = isCritical ? "#ef4444" : isUrgent ? "#f59e0b" : "#6366f1";

  const mins = Math.floor(timeLeft / 60);
  const secs = timeLeft % 60;
  const timeStr = `${mins}:${String(secs).padStart(2, "0")}`;

  return (
    <div
      className={`relative flex items-center justify-center ${isCritical ? "pulse-glow-red" : isUrgent ? "pulse-glow-amber" : ""}`}
      style={{ width: 100, height: 100 }}
    >
      <svg width="100" height="100" className="-rotate-90">
        {/* Background ring */}
        <circle
          cx="50" cy="50" r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.05)"
          strokeWidth="4"
        />
        {/* Progress ring */}
        <circle
          cx="50" cy="50" r={radius}
          fill="none"
          stroke={color}
          strokeWidth="4"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          style={{
            transition: "stroke-dashoffset 1s linear, stroke 0.3s ease",
            filter: `drop-shadow(0 0 6px ${color})`,
          }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span
          className="text-sm font-medium"
          style={{
            fontFamily: "'JetBrains Mono', monospace",
            color,
            textShadow: `0 0 8px ${color}`,
          }}
        >
          {timeStr}
        </span>
        <span className="text-xs text-slate-600 mt-0.5">remain</span>
      </div>
    </div>
  );
}

// ─── Terminal Panel ────────────────────────────────────────────────────────────
interface TerminalLine {
  type: "prompt" | "output" | "error" | "system" | "command";
  content: string;
}

function TerminalPanel({
  initialOutput,
  availableCommands,
}: {
  initialOutput: string[];
  availableCommands: { command: string; response: string }[];
}) {
  const [lines, setLines] = useState<TerminalLine[]>(() =>
    initialOutput.map((l) => ({ type: "system" as const, content: l }))
  );
  const [input, setInput] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [histIdx, setHistIdx] = useState(-1);
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [lines]);

  const handleCommand = useCallback((cmd: string) => {
    const trimmed = cmd.trim();
    if (!trimmed) return;

    // Add the command to display
    setLines((prev) => [...prev, { type: "command", content: trimmed }]);
    setHistory((prev) => [trimmed, ...prev]);
    setHistIdx(-1);

    // Find matching response
    const match = availableCommands.find(
      (c) => c.command.toLowerCase() === trimmed.toLowerCase()
    );

    if (match) {
      setTimeout(() => {
        const responseLines = match.response.split("\n");
        setLines((prev) => [
          ...prev,
          ...responseLines.map((l) => ({
            type: (l.startsWith("⚠") || l.startsWith("Error") || l.startsWith("FATAL") || l.startsWith("error"))
              ? "error" as const
              : "output" as const,
            content: l,
          })),
        ]);
      }, 150);
    } else if (trimmed === "help") {
      setTimeout(() => {
        setLines((prev) => [
          ...prev,
          { type: "output", content: "Available commands for this scenario:" },
          ...availableCommands.map((c) => ({ type: "output" as const, content: `  ${c.command}` })),
        ]);
      }, 50);
    } else if (trimmed === "clear") {
      setLines([]);
    } else {
      setTimeout(() => {
        setLines((prev) => [
          ...prev,
          { type: "error", content: `command not found: ${trimmed}` },
          { type: "output", content: "Type 'help' to see available commands." },
        ]);
      }, 100);
    }
  }, [availableCommands]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      handleCommand(input);
      setInput("");
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      const newIdx = Math.min(histIdx + 1, history.length - 1);
      setHistIdx(newIdx);
      setInput(history[newIdx] ?? "");
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      const newIdx = Math.max(histIdx - 1, -1);
      setHistIdx(newIdx);
      setInput(newIdx === -1 ? "" : history[newIdx] ?? "");
    }
  };

  return (
    <div
      className="flex flex-col h-full rounded-xl overflow-hidden"
      style={{
        background: "#080C14",
        border: "1px solid rgba(34, 211, 238, 0.15)",
        boxShadow: "0 0 30px rgba(34, 211, 238, 0.08)",
      }}
      onClick={() => inputRef.current?.focus()}
    >
      {/* Terminal header */}
      <div className="flex items-center gap-2 px-4 py-2.5 border-b border-white/5 bg-black/30 flex-shrink-0">
        <div className="w-3 h-3 rounded-full bg-red-500/70" />
        <div className="w-3 h-3 rounded-full bg-amber-500/70" />
        <div className="w-3 h-3 rounded-full bg-emerald-500/70" />
        <span className="ml-2 text-xs text-slate-600" style={{ fontFamily: "'JetBrains Mono', monospace" }}>
          terminal — production
        </span>
        <div className="ml-auto flex items-center gap-1.5">
          <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-xs text-emerald-500" style={{ fontFamily: "'JetBrains Mono', monospace" }}>connected</span>
        </div>
      </div>

      {/* Terminal output */}
      <div className="flex-1 overflow-y-auto p-4 space-y-0.5" style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: "13px" }}>
        {lines.map((line, i) => (
          <div key={i} className="leading-relaxed">
            {line.type === "command" ? (
              <div>
                <span className="text-cyan-400">➜</span>{" "}
                <span className="text-indigo-400">prod</span>{" "}
                <span className="text-white">{line.content}</span>
              </div>
            ) : line.type === "error" ? (
              <div className="text-red-400">{line.content}</div>
            ) : line.type === "system" ? (
              <div className="text-slate-600">{line.content}</div>
            ) : (
              <div
                className={
                  line.content.includes("✅") ? "text-emerald-400" :
                  line.content.includes("⚠") ? "text-amber-400" :
                  "text-slate-300"
                }
              >
                {line.content}
              </div>
            )}
          </div>
        ))}

        {/* Input line */}
        <div className="flex items-center gap-2 mt-2">
          <span className="text-cyan-400">➜</span>
          <span className="text-indigo-400">prod</span>
          <input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            className="flex-1 bg-transparent outline-none text-white caret-transparent"
            placeholder=""
            autoFocus
            spellCheck={false}
            autoComplete="off"
          />
          {/* Blinking cursor */}
          <span
            className="w-2 h-[1em] bg-cyan-400 cursor-blink inline-block"
            style={{ boxShadow: "0 0 6px rgba(34, 211, 238, 0.8)" }}
          />
        </div>
        <div ref={endRef} />
      </div>
    </div>
  );
}

// ─── Situation Panel ───────────────────────────────────────────────────────────
function SituationPanel({ step }: { step: typeof scenarios[0]["steps"][0] }) {
  const narrativeLines = step.narrative.split("\n").filter(Boolean);

  return (
    <div className="glass-card rounded-xl p-5 h-full flex flex-col overflow-hidden">
      <div className="flex items-center gap-2 mb-4 flex-shrink-0">
        <AlertTriangle size={14} className="text-red-400" />
        <span className="text-xs font-semibold text-slate-400 tracking-widest uppercase" style={{ fontFamily: "'JetBrains Mono', monospace" }}>
          Situation
        </span>
      </div>

      <h2 className="text-base font-semibold text-white mb-3 leading-snug flex-shrink-0">{step.title}</h2>

      <div className="flex flex-wrap gap-2 mb-4 flex-shrink-0">
        <SeverityBadge severity={step.severity} />
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs text-slate-400 bg-white/5 border border-white/5">
          <Tag size={10} />
          {step.category}
        </span>
        <DifficultyBadge difficulty={step.difficulty} />
        <span
          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs text-cyan-400 bg-cyan-500/10 border border-cyan-500/20"
          style={{ fontFamily: "'JetBrains Mono', monospace" }}
        >
          <Zap size={10} />
          {step.points} pts
        </span>
      </div>

      <div className="flex-1 overflow-y-auto space-y-2 pr-1">
        {narrativeLines.map((line, i) => {
          const isBold = line.startsWith("**");
          const cleaned = line.replace(/\*\*/g, "");
          return (
            <p
              key={i}
              className={`text-sm leading-relaxed ${isBold ? "text-white font-semibold" : "text-slate-400"}`}
            >
              {cleaned.includes("`") ? (
                <>
                  {cleaned.split(/(`[^`]+`)/g).map((part, j) =>
                    part.startsWith("`") && part.endsWith("`") ? (
                      <code key={j} className="px-1 py-0.5 rounded text-cyan-300 bg-cyan-500/10 text-xs" style={{ fontFamily: "'JetBrains Mono', monospace" }}>
                        {part.slice(1, -1)}
                      </code>
                    ) : (
                      <span key={j}>{part}</span>
                    )
                  )}
                </>
              ) : cleaned}
            </p>
          );
        })}
      </div>
    </div>
  );
}

// ─── Decision Panel ────────────────────────────────────────────────────────────
function DecisionPanel({
  options,
  selectedId,
  onSelect,
  onSubmit,
  submitted,
}: {
  options: { id: string; text: string; isCorrect: boolean }[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onSubmit: () => void;
  submitted: boolean;
}) {
  return (
    <div className="glass-card rounded-xl p-5 h-full flex flex-col">
      <div className="flex items-center gap-2 mb-4 flex-shrink-0">
        <ChevronRight size={14} className="text-indigo-400" />
        <span className="text-xs font-semibold text-slate-400 tracking-widest uppercase" style={{ fontFamily: "'JetBrains Mono', monospace" }}>
          Decision
        </span>
      </div>

      <p className="text-sm text-slate-400 mb-4 flex-shrink-0">Select the best course of action:</p>

      <div className="flex-1 space-y-2 overflow-y-auto mb-4">
        {options.map((option) => {
          const isSelected = selectedId === option.id;
          const showResult = submitted;
          const isCorrect = option.isCorrect;

          return (
            <motion.button
              key={option.id}
              onClick={() => !submitted && onSelect(option.id)}
              whileHover={!submitted ? { x: 2 } : {}}
              className={`w-full text-left px-4 py-3 rounded-xl text-sm transition-cinematic ${
                submitted
                  ? isCorrect
                    ? "bg-emerald-500/15 border-emerald-500/50 text-emerald-300"
                    : isSelected
                    ? "bg-red-500/15 border-red-500/50 text-red-300"
                    : "border-white/5 text-slate-600"
                  : isSelected
                  ? "bg-indigo-500/20 border-indigo-500/60 text-white"
                  : "bg-white/3 border-white/8 text-slate-300 hover:bg-indigo-500/10 hover:border-indigo-500/30 hover:text-white"
              } border`}
              style={
                isSelected && !submitted
                  ? { boxShadow: "0 0 15px rgba(99,102,241,0.25)" }
                  : submitted && isCorrect
                  ? { boxShadow: "0 0 15px rgba(52,211,153,0.2)" }
                  : {}
              }
            >
              <span className="flex items-start gap-3">
                <span
                  className={`flex-shrink-0 w-5 h-5 rounded-full border flex items-center justify-center text-xs mt-0.5 ${
                    submitted
                      ? isCorrect
                        ? "border-emerald-500 bg-emerald-500/30 text-emerald-300"
                        : isSelected
                        ? "border-red-500 bg-red-500/30 text-red-300"
                        : "border-white/10 text-slate-600"
                      : isSelected
                      ? "border-indigo-500 bg-indigo-500/30 text-indigo-300"
                      : "border-white/20 text-slate-500"
                  }`}
                  style={{ fontFamily: "'JetBrains Mono', monospace" }}
                >
                  {option.id.toUpperCase()}
                </span>
                {option.text}
              </span>
            </motion.button>
          );
        })}
      </div>

      <motion.button
        onClick={onSubmit}
        disabled={!selectedId || submitted}
        whileHover={selectedId && !submitted ? { scale: 1.01 } : {}}
        whileTap={selectedId && !submitted ? { scale: 0.99 } : {}}
        className={`w-full py-3 rounded-xl text-sm font-semibold transition-cinematic ${
          selectedId && !submitted
            ? "bg-indigo-600 hover:bg-indigo-500 text-white"
            : "bg-white/5 text-slate-600 cursor-not-allowed"
        }`}
        style={
          selectedId && !submitted
            ? { boxShadow: "0 0 20px rgba(99,102,241,0.3)" }
            : {}
        }
      >
        {submitted ? "Decision Submitted" : "Submit Decision"}
      </motion.button>
    </div>
  );
}

// ─── Main Scenario Player ──────────────────────────────────────────────────────
export function ScenarioPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const scenario = scenarios.find((s) => s.id === id);
  const [stepIndex, setStepIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [timeLeft, setTimeLeft] = useState(scenario?.steps[0]?.timeLimit ?? 180);
  const [transitioning, setTransitioning] = useState(false);

  const currentStep = scenario?.steps[stepIndex];

  // Timer
  useEffect(() => {
    if (!currentStep || submitted) return;
    setTimeLeft(currentStep.timeLimit);
    const interval = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(interval);
          handleSubmit();
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [stepIndex, currentStep?.id]);

  const handleSubmit = useCallback(() => {
    if (submitted) return;
    setSubmitted(true);

    // Flash then transition
    setTimeout(() => {
      const isLastStep = stepIndex >= (scenario?.steps.length ?? 1) - 1;
      if (isLastStep) {
        setTransitioning(true);
        setTimeout(() => {
          navigate(`/results/${id}`, {
            state: {
              score: Math.round((selectedOption ? 850 : 400) + Math.random() * 150),
              scenarioId: id,
            },
          });
        }, 800);
      } else {
        setStepIndex((i) => i + 1);
        setSelectedOption(null);
        setSubmitted(false);
      }
    }, 1200);
  }, [submitted, stepIndex, scenario, navigate, id, selectedOption]);

  if (!scenario || !currentStep) {
    return (
      <div className="flex items-center justify-center h-screen text-slate-400">
        Scenario not found.{" "}
        <button onClick={() => navigate("/dashboard")} className="text-indigo-400 ml-2 underline">
          Back to dashboard
        </button>
      </div>
    );
  }

  const progressPct = ((stepIndex + (submitted ? 1 : 0)) / scenario.steps.length) * 100;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: transitioning ? 0 : 1 }}
        transition={{ duration: 0.5 }}
        className="h-screen flex flex-col overflow-hidden"
        style={{ background: "#0A0F1C" }}
      >
        {/* Top progress bar */}
        <div className="h-0.5 bg-white/5 relative flex-shrink-0">
          <motion.div
            className="h-full bg-indigo-500"
            animate={{ width: `${progressPct}%` }}
            transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
            style={{ boxShadow: "0 0 8px rgba(99,102,241,0.6)" }}
          />
        </div>

        {/* Header */}
        <div
          className="flex items-center justify-between px-6 py-3 border-b border-white/5 flex-shrink-0"
          style={{ background: "rgba(5,8,17,0.8)", backdropFilter: "blur(20px)" }}
        >
          <button onClick={() => navigate("/dashboard")} className="flex-shrink-0">
            <Logo size="sm" />
          </button>

          <div className="flex items-center gap-4 text-center">
            <div>
              <div className="text-xs text-slate-500 mb-0.5">Scenario</div>
              <div className="text-sm text-white font-medium leading-tight max-w-xs truncate">{scenario.title}</div>
            </div>
            <div className="w-px h-8 bg-white/10" />
            <div>
              <div className="text-xs text-slate-500 mb-0.5">Progress</div>
              <div
                className="text-sm text-indigo-400"
                style={{ fontFamily: "'JetBrains Mono', monospace" }}
              >
                Step {stepIndex + 1} / {scenario.steps.length}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <SeverityBadge severity={scenario.severity} />
            <button
              onClick={() => navigate("/dashboard")}
              className="text-xs text-slate-500 hover:text-white transition-cinematic px-3 py-1.5 rounded-lg hover:bg-white/5 border border-white/5"
            >
              Exit
            </button>
          </div>
        </div>

        {/* Three-panel layout */}
        <div className="flex-1 grid grid-cols-[28%_1fr_26%] gap-4 p-4 overflow-hidden relative">
          {/* Circular timer overlay */}
          <div className="absolute top-4 right-[27%] z-20 translate-x-1/2">
            <div className="glass-card rounded-2xl p-2" style={{ border: "1px solid rgba(255,255,255,0.06)" }}>
              <CircularTimer totalTime={currentStep.timeLimit} timeLeft={timeLeft} />
            </div>
          </div>

          {/* Left: Situation */}
          <motion.div
            key={`situation-${stepIndex}`}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
            className="overflow-hidden"
          >
            <SituationPanel step={currentStep} />
          </motion.div>

          {/* Center: Terminal */}
          <motion.div
            key={`terminal-${stepIndex}`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1, ease: [0.4, 0, 0.2, 1] }}
            className="overflow-hidden"
          >
            <TerminalPanel
              initialOutput={currentStep.initialOutput}
              availableCommands={currentStep.commands}
            />
          </motion.div>

          {/* Right: Decision */}
          <motion.div
            key={`decision-${stepIndex}`}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4, delay: 0.2, ease: [0.4, 0, 0.2, 1] }}
            className="overflow-hidden pt-2"
          >
            <DecisionPanel
              options={currentStep.options}
              selectedId={selectedOption}
              onSelect={setSelectedOption}
              onSubmit={handleSubmit}
              submitted={submitted}
            />
          </motion.div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
