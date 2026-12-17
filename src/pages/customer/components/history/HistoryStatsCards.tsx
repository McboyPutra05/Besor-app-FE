import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { History, Car, CreditCard, ShieldCheck } from 'lucide-react';

interface HistoryStatsCardsProps {
  totalVisits?: number;
  totalVehicles?: number;
  vehicleSummary?: string;
  totalSpent?: string;
  activeWarranty?: string;
}

export default function HistoryStatsCards({
  totalVisits = 0,
  totalVehicles = 0,
  vehicleSummary = 'Belum ada kendaraan tercatat',
  totalSpent = 'Rp 0',
  activeWarranty = '0 Servis Selesai',
}: HistoryStatsCardsProps) {
  const stats = [
    {
      title: 'Total Kunjungan Servis',
      value: `${totalVisits} Kali Servis`,
      sub: totalVisits > 0 ? 'Riwayat transaksi terdaftar' : 'Belum ada riwayat transaksi',
      icon: History,
      color: 'text-blue-600 bg-blue-50 border-blue-200/60',
    },
    {
      title: 'Unit Pernah Dirawat',
      value: `${totalVehicles} Kendaraan`,
      sub: vehicleSummary,
      icon: Car,
      color: 'text-indigo-600 bg-indigo-50 border-indigo-200/60',
    },
    {
      title: 'Akumulasi Biaya Perawatan',
      value: totalSpent,
      sub: 'Total estimasi & transaksi selesai',
      icon: CreditCard,
      color: 'text-emerald-600 bg-emerald-50 border-emerald-200/60',
    },
    {
      title: 'Garansi Servis Aktif',
      value: activeWarranty,
      sub: 'Jaminan 1.000 KM Bengkel Ansor',
      icon: ShieldCheck,
      color: 'text-amber-600 bg-amber-50 border-amber-200/60',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
      {stats.map((s, idx) => {
        const Icon = s.icon;
        return (
          <Card key={idx} className="rounded-3xl border border-slate-200/90 shadow-xs bg-white">
            <CardContent className="p-5 flex items-center gap-4">
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center border shadow-2xs shrink-0 ${s.color}`}>
                <Icon className="w-6 h-6" />
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-xs text-slate-500 font-medium">{s.title}</span>
                <span className="text-base sm:text-lg font-extrabold text-slate-900 tracking-tight truncate">
                  {s.value}
                </span>
                <span className="text-[11px] text-slate-400 mt-0.5 truncate">{s.sub}</span>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
