import React from "react";
import { Filter, X, Calendar, MapPin, User, Package, CreditCard, ShoppingBag } from "lucide-react";
import { FilterState } from "../types";
import { cn } from "../lib/utils";

interface FiltersProps {
  filters: FilterState;
  onFilterChange: (filters: FilterState) => void;
  options: {
    paises: string[];
    canales: string[];
    vendedores: string[];
    productos: string[];
    formasPago: string[];
  };
}

export const Filters: React.FC<FiltersProps> = ({ filters, onFilterChange, options }) => {
  const handleChange = (key: keyof FilterState, value: any) => {
    onFilterChange({ ...filters, [key]: value });
  };

  const MultiSelect = ({ 
    label, 
    icon: Icon, 
    value, 
    options, 
    onChange,
    colorClass
  }: { 
    label: string, 
    icon: any, 
    value: string[], 
    options: string[], 
    onChange: (val: string[]) => void,
    colorClass: string
  }) => (
    <div className="flex flex-col gap-3">
      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
        <Icon size={12} className={colorClass} /> {label}
      </label>
      <div className="relative group">
        <select
          multiple
          value={value}
          onChange={(e) => {
            const selected = Array.from(e.target.selectedOptions, (option: HTMLOptionElement) => option.value);
            onChange(selected);
          }}
          className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-xs text-white focus:ring-2 focus:ring-neon-purple focus:border-transparent transition-all duration-200 h-32 custom-scrollbar outline-none"
        >
          {options.map(opt => (
            <option key={opt} value={opt} className="p-2 rounded-md bg-[#151521] text-white hover:bg-white/10">
              {opt}
            </option>
          ))}
        </select>
      </div>
      {value.length > 0 && (
        <button 
          onClick={() => onChange([])}
          className="text-[10px] text-neon-purple hover:text-neon-pink font-bold flex items-center gap-1 transition-colors self-start"
        >
          <X size={10} /> Limpiar selección ({value.length})
        </button>
      )}
    </div>
  );

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-neon-purple/10 text-neon-purple rounded-lg neon-glow-purple">
            <Filter size={18} />
          </div>
          <h2 className="text-sm font-bold text-white uppercase tracking-widest">Filtros</h2>
        </div>
      </div>

      <div className="flex-1 space-y-8 pr-2 custom-scrollbar overflow-y-auto">
        {/* Date Range */}
        <div className="space-y-4">
          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
            <Calendar size={12} className="text-neon-blue" /> Rango de Fechas
          </label>
          <div className="grid grid-cols-1 gap-3">
            <div className="relative">
              <input
                type="date"
                value={filters.startDate}
                onChange={(e) => handleChange("startDate", e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-xs text-white focus:ring-2 focus:ring-neon-blue transition-all outline-none [color-scheme:dark]"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-slate-500 pointer-events-none">INICIO</span>
            </div>
            <div className="relative">
              <input
                type="date"
                value={filters.endDate}
                onChange={(e) => handleChange("endDate", e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-xs text-white focus:ring-2 focus:ring-neon-blue transition-all outline-none [color-scheme:dark]"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-slate-500 pointer-events-none">FIN</span>
            </div>
          </div>
        </div>

        <MultiSelect 
          label="Países" 
          icon={MapPin} 
          value={filters.paises} 
          options={options.paises} 
          onChange={(val) => handleChange("paises", val)} 
          colorClass="text-neon-purple"
        />

        <MultiSelect 
          label="Canales" 
          icon={ShoppingBag} 
          value={filters.canales} 
          options={options.canales} 
          onChange={(val) => handleChange("canales", val)} 
          colorClass="text-neon-blue"
        />

        <MultiSelect 
          label="Vendedores" 
          icon={User} 
          value={filters.vendedores} 
          options={options.vendedores} 
          onChange={(val) => handleChange("vendedores", val)} 
          colorClass="text-neon-green"
        />

        <MultiSelect 
          label="Productos" 
          icon={Package} 
          value={filters.productos} 
          options={options.productos} 
          onChange={(val) => handleChange("productos", val)} 
          colorClass="text-neon-pink"
        />

        <MultiSelect 
          label="Formas de Pago" 
          icon={CreditCard} 
          value={filters.formasPago} 
          options={options.formasPago} 
          onChange={(val) => handleChange("formasPago", val)} 
          colorClass="text-neon-orange"
        />
      </div>
    </div>
  );
};
