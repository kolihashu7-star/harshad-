import React, { useState, useEffect, useRef } from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';

// Animated counter hook
const useAnimatedCounter = (end, duration = 1500, enabled = true) => {
  const [count, setCount] = useState(0);
  const countRef = useRef(null);

  useEffect(() => {
    if (!enabled) {
      setCount(end);
      return;
    }

    let startTime = null;
    const animate = (timestamp) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      
      // Easing function (ease-out)
      const easeOut = 1 - Math.pow(1 - progress, 3);
      setCount(Math.floor(easeOut * end));
      
      if (progress < 1) {
        countRef.current = requestAnimationFrame(animate);
      }
    };

    countRef.current = requestAnimationFrame(animate);

    return () => {
      if (countRef.current) {
        cancelAnimationFrame(countRef.current);
      }
    };
  }, [end, duration, enabled]);

  return count;
};

const StatsCard = ({ title, value, icon: Icon, trend, trendValue, color = 'accent', animate = true }) => {
  // Parse numeric value for animation
  const numericValue = typeof value === 'string' ? parseFloat(value.replace(/[^0-9.]/g, '')) : value;
  const prefix = typeof value === 'string' ? value.match(/^[^0-9]*/)?.[0] : '';
  const suffix = typeof value === 'string' ? value.match(/[^0-9]*$/)?.[0] : '';
  
  const animatedCount = useAnimatedCounter(numericValue || 0, 1500, animate);
  const displayValue = typeof value === 'string' && isNaN(numericValue) 
    ? value 
    : `${prefix}${animatedCount}${suffix}`;

  const colorClasses = {
    accent: 'from-accent/20 to-accent/5 border-accent/30 hover:border-accent/60',
    success: 'from-success/20 to-success/5 border-success/30 hover:border-success/60',
    warning: 'from-warning/20 to-warning/5 border-warning/30 hover:border-warning/60',
    error: 'from-error/20 to-error/5 border-error/30 hover:border-error/60',
  };

  const iconColorClasses = {
    accent: 'text-accent bg-accent/20 shadow-accent/30',
    success: 'text-success bg-success/20 shadow-success/30',
    warning: 'text-warning bg-warning/20 shadow-warning/30',
    error: 'text-error bg-error/20 shadow-error/30',
  };

  const glowClasses = {
    accent: 'hover:shadow-[0_0_30px_rgba(233,69,96,0.3)]',
    success: 'hover:shadow-[0_0_30px_rgba(0,217,165,0.3)]',
    warning: 'hover:shadow-[0_0_30px_rgba(255,201,60,0.3)]',
    error: 'hover:shadow-[0_0_30px_rgba(255,107,107,0.3)]',
  };

  return (
    <div className={`card bg-gradient-to-br ${colorClasses[color]} border ${glowClasses[color]} group`}>
      <div className="flex items-start justify-between relative overflow-hidden">
        {/* Background decoration */}
        <div className={`absolute -right-4 -top-4 w-24 h-24 rounded-full opacity-10 ${color === 'accent' ? 'bg-accent' : color === 'success' ? 'bg-success' : color === 'warning' ? 'bg-warning' : 'bg-error'} group-hover:scale-150 transition-transform duration-500`} />
        
        <div className="relative z-10">
          <p className="text-text-secondary text-sm mb-1 font-medium">{title}</p>
          <h3 className="text-3xl font-bold text-white tracking-tight">{displayValue}</h3>
          {trend && (
            <div className="flex items-center gap-1 mt-2">
              {trend === 'up' ? (
                <TrendingUp size={14} className="text-success" />
              ) : (
                <TrendingDown size={14} className="text-error" />
              )}
              <span className={`text-xs font-medium ${trend === 'up' ? 'text-success' : 'text-error'}`}>
                {trendValue}
              </span>
            </div>
          )}
        </div>
        <div className={`p-4 rounded-2xl ${iconColorClasses[color]} transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3`}>
          <Icon size={28} strokeWidth={1.5} />
        </div>
      </div>
    </div>
  );
};

export default StatsCard;

