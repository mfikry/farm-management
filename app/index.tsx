import { useState, useEffect } from "react";
import Link from "next/link";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { Egg, DollarSign, TrendingUp, AlertCircle } from "lucide-react";
import { DashboardData } from "../types";

export default function Dashboard(): JSX.Element {
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(
    null
  );
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async (): Promise<void> => {
    try {
      const response = await fetch("/api/dashboard");
      const data: DashboardData = await response.json();
      setDashboardData(data);
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading)
    return (
      <div className="flex justify-center items-center h-screen">
        Loading...
      </div>
    );

  const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042"];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <h1 className="text-2xl font-bold text-gray-900">
              Farm Management System
            </h1>
            <nav className="flex space-x-4">
              <Link
                href="/kandang"
                className="text-gray-600 hover:text-gray-900"
              >
                Kandang
              </Link>
              <Link
                href="/produksi"
                className="text-gray-600 hover:text-gray-900"
              >
                Produksi
              </Link>
              <Link href="/pakan" className="text-gray-600 hover:text-gray-900">
                Pakan
              </Link>
              <Link
                href="/penjualan"
                className="text-gray-600 hover:text-gray-900"
              >
                Penjualan
              </Link>
              <Link
                href="/keuangan"
                className="text-gray-600 hover:text-gray-900"
              >
                Keuangan
              </Link>
            </nav>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <Egg className="h-8 w-8 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">
                  Produksi Hari Ini
                </p>
                <p className="text-2xl font-semibold text-gray-900">
                  {dashboardData?.produksiHariIni || 0} butir
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <DollarSign className="h-8 w-8 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">
                  Pendapatan Bulan Ini
                </p>
                <p className="text-2xl font-semibold text-gray-900">
                  Rp {(dashboardData?.pendapatanBulanIni || 0).toLocaleString()}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <TrendingUp className="h-8 w-8 text-purple-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">
                  FCR Rata-rata
                </p>
                <p className="text-2xl font-semibold text-gray-900">
                  {dashboardData?.fcrRataRata || 0}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <AlertCircle className="h-8 w-8 text-red-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Hen Day %</p>
                <p className="text-2xl font-semibold text-gray-900">
                  {dashboardData?.henDay || 0}%
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Produksi Chart */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Produksi Telur 7 Hari Terakhir
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={dashboardData?.produksi7Hari || []}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="tanggal" />
                <YAxis />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="jumlah"
                  stroke="#2563eb"
                  strokeWidth={2}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Penjualan Chart */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Penjualan Mingguan
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={dashboardData?.penjualanMingguan || []}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="minggu" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="totalHarga" fill="#10b981" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Performance Metrics */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Kandang Performance */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Performa per Kandang
            </h3>
            <div className="space-y-4">
              {(dashboardData?.performaKandang || []).map((kandang, index) => (
                <div
                  key={index}
                  className="flex justify-between items-center p-4 bg-gray-50 rounded-lg"
                >
                  <div>
                    <p className="font-medium">{kandang.nama}</p>
                    <p className="text-sm text-gray-500">
                      {kandang.jumlahAyam} ekor
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold">
                      {kandang.produksiHarian} butir/hari
                    </p>
                    <p className="text-sm text-gray-500">
                      HD: {kandang.henDay}%
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Financial Summary */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Ringkasan Keuangan
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={dashboardData?.keuanganSummary || []}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }: { name: string; value: number }) =>
                    `${name}: ${value}%`
                  }
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {(dashboardData?.keuanganSummary || []).map(
                    (entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={COLORS[index % COLORS.length]}
                      />
                    )
                  )}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </main>
    </div>
  );
}
