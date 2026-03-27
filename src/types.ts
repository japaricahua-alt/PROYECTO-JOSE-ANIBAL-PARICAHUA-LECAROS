export interface Sale {
  id: string;
  cliente: string;
  pais: string;
  canal: string;
  formaPago: string;
  producto: string;
  vendedor: string;
  fecha: Date;
  ventas: number;
  cantidad: number;
}

export interface DashboardStats {
  totalSales: number;
  totalQuantity: number;
  avgTicket: number;
  totalTransactions: number;
}

export interface FilterState {
  startDate: string;
  endDate: string;
  paises: string[];
  canales: string[];
  vendedores: string[];
  productos: string[];
  formasPago: string[];
}
