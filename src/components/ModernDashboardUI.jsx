import React, { useState } from 'react';
import {
  TrendingUp,
  Users,
  CreditCard,
  QrCode,
  DollarSign,
  AlertCircle,
  ArrowUpRight,
  ArrowDownRight,
  CheckCircle2,
  Calendar,
  Sparkles,
  BarChart3,
  PieChart,
  ChevronRight,
  Activity,
  Layers,
  Send,
  Bell,
  Cake,
  Clock,
  Compass,
  Zap,
  ArrowRight
} from 'lucide-react';
import { formatINR } from '../utils/format.js';

/**
 * Generates an SVG cubic bezier smooth spline through arbitrary (x, y) coordinates.
 * Matches the organic wave curve style shown in reference Image 1 ("Nine weeks").
 */
function getSmoothSplinePath(points) {
  if (!points || points.length === 0) return '';
  if (points.length === 1) return `M ${points[0].x},${points[0].y}`;

  let path = `M ${points[0].x},${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i === 0 ? i : i - 1];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] || p2;

    const cp1x = p1.x + (p2.x - p0.x) / 5;
    const cp1y = p1.y + (p2.y - p0.y) / 5;
    const cp2x = p2.x - (p3.x - p1.x) / 5;
    const cp2y = p2.y - (p3.y - p1.y) / 5;

    path += ` C ${cp1x.toFixed(1)},${cp1y.toFixed(1)} ${cp2x.toFixed(1)},${cp2y.toFixed(1)} ${p2.x.toFixed(1)},${p2.y.toFixed(1)}`;
  }
  return path;
}

/**
 * Reusable Modern Interactive Stat Card
 * Styled directly after the horizontal pill-style stat cards from reference Images 1 & 2:
 * - Rounded-3xl / 2rem corners
 * - Soft pastel translucent tint & inner neumorphic glow
 * - Category label on top (e.g. "Minutes · 30 days" / "Songs played")
 * - Big, clean, high-contrast bold numbers
 */
export function ModernStatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  trendType = 'up',
  colorScheme = 'indigo',
  onClick,
  badge,
  theme = 'v7-dark'
}) {
  const isLight = theme === 'lullo-light';

  // High-end palettes without any annoying violet/purple: fresh emerald, ocean cyan, teal, amber, sky, and coral rose
  const schemeStyles = {
    emerald: {
      lightBg: 'bg-[#edf6f2] border-[#d3ebd9] text-[#1b3d2b]',
      lightBadge: 'bg-[#2d7d52] text-white',
      darkBg: 'bg-emerald-950/40 border-emerald-500/25 hover:border-emerald-400/50',
      darkGlow: 'hover:shadow-emerald-500/20',
      accent: 'text-emerald-400',
      iconBox: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
    },
    cyan: {
      lightBg: 'bg-[#e6f4f8] border-[#cbe8f0] text-[#133c46]',
      lightBadge: 'bg-[#0e7490] text-white',
      darkBg: 'bg-cyan-950/40 border-cyan-500/25 hover:border-cyan-400/50',
      darkGlow: 'hover:shadow-cyan-500/20',
      accent: 'text-cyan-400',
      iconBox: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30'
    },
    teal: {
      lightBg: 'bg-[#e8f6f5] border-[#ccece9] text-[#163e3b]',
      lightBadge: 'bg-[#0f766e] text-white',
      darkBg: 'bg-teal-950/40 border-teal-500/25 hover:border-teal-400/50',
      darkGlow: 'hover:shadow-teal-500/20',
      accent: 'text-teal-400',
      iconBox: 'bg-teal-500/15 text-teal-300 border-teal-500/30'
    },
    amber: {
      lightBg: 'bg-[#fbf4db] border-[#ede0b8] text-[#3d3215]',
      lightBadge: 'bg-[#9c7827] text-white',
      darkBg: 'bg-amber-950/40 border-amber-500/25 hover:border-amber-400/50',
      darkGlow: 'hover:shadow-amber-500/20',
      accent: 'text-amber-400',
      iconBox: 'bg-amber-500/15 text-amber-300 border-amber-500/30'
    },
    sky: {
      lightBg: 'bg-[#eaf4fb] border-[#d1e6f7] text-[#193a54]',
      lightBadge: 'bg-[#0369a1] text-white',
      darkBg: 'bg-sky-950/40 border-sky-500/25 hover:border-sky-400/50',
      darkGlow: 'hover:shadow-sky-500/20',
      accent: 'text-sky-400',
      iconBox: 'bg-sky-500/15 text-sky-300 border-sky-500/30'
    },
    rose: {
      lightBg: 'bg-[#fbeeed] border-[#edd3d1] text-[#3d1f1e]',
      lightBadge: 'bg-[#aa4440] text-white',
      darkBg: 'bg-rose-950/40 border-rose-500/25 hover:border-rose-400/50',
      darkGlow: 'hover:shadow-rose-500/20',
      accent: 'text-rose-400',
      iconBox: 'bg-rose-500/15 text-rose-300 border-rose-500/30'
    },
    indigo: {
      lightBg: 'bg-[#edf6f2] border-[#d3ebd9] text-[#1b3d2b]',
      lightBadge: 'bg-[#2d7d52] text-white',
      darkBg: 'bg-emerald-950/40 border-emerald-500/25 hover:border-emerald-400/50',
      darkGlow: 'hover:shadow-emerald-500/20',
      accent: 'text-emerald-400',
      iconBox: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
    },
    purple: {
      lightBg: 'bg-[#e6f4f8] border-[#cbe8f0] text-[#133c46]',
      lightBadge: 'bg-[#0e7490] text-white',
      darkBg: 'bg-cyan-950/40 border-cyan-500/25 hover:border-cyan-400/50',
      darkGlow: 'hover:shadow-cyan-500/20',
      accent: 'text-cyan-400',
      iconBox: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30'
    }
  };

  const scheme = schemeStyles[colorScheme] || schemeStyles.indigo;

  return (
    <div
      onClick={onClick}
      className={`group relative overflow-hidden rounded-[1.75rem] p-4 sm:p-5 border transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-xl backdrop-blur-xl ${
        isLight
          ? `${scheme.lightBg} shadow-[0_4px_20px_rgba(0,0,0,0.04)]`
          : `${scheme.darkBg} shadow-[0_8px_32px_rgba(0,0,0,0.35)] ${scheme.darkGlow}`
      } ${onClick ? 'cursor-pointer' : ''}`}
    >
      {/* Top subtle highlight shimmer */}
      <div className="absolute top-0 inset-x-0 h-[1.5px] bg-gradient-to-r from-transparent via-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />

      {/* Card Content Layout */}
      <div className="flex flex-col justify-between h-full space-y-2">
        {/* Category Label (e.g. "Minutes · 30 days" style from Image 1) */}
        <div className="flex items-center justify-between gap-2">
          <span
            className={`text-[11px] font-bold tracking-tight block truncate ${
              isLight ? 'text-[#6b7c6f]' : 'text-slate-400'
            }`}
          >
            {title}
          </span>
          {Icon && (
            <div
              className={`w-7 h-7 rounded-xl border flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-110 shadow-xs ${
                isLight ? 'bg-white/80 border-[#dce5d8] text-[#334237]' : scheme.iconBox
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
            </div>
          )}
        </div>

        {/* Primary Big Number */}
        <div
          className={`text-2xl sm:text-3xl font-black tracking-tight leading-none ${
            isLight ? 'text-[#1c2820]' : 'text-white'
          }`}
        >
          {value}
        </div>

        {/* Subtitle / Micro Trend Pill */}
        <div className="flex items-center gap-1.5 pt-0.5 flex-wrap">
          {trend && (
            <span
              className={`inline-flex items-center gap-0.5 text-[10px] font-black px-1.5 py-0.5 rounded-md ${
                trendType === 'up'
                  ? isLight
                    ? 'bg-emerald-100/90 text-emerald-800'
                    : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                  : trendType === 'down'
                  ? isLight
                    ? 'bg-rose-100/90 text-rose-800'
                    : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                  : isLight
                  ? 'bg-stone-200/80 text-stone-700'
                  : 'bg-white/10 text-slate-300 border border-white/10'
              }`}
            >
              {trendType === 'up' ? (
                <ArrowUpRight className="w-3 h-3" />
              ) : trendType === 'down' ? (
                <ArrowDownRight className="w-3 h-3" />
              ) : null}
              {trend}
            </span>
          )}
          <span
            className={`text-[11px] font-medium truncate max-w-full ${
              isLight ? 'text-[#7d8b80]' : 'text-slate-400'
            }`}
          >
            {subtitle}
          </span>
        </div>
      </div>
    </div>
  );
}

