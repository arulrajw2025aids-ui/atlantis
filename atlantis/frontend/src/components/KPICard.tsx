import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import type { LucideIcon } from "lucide-react";
import clsx from "clsx";

function useCountUp(target: number, duration = 900) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    let raf: number;
    const start = performance.now();
    const tick = (now: number) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(target * eased);
      if (progress < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);
  return value;
}

export default function KPICard({
  label,
  value,
  suffix = "",
  decimals = 0,
  icon: Icon,
  accent = "accent",
  delay = 0,
  trend,
}: {
  label: string;
  value: number;
  suffix?: string;
  decimals?: number;
  icon: LucideIcon;
  accent?: "accent" | "danger" | "success" | "purple";
  delay?: number;
  trend?: string;
}) {
  const animated = useCountUp(value);
  const colorMap = {
    accent: "text-accent bg-accent/10",
    danger: "text-danger bg-danger/10",
    success: "text-success bg-success/10",
    purple: "text-purple bg-purple/10",
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      whileHover={{ y: -2, scale: 1.01 }}
      className="rounded-atl border border-border bg-card p-5 hover:border-accent/25 transition-colors cursor-default"
    >
      <div className="flex items-start justify-between mb-4">
        <span className="text-xs font-medium text-ink-500">{label}</span>
        <div className={clsx("w-8 h-8 rounded-lg flex items-center justify-center", colorMap[accent])}>
          <Icon size={15} />
        </div>
      </div>
      <div className="flex items-baseline gap-2">
        <span className="text-2xl font-semibold text-ink-100 tracking-tight">
          {animated.toFixed(decimals)}
          {suffix}
        </span>
      </div>
      {trend && <p className="mt-1.5 text-xs text-ink-500">{trend}</p>}
    </motion.div>
  );
}
