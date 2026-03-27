import React from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { Sale } from "../types";
import { formatCurrency, formatNumber } from "../lib/utils";
import { format, startOfMonth, endOfMonth, eachMonthOfInterval, isWithinInterval } from "date-fns";
import { es } from "date-fns/locale";

interface ChartsProps {
  data: Sale[];
}

export const Charts: React.FC<ChartsProps> = ({ data }) => {
  // Process data for monthly trend
  const monthlyTrend = React.useMemo(() => {
    if (data.length === 0) return [];

    const dates = data.map(s => s.fecha);
    const minDate = new Date(Math.min(...dates.map(d => d.getTime())));
    const maxDate = new Date(Math.max(...dates.map(d => d.getTime())));

    const months = eachMonthOfInterval({ start: minDate, end: maxDate });

    return months.map(month => {
      const monthStart = startOfMonth(month);
      const monthEnd = endOfMonth(month);
      const monthSales = data.filter(s => isWithinInterval(s.fecha, { start: monthStart, end: monthEnd }));

      return {
        name: format(month, "MMM", { locale: es }),
        ventas: monthSales.reduce((sum, s) => sum + s.ventas, 0),
        cantidad: monthSales.reduce((sum, s) => sum + s.cantidad, 0),
      };
    });
  }, [data]);

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-[#151521]/90 backdrop-blur-xl border border-white/10 p-3 rounded-xl shadow-2xl">
          <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest mb-2">{label}</p>
          {payload.map((p: any, i: number) => (
            <div key={i} className="flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: p.color }}></div>
              <p className="text-xs font-black text-white">
                {p.name}: {p.name === "Ingresos" ? formatCurrency(p.value) : formatCurrency(p.value * 0.4)}
              </p>
            </div>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="w-full h-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={monthlyTrend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="colorVentas" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#7c4dff" stopOpacity={0.2} />
              <stop offset="95%" stopColor="#7c4dff" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="colorCantidad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#e91e63" stopOpacity={0.2} />
              <stop offset="95%" stopColor="#e91e63" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.02)" />
          <XAxis 
            dataKey="name" 
            axisLine={false} 
            tickLine={false} 
            tick={{ fill: "#475569", fontSize: 8, fontWeight: 700 }} 
            dy={10}
          />
          <YAxis 
            axisLine={false} 
            tickLine={false} 
            tick={{ fill: "#475569", fontSize: 8, fontWeight: 700 }} 
            tickFormatter={(v) => `$${v / 1000}k`}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ stroke: "rgba(255,255,255,0.05)", strokeWidth: 2 }} />
          <Area
            type="monotone"
            dataKey="ventas"
            name="Ingresos"
            stroke="#7c4dff"
            strokeWidth={3}
            fillOpacity={1}
            fill="url(#colorVentas)"
            dot={false}
            activeDot={{ r: 4, strokeWidth: 0, className: 'neon-glow-purple' }}
          />
          <Area
            type="monotone"
            dataKey="cantidad"
            name="Gastos"
            stroke="#e91e63"
            strokeWidth={3}
            fillOpacity={1}
            fill="url(#colorCantidad)"
            dot={false}
            activeDot={{ r: 4, strokeWidth: 0, className: 'neon-glow-pink' }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};
