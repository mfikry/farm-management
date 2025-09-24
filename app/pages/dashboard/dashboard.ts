import { NextApiRequest, NextApiResponse } from 'next'
import { prisma } from '../../../lib/prisma'
import { DashboardData, ChartData, PerformaKandang, PieChartData } from '../../../types'

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<DashboardData | { message: string }>
): Promise<void> {
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method not allowed' })
  }

  try {
    const today = new Date()
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1)
    const sevenDaysAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000)

    // Produksi hari ini
    const produksiHariIni = await prisma.produksiTelur.aggregate({
      _sum: {
        jumlah: true
      },
      where: {
        tanggal: {
          gte: new Date(today.getFullYear(), today.getMonth(), today.getDate()),
          lt: new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1)
        }
      }
    })

    // Pendapatan bulan ini
    const pendapatanBulanIni = await prisma.penjualan.aggregate({
      _sum: {
        totalHarga: true
      },
      where: {
        tanggal: {
          gte: startOfMonth
        }
      }
    })

    // Data kandang untuk performa
    const kandangData = await prisma.kandang.findMany({
      include: {
        produksiTelur: {
          where: {
            tanggal: {
              gte: sevenDaysAgo
            }
          }
        },
        pakanUsage: {
          where: {
            tanggal: {
              gte: sevenDaysAgo
            }
          },
          include: {
            pakan: true
          }
        }
      }
    })

    // Hitung FCR dan Hen Day
    const performaKandang: PerformaKandang[] = kandangData.map(kandang => {
      const totalProduksi = kandang.produksiTelur.reduce((sum, prod) => sum + prod.jumlah, 0)
      const totalPakan = kandang.pakanUsage.reduce((sum, pakan) => sum + pakan.jumlah, 0)
      const rataHarian = totalProduksi / 7
      const henDay = kandang.jumlahAyam > 0 ? (rataHarian / kandang.jumlahAyam) * 100 : 0
      const fcr = totalProduksi > 0 ? totalPakan / totalProduksi : 0

      return {
        nama: kandang.nama,
        jumlahAyam: kandang.jumlahAyam,
        produksiHarian: Math.round(rataHarian),
        henDay: henDay.toFixed(1),
        fcr: fcr.toFixed(2)
      }
    })

    // FCR rata-rata
    const fcrRataRata = performaKandang.length > 0 
      ? (performaKandang.reduce((sum, k) => sum + parseFloat(k.fcr), 0) / performaKandang.length).toFixed(2)
      : '0'

    // Hen Day rata-rata
    const henDay = performaKandang.length > 0
      ? (performaKandang.reduce((sum, k) => sum + parseFloat(k.henDay), 0) / performaKandang.length).toFixed(1)
      : '0'

    // Produksi 7 hari terakhir
    const produksi7Hari = await prisma.produksiTelur.groupBy({
      by: ['tanggal'],
      _sum: {
        jumlah: true
      },
      where: {
        tanggal: {
          gte: sevenDaysAgo
        }
      },
      orderBy: {
        tanggal: 'asc'
      }
    })

    const produksi7HariFormatted: ChartData[] = produksi7Hari.map(item => ({
      tanggal: item.tanggal.toLocaleDateString('id-ID'),
      jumlah: item._sum.jumlah || 0
    }))

    // Penjualan mingguan (4 minggu terakhir)
    const fourWeeksAgo = new Date(today.getTime() - 28 * 24 * 60 * 60 * 1000)
    const penjualanMingguan = await prisma.penjualan.groupBy({
      by: ['tanggal'],
      _sum: {
        totalHarga: true,
        jumlahTelur: true
      },
      where: {
        tanggal: {
          gte: fourWeeksAgo
        }
      }
    })

    // Group by week
    const penjualanMingguanGrouped: ChartData[] = []
    for (let i = 0; i < 4; i++) {
      const weekStart = new Date(today.getTime() - (i + 1) * 7 * 24 * 60 * 60 * 1000)
      const weekEnd = new Date(today.getTime() - i * 7 * 24 * 60 * 60 * 1000)
      
      const weekData = penjualanMingguan.filter(item => 
        item.tanggal >= weekStart && item.tanggal < weekEnd
      )
      
      const totalHarga = weekData.reduce((sum, item) => sum + (item._sum.totalHarga || 0), 0)
      
      penjualanMingguanGrouped.unshift({
        minggu: `Minggu ${4 - i}`,
        totalHarga: totalHarga
      })
    }

    // Keuangan summary
    const keuanganSummary: PieChartData[] = [
      { name: 'Penjualan', value: 60 },
      { name: 'Pakan', value: 25 },
      { name: 'Obat/Vaksin', value: 8 },
      { name: 'Operasional', value: 7 }
    ]

    const dashboardData: DashboardData = {
      produksiHariIni: produksiHariIni._sum.jumlah || 0,
      pendapatanBulanIni: pendapatanBulanIni._sum.totalHarga || 0,
      fcrRataRata,
      henDay,
      produksi7Hari: produksi7HariFormatted,
      penjualanMingguan: penjualanMingguanGrouped,
      performaKandang,
      keuanganSummary
    }

    res.status(200).json(dashboardData)
  } catch (error) {
    console.error('Dashboard API Error:', error)
    res.status(500).json({ message: 'Internal server error' })
  }
}