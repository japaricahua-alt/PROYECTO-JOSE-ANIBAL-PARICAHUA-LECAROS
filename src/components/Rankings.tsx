import React from "react";
import { Sale } from "../types";
import { formatCurrency, formatNumber } from "../lib/utils";
import { Users, Package, Trophy } from "lucide-react";

interface RankingsProps {
  data: Sale[];
}

export const Rankings: React.FC<RankingsProps> = ({ data }) => {
  // Top Products
  const topProducts = React.useMemo(() => {
    const counts: Record<string, { name: string; value: number; qty: number }> = {};
    data.forEach(sale => {
      if (!counts[sale.producto]) counts[sale.producto] = { name: sale.producto, value: 0, qty: 0 };
      counts[sale.producto].value += sale.ventas;
      counts[sale.producto].qty += sale.cantidad;
    });
    return Object.values(counts).sort((a, b) => b.value - a.value).slice(0, 5);
  }, [data]);

  // Top Sellers
  const topSellers = React.useMemo(() => {
    const counts: Record<string, { name: string; value: number; count: number }> = {};
    data.forEach(sale => {
      if (!counts[sale.vendedor]) counts[sale.vendedor] = { name: sale.vendedor, value: 0, count: 0 };
      counts[sale.vendedor].value += sale.ventas;
      counts[sale.vendedor].count += 1;
    });
    return Object.values(counts).sort((a, b) => b.value - a.value).slice(0, 5);
  }, [data]);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
      {/* Top Products */}
      <div className="space-y-8">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-neon-purple/10 text-neon-purple rounded-lg neon-glow-purple">
            <Package size={18} />
          </div>
          <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em]">Productos Top</h3>
        </div>
        
        <div className="space-y-4">
          {topProducts.map((product, index) => (
            <div key={index} className="flex items-center justify-between group">
              <div className="flex items-center gap-4">
                <span className="text-xs font-black text-slate-600 w-4">0{index + 1}</span>
                <p className="text-sm font-bold text-white group-hover:text-neon-purple transition-colors">{product.name}</p>
              </div>
              <p className="text-sm font-black text-slate-300">{formatCurrency(product.value)}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Top Sellers */}
      <div className="space-y-8">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-neon-pink/10 text-neon-pink rounded-lg neon-glow-pink">
            <Users size={18} />
          </div>
          <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em]">Vendedores Top</h3>
        </div>
        
        <div className="space-y-4">
          {topSellers.map((seller, index) => (
            <div key={index} className="flex items-center justify-between group">
              <div className="flex items-center gap-4">
                <div className="w-8 h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-[10px] font-black text-slate-400">
                  {seller.name.charAt(0)}
                </div>
                <p className="text-sm font-bold text-white group-hover:text-neon-pink transition-colors">{seller.name}</p>
              </div>
              <p className="text-sm font-black text-slate-300">{formatCurrency(seller.value)}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
