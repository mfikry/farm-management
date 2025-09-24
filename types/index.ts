// Database Types
export interface Kandang {
  id: number;
  nama: string;
  kapasitas: number;
  jumlahAyam: number;
  createdAt: Date;
  updatedAt: Date;
  produksiTelur?: ProduksiTelur[];
  pakanUsage?: PakanUsage[];
  obatUsage?: ObatUsage[];
}

export interface ProduksiTelur {
  id: number;
  kandangId: number;
  tanggal: Date;
  jumlah: number;
  berat?: number;
  kualitas?: string;
  createdAt: Date;
  kandang?: Kandang;
}

export interface Pakan {
  id: number;
  nama: string;
  jenis: string;
  harga: number;
  stok: number;
  satuan: string;
  createdAt: Date;
  usage?: PakanUsage[];
}

export interface PakanUsage {
  id: number;
  kandangId: number;
  pakanId: number;
  tanggal: Date;
  jumlah: number;
  createdAt: Date;
  kandang?: Kandang;
  pakan?: Pakan;
}

export interface ObatVaksin {
  id: number;
  nama: string;
  jenis: string;
  harga: number;
  stok: number;
  satuan: string;
  createdAt: Date;
  usage?: ObatUsage[];
}

export interface ObatUsage {
  id: number;
  kandangId: number;
  obatId: number;
  tanggal: Date;
  jumlah: number;
  keterangan?: string;
  createdAt: Date;
  kandang?: Kandang;
  obat?: ObatVaksin;
}

export interface Penjualan {
  id: number;
  tanggal: Date;
  pembeli: string;
  jumlahTelur: number;
  hargaPerKg: number;
  totalBerat: number;
  totalHarga: number;
  keterangan?: string;
  createdAt: Date;
}

export interface Transaksi {
  id: number;
  tanggal: Date;
  jenis: string;
  kategori: string;
  deskripsi: string;
  jumlah: number;
  createdAt: Date;
}

// Form Types
export interface KandangFormData {
  nama: string;
  kapasitas: string;
  jumlahAyam: string;
}

export interface ProduksiFormData {
  kandangId: string;
  tanggal: string;
  jumlah: string;
  berat: string;
  kualitas: string;
}

export interface PakanFormData {
  nama: string;
  jenis: string;
  harga: string;
  stok: string;
  satuan: string;
}

export interface PenjualanFormData {
  tanggal: string;
  pembeli: string;
  jumlahTelur: string;
  hargaPerKg: string;
  totalBerat: string;
  keterangan: string;
}

// Dashboard Types
export interface DashboardData {
  produksiHariIni: number;
  pendapatanBulanIni: number;
  fcrRataRata: string;
  henDay: string;
  produksi7Hari: ChartData[];
  penjualanMingguan: ChartData[];
  performaKandang: PerformaKandang[];
  keuanganSummary: PieChartData[];
}

export interface ChartData {
  tanggal?: string;
  minggu?: string;
  jumlah?: number;
  totalHarga?: number;
}

export interface PerformaKandang {
  nama: string;
  jumlahAyam: number;
  produksiHarian: number;
  henDay: string;
  fcr: string;
}

export interface PieChartData {
  name: string;
  value: number;
}

// API Response Types
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

// -----------------------------
// Component Props Types
// -----------------------------
export interface FormProps<T = unknown> {
  onSubmit: (data: T) => void;
  onCancel: () => void;
  initialData?: T;
  isEditing?: boolean;
}