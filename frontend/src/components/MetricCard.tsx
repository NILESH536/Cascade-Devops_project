'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, Minus, AlertTriangle, CheckCircle, AlertCircle } from 'lucide-react';
import { cn, formatNumber, formatPercentage, getStatusColor } from '../lib/utils';

export interface MetricCardProps {
  title: string;
  value: string | number;
  change?: number;
  changeLabel?: string;
  icon?: React.ReactNode;
  iconColor?: string;
  bgGradient?: string;
  status?: 'ok' | 'warning' | 'critical' | 'unknown';
  trend?: 'up' | 'down' | 'neutral';
  subtitle?: string;
  className?: string;
  onClick?: () => void;
}

export const MetricCard: React.FC<MetricCardProps> = ({
  title,
  value,
  change,
  changeLabel,
  icon,
  iconColor = 'primary-500',
  bgGradient = 'from-primary-500/10 to-accent-500/10',
  status,
  trend = 'neutral',
  subtitle,
  className,
  onClick,
}) => {
  const TrendIcon = trend === 'up' ? TrendingUp : trend === 'down' ? TrendingDown : Minus;
  const trendColor = trend === 'up' ? 'text-emerald-400' : trend === 'down' ? 'text-rose-400' : 'text-dark-400';

  return (
    <motion.div
      className={cn(
        'metric-card glass-card-hover relative overflow-hidden',
        'group',
        className
      )}
      whileHover={{ y: -4, scale: 1.01 }}
      whileTap={{ scale: 0.99 }}
      onClick={onClick}
      style={{ cursor: onClick ? 'pointer' : 'default' }}
    >
      <div className="absolute inset-0 bg-gradient-to-br opacity-0 group-hover:opacity-100 transition-opacity duration-300" style={{ background: bgGradient }} />
      <div className="absolute top-4 right-4 w-24 h-24 rounded-2xl blur-3xl opacity-0 group-hover:opacity-20 transition-opacity duration-500" style={{ background: iconColor }} />

      <div className="relative z-10 p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-dark-400 mb-1">{title}</p>
            <div className="flex items-baseline gap-2">
              <motion.span
                className="stat-value"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.1 }}
              >
                {typeof value === 'number' ? formatNumber(value) : value}
              </motion.span>
              {change !== undefined && (
                <motion.div
                  className={cn('flex items-center gap-1', change >= 0 ? 'stat-change-positive' : 'stat-change-negative')}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3, delay: 0.3 }}
                >
                  <TrendIcon className={cn('w-3 h-3', trendColor)} />
                  <span>{formatPercentage(change)}</span>
                  {changeLabel && <span className="text-dark-500">{changeLabel}</span>}
                </motion.div>
              )}
            </div>
            {subtitle && (
              <p className="mt-2 text-xs text-dark-500">{subtitle}</p>
            )}
          </div>

          <div className={cn(
            'p-3 rounded-xl flex-shrink-0',
            `bg-${iconColor}/10`,
            `text-${iconColor}`,
            'group-hover:scale-110 transition-transform duration-300'
          )}>
            {icon || <TrendingUp className="w-6 h-6" />}
          </div>
        </div>

        {status && (
          <motion.div
            className={cn(
              'mt-4 flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-medium',
              getStatusColor(status)
            )}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            transition={{ duration: 0.3, delay: 0.5 }}
          >
            {status === 'ok' && <CheckCircle className="w-3 h-3" />}
            {status === 'warning' && <AlertTriangle className="w-3 h-3" />}
            {status === 'critical' && <AlertCircle className="w-3 h-3" />}
            <span className="capitalize">{status}</span>
          </motion.div>
        )}
      </div>

      <motion.div
        className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-current to-transparent opacity-0 group-hover:opacity-100"
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ duration: 0.5 }}
        style={{ transformOrigin: 'left' }}
      />
    </motion.div>
  );
};

interface MetricGridProps {
  metrics: MetricCardProps[];
  className?: string;
}

export const MetricGrid: React.FC<MetricGridProps> = ({ metrics, className }) => (
  <motion.div
    className={cn('grid gap-4 sm:grid-cols-2 lg:grid-cols-4', className)}
    initial="hidden"
    animate="show"
    variants={{
      hidden: { opacity: 0 },
      show: {
        opacity: 1,
        transition: {
          staggerChildren: 0.1,
        },
      },
    }}
  >
    {metrics.map((metric, index) => (
      <MetricCard key={metric.title} {...metric} />
    ))}
  </motion.div>
);

export default MetricCard;