/**
 * 1. Nine Weeks / Months Smooth Spline Area Wave Chart
 * Meticulously modeled after reference Image 1 ("Nine weeks - Minutes listened each week"):
 * - Smooth natural cubic bezier wave curve
 * - Warm/emerald gradient area fill underneath
 * - Dotted guidelines
 * - Metric toggles ("Minutes / Songs" style)
 * - Interactive hover tooltips
 */
export function NineWeeksWaveChart({
  feesData = [
    { month: 'Jul', collection: 65000, expense: 40000, label: 'July' },
    { month: 'Aug', collection: 78000, expense: 45000, label: 'August' },
    { month: 'Sep', collection: 85000, expense: 50000, label: 'September' },
    { month: 'Oct', collection: 95000, expense: 55000, label: 'October' },
    { month: 'Nov', collection: 92000, expense: 48000, label: 'November (Live)' }
  ],
  theme = 'v7-dark'
}) {
  const isLight = theme === 'lullo-light';
  const [metricMode, setMetricMode] = useState('collections'); // 'collections' | 'expenses' | 'surplus'
  const [hoveredIdx, setHoveredIdx] = useState(null);

  // SVG canvas coordinates
  const svgWidth = 620;
  const svgHeight = 220;
  const paddingX = 40;
  const paddingTop = 25;
  const paddingBottom = 35;

  const maxVal = Math.max(
    ...feesData.map((d) => {
      if (metricMode === 'collections') return d.collection;
      if (metricMode === 'expenses') return d.expense;
      return d.collection - d.expense;
    }),
    100000
  );

  const usableWidth = svgWidth - paddingX * 2;
  const usableHeight = svgHeight - paddingTop - paddingBottom;

  // Compute (x, y) plot points
  const points = feesData.map((d, i) => {
    const rawVal =
      metricMode === 'collections'
        ? d.collection
        : metricMode === 'expenses'
        ? d.expense
        : d.collection - d.expense;

    const x = paddingX + (i / Math.max(1, feesData.length - 1)) * usableWidth;
    const y = paddingTop + usableHeight - (rawVal / maxVal) * usableHeight;
    return { x, y, rawVal, data: d, index: i };
  });

  const splineD = getSmoothSplinePath(points);

  // Close the area path down to the baseline
  const areaD =
    points.length > 0
      ? `${splineD} L ${points[points.length - 1].x},${paddingTop + usableHeight} L ${points[0].x},${paddingTop + usableHeight} Z`
      : '';

  return (
    <div
      className={`rounded-[2rem] p-5 sm:p-7 border backdrop-blur-2xl transition-all duration-300 ${
        isLight
          ? 'bg-[#fcf7f1]/90 border-[#e8ded0] shadow-[0_12px_36px_rgba(100,70,40,0.06)] text-[#2d251e]'
          : 'bg-[#0e271e]/75 border-emerald-500/20 shadow-[0_16px_40px_rgba(0,0,0,0.4)] text-white'
      }`}
    >
      {/* Chart Top Bar with Title & Toggle Pills */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-black/5 dark:border-white/10">
        <div>
          <h3
            className={`text-base sm:text-lg font-black tracking-tight ${
              isLight ? 'text-[#2b211a]' : 'text-white'
            }`}
          >
            Session Flow Curve
          </h3>
          <p
            className={`text-xs font-medium mt-0.5 ${
              isLight ? 'text-[#7e6f63]' : 'text-slate-400'
            }`}
          >
            Fee collections vs institutional expenses each cycle
          </p>
        </div>

        {/* Toggle Pills (Image 1 "Minutes / Songs" style) */}
        <div
          className={`flex items-center gap-1 p-1 rounded-2xl border self-start sm:self-auto ${
            isLight ? 'bg-[#ede3d5]/70 border-[#ded3c3]' : 'bg-black/40 border-white/10'
          }`}
        >
          <button
            type="button"
            onClick={() => setMetricMode('collections')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
              metricMode === 'collections'
                ? isLight
                  ? 'bg-white text-[#994d2c] shadow-sm font-black'
                  : 'bg-emerald-500 text-slate-950 font-black shadow-md'
                : isLight
                ? 'text-[#706155] hover:text-[#2d251e]'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Collections
          </button>
          <button
            type="button"
            onClick={() => setMetricMode('expenses')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
              metricMode === 'expenses'
                ? isLight
                  ? 'bg-white text-[#994d2c] shadow-sm font-black'
                  : 'bg-rose-500 text-white font-black shadow-md'
                : isLight
                ? 'text-[#706155] hover:text-[#2d251e]'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Expenses
          </button>
          <button
            type="button"
            onClick={() => setMetricMode('surplus')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
              metricMode === 'surplus'
                ? isLight
                  ? 'bg-white text-[#994d2c] shadow-sm font-black'
                  : 'bg-cyan-500 text-slate-950 font-black shadow-md'
                : isLight
                ? 'text-[#706155] hover:text-[#2d251e]'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Net Surplus
          </button>
        </div>
      </div>

      {/* SVG Smooth Wave Canvas */}
      <div className="relative pt-4 overflow-hidden">
        <svg
          viewBox={`0 0 ${svgWidth} ${svgHeight}`}
          className="w-full h-52 sm:h-64 overflow-visible select-none"
        >
          <defs>
            <linearGradient id="waveAreaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop
                offset="0%"
                stopColor={
                  metricMode === 'collections'
                    ? isLight
                      ? '#d67140'
                      : '#10b981'
                    : metricMode === 'expenses'
                    ? '#f43f5e'
                    : '#06b6d4'
                }
                stopOpacity={isLight ? 0.35 : 0.4}
              />
              <stop
                offset="100%"
                stopColor={
                  metricMode === 'collections'
                    ? isLight
                      ? '#d67140'
                      : '#10b981'
                    : metricMode === 'expenses'
                    ? '#f43f5e'
                    : '#06b6d4'
                }
                stopOpacity={0.0}
              />
            </linearGradient>
          </defs>

          {/* Dotted Horizontal Guidelines */}
          {[0.25, 0.5, 0.75, 1].map((pct, i) => {
            const gy = paddingTop + usableHeight * (1 - pct);
            const valLabel = `${Math.round((maxVal * pct) / 1000)}k`;
            return (
              <g key={i}>
                <line
                  x1={paddingX}
                  y1={gy}
                  x2={svgWidth - paddingX}
                  y2={gy}
                  stroke={isLight ? 'rgba(160, 140, 120, 0.25)' : 'rgba(255, 255, 255, 0.1)'}
                  strokeDasharray="4 4"
                  strokeWidth="1"
                />
                <text
                  x={paddingX - 8}
                  y={gy + 3}
                  textAnchor="end"
                  fontSize="9"
                  fontWeight="600"
                  fill={isLight ? '#998a7c' : 'rgba(255, 255, 255, 0.4)'}
                >
                  {valLabel}
                </text>
              </g>
            );
          })}

          {/* Smooth Gradient Area Fill */}
          <path d={areaD} fill="url(#waveAreaGrad)" />

          {/* Main Smooth Wave Curve Line (Image 1 signature style) */}
          <path
            d={splineD}
            fill="none"
            stroke={
              metricMode === 'collections'
                ? isLight
                  ? '#b85d34'
                  : '#34d399'
                : metricMode === 'expenses'
                ? '#f43f5e'
                : '#22d3ee'
            }
            strokeWidth={isLight ? '3' : '3.5'}
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Interactive Plot Nodes & Hover Guides */}
          {points.map((pt) => {
            const isHovered = hoveredIdx === pt.index;
            return (
              <g
                key={pt.index}
                onMouseEnter={() => setHoveredIdx(pt.index)}
                onMouseLeave={() => setHoveredIdx(null)}
                className="cursor-pointer"
              >
                {/* Vertical Cursor Guide when hovered */}
                {isHovered && (
                  <line
                    x1={pt.x}
                    y1={paddingTop}
                    x2={pt.x}
                    y2={paddingTop + usableHeight}
                    stroke={isLight ? '#b85d34' : '#34d399'}
                    strokeDasharray="3 3"
                    strokeWidth="1.5"
                    opacity="0.8"
                  />
                )}

                {/* Point Halo Circle */}
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={isHovered ? 8 : 4.5}
                  fill={isLight ? '#fff' : '#0e271e'}
                  stroke={
                    metricMode === 'collections'
                      ? isLight
                        ? '#b85d34'
                        : '#34d399'
                      : metricMode === 'expenses'
                      ? '#f43f5e'
                      : '#22d3ee'
                  }
                  strokeWidth={isHovered ? 3.5 : 2.5}
                  className="transition-all duration-200"
                />

                {/* X-axis Month Label */}
                <text
                  x={pt.x}
                  y={paddingTop + usableHeight + 18}
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight={isHovered ? '800' : '600'}
                  fill={
                    isHovered
                      ? isLight
                        ? '#b85d34'
                        : '#34d399'
                      : isLight
                      ? '#7d6e61'
                      : 'rgba(255, 255, 255, 0.5)'
                  }
                >
                  {pt.data.month}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Floating Tooltip Card */}
        {hoveredIdx !== null && points[hoveredIdx] && (
          <div
            className={`absolute z-30 pointer-events-none p-3 rounded-2xl border shadow-xl backdrop-blur-xl -translate-x-1/2 animate-in fade-in zoom-in-95 duration-150 ${
              isLight
                ? 'bg-white/95 border-[#e0d3c1] text-[#2d251e]'
                : 'bg-slate-950/95 border-emerald-500/40 text-white'
            }`}
            style={{
              left: `${(points[hoveredIdx].x / svgWidth) * 100}%`,
              top: '10px'
            }}
          >
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              {points[hoveredIdx].data.label}
            </div>
            <div className="text-sm font-black mt-0.5">
              {formatINR(points[hoveredIdx].rawVal)}
            </div>
            <div className="text-[10px] text-emerald-400 font-semibold flex items-center gap-1 mt-0.5">
              <Sparkles className="w-2.5 h-2.5" /> Verified Ledger Cycle
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * 2. Radial Polar Clock Gauge Chart
 * Meticulously modeled after reference Image 1 ("When you listen - Minutes by hour, 30 days"):
 * - Radial segments radiating around a 360-degree polar circle
 * - Pastel multi-color arc bars (coral, amber, teal, sky, lavender)
 * - Central circular card with bold peak arrival time ("08:30" / "94.8%")
 * - Class distribution breakdown meters below
 */
export function RadialAttendanceClock({
  totalStudents = 5,
  classDistribution = [
    { cls: 'Class 10', count: 3, pct: 60, color: 'bg-emerald-500' },
    { cls: 'Class 12', count: 2, pct: 40, color: 'bg-teal-400' }
  ],
  theme = 'v7-dark'
}) {
  const isLight = theme === 'lullo-light';

  // 24 Radial Hour Bars radiating outward with soothing emerald, ocean cyan, teal, and warm amber tones (NO violet!)
  const bars = [
    { hour: 0, height: 10, color: '#f59e0b' },
    { hour: 2, height: 8, color: '#f97316' },
    { hour: 4, height: 12, color: '#0ea5e9' },
    { hour: 6, height: 20, color: '#06b6d4' },
    { hour: 7, height: 32, color: '#14b8a6' },
    { hour: 8, height: 42, color: '#10b981' }, // Peak Arrival
    { hour: 9, height: 38, color: '#34d399' },
    { hour: 10, height: 30, color: '#84cc16' },
    { hour: 11, height: 26, color: '#eab308' },
    { hour: 12, height: 34, color: '#f97316' }, // Lunch / Assembly
    { hour: 13, height: 28, color: '#06b6d4' },
    { hour: 14, height: 24, color: '#0ea5e9' },
    { hour: 15, height: 22, color: '#14b8a6' },
    { hour: 16, height: 36, color: '#10b981' }, // Dispersal Bell
    { hour: 18, height: 14, color: '#84cc16' },
    { hour: 20, height: 10, color: '#f59e0b' },
    { hour: 22, height: 8, color: '#f97316' }
  ];

  const cx = 110;
  const cy = 110;
  const innerRadius = 45;

  return (
    <div
      className={`rounded-[2rem] p-5 sm:p-7 border backdrop-blur-2xl flex flex-col justify-between transition-all duration-300 ${
        isLight
          ? 'bg-[#fcf7f1]/90 border-[#e8ded0] shadow-[0_12px_36px_rgba(100,70,40,0.06)] text-[#2d251e]'
          : 'bg-[#0e271e]/75 border-emerald-500/20 shadow-[0_16px_40px_rgba(0,0,0,0.4)] text-white'
      }`}
    >
      {/* Header */}
      <div className="border-b border-black/5 dark:border-white/10 pb-3">
        <h3
          className={`text-base font-black tracking-tight ${
            isLight ? 'text-[#2b211a]' : 'text-white'
          }`}
        >
          When They Arrive
        </h3>
        <p
          className={`text-xs font-medium mt-0.5 ${
            isLight ? 'text-[#7e6f63]' : 'text-slate-400'
          }`}
        >
          Daily arrival by hour · 30 days
        </p>
      </div>

      {/* Radial Polar Clock Canvas (Exact match of Image 1 right chart) */}
      <div className="relative flex items-center justify-center my-3">
        <svg viewBox="0 0 220 220" className="w-52 h-52 select-none">
          {/* Compass Hour Markers */}
          <text x={cx} y={16} textAnchor="middle" fontSize="9" fontWeight="700" fill={isLight ? '#8a7b6e' : '#64748b'}>00</text>
          <text x={212} y={cy + 3} textAnchor="end" fontSize="9" fontWeight="700" fill={isLight ? '#8a7b6e' : '#64748b'}>06</text>
          <text x={cx} y={212} textAnchor="middle" fontSize="9" fontWeight="700" fill={isLight ? '#8a7b6e' : '#64748b'}>12</text>
          <text x={8} y={cy + 3} textAnchor="start" fontSize="9" fontWeight="700" fill={isLight ? '#8a7b6e' : '#64748b'}>18</text>

          {/* Dotted Radial Guide Ring */}
          <circle
            cx={cx}
            cy={cy}
            r={innerRadius - 4}
            fill="none"
            stroke={isLight ? 'rgba(160, 140, 120, 0.3)' : 'rgba(255, 255, 255, 0.15)'}
            strokeDasharray="2 3"
            strokeWidth="1.5"
          />

          {/* Radiating Bars */}
          {bars.map((b, i) => {
            const angleDeg = (b.hour / 24) * 360 - 90;
            const angleRad = (angleDeg * Math.PI) / 180;
            const x1 = cx + innerRadius * Math.cos(angleRad);
            const y1 = cy + innerRadius * Math.sin(angleRad);
            const x2 = cx + (innerRadius + b.height) * Math.cos(angleRad);
            const y2 = cy + (innerRadius + b.height) * Math.sin(angleRad);

            return (
              <line
                key={i}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke={b.color}
                strokeWidth="5"
                strokeLinecap="round"
                opacity={b.hour === 8 ? '1' : '0.85'}
              />
            );
          })}

          {/* Central Circular Badge (Image 1 replica: "08:00 / your peak hour") */}
          <circle
            cx={cx}
            cy={cy}
            r={innerRadius - 10}
            fill={isLight ? '#fff' : '#081711'}
            stroke={isLight ? '#e5dacb' : '#10b981'}
            strokeWidth="2"
            className="shadow-inner"
          />
          <text
            x={cx}
            y={cy - 2}
            textAnchor="middle"
            fontSize="14"
            fontWeight="900"
            fill={isLight ? '#2c221b' : '#ffffff'}
          >
            08:30
          </text>
          <text
            x={cx}
            y={cy + 11}
            textAnchor="middle"
            fontSize="7.5"
            fontWeight="700"
            fill={isLight ? '#994d2c' : '#34d399'}
            letterSpacing="0.05em"
          >
            PEAK ARRIVAL
          </text>
        </svg>
      </div>

      {/* Class Distribution Mini Progress Meters */}
      <div className="pt-2 border-t border-black/5 dark:border-white/10 space-y-2">
        <div className="flex items-center justify-between text-xs font-bold">
          <span className={isLight ? 'text-[#7e6f63]' : 'text-slate-400'}>
            Roster Demographics
          </span>
          <span className="font-mono text-emerald-400">{totalStudents} Total</span>
        </div>
        {classDistribution.map((item) => (
          <div key={item.cls} className="space-y-1">
            <div className="flex items-center justify-between text-[11px] font-semibold">
              <span className={isLight ? 'text-[#4a3f36]' : 'text-slate-300'}>{item.cls}</span>
              <span className="font-mono font-bold">{item.count} students ({item.pct}%)</span>
            </div>
            <div className="w-full h-2 rounded-full overflow-hidden bg-black/20 dark:bg-black/50 p-0.5">
              <div
                className={`h-full ${item.color} rounded-full transition-all duration-700`}
                style={{ width: `${item.pct}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * 3. Modern Interactive Action & Operational Cards
 * Directly inspired by Image 2 ("Admin Dashboard V7" 3-Plan Cards layout):
 * - Card 1: Top Fee Defaulters with Instant WhatsApp dispatch
 * - Card 2: Recent Fee Receipts Ledger
 * - Card 3: Quick Action Terminal & Shifts Hub
 */
export function ModernOperationalCards({
  students = [],
  feeTransactions = [],
  onWhatsAppClick,
  onNavigate,
  theme = 'v7-dark'
}) {
  const isLight = theme === 'lullo-light';

  const defaulters = students.filter((s) => s.balance > 0);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Card 1: Fee Recovery & WhatsApp Gateway (Image 2 Plan Card 1 style) */}
      <div
        className={`rounded-[2rem] p-5 sm:p-6 border backdrop-blur-2xl flex flex-col justify-between transition-all duration-300 ${
          isLight
            ? 'bg-[#fcf7f1]/90 border-[#e8ded0] shadow-[0_12px_36px_rgba(100,70,40,0.06)] text-[#2d251e]'
            : 'bg-[#0e271e]/75 border-emerald-500/20 shadow-[0_16px_40px_rgba(0,0,0,0.4)] text-white'
        }`}
      >
        <div>
          <div className="flex items-center justify-between border-b border-black/5 dark:border-white/10 pb-3">
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider mb-1 bg-rose-500/15 border border-rose-500/30 text-rose-400">
                <AlertCircle className="w-3 h-3" /> Priority Recovery
              </div>
              <h3 className="font-black text-base tracking-tight">Fee Defaulters Gateway</h3>
            </div>
            <button
              onClick={() => onNavigate('fees')}
              className="text-xs font-bold text-emerald-400 hover:underline flex items-center gap-1"
            >
              All →
            </button>
          </div>

          <div className="space-y-3 mt-4">
            {defaulters.length === 0 ? (
              <div className="text-center py-6 text-xs text-slate-400">
                No fee dues recorded. All accounts in good standing!
              </div>
            ) : (
              defaulters.slice(0, 3).map((stu) => (
                <div
                  key={stu.id}
                  className={`p-3.5 rounded-2xl border transition-all hover:-translate-y-0.5 flex items-center justify-between gap-3 ${
                    isLight
                      ? 'bg-white/80 border-[#e8ded0] shadow-sm'
                      : 'bg-white/[0.04] border-white/10 hover:bg-white/[0.08]'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="font-black text-xs sm:text-sm truncate">
                      {stu.full_name}
                    </div>
                    <p className="text-[11px] text-slate-400 truncate">
                      {stu.class_id} • Due: <span className="text-rose-400 font-bold">{formatINR(stu.balance)}</span>
                    </p>
                  </div>
                  <button
                    onClick={() => onWhatsAppClick(stu)}
                    className="shrink-0 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 transition shadow"
                  >
                    <Send className="w-3 h-3" /> WhatsApp
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="pt-4 border-t border-black/5 dark:border-white/10 mt-4 flex items-center justify-between text-xs font-bold">
          <span className="text-slate-400">Total Outstanding</span>
          <span className="text-rose-400 font-mono font-black">
            {formatINR(defaulters.reduce((acc, s) => acc + s.balance, 0))}
          </span>
        </div>
      </div>

      {/* Card 2: Recent Receipts Ledger (Image 2 Plan Card 2 style) */}
      <div
        className={`rounded-[2rem] p-5 sm:p-6 border backdrop-blur-2xl flex flex-col justify-between transition-all duration-300 ${
          isLight
            ? 'bg-[#fcf7f1]/90 border-[#e8ded0] shadow-[0_12px_36px_rgba(100,70,40,0.06)] text-[#2d251e]'
            : 'bg-[#0e271e]/75 border-emerald-500/20 shadow-[0_16px_40px_rgba(0,0,0,0.4)] text-white'
        }`}
      >
        <div>
          <div className="flex items-center justify-between border-b border-black/5 dark:border-white/10 pb-3">
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider mb-1 bg-emerald-500/15 border border-emerald-500/30 text-emerald-400">
                <CheckCircle2 className="w-3 h-3" /> Live Feed
              </div>
              <h3 className="font-black text-base tracking-tight">Recent Receipts Ledger</h3>
            </div>
            <span className="text-xs font-mono font-bold text-slate-400">
              {feeTransactions.length} Logged
            </span>
          </div>

          <div className="space-y-3 mt-4">
            {feeTransactions.slice(0, 3).map((tx) => {
              const st = students.find((s) => s.id === tx.student_id);
              return (
                <div
                  key={tx.id}
                  className={`p-3.5 rounded-2xl border transition-all hover:-translate-y-0.5 ${
                    isLight
                      ? 'bg-white/80 border-[#e8ded0] shadow-sm'
                      : 'bg-white/[0.04] border-white/10 hover:bg-white/[0.08]'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono font-bold text-cyan-400">
                      {tx.receipt_no}
                    </span>
                    <span className="font-black text-emerald-400">
                      {formatINR(tx.amount_paid)}
                    </span>
                  </div>
                  <div className="font-bold text-xs mt-1 truncate">
                    {st?.full_name || 'Student'} ({st?.class_id || 'Regular'})
                  </div>
                  <div className="text-[10px] text-slate-400 mt-0.5">
                    {tx.payment_mode} • {tx.payment_date || 'Today'}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <button
          onClick={() => onNavigate('fees')}
          className="w-full mt-4 py-2.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] text-xs font-bold border border-white/10 transition flex items-center justify-center gap-1.5"
        >
          <span>Open Full Fee Register</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Card 3: Quick Action Hub & Bell Schedule (Image 2 Plan Card 3 style) */}
      <div
        className={`rounded-[2rem] p-5 sm:p-6 border backdrop-blur-2xl flex flex-col justify-between transition-all duration-300 ${
          isLight
            ? 'bg-[#fcf7f1]/90 border-[#e8ded0] shadow-[0_12px_36px_rgba(100,70,40,0.06)] text-[#2d251e]'
            : 'bg-[#0e271e]/75 border-emerald-500/20 shadow-[0_16px_40px_rgba(0,0,0,0.4)] text-white'
        }`}
      >
        <div>
          <div className="flex items-center justify-between border-b border-black/5 dark:border-white/10 pb-3">
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider mb-1 bg-amber-500/15 border border-amber-500/30 text-amber-400">
                <Zap className="w-3 h-3" /> Quick Terminal
              </div>
              <h3 className="font-black text-base tracking-tight">Institutional Hub</h3>
            </div>
            <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
          </div>

          <div className="grid grid-cols-2 gap-2.5 mt-4">
            <button
              onClick={() => onNavigate('attendance')}
              className="p-3 rounded-2xl bg-teal-500/10 border border-teal-500/20 hover:bg-teal-500/20 text-left transition"
            >
              <QrCode className="w-4 h-4 text-teal-400 mb-1" />
              <div className="font-black text-xs">Barcode Scan</div>
              <div className="text-[10px] text-slate-400">Attendance</div>
            </button>
            <button
              onClick={() => onNavigate('fees')}
              className="p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 hover:bg-emerald-500/20 text-left transition"
            >
              <CreditCard className="w-4 h-4 text-emerald-400 mb-1" />
              <div className="font-black text-xs">Fee Counter</div>
              <div className="text-[10px] text-slate-400">Issue Receipt</div>
            </button>
            <button
              onClick={() => onNavigate('id-cards')}
              className="p-3 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 hover:bg-indigo-500/20 text-left transition"
            >
              <Layers className="w-4 h-4 text-indigo-400 mb-1" />
              <div className="font-black text-xs">ID Cards</div>
              <div className="text-[10px] text-slate-400">Print CR80</div>
            </button>
            <button
              onClick={() => onNavigate('birthday-card')}
              className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/20 hover:bg-amber-500/20 text-left transition"
            >
              <Cake className="w-4 h-4 text-amber-400 mb-1" />
              <div className="font-black text-xs">Birthdays</div>
              <div className="text-[10px] text-slate-400">Honors A4</div>
            </button>
          </div>
        </div>

        {/* Shift Schedule Live Pill */}
        <div className="pt-4 border-t border-black/5 dark:border-white/10 mt-4 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            <Clock className="w-3.5 h-3.5 text-amber-400" />
            <span className="font-bold">Day Shift Active</span>
          </div>
          <span className="font-mono text-[11px] text-slate-400">10:40 AM – 04:30 PM</span>
        </div>
      </div>
    </div>
  );
}

/**
 * Reusable Glassmorphic Quick Navigation Action Pills
 */
export function ModernQuickActions({ onActionClick, theme = 'v7-dark' }) {
  const isLight = theme === 'lullo-light';

  const actions = [
    { id: 'attendance', label: 'Scan Attendance', icon: QrCode, color: isLight ? 'bg-teal-50 text-teal-800 border-teal-200' : 'text-teal-300 bg-teal-500/10 border-teal-500/25 hover:bg-teal-500/20' },
    { id: 'fees', label: 'Fee Counter', icon: CreditCard, color: isLight ? 'bg-emerald-50 text-emerald-800 border-emerald-200' : 'text-emerald-300 bg-emerald-500/10 border-emerald-500/25 hover:bg-emerald-500/20' },
    { id: 'marks-entry', label: 'Marks Matrix', icon: Activity, color: isLight ? 'bg-cyan-50 text-cyan-800 border-cyan-200' : 'text-cyan-300 bg-cyan-500/10 border-cyan-500/25 hover:bg-cyan-500/20' },
    { id: 'id-cards', label: 'Print ID Cards', icon: Layers, color: isLight ? 'bg-sky-50 text-sky-800 border-sky-200' : 'text-sky-300 bg-sky-500/10 border-sky-500/25 hover:bg-sky-500/20' },
    { id: 'birthday-card', label: 'Birthday Honors', icon: Cake, color: isLight ? 'bg-amber-50 text-amber-800 border-amber-200' : 'text-amber-300 bg-amber-500/10 border-amber-500/25 hover:bg-amber-500/20' }
  ];

  return (
    <div className="flex flex-wrap items-center gap-2 pb-1">
      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mr-1 shrink-0">
        Quick Action Terminal:
      </span>
      {actions.map((act) => (
        <button
          key={act.id}
          type="button"
          onClick={() => onActionClick(act.id)}
          className={`px-3 py-1.5 rounded-xl border text-xs font-bold transition-all duration-200 flex items-center gap-1.5 backdrop-blur-md shadow-sm hover:shadow-lg hover:-translate-y-0.5 ${act.color}`}
        >
          <act.icon className="w-3.5 h-3.5" />
          <span>{act.label}</span>
        </button>
      ))}
    </div>
  );
}

/**
 * ModernAnalyticsCharts wrapper for backwards-compatibility with App.jsx
 */
export function ModernAnalyticsCharts({
  feesData,
  classDistribution,
  totalStudents,
  theme = 'v7-dark'
}) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2">
        <NineWeeksWaveChart feesData={feesData} theme={theme} />
      </div>
      <div>
        <RadialAttendanceClock
          totalStudents={totalStudents}
          classDistribution={classDistribution}
          theme={theme}
        />
      </div>
    </div>
  );
}
