'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  Cell,
  RadialBarChart,
  RadialBar,
  ComposedChart,
} from 'recharts';
import { cn } from '../lib/utils';

const CHART_COLORS = {
  primary: '#0ea5e9',
  accent: '#d946ef',
  success: '#10b981',
  warning: '#f59e0b',
  danger: '#ef4444',
  muted: '#64748b',
};

const GRADIENT_IDS = {
  primary: 'gradient-primary',
  accent: 'gradient-accent',
  success: 'gradient-success',
  warning: 'gradient-warning',
  danger: 'gradient-danger',
};

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <motion.div
        className="glass-card p-3 rounded-xl border border-primary-500/20 shadow-glow"
        initial={{ opacity: 0, scale: 0.9, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 10 }}
      >
        <p className="text-xs text-dark-400 mb-2">{label}</p>
        {payload.map((entry: any, index: number) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.05 }}
            className="flex items-center gap-2 text-sm"
          >
            <div
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: entry.color }}
            />
            <span className="text-white font-medium">{entry.name}:</span>
            <span className="text-dark-300 font-mono">{entry.value.toLocaleString()}</span>
          </motion.div>
        ))}
      </motion.div>
    );
  }
  return null;
};

const GradientDefs = () => (
  <defs>
    <linearGradient id={GRADIENT_IDS.primary} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor={CHART_COLORS.primary} stopOpacity={0.4} />
      <stop offset="100%" stopColor={CHART_COLORS.primary} stopOpacity={0} />
    </linearGradient>
    <linearGradient id={GRADIENT_IDS.accent} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor={CHART_COLORS.accent} stopOpacity={0.4} />
      <stop offset="100%" stopColor={CHART_COLORS.accent} stopOpacity={0} />
    </linearGradient>
    <linearGradient id={GRADIENT_IDS.success} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor={CHART_COLORS.success} stopOpacity={0.4} />
      <stop offset="100%" stopColor={CHART_COLORS.success} stopOpacity={0} />
    </linearGradient>
    <linearGradient id={GRADIENT_IDS.warning} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor={CHART_COLORS.warning} stopOpacity={0.4} />
      <stop offset="100%" stopColor={CHART_COLORS.warning} stopOpacity={0} />
    </linearGradient>
    <linearGradient id={GRADIENT_IDS.danger} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor={CHART_COLORS.danger} stopOpacity={0.4} />
      <stop offset="100%" stopColor={CHART_COLORS.danger} stopOpacity={0} />
    </linearGradient>
  </defs>
);

interface AreaChartProps {
  data: Array<Record<string, any>>;
  xKey: string;
  yKeys: Array<{ key: string; name: string; color: string; gradient: string }>;
  height?: number;
  className?: string;
  title?: string;
  subtitle?: string;
}

