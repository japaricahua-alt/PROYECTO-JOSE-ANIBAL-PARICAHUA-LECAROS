import React, { useState, useMemo, useEffect } from "react";
import { 
  LayoutDashboard, 
  Wallet,
  BarChart3,
  MessageSquare,
  Globe,
  Users,
  Settings,
  Bell,
  LogOut,
  Search,
  Filter as FilterIcon, 
  RefreshCcw,
  PieChart as PieChartIcon,
  Table as TableIcon,
  ChevronRight,
  MoreHorizontal
} from "lucide-react";
import { Sale, FilterState, DashboardStats } from "./types";
import { FileUpload } from "./components/FileUpload";
import { KPIStats } from "./components/KPIStats";
import { Filters } from "./components/Filters";
import { Charts } from "./components/Charts";
import { Rankings } from "./components/Rankings";
import { DataTable } from "./components/DataTable";
import { cn, formatCurrency } from "./lib/utils";
import { isWithinInterval, parseISO, startOfDay, endOfDay } from "date-fns";

export default function App() {
  const [rawData, setRawData] = useState<Sale[]>([]);
  const [filters, setFilters] = useState<FilterState>({
    startDate: "",
    endDate: "",
    paises: [],
    canales: [],
    vendedores: [],
    productos: [],
    formasPago: []
  });

  // Extract unique options for filters
  const filterOptions = useMemo(() => {
    if (rawData.length === 0) return {
      paises: [],
      canales: [],
      vendedores: [],
      productos: [],
      formasPago: []
    };

    return {
      paises: Array.from(new Set(rawData.map(s => s.pais))).sort(),
      canales: Array.from(new Set(rawData.map(s => s.canal))).sort(),
      vendedores: Array.from(new Set(rawData.map(s => s.vendedor))).sort(),
      productos: Array.from(new Set(rawData.map(s => s.producto))).sort(),
      formasPago: Array.from(new Set(rawData.map(s => s.formaPago))).sort(),
    };
  }, [rawData]);

  // Filter data based on filter state
  const filteredData = useMemo(() => {
    return rawData.filter(sale => {
      const dateMatch = (!filters.startDate || sale.fecha >= startOfDay(new Date(filters.startDate))) &&
                        (!filters.endDate || sale.fecha <= endOfDay(new Date(filters.endDate)));
      const countryMatch = filters.paises.length === 0 || filters.paises.includes(sale.pais);
      const channelMatch = filters.canales.length === 0 || filters.canales.includes(sale.canal);
      const sellerMatch = filters.vendedores.length === 0 || filters.vendedores.includes(sale.vendedor);
      const productMatch = filters.productos.length === 0 || filters.productos.includes(sale.producto);
      const paymentMatch = filters.formasPago.length === 0 || filters.formasPago.includes(sale.formaPago);

      return dateMatch && countryMatch && channelMatch && sellerMatch && productMatch && paymentMatch;
    });
  }, [rawData, filters]);

  // Calculate stats
  const stats = useMemo((): DashboardStats => {
    const totalSales = filteredData.reduce((sum, s) => sum + s.ventas, 0);
    const totalQuantity = filteredData.reduce((sum, s) => sum + s.cantidad, 0);
    const totalTransactions = filteredData.length;
    const avgTicket = totalTransactions > 0 ? totalSales / totalTransactions : 0;

    return { totalSales, totalQuantity, avgTicket, totalTransactions };
  }, [filteredData]);

  const handleDataLoaded = (data: Sale[]) => {
    setRawData(data);
  };

  const resetData = () => {
    setRawData([]);
    setFilters({
      startDate: "",
      endDate: "",
      paises: [],
      canales: [],
      vendedores: [],
      productos: [],
      formasPago: []
    });
  };

  if (rawData.length === 0) {
    return (
      <div className="min-h-screen bg-[#0d0d14] flex flex-col items-center justify-center p-4">
        <div className="text-center mb-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
          <div className="inline-flex items-center justify-center p-4 bg-neon-purple text-white rounded-3xl shadow-xl shadow-neon-purple/20 mb-6 neon-glow-purple">
            <LayoutDashboard size={48} />
          </div>
          <h1 className="text-4xl font-black text-white tracking-tight mb-4">
            Análisis de Ventas
          </h1>
          <p className="text-lg text-slate-400 max-w-lg mx-auto leading-relaxed">
            Potencia tus decisiones con análisis de datos en tiempo real. 
            Sube tu reporte de ventas y obtén un panel interactivo al instante.
          </p>
        </div>
        
        <div className="w-full max-w-4xl animate-in fade-in zoom-in-95 duration-1000 delay-200">
          <FileUpload onDataLoaded={handleDataLoaded} />
        </div>

        <footer className="mt-16 text-slate-500 text-sm font-medium text-center">
          <p>&copy; 2026 Análisis de Ventas &bull; Panel de Inteligencia de Negocios</p>
          <p className="mt-2 text-neon-purple">Creado por: Jose Anibal Paricahua Lecaros - Curso de Excel con IA</p>
        </footer>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0d0d14] flex relative overflow-hidden font-sans">
      {/* Floating background elements */}
      <div className="floating-circle w-64 h-64 bg-neon-purple top-[-10%] left-[-5%]" />
      <div className="floating-circle w-48 h-48 bg-neon-blue bottom-[10%] right-[-5%]" style={{ animationDelay: "-5s" }} />
      <div className="floating-circle w-32 h-32 bg-neon-pink top-[20%] right-[15%]" style={{ animationDelay: "-10s" }} />

      {/* Sidebar */}
      <aside className="w-20 lg:w-64 h-screen sticky top-0 flex flex-col bg-[#0d0d14] border-r border-white/5 z-50">
        <div className="p-8 flex items-center gap-3">
          <div className="w-8 h-8 bg-neon-purple rounded-lg flex items-center justify-center text-white shadow-lg shadow-neon-purple/20">
            <LayoutDashboard size={18} />
          </div>
          <span className="hidden lg:block text-xl font-black text-white tracking-tight">Desarrollo</span>
        </div>

        <nav className="flex-1 px-4 py-4 space-y-2">
          {[
            { icon: LayoutDashboard, label: "Panel" },
            { icon: Wallet, label: "Billetera" },
            { icon: BarChart3, label: "Análisis", active: true },
            { icon: MessageSquare, label: "Mensajes" },
            { icon: Globe, label: "Traducciones" },
            { icon: Users, label: "Clientes" },
          ].map((item, i) => (
            <button
              key={i}
              className={cn(
                "w-full flex items-center gap-4 p-3 rounded-xl transition-all group relative",
                item.active 
                  ? "sidebar-item-active" 
                  : "text-slate-400 hover:text-white hover:bg-white/5"
              )}
            >
              <item.icon size={20} />
              <span className="hidden lg:block font-bold text-sm tracking-wide">{item.label}</span>
            </button>
          ))}

          <div className="h-px bg-white/5 my-6 mx-4" />

          {[
            { icon: Settings, label: "Ajustes" },
            { icon: Bell, label: "Notificaciones", badge: true },
            { icon: LogOut, label: "Cerrar sesión" },
          ].map((item, i) => (
            <button
              key={i}
              className="w-full flex items-center gap-4 p-3 rounded-xl transition-all text-slate-400 hover:text-white hover:bg-white/5 relative"
            >
              <item.icon size={20} />
              <span className="hidden lg:block font-bold text-sm tracking-wide">{item.label}</span>
              {item.badge && (
                <div className="absolute right-4 top-1/2 -translate-y-1/2 w-2 h-2 bg-orange-500 rounded-full shadow-lg shadow-orange-500/50" />
              )}
            </button>
          ))}
        </nav>

        <div className="p-8 mt-auto">
          <div className="flex items-center gap-2 p-1 bg-white/5 rounded-full w-fit">
            <div className="w-6 h-6 rounded-full bg-white/10 flex items-center justify-center">
              <div className="w-2 h-2 bg-white rounded-full" />
            </div>
            <div className="w-6 h-6 rounded-full flex items-center justify-center">
              <div className="w-2 h-2 bg-white/20 rounded-full" />
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 flex flex-col relative z-10 overflow-y-auto custom-scrollbar">
        {/* Top Bar */}
        <header className="h-20 flex items-center justify-between px-10 sticky top-0 bg-[#0d0d14]/80 backdrop-blur-md z-40">
          <div className="flex flex-col">
            <h1 className="text-xl font-bold text-white tracking-tight">Hola, Kristi bienvenida de nuevo</h1>
          </div>

          <div className="flex items-center gap-6">
            <div className="relative hidden md:block group">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-neon-purple transition-colors" size={18} />
              <input 
                type="text" 
                placeholder="buscar" 
                className="bg-[#151521] border border-white/5 rounded-xl pl-10 pr-10 py-2 text-sm text-white focus:outline-none focus:ring-1 focus:ring-neon-purple/50 w-64 transition-all"
              />
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500" size={14} />
            </div>
            
            <div className="flex items-center gap-3">
              <img 
                src="https://i.pravatar.cc/100?img=32" 
                alt="User" 
                className="w-10 h-10 rounded-full object-cover border border-white/10"
                referrerPolicy="no-referrer" 
              />
              <div className="hidden lg:block">
                <p className="text-sm font-bold text-white">Kristi Kamlykova</p>
              </div>
            </div>
          </div>
        </header>

        <div className="p-10 space-y-8">
          {/* Row 1: KPIs + Active Cards + Categories */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-3 space-y-6">
              <KPIStats stats={stats} />
            </div>
            
            <div className="lg:col-span-5">
              <section className="glass-card p-6 h-full flex flex-col">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-sm font-bold text-white">Tarjetas activas</h2>
                  <button className="text-[10px] font-bold text-slate-500 hover:text-white uppercase tracking-widest">ver todo</button>
                </div>
                <div className="flex-1 bg-gradient-to-br from-[#2a2a3a] to-[#1a1a2a] rounded-2xl p-6 relative overflow-hidden shadow-2xl border border-white/5">
                  <div className="flex justify-between items-start mb-8">
                    <div className="space-y-1">
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Priorbank</p>
                      <p className="text-sm font-bold text-white">BCA Bank</p>
                    </div>
                    <div className="w-10 h-6 bg-white/10 rounded-md flex items-center justify-center">
                      <div className="w-4 h-4 bg-orange-500 rounded-full -mr-1 opacity-80" />
                      <div className="w-4 h-4 bg-yellow-500 rounded-full opacity-80" />
                    </div>
                  </div>
                  <div className="space-y-4">
                    <h3 className="text-2xl font-black text-white tracking-widest">$ 1452,23</h3>
                    <div className="flex justify-between items-end">
                      <div className="space-y-1">
                        <p className="text-[8px] text-slate-500 font-bold uppercase tracking-widest">Número de tarjeta</p>
                        <p className="text-xs font-mono text-slate-300">3125 7856 0012 4578</p>
                      </div>
                      <div className="text-right space-y-1">
                        <p className="text-[8px] text-slate-500 font-bold uppercase tracking-widest">Vence</p>
                        <p className="text-xs font-mono text-slate-300">12/26</p>
                      </div>
                    </div>
                  </div>
                  <div className="absolute -bottom-10 -right-10 w-32 h-32 bg-neon-purple/20 blur-3xl rounded-full" />
                </div>
              </section>
            </div>

            <div className="lg:col-span-4">
              <section className="glass-card p-6 h-full">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-sm font-bold text-white">Categorías</h2>
                  <select className="bg-transparent text-[10px] font-bold text-slate-500 uppercase tracking-widest focus:outline-none">
                    <option>último mes</option>
                  </select>
                </div>
                <div className="flex items-center justify-center h-48 relative">
                  <div className="w-32 h-32 rounded-full border-[12px] border-neon-purple/20 flex items-center justify-center">
                    <div className="text-center">
                      <p className="text-lg font-black text-white">100%</p>
                      <p className="text-[8px] text-slate-500 font-bold uppercase">gastos</p>
                    </div>
                  </div>
                  {/* Legend */}
                  <div className="absolute right-0 top-1/2 -translate-y-1/2 space-y-2">
                    {[
                      { label: "comida", val: "24%", color: "bg-neon-blue" },
                      { label: "casa", val: "35%", color: "bg-neon-yellow" },
                      { label: "auto", val: "12%", color: "bg-neon-pink" },
                      { label: "diversión", val: "23%", color: "bg-neon-green" },
                      { label: "vacaciones", val: "6%", color: "bg-neon-orange" },
                    ].map((item, i) => (
                      <div key={i} className="flex items-center gap-2">
                        <div className={cn("w-1.5 h-1.5 rounded-full", item.color)} />
                        <span className="text-[8px] text-slate-400 font-bold uppercase">{item.label} {item.val}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            </div>
          </div>

          {/* Row 2: Dissection + Spending Parameters */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7">
              <section className="glass-card p-6">
                <div className="flex items-center justify-between mb-8">
                  <div className="space-y-1">
                    <h2 className="text-sm font-bold text-white">Desglose</h2>
                    <div className="flex gap-4">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-neon-purple" />
                        <span className="text-[10px] font-bold text-slate-500 uppercase">ingresos</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-neon-pink" />
                        <span className="text-[10px] font-bold text-slate-500 uppercase">gastos</span>
                      </div>
                    </div>
                  </div>
                  <select className="bg-transparent text-[10px] font-bold text-slate-500 uppercase tracking-widest focus:outline-none">
                    <option>última semana</option>
                  </select>
                </div>
                <div className="h-64">
                  {/* Placeholder for Bar Chart */}
                  <div className="w-full h-full flex items-end justify-between gap-2 px-4">
                    {[40, 60, 30, 80, 50, 70, 45, 90, 55, 65, 35, 75].map((h, i) => (
                      <div key={i} className="flex-1 flex flex-col gap-1 items-center">
                        <div className="w-full bg-neon-purple/20 rounded-t-sm relative group" style={{ height: `${h}%` }}>
                          <div className="absolute bottom-0 left-0 w-full bg-neon-purple rounded-t-sm transition-all group-hover:brightness-125" style={{ height: '60%' }} />
                          <div className="absolute bottom-0 left-0 w-full bg-neon-pink rounded-t-sm opacity-60" style={{ height: '30%' }} />
                        </div>
                        <span className="text-[8px] text-slate-600 font-bold uppercase">{['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'][i]}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            </div>

            <div className="lg:col-span-5">
              <section className="glass-card p-6">
                <div className="flex items-center justify-between mb-8">
                  <h2 className="text-sm font-bold text-white">Parámetros de gasto</h2>
                  <select className="bg-transparent text-[10px] font-bold text-slate-500 uppercase tracking-widest focus:outline-none">
                    <option>último mes</option>
                  </select>
                </div>
                <div className="grid grid-cols-5 gap-2">
                  {[
                    { label: "comida", val: "57%", color: "text-neon-blue", trend: "+ 3.34%" },
                    { label: "casa", val: "76%", color: "text-neon-yellow", trend: "+ 1.12%" },
                    { label: "auto", val: "21%", color: "text-neon-pink", trend: "+ 15.75%" },
                    { label: "diversión", val: "34%", color: "text-neon-green", trend: "+ 10.12%" },
                    { label: "vacaciones", val: "10%", color: "text-neon-orange", trend: "+ 23.12%" },
                  ].map((item, i) => (
                    <div key={i} className="flex flex-col items-center gap-3">
                      <div className="w-12 h-12 rounded-full border-4 border-white/5 flex items-center justify-center relative">
                        <svg className="absolute inset-0 w-full h-full -rotate-90">
                          <circle 
                            cx="24" cy="24" r="20" 
                            fill="none" stroke="currentColor" strokeWidth="4" 
                            className={cn("opacity-20", item.color)}
                          />
                          <circle 
                            cx="24" cy="24" r="20" 
                            fill="none" stroke="currentColor" strokeWidth="4" 
                            strokeDasharray="125.6"
                            strokeDashoffset={125.6 * (1 - parseInt(item.val) / 100)}
                            className={item.color}
                          />
                        </svg>
                        <span className="text-[10px] font-black text-white">{item.val}</span>
                      </div>
                      <div className="text-center">
                        <p className="text-[8px] text-slate-500 font-bold uppercase">{item.label}</p>
                        <p className="text-[7px] text-neon-green font-bold">{item.trend}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          </div>

          {/* Row 3: Translations + Investments + Income & Expenses */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-3">
              <section className="glass-card p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-sm font-bold text-white">Transacciones</h2>
                  <select className="bg-transparent text-[10px] font-bold text-slate-500 uppercase tracking-widest focus:outline-none">
                    <option>último día</option>
                  </select>
                </div>
                <div className="space-y-4">
                  {[
                    { icon: TableIcon, label: "Supermercado", time: "May 01, 17:45", val: "- $ 23,25" },
                    { icon: TableIcon, label: "Boutique", time: "May 01, 15:10", val: "- $ 120,78" },
                    { icon: TableIcon, label: "Gimnasio", time: "May 01, 12:00", val: "- $ 50,12" },
                    { icon: TableIcon, label: "Restaurante", time: "May 01, 10:15", val: "- $ 12,35" },
                  ].map((item, i) => (
                    <div key={i} className="flex items-center justify-between group cursor-pointer">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-slate-400 group-hover:bg-neon-purple group-hover:text-white transition-all">
                          <item.icon size={16} />
                        </div>
                        <div>
                          <p className="text-xs font-bold text-white">{item.label}</p>
                          <p className="text-[8px] text-slate-500 font-bold">{item.time}</p>
                        </div>
                      </div>
                      <p className="text-xs font-bold text-slate-300">{item.val}</p>
                    </div>
                  ))}
                </div>
              </section>
            </div>

            <div className="lg:col-span-4">
              <section className="glass-card p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-sm font-bold text-white">Inversiones</h2>
                  <select className="bg-transparent text-[10px] font-bold text-slate-500 uppercase tracking-widest focus:outline-none">
                    <option>último día</option>
                  </select>
                </div>
                <div className="space-y-4">
                  {[
                    { label: "Estudios", val: "$ 520,00", progress: 80, color: "bg-neon-blue" },
                    { label: "Criptomonedas", val: "$ 220,00", progress: 40, color: "bg-neon-purple" },
                    { label: "Contribuciones", val: "$ 135,00", progress: 25, color: "bg-neon-pink" },
                    { label: "Acciones y bonos", val: "$ 450,00", progress: 70, color: "bg-neon-green" },
                    { label: "Activos", val: "$ 827,00", progress: 95, color: "bg-neon-orange" },
                  ].map((item, i) => (
                    <div key={i} className="space-y-1">
                      <div className="flex justify-between items-center">
                        <p className="text-xs font-bold text-white">{item.label}</p>
                        <p className="text-xs font-bold text-slate-300">{item.val}</p>
                      </div>
                      <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
                        <div className={cn("h-full rounded-full transition-all duration-1000", item.color)} style={{ width: `${item.progress}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </div>

            <div className="lg:col-span-5">
              <section className="glass-card p-6 h-full">
                <div className="flex items-center justify-between mb-8">
                  <div className="space-y-1">
                    <h2 className="text-sm font-bold text-white">Ingresos y gastos</h2>
                    <div className="flex gap-4">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-neon-purple" />
                        <span className="text-[10px] font-bold text-slate-500 uppercase">ingresos</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-neon-pink" />
                        <span className="text-[10px] font-bold text-slate-500 uppercase">gastos</span>
                      </div>
                    </div>
                  </div>
                  <select className="bg-transparent text-[10px] font-bold text-slate-500 uppercase tracking-widest focus:outline-none">
                    <option>última semana</option>
                  </select>
                </div>
                <div className="h-48">
                  <Charts data={filteredData} />
                </div>
              </section>
            </div>
          </div>

          {/* Original Data Table and Filters (Kept for functionality) */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            <section className="glass-card p-6 xl:col-span-2">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-sm font-bold text-white">Monitoreo Completo</h2>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-neon-blue neon-glow-blue" />
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Tiempo Real</span>
                </div>
              </div>
              <DataTable data={filteredData} />
            </section>

            <section className="glass-card p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-sm font-bold text-white">Filtros Dinámicos</h2>
                <button 
                  onClick={resetData}
                  className="text-[10px] font-bold text-neon-pink uppercase tracking-widest hover:underline"
                >
                  Reiniciar
                </button>
              </div>
              <Filters 
                filters={filters} 
                onFilterChange={setFilters} 
                options={filterOptions} 
              />
            </section>
          </div>
        </div>
        
        <footer className="px-10 py-6 text-slate-500 text-xs font-medium border-t border-white/5 bg-[#0d0d14]/30 backdrop-blur-md text-center">
          <p>&copy; 2026 Análisis de Ventas &bull; Panel de Inteligencia de Negocios</p>
          <p className="mt-2 text-neon-purple">Creado por: Jose Anibal Paricahua Lecaros - Curso de Excel con IA</p>
        </footer>
      </main>
    </div>
  );
}
