import React, { useState } from "react";
import { Sale } from "../types";
import { formatCurrency, formatNumber } from "../lib/utils";
import { format } from "date-fns";
import { ChevronLeft, ChevronRight, Search, Download } from "lucide-react";
import { cn } from "../lib/utils";

interface DataTableProps {
  data: Sale[];
}

export const DataTable: React.FC<DataTableProps> = ({ data }) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const itemsPerPage = 10;

  const filteredData = data.filter(item => 
    Object.values(item).some(val => 
      String(val).toLowerCase().includes(searchTerm.toLowerCase())
    )
  );

  const totalPages = Math.ceil(filteredData.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedData = filteredData.slice(startIndex, startIndex + itemsPerPage);

  const handleExport = () => {
    const csvContent = [
      ["Cliente", "País", "Canal", "Forma de Pago", "Producto", "Vendedor", "Fecha", "Ventas", "Cantidad"],
      ...filteredData.map(s => [
        s.cliente, s.pais, s.canal, s.formaPago, s.producto, s.vendedor, 
        format(s.fecha, "yyyy-MM-dd"), s.ventas, s.cantidad
      ])
    ].map(e => e.join(",")).join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.setAttribute("download", "ventas_filtradas.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="h-full flex flex-col">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <h3 className="text-sm font-bold text-white uppercase tracking-widest">Detalle de Transacciones</h3>
        <div className="flex items-center gap-4">
          <div className="relative group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-neon-purple transition-colors" size={16} />
            <input
              type="text"
              placeholder="Buscar..."
              value={searchTerm}
              onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
              className="pl-10 pr-4 py-2 bg-white/5 border border-white/10 rounded-xl text-xs text-white focus:ring-2 focus:ring-neon-purple outline-none w-full md:w-64 transition-all"
            />
          </div>
          <button 
            onClick={handleExport}
            className="flex items-center gap-2 px-4 py-2 bg-neon-purple/10 text-neon-purple border border-neon-purple/20 rounded-xl text-xs font-bold hover:bg-neon-purple/20 transition-all neon-glow-purple"
          >
            <Download size={16} /> Exportar
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-x-auto custom-scrollbar">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-white/5">
              <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Fecha</th>
              <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Cliente</th>
              <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Producto</th>
              <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Vendedor</th>
              <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Canal</th>
              <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest text-right">Cantidad</th>
              <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest text-right">Ventas</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {paginatedData.map((item) => (
              <tr key={item.id} className="hover:bg-white/5 transition-colors group">
                <td className="px-6 py-4 text-xs text-slate-400">{format(item.fecha, "dd/MM/yyyy")}</td>
                <td className="px-6 py-4 text-xs font-bold text-white tracking-tight">{item.cliente}</td>
                <td className="px-6 py-4 text-xs text-slate-400">{item.producto}</td>
                <td className="px-6 py-4 text-xs text-slate-400">{item.vendedor}</td>
                <td className="px-6 py-4">
                  <span className="px-2 py-1 bg-neon-blue/10 text-neon-blue border border-neon-blue/20 rounded-md text-[10px] font-bold uppercase tracking-widest">
                    {item.canal}
                  </span>
                </td>
                <td className="px-6 py-4 text-xs text-slate-400 text-right font-mono">{formatNumber(item.cantidad)}</td>
                <td className="px-6 py-4 text-xs font-black text-white text-right font-mono group-hover:text-neon-purple transition-colors">{formatCurrency(item.ventas)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
          Mostrando <span className="text-white">{startIndex + 1}</span> a <span className="text-white">{Math.min(startIndex + itemsPerPage, filteredData.length)}</span> de <span className="text-white">{filteredData.length}</span> resultados
        </p>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
            disabled={currentPage === 1}
            className="p-2 rounded-xl bg-white/5 border border-white/10 text-white hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
          >
            <ChevronLeft size={16} />
          </button>
          <div className="flex items-center gap-1">
            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
              let pageNum = currentPage;
              if (totalPages > 5) {
                if (currentPage <= 3) pageNum = i + 1;
                else if (currentPage >= totalPages - 2) pageNum = totalPages - 4 + i;
                else pageNum = currentPage - 2 + i;
              } else {
                pageNum = i + 1;
              }
              
              return (
                <button
                  key={pageNum}
                  onClick={() => setCurrentPage(pageNum)}
                  className={cn(
                    "w-8 h-8 rounded-xl text-[10px] font-bold transition-all border",
                    currentPage === pageNum 
                      ? "bg-neon-purple text-white border-neon-purple neon-glow-purple" 
                      : "bg-white/5 text-slate-500 border-white/10 hover:bg-white/10 hover:text-white"
                  )}
                >
                  {pageNum}
                </button>
              );
            })}
          </div>
          <button
            onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
            disabled={currentPage === totalPages}
            className="p-2 rounded-xl bg-white/5 border border-white/10 text-white hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
};
