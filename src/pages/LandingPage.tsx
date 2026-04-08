import { useNavigate } from "react-router-dom";
import { motion, useScroll, useTransform } from "framer-motion";
import { useState, useRef } from "react";
import { Navbar } from "@/components/Navbar";
import { Logo } from "@/components/Logo";
import { SeverityBadge, DifficultyBadge } from "@/components/Badges";
import { Check, Terminal, Zap, BarChart3, Shield, Clock, Star, ChevronRight } from "lucide-react";

function HeroTerminal() {
  return (
    <div
      className="glass-card rounded-2xl overflow-hidden w-full max-w-2xl mx-auto"
      style={{ boxShadow: "0 0 60px rgba(99, 102, 241, 0.2), 0 0 120px rgba(34, 211, 238, 0.1)" }}
    >
      {/* Terminal header */}
      <div className="flex items-center gap-2 px-4 py-3 border-b border-white/5 bg-black/20">
        <div className="w-3 h-3 rounded-full bg-red-500/70" />
        <div className="w-3 h-3 rounded-full bg-amber-500/70" />
        <div className="w-3 h-3 rounded-full bg-emerald-500/70" />
        <span className="ml-2 text-xs text-slate-500 font-mono">incidentiq — production — bash</span>
      </div>
      {/* Terminal body */}
      <div className="p-6 space-y-2" style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: "13px", minHeight: "260px" }}>
        <p className="text-slate-500"># INCIDENT ALERT — P0 — payment-service down</p>
        <p className="text-slate-500"># 47 customers affected | SLA: 15 min remaining</p>
        <p className="mt-4">
          <span className="text-cyan-400">➜</span>{" "}
          <span className="text-indigo-400">prod</span>{" "}
          <span className="text-white">kubectl get pods -n production</span>
        </p>
        <div className="text-slate-300 pl-4 space-y-0.5">
          <p>NAME                              READY   STATUS</p>
          <p className="text-red-400">payment-service-7d9f4b8c9-k2xp4   0/1     CrashLoopBackOff   28</p>
          <p className="text-red-400">payment-service-7d9f4b8c9-m8qr7   0/1     CrashLoopBackOff   28</p>
        </div>
        <p className="mt-2">
          <span className="text-cyan-400">➜</span>{" "}
          <span className="text-indigo-400">prod</span>{" "}
          <span className="text-white">kubectl logs payment-service-7d9f4b8c9-k2xp4 --previous</span>
        </p>
        <p className="text-red-400 pl-4">FATAL Failed to connect to postgres: connection refused</p>
        <div className="flex items-center gap-2 mt-3">
          <span className="text-cyan-400">➜</span>
          <span className="text-indigo-400">prod</span>
          <span className="text-white">kubectl get svc postgres -n production</span>
          <span className="inline-block w-2 h-4 bg-cyan-400 cursor-blink" style={{ boxShadow: "0 0 8px rgba(34, 211, 238, 0.8)" }} />
        </div>
      </div>
    </div>
  );
}

function PricingCard({ tier, price, yearlyPrice, isYearly, features, highlighted, badge }: {
  tier: string;
  price: number;
  yearlyPrice: number;
  isYearly: boolean;
  features: string[];
  highlighted?: boolean;
  badge?: string;
}) {
  const displayPrice = isYearly ? yearlyPrice : price;

  return (
    <motion.div
      whileHover={{ scale: highlighted ? 1.02 : 1.01, y: -4 }}
      className={`glass-card rounded-2xl p-8 relative flex flex-col transition-cinematic ${highlighted ? "scale-105" : ""}`}
      style={{
        border: highlighted
          ? "1px solid rgba(99, 102, 241, 0.5)"
          : "1px solid rgba(255, 255, 255, 0.06)",
        boxShadow: highlighted
          ? "0 0 40px rgba(99, 102, 241, 0.25), 0 25px 50px -12px rgba(0,0,0,0.5)"
          : "0 25px 50px -12px rgba(0,0,0,0.5)",
      }}
    >
      {badge && (
        <div
          className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-600 text-white"
          style={{ fontFamily: "'JetBrains Mono', monospace", boxShadow: "0 0 20px rgba(99, 102, 241, 0.5)" }}
        >
          {badge}
        </div>
      )}
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-white mb-1">{tier}</h3>
        <div className="flex items-baseline gap-1 mb-2">
          <span className="text-4xl font-light text-white" style={{ fontFamily: "'JetBrains Mono', monospace" }}>
            ${displayPrice}
          </span>
          <span className="text-slate-400 text-sm">/mo</span>
        </div>
        {isYearly && price > 0 && (
          <p className="text-xs text-emerald-400">Save ${(price - yearlyPrice) * 12}/yr</p>
        )}
      </div>
      <ul className="space-y-3 flex-1 mb-8">
        {features.map((f) => (
          <li key={f} className="flex items-start gap-2.5 text-sm text-slate-300">
            <Check size={15} className="text-emerald-400 mt-0.5 flex-shrink-0" />
            {f}
          </li>
        ))}
      </ul>
      <button
        className={`w-full py-3 rounded-xl text-sm font-medium transition-cinematic ${
          highlighted
            ? "bg-indigo-600 hover:bg-indigo-500 text-white"
            : "border border-white/10 hover:border-indigo-500/50 text-white hover:bg-indigo-500/10"
        }`}
        style={highlighted ? { boxShadow: "0 0 20px rgba(99, 102, 241, 0.3)" } : {}}
      >
        {price === 0 ? "Get Started Free" : "Start Pro Trial"}
      </button>
    </motion.div>
  );
}