export const AnimatedAreaChart: React.FC<AreaChartProps> = ({
  data,
  xKey,
  yKeys,
  height = 300,
  className,
  title,
  subtitle,
}) => {
  const [animationProgress, setAnimationProgress] = useState(0);

  React.useEffect(() => {
    const timer = setTimeout(() => {
      setAnimationProgress(1);
    }, 300);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className={cn('glass-card p-6', className)}>
      {(title || subtitle) && (
        <div className="mb-4">
          {title && <h3 className="font-semibold text-white">{title}</h3>}
          {subtitle && <p className="text-xs text-dark-400">{subtitle}</p>}
        </div>
      )}
      <div className="h-[{height}px] relative" style={{ height }}>
        <GradientDefs />
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={data}
            margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
          >
            <defs>
              {yKeys.map((yKey) => (
                <linearGradient key={yKey.key} id={yKey.gradient} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={yKey.color} stopOpacity={0.3} />
                  <stop offset="100%" stopColor={yKey.color} stopOpacity={0} />
                </linearGradient>
              ))}
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
            <XAxis
              dataKey={xKey}
              stroke="#475569"
              fontSize={11}
              tickLine={false}
              axisLine={false}
              tick={{ fill: '#64748b' }}
            />
            <YAxis
              stroke="#475569"
              fontSize={11}
              tickLine={false}
              axisLine={false}
              tick={{ fill: '#64748b' }}
              tickFormatter={(value) => value >= 1000 ? (value / 1000).toFixed(1) + 'k' : value}
            />
            <Tooltip content={<CustomTooltip />} />
            <Legend
              layout="horizontal"
              align="center"
              verticalAlign="bottom"
              iconType="circle"
              iconSize={8}
              wrapperStyle={{ paddingTop: '20px' }}
              formatter={(value) => (
                <motion.span
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="text-sm text-dark-300"
                >
                  {value}
                </motion.span>
              )}
            />
            {yKeys.map((yKey, index) => (
              <Area
                key={yKey.key}
                type="monotone"
                dataKey={yKey.key}
                name={yKey.name}
                stroke={yKey.color}
                strokeWidth={2}
                fillOpacity={1}
                fill={`url(#${yKey.gradient})`}
                isAnimationActive={true}
                animationDuration={1000}
                animationEasing="ease-out"
              />
            ))}
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

interface BarChartProps {
  data: Array<Record<string, any>>;
  xKey: string;
  yKeys: Array<{ key: string; name: string; color: string }>;
  height?: number;
  className?: string;
  title?: string;
  subtitle?: string;
  horizontal?: boolean;
}

export const AnimatedBarChart: React.FC<BarChartProps> = ({
  data,
  xKey,
  yKeys,
  height = 300,
  className,
  title,
  subtitle,
  horizontal = false,
}) => {
  return (
    <div className={cn('glass-card p-6', className)}>
      {(title || subtitle) && (
        <div className="mb-4">
          {title && <h3 className="font-semibold text-white">{title}</h3>}
          {subtitle && <p className="text-xs text-dark-400">{subtitle}</p>}
        </div>
      )}
      <div className="h-[{height}px] relative" style={{ height }}>
        <ResponsiveContainer width="100%" height="100%">
          {horizontal ? (
            <BarChart data={data} layout="vertical" margin={{ top: 10, right: 30, left: 20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" horizontal={false} />
              <XAxis type="number" stroke="#475569" fontSize={11} tickLine={false} axisLine={false} tick={{ fill: '#64748b' }} />
              <YAxis
                dataKey={xKey}
                type="category"
                stroke="#475569"
                fontSize={11}
                tickLine={false}
                axisLine={false}
                tick={{ fill: '#64748b' }}
                width={100}
              />
              <Tooltip content={<CustomTooltip />} />
              {yKeys.map((yKey, index) => (
                <Bar
                  key={yKey.key}
                  dataKey={yKey.key}
                  name={yKey.name}
                  fill={yKey.color}
                  radius={[0, 4, 4, 0]}
                  maxBarSize={30}
                  isAnimationActive
                  animationDuration={800}
                  animationEasing="ease-out"
                />
              ))}
            </BarChart>
          ) : (
            <BarChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
              <XAxis
                dataKey={xKey}
                stroke="#475569"
                fontSize={11}
                tickLine={false}
                axisLine={false}
                tick={{ fill: '#64748b' }}
              />
              <YAxis
                stroke="#475569"
                fontSize={11}
                tickLine={false}
                axisLine={false}
                tick={{ fill: '#64748b' }}
                tickFormatter={(value) => value >= 1000 ? (value / 1000).toFixed(1) + 'k' : value}
              />
              <Tooltip content={<CustomTooltip />} />
              {yKeys.map((yKey, index) => (
                <Bar
                  key={yKey.key}
                  dataKey={yKey.key}
                  name={yKey.name}
                  fill={yKey.color}
                  radius={[4, 4, 0, 0]}
                  maxBarSize={40}
                  isAnimationActive
                  animationDuration={800}
                  animationEasing="ease-out"
                />
              ))}
            </BarChart>
          )}
        </ResponsiveContainer>
      </div>
    </div>
  );
};

interface RadialChartProps {
  data: Array<{ name: string; value: number; color: string }>;
  height?: number;
  className?: string;
  title?: string;
  subtitle?: string;
}

export const AnimatedRadialChart: React.FC<RadialChartProps> = ({
  data,
  height = 250,
  className,
  title,
  subtitle,
}) => {
  return (
    <div className={cn('glass-card p-6', className)}>
      {(title || subtitle) && (
        <div className="mb-4">
          {title && <h3 className="font-semibold text-white">{title}</h3>}
          {subtitle && <p className="text-xs text-dark-400">{subtitle}</p>}
        </div>
      )}
      <div className="h-[{height}px] relative flex items-center justify-center" style={{ height }}>
        <ResponsiveContainer width="100%" height="100%">
          <RadialBarChart data={data}>
            <RadialBar
              cx="50%"
              cy="50%"
              minAngle={-90}
              background={{ fill: '#1e293b', cornerRadius: 10 }}
              dataKey="value"
            >
              {data.map((entry, index) => (
                <Cell key={entry.name} fill={entry.color} />
              ))}
            </RadialBar>
          </RadialBarChart>
        </ResponsiveContainer>
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.5, duration: 0.5 }}
            className="text-center"
          >
            <p className="text-3xl font-bold text-white tabular-nums">
              {data.reduce((sum, d) => sum + d.value, 0)}
            </p>
            <p className="text-xs text-dark-400 mt-1">Total</p>
          </motion.div>
        </div>
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-4 flex-wrap justify-center">
          {data.map((entry, index) => (
            <motion.div
              key={entry.name}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 + index * 0.1 }}
              className="flex items-center gap-1.5"
            >
              <div className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }} />
              <span className="text-xs text-dark-300">{entry.name}: {entry.value}%</span>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
};

interface ComposedChartProps {
  data: Array<Record<string, any>>;
  xKey: string;
  bars: Array<{ key: string; name: string; color: string }>;
  lines: Array<{ key: string; name: string; color: string }>;
  height?: number;
  className?: string;
  title?: string;
  subtitle?: string;
}

export const AnimatedComposedChart: React.FC<ComposedChartProps> = ({
  data,
  xKey,
  bars,
  lines,
  height = 300,
  className,
  title,
  subtitle,
}) => {
  return (
    <div className={cn('glass-card p-6', className)}>
      {(title || subtitle) && (
        <div className="mb-4">
          {title && <h3 className="font-semibold text-white">{title}</h3>}
          {subtitle && <p className="text-xs text-dark-400">{subtitle}</p>}
        </div>
      )}
      <div className="h-[{height}px] relative" style={{ height }}>
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
            <XAxis
              dataKey={xKey}
              stroke="#475569"
              fontSize={11}
              tickLine={false}
              axisLine={false}
              tick={{ fill: '#64748b' }}
            />
            <YAxis
              yAxisId="left"
              stroke="#475569"
              fontSize={11}
              tickLine={false}
              axisLine={false}
              tick={{ fill: '#64748b' }}
              tickFormatter={(value) => value >= 1000 ? (value / 1000).toFixed(1) + 'k' : value}
              orientation="left"
            />
            <YAxis
              yAxisId="right"
              stroke="#475569"
              fontSize={11}
              tickLine={false}
              axisLine={false}
              tick={{ fill: '#64748b' }}
              orientation="right"
              domain={['auto', 'auto']}
            />
            <Tooltip content={<CustomTooltip />} />
            {bars.map((bar) => (
              <Bar
                key={bar.key}
                dataKey={bar.key}
                name={bar.name}
                yAxisId="left"
                fill={bar.color}
                radius={[4, 4, 0, 0]}
                maxBarSize={30}
                isAnimationActive
                animationDuration={800}
              />
            ))}
            {lines.map((line) => (
              <Line
                key={line.key}
                type="monotone"
                dataKey={line.key}
                name={line.name}
                yAxisId="right"
                stroke={line.color}
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 6, strokeWidth: 2 }}
                isAnimationActive
                animationDuration={1000}
              />
            ))}
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default AnimatedAreaChart;