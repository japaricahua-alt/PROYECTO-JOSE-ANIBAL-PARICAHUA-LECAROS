import React from "react";
import { DashboardStats } from "../types";
import { formatCurrency, formatNumber, cn } from "../lib/utils";
import { TrendingUp, ShoppingCart, DollarSign, Users, Activity, ArrowUpRight, ArrowDownRight } from "lucide-react";

interface KPIStatsProps {
  stats: DashboardStats;
}

const StatCard = ({ 
  label, 
  value, 
  icon: Icon, 
  color, 
  trend,
  isPositive = true,
}: { 
  label: string; 
  value: string; 
  icon: any; 
  color: string; 
  trend: string;
  isPositive?: boolean;
}) => {
  return (
    <div className="glass-card p-5 flex flex-col gap-3 group transition-all hover:scale-[1.02] relative overflow-hidden h-32">
      <div className="flex items-center justify-between relative z-10">
        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{label}</p>
        <div className={cn(
          "flex items-center gap-1 text-[9px] font-bold",
          isPositive ? "text-neon-green" : "text-neon-pink"
        )}>
          {isPositive ? <ArrowUpRight size={10} /> : <ArrowDownRight size={10} />}
          {trend}
        </div>
      </div>
      
      <div className="relative z-10">
        <h3 className="text-xl font-black text-white tracking-tight">{value}</h3>
      </div>

      {/* Decorative sparkline */}
      <div className="absolute bottom-2 right-4 w-20 h-10 opacity-40 pointer-events-none">
        <svg viewBox="0 0 100 40" className="w-full h-full">
          <path 
            d={isPositive ? "M0,35 Q25,10 50,25 T100,5" : "M0,5 Q25,30 50,15 T100,35"} 
            fill="none" 
            stroke={color} 
            strokeWidth="3" 
            strokeLinecap="round"
            className="animate-pulse"
          />
        </svg>
      </div>
      
      {/* Subtle background glow */}
      <div className="absolute -bottom-4 -left-4 w-16 h-16 blur-2xl rounded-full opacity-10" style={{ backgroundColor: color }} />
    </div>
  );
};

export const KPIStats: React.FC<KPIStatsProps> = ({ stats }) => {
  return (
    <div className="flex flex-col gap-6">
      <StatCard
        label="Balance total"
        value={formatCurrency(stats.totalSales)}
        icon={DollarSign}
        color="#7c4dff"
        trend="+ 25.3%"
      />
      <StatCard
        label="Gastos totales"
        value={formatCurrency(stats.totalSales * 0.4)}
        icon={ShoppingCart}
        color="#e91e63"
        trend="+ 12.5%"
        isPositive={false}
      />
    </div>
  );
};
