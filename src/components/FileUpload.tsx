import React, { useCallback, useState } from "react";
import { Upload, FileText, AlertCircle, Loader2 } from "lucide-react";
import { parseFile } from "../services/dataParser";
import { Sale } from "../types";
import { cn } from "../lib/utils";

interface FileUploadProps {
  onDataLoaded: (data: Sale[]) => void;
}

export const FileUpload: React.FC<FileUploadProps> = ({ onDataLoaded }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFile = useCallback(async (file: File) => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await parseFile(file);
      if (data.length === 0) {
        throw new Error("El archivo está vacío o no tiene el formato correcto.");
      }
      onDataLoaded(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al procesar el archivo.");
    } finally {
      setIsLoading(false);
    }
  }, [onDataLoaded]);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }, [handleFile]);

  const onChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  }, [handleFile]);

  return (
    <div className="w-full max-w-3xl mx-auto">
      <div
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={onDrop}
        className={cn(
          "relative border-2 border-dashed rounded-[2rem] p-16 transition-all duration-500 flex flex-col items-center justify-center text-center cursor-pointer group overflow-hidden",
          isDragging 
            ? "border-neon-teal bg-neon-teal/5 scale-[1.02]" 
            : "border-white/10 bg-white/5 hover:border-neon-teal/50 hover:bg-white/[0.07]",
          isLoading && "pointer-events-none opacity-60"
        )}
      >
        {/* Decorative elements */}
        <div className="absolute top-0 left-0 w-32 h-32 bg-neon-teal/10 blur-[80px] rounded-full -translate-x-1/2 -translate-y-1/2"></div>
        <div className="absolute bottom-0 right-0 w-32 h-32 bg-neon-blue/10 blur-[80px] rounded-full translate-x-1/2 translate-y-1/2"></div>

        <input
          type="file"
          accept=".csv, .xls, .xlsx"
          onChange={onChange}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
        />
        
        <div className={cn(
          "w-24 h-24 rounded-3xl flex items-center justify-center mb-8 transition-all duration-500 relative",
          isDragging 
            ? "bg-neon-teal text-white neon-glow-teal scale-110 rotate-6" 
            : "bg-white/5 text-slate-500 group-hover:text-neon-teal group-hover:bg-neon-teal/10"
        )}>
          {isLoading ? (
            <Loader2 size={40} className="animate-spin" />
          ) : (
            <Upload size={40} />
          )}
        </div>

        <h3 className="text-2xl font-black text-white mb-4 tracking-tight">
          {isLoading ? "PROCESANDO DATOS..." : "CARGAR REPORTE DE VENTAS"}
        </h3>
        <p className="text-slate-400 mb-10 max-w-md leading-relaxed font-medium">
          Arrastra tu archivo Excel o CSV aquí, o haz clic para seleccionarlo.
          <span className="block mt-2 text-[10px] font-bold text-slate-500 uppercase tracking-widest">
            Columnas requeridas: Cliente, País, Canal, Vendedor, Fecha, Ventas
          </span>
        </p>

        <div className="flex gap-6">
          {[
            { ext: ".xlsx", color: "text-neon-green" },
            { ext: ".xls", color: "text-neon-blue" },
            { ext: ".csv", color: "text-neon-teal" }
          ].map((item, i) => (
            <div key={i} className="flex items-center gap-2 px-4 py-2 bg-white/5 rounded-xl border border-white/5">
              <FileText size={16} className={item.color} />
              <span className="text-xs font-bold text-slate-300">{item.ext}</span>
            </div>
          ))}
        </div>

        {error && (
          <div className="mt-10 p-4 bg-neon-pink/10 border border-neon-pink/20 text-neon-pink rounded-2xl flex items-center gap-3 animate-in fade-in slide-in-from-top-4 duration-500">
            <AlertCircle size={20} className="neon-glow-pink" />
            <span className="text-sm font-bold tracking-tight">{error}</span>
          </div>
        )}
      </div>
    </div>
  );
};