export function LandingPage() {
  const navigate = useNavigate();
  const [isYearly, setIsYearly] = useState(false);
  const heroRef = useRef(null);

  const features = [
    { icon: Terminal, title: "Live Terminal Simulator", desc: "Type real commands in a scripted production environment. Feel the pressure of real incidents." },
    { icon: BarChart3, title: "Skill Radar Analytics", desc: "6-axis skill breakdown: Diagnosis, Speed, Command Accuracy, Decision Quality, Communication, Recovery." },
    { icon: Shield, title: "150+ Scenario Library", desc: "Kubernetes, Docker, AWS, CI/CD, Monitoring, Database, and Networking scenarios from real incidents." },
    { icon: Clock, title: "Timed Pressure Mode", desc: "Every scenario runs against the clock. SLA countdowns build real on-call muscle memory." },
    { icon: Zap, title: "Instant Feedback Engine", desc: "Scored decisions with detailed explanations of why each choice matters in production." },
    { icon: Star, title: "Rank & Streak Tracking", desc: "Compete on leaderboards, maintain streaks, and watch your SRE rating climb." },
  ];

  return (
    <div className="noise-overlay min-h-screen" style={{ background: "linear-gradient(135deg, #0A0F1C 0%, #050811 100%)" }}>
      <Navbar />

      {/* Hero */}
      <section className="relative min-h-screen flex items-center justify-center pt-16 overflow-hidden">
        {/* Background glow orbs */}
        <div
          className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full pointer-events-none"
          style={{ background: "radial-gradient(circle, rgba(99,102,241,0.12) 0%, transparent 70%)" }}
        />
        <div
          className="absolute bottom-1/4 right-1/4 w-80 h-80 rounded-full pointer-events-none"
          style={{ background: "radial-gradient(circle, rgba(34,211,238,0.08) 0%, transparent 70%)" }}
        />

        <div className="max-w-7xl mx-auto px-6 grid lg:grid-cols-2 gap-16 items-center py-20">
          {/* Left: Text */}
          <div>
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1] }}
            >
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-indigo-500/30 bg-indigo-500/10 mb-6">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse" />
                <span className="text-xs text-indigo-300 font-medium" style={{ fontFamily: "'JetBrains Mono', monospace" }}>
                  v2.0 — Now with 150+ scenarios
                </span>
              </div>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1, ease: [0.4, 0, 0.2, 1] }}
              className="font-light text-white leading-none mb-6"
              style={{ fontSize: "clamp(48px, 7vw, 72px)", letterSpacing: "-0.03em", fontFamily: "'Inter', sans-serif" }}
            >
              Master DevOps
              <br />
              <span
                style={{
                  background: "linear-gradient(135deg, #6366F1 0%, #22D3EE 100%)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  backgroundClip: "text",
                }}
              >
                Incidents
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2, ease: [0.4, 0, 0.2, 1] }}
              className="text-lg text-slate-400 mb-10 max-w-lg"
              style={{ lineHeight: 1.7 }}
            >
              The cinematic DevOps interview simulator. Train on real-world P0 incidents, sharpen your on-call instincts, and prove you can handle production under pressure.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3, ease: [0.4, 0, 0.2, 1] }}
              className="flex flex-wrap items-center gap-4"
            >
              <motion.button
                whileHover={{ scale: 1.02, y: -2 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => navigate("/dashboard")}
                className="flex items-center gap-2 px-7 py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-sm transition-cinematic"
                style={{ boxShadow: "0 0 30px rgba(99, 102, 241, 0.4), 0 0 60px rgba(99, 102, 241, 0.2)" }}
              >
                Start Training
                <ChevronRight size={16} />
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.02, y: -2 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => navigate("/dashboard")}
                className="flex items-center gap-2 px-7 py-3.5 rounded-xl border text-white font-medium text-sm transition-cinematic hover:bg-white/5"
                style={{ borderColor: "rgba(34, 211, 238, 0.4)", color: "#22D3EE" }}
              >
                <Terminal size={16} />
                View Demo
              </motion.button>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.5 }}
              className="flex items-center gap-6 mt-10"
            >
              {[["150+", "Scenarios"], ["10k+", "Engineers"], ["94%", "Pass Rate"]].map(([num, label]) => (
                <div key={label}>
                  <div className="text-xl font-semibold text-white" style={{ fontFamily: "'JetBrains Mono', monospace" }}>{num}</div>
                  <div className="text-xs text-slate-500">{label}</div>
                </div>
              ))}
            </motion.div>
          </div>

          {/* Right: Terminal mockup */}
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.2, ease: [0.4, 0, 0.2, 1] }}
          >
            <HeroTerminal />
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-24">
        <div className="max-w-7xl mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <h2 className="font-light text-white mb-4" style={{ fontSize: "48px", letterSpacing: "-0.03em" }}>
              Built for the on-call trenches
            </h2>
            <p className="text-slate-400 text-lg max-w-2xl mx-auto" style={{ lineHeight: 1.7 }}>
              Every feature designed to simulate the cognitive load of real production incidents.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f, i) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                whileHover={{ y: -4 }}
                className="glass-card rounded-xl p-6 transition-cinematic"
              >
                <div
                  className="w-10 h-10 rounded-lg bg-indigo-500/15 border border-indigo-500/25 flex items-center justify-center mb-4"
                  style={{ boxShadow: "0 0 10px rgba(99, 102, 241, 0.2)" }}
                >
                  <f.icon size={18} className="text-indigo-400" />
                </div>
                <h3 className="text-white font-medium mb-2">{f.title}</h3>
                <p className="text-slate-400 text-sm" style={{ lineHeight: 1.7 }}>{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Scenario preview */}
      <section id="scenarios" className="py-24 border-t border-white/5">
        <div className="max-w-7xl mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="font-light text-white mb-4" style={{ fontSize: "48px", letterSpacing: "-0.03em" }}>
              Real incident scenarios
            </h2>
            <p className="text-slate-400 text-lg max-w-2xl mx-auto">
              Sourced from actual production postmortems. Every scenario is realistic, time-pressured, and scored.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              { title: "K8s CrashLoopBackOff", cat: "Kubernetes", sev: "HIGH", diff: "Senior", points: 500, time: "5 min" },
              { title: "AWS EC2 CPU Spike — DDoS", cat: "AWS", sev: "HIGH", diff: "Mid", points: 350, time: "4 min" },
              { title: "CI/CD OOM Kill — Pipeline", cat: "CI/CD", sev: "MEDIUM", diff: "Junior", points: 200, time: "3 min" },
            ].map((s, i) => (
              <motion.div
                key={s.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                whileHover={{ y: -4, scale: 1.01 }}
                className="glass-card rounded-xl p-6 cursor-pointer transition-cinematic group"
                onClick={() => navigate("/dashboard")}
              >
                <div className="flex items-start justify-between mb-4">
                  <span
                    className={`text-xs font-semibold px-2 py-0.5 rounded ${
                      s.sev === "HIGH" ? "text-red-400 bg-red-500/15 border border-red-500/30" : "text-amber-400 bg-amber-500/15 border border-amber-500/30"
                    }`}
                    style={{ fontFamily: "'JetBrains Mono', monospace" }}
                  >
                    {s.sev}
                  </span>
                  <span className="text-xs text-slate-500">{s.cat}</span>
                </div>
                <h3 className="text-white font-medium mb-3 group-hover:text-indigo-300 transition-cinematic">{s.title}</h3>
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>{s.diff}</span>
                  <span style={{ fontFamily: "'JetBrains Mono', monospace" }} className="text-cyan-400">{s.points} pts</span>
                  <span>{s.time}</span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-24 border-t border-white/5">
        <div className="max-w-6xl mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="font-light text-white mb-4" style={{ fontSize: "48px", letterSpacing: "-0.03em" }}>
              Invest in your incident IQ
            </h2>

            {/* Billing toggle */}
            <div className="inline-flex items-center gap-3 mt-6 p-1 rounded-full border border-white/10 bg-white/5">
              {["Monthly", "Yearly"].map((t) => (
                <button
                  key={t}
                  onClick={() => setIsYearly(t === "Yearly")}
                  className={`px-5 py-2 rounded-full text-sm font-medium transition-cinematic ${
                    (t === "Yearly") === isYearly
                      ? "bg-indigo-600 text-white"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  {t}
                  {t === "Yearly" && <span className="ml-1.5 text-xs text-emerald-400">–20%</span>}
                </button>
              ))}
            </div>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8 items-center">
            <PricingCard
              tier="Free"
              price={0}
              yearlyPrice={0}
              isYearly={isYearly}
              features={["10 scenarios per month", "Basic skill tracking", "Community leaderboard", "Terminal simulator"]}
            />
            <PricingCard
              tier="Pro"
              price={29}
              yearlyPrice={23}
              isYearly={isYearly}
              highlighted
              badge="Most Popular"
              features={["Unlimited scenarios", "Full radar analytics", "Priority leaderboard", "All categories", "Detailed feedback", "Interview prep mode"]}
            />
            <PricingCard
              tier="Team"
              price={99}
              yearlyPrice={79}
              isYearly={isYearly}
              features={["Everything in Pro", "Up to 10 members", "Team analytics", "Custom scenarios", "Dedicated support", "SSO & audit logs"]}
            />
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 py-12">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <Logo size="sm" />
          <p className="text-sm text-slate-600">© 2024 IncidentIQ. Built for engineers who ship.</p>
          <div className="flex items-center gap-6">
            {["Privacy", "Terms", "Docs"].map((l) => (
              <a key={l} href="#" className="text-sm text-slate-600 hover:text-slate-400 transition-cinematic">{l}</a>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}
