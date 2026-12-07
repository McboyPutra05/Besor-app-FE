import React, { useState, useEffect } from 'react';
import { useAuth } from '../../../context/AuthContext';
import api from '../../../api/client';

interface AdminOverviewProps {
  onNavigateTab: (tab: string) => void;
}

export default function AdminOverview({ onNavigateTab }: AdminOverviewProps) {
  const { showNotification } = useAuth();
  const [chartSegment, setChartSegment] = useState<'total' | 'jasa' | 'part'>('total');
  const [dateRange, setDateRange] = useState('Hari Ini: 24 Okt 2024');
  const [showDateDropdown, setShowDateDropdown] = useState(false);
  const [stats, setStats] = useState<any>(null);
  const [liveRecent, setLiveRecent] = useState<any[]>([]);
  const [liveWorkOrders, setLiveWorkOrders] = useState<any[]>([]);

  useEffect(() => {
    api.get('/admin/dashboard').then((res) => {
      if (res.data?.stats) setStats(res.data.stats);
      if (Array.isArray(res.data?.recent_reservations)) setLiveRecent(res.data.recent_reservations);
      if (Array.isArray(res.data?.active_work_orders)) setLiveWorkOrders(res.data.active_work_orders);
    }).catch((err) => {
      console.warn('Admin overview dashboard fetch warning:', err);
    });
  }, []);

  const weeklyData = {
    total: {
      total: 'Rp 127.850.000',
      avg: 'Rp 18.264.200',
      peak: 'Kamis (Rp 24.2jt)',
      bars: [
        { day: 'Sen', amount: 'Rp 14.200.000', height: 58 },
        { day: 'Sel', amount: 'Rp 16.800.000', height: 69 },
        { day: 'Rab', amount: 'Rp 19.350.000', height: 80 },
        { day: 'Kam', amount: 'Rp 24.200.000 (Peak)', height: 100, isPeak: true },
        { day: 'Jum', amount: 'Rp 18.450.000', height: 76 },
        { day: 'Sab', amount: 'Rp 21.100.000', height: 87 },
        { day: 'Min', amount: 'Rp 13.750.000', height: 56 },
      ],
    },
    jasa: {
      total: 'Rp 48.350.000',
      avg: 'Rp 6.907.000',
      peak: 'Kamis (Rp 9.1jt)',
      bars: [
        { day: 'Sen', amount: 'Rp 5.200.000', height: 55 },
        { day: 'Sel', amount: 'Rp 6.400.000', height: 68 },
        { day: 'Rab', amount: 'Rp 7.100.000', height: 78 },
        { day: 'Kam', amount: 'Rp 9.100.000', height: 100, isPeak: true },
        { day: 'Jum', amount: 'Rp 7.050.000', height: 77 },
        { day: 'Sab', amount: 'Rp 8.100.000', height: 89 },
        { day: 'Min', amount: 'Rp 5.400.000', height: 59 },
      ],
    },
    part: {
      total: 'Rp 79.500.000',
      avg: 'Rp 11.357.000',
      peak: 'Kamis (Rp 15.1jt)',
      bars: [
        { day: 'Sen', amount: 'Rp 9.000.000', height: 60 },
        { day: 'Sel', amount: 'Rp 10.400.000', height: 69 },
        { day: 'Rab', amount: 'Rp 12.250.000', height: 81 },
        { day: 'Kam', amount: 'Rp 15.100.000', height: 100, isPeak: true },
        { day: 'Jum', amount: 'Rp 11.400.000', height: 75 },
        { day: 'Sab', amount: 'Rp 13.000.000', height: 86 },
        { day: 'Min', amount: 'Rp 8.350.000', height: 55 },
      ],
    },
  };

  const currentChart = weeklyData[chartSegment];

  const fallbackRecentServices = [
    {
      id: 1,
      wo: 'WO-2410-089',
      plate: 'B 1892 KFE',
      vehicle: 'Honda CR-V 1.5 Turbo',
      pic: 'Sugeng R.',
      cost: 'Rp 2.450.000',
      time: '16:15 WIB',
    },
    {
      id: 2,
      wo: 'WO-2410-088',
      plate: 'D 1044 ABZ',
      vehicle: 'Toyota Innova Zenix',
      pic: 'Budi Santoso',
      cost: 'Rp 3.120.000',
      time: '15:40 WIB',
    },
    {
      id: 3,
      wo: 'WO-2410-087',
      plate: 'B 2490 SKL',
      vehicle: 'Toyota Fortuner VRZ',
      pic: 'Sugeng R.',
      cost: 'Rp 4.890.000',
      time: '15:10 WIB',
    },
    {
      id: 4,
      wo: 'WO-2410-086',
      plate: 'L 1120 QW',
      vehicle: 'Mitsubishi Pajero',
      pic: 'Agus Pratama',
      cost: 'Rp 1.850.000',
      time: '14:25 WIB',
    },
    {
      id: 5,
      wo: 'WO-2410-085',
      plate: 'B 7192 WX',
      vehicle: 'Suzuki XL-7 Alpha',
      pic: 'Budi Santoso',
      cost: 'Rp 980.000',
      time: '13:50 WIB',
    },
  ];

  const recentServices =
    liveRecent.length > 0
      ? liveRecent.slice(0, 5).map((r: any) => ({
          id: r.id,
          wo: r.work_order ? `WO-${String(r.work_order.id).padStart(4, '0')}` : `RES-${String(r.id).padStart(4, '0')}`,
          plate: r.license_plate || r.vehicle?.plate_number || 'B 1234 ANS',
          vehicle: r.vehicle ? `${r.vehicle.brand} ${r.vehicle.model}` : (r.vehicle_type || 'Mobil'),
          pic: r.mechanic?.name || 'Menunggu Mekanik',
          cost: `Rp ${Number(r.total_price || 250000).toLocaleString('id-ID')}`,
          time: `${(r.service_time || '09:00').slice(0, 5)} WIB`,
        }))
      : fallbackRecentServices;

  const baseBays = [
    { id: 1, name: 'Bay 01', pitKey: 'Pit 01', type: 'Hydraulic Lift', status: 'Tersedia', vehicle: '-', plate: '-', mechanic: '-', progress: 0 },
    { id: 2, name: 'Bay 02', pitKey: 'Pit 02', type: 'Hydraulic Lift', status: 'Tersedia', vehicle: '-', plate: '-', mechanic: '-', progress: 0 },
    { id: 3, name: 'Bay 03', pitKey: 'Pit 03', type: 'Quick Service Pit', status: 'Tersedia', vehicle: '-', plate: '-', mechanic: '-', progress: 0 },
    { id: 4, name: 'Bay 04', pitKey: 'Pit 04', type: 'General Bay', status: 'Tersedia', vehicle: '-', plate: '-', mechanic: '-', progress: 0 },
    { id: 5, name: 'Bay 05', pitKey: 'Pit 05', type: 'Spooring 3D Hunter', status: 'Tersedia', vehicle: '-', plate: '-', mechanic: '-', progress: 0 },
    { id: 6, name: 'Bay 06', pitKey: 'Pit 06', type: 'AC & Kelistrikan', status: 'Tersedia', vehicle: '-', plate: '-', mechanic: '-', progress: 0 },
    { id: 7, name: 'Bay 07', pitKey: 'Pit 07', type: 'Cuci & Serah Terima', status: 'Tersedia', vehicle: '-', plate: '-', mechanic: '-', progress: 0 },
    { id: 8, name: 'Bay 08', pitKey: 'Pit 08', type: 'Overhaul Heavy Pit', status: 'Tersedia', vehicle: '-', plate: '-', mechanic: '-', progress: 0 },
  ];

  const bays = baseBays.map((bay, idx) => {
    const matchedWo =
      liveWorkOrders.find((wo: any) => (wo.stall || '').toLowerCase().includes(bay.pitKey.toLowerCase())) ||
      liveWorkOrders[idx];
    if (matchedWo && liveWorkOrders.some((wo: any) => (wo.stall || '').toLowerCase().includes(bay.pitKey.toLowerCase())) ? (matchedWo.stall || '').toLowerCase().includes(bay.pitKey.toLowerCase()) : idx < liveWorkOrders.length) {
      const res = matchedWo.reservation;
      const veh = res?.vehicle;
      const prog = matchedWo.progress ?? (matchedWo.status === 'on_progress' ? 60 : 20);
      return {
        ...bay,
        status: prog >= 80 ? 'Inspeksi QC' : 'Dikerjakan',
        vehicle: veh ? `${veh.brand} ${veh.model}` : (res?.vehicle_type || 'Unit Servis'),
        plate: res?.license_plate || veh?.plate_number || 'B 1945 ANS',
        mechanic: matchedWo.mechanic?.name || 'Teknisi Pit',
        progress: prog,
      };
    }
    return bay;
  });

  return (
    <div className="p-6 lg:p-8 space-y-8 max-w-[1440px] mx-auto w-full animate-in fade-in duration-300">
      {/* Section 1: Page Header with Operational Meta */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 border border-blue-200/80 text-blue-700 font-mono text-xs font-bold uppercase tracking-wider shadow-2xs">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              Live Telemetry
            </span>
            <span className="text-slate-400 font-mono text-xs font-medium">Shift Pagi • 08:00 - 17:00 WIB</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Overview &amp; Analytics
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Ringkasan performa operasional, pendapatan bengkel, dan okupansi stasiun kerja secara real-time.
          </p>
        </div>

        {/* Quick Filter Action Toolbar */}
        <div className="flex items-center flex-wrap gap-3">
          <div className="relative inline-block text-left">
            <button
              type="button"
              onClick={() => setShowDateDropdown(!showDateDropdown)}
              className="inline-flex items-center gap-2 h-10 px-4 rounded-xl bg-white text-slate-800 text-xs font-semibold shadow-xs hover:bg-slate-50 transition-colors cursor-pointer border border-slate-200"
            >
              <span className="material-symbols-outlined text-[18px] text-blue-600">calendar_today</span>
              <span>{dateRange}</span>
              <span className="material-symbols-outlined text-[16px] text-slate-400">arrow_drop_down</span>
            </button>
            {showDateDropdown && (
              <div className="absolute right-0 mt-2 w-56 rounded-2xl bg-white shadow-2xl z-30 py-2 border border-slate-200 animate-in fade-in">
                {['Hari Ini: 24 Okt 2024', '7 Hari Terakhir', 'Bulan Ini (Okt 2024)', 'Kuartal 4 - 2024'].map(
                  (range) => (
                    <button
                      key={range}
                      type="button"
                      onClick={() => {
                        setDateRange(range);
                        setShowDateDropdown(false);
                      }}
                      className="w-full text-left px-4 py-2.5 text-xs text-slate-700 hover:bg-blue-50 hover:text-blue-700 transition-colors font-medium flex items-center justify-between cursor-pointer"
                    >
                      <span>{range}</span>
                      {dateRange === range && (
                        <span className="material-symbols-outlined text-[16px] text-blue-600">check</span>
                      )}
                    </button>
                  )
                )}
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={() => {
              showNotification('Laporan KPI & Operasional Bengkel Ansor berhasil diunduh (PDF)!');
              const blob = new Blob(['LAPORAN OPERASIONAL BENGKEL ANSOR\nTanggal: 24 Okt 2024\nOmset Hari Ini: Rp 18.450.000\nTotal Servis: 28 Unit\nStall Utilisasi: 86%'], { type: 'text/plain' });
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = 'Laporan-Operasional-Bengkel-Ansor.txt';
              a.click();
              URL.revokeObjectURL(url);
            }}
            className="inline-flex items-center gap-2 h-10 px-4 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-xs font-bold shadow-md shadow-blue-500/20 hover:from-blue-700 hover:to-indigo-700 transition-all cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">download</span>
            <span>Unduh Laporan</span>
          </button>
        </div>
      </div>

      {/* Section 2: 4 KPI Metrics Bento Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Metric 1: Revenue */}
        <div className="bg-white rounded-3xl p-6 shadow-xs hover:shadow-md transition-all flex flex-col justify-between border border-slate-200/90 relative overflow-hidden group">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Pendapatan Hari Ini</span>
            <div className="w-10 h-10 rounded-2xl bg-blue-50 text-blue-600 border border-blue-200/60 flex items-center justify-center shadow-2xs">
              <span className="material-symbols-outlined text-[20px]">payments</span>
            </div>
          </div>
          <div className="my-4">
            <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-mono tracking-tight">
              {stats?.total_revenue ? `Rp ${Number(stats.total_revenue).toLocaleString('id-ID')}` : 'Rp 18.450.000'}
            </div>
            <div className="flex items-center gap-1.5 mt-1 text-xs">
              <span className="inline-flex items-center text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200/80">
                <span className="material-symbols-outlined text-[14px]">trending_up</span>
                +14.2%
              </span>
              <span className="text-slate-400 font-medium">vs kemarin</span>
            </div>
          </div>
          <div className="pt-1">
            <svg className="w-full h-9 overflow-visible text-emerald-500" fill="none" viewBox="0 0 120 28">
              <path
                d="M0 22 C 20 20, 25 24, 40 16 C 55 8, 70 19, 85 11 C 100 3, 110 9, 120 4"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2.5"
              ></path>
              <path
                d="M0 22 C 20 20, 25 24, 40 16 C 55 8, 70 19, 85 11 C 100 3, 110 9, 120 4 L 120 28 L 0 28 Z"
                fill="currentColor"
                fillOpacity="0.1"
              ></path>
              <circle className="fill-emerald-500" cx="120" cy="4" r="3.5"></circle>
            </svg>
          </div>
        </div>

        {/* Metric 2: Incoming Bookings */}
        <div className="bg-white rounded-3xl p-6 shadow-xs hover:shadow-md transition-all flex flex-col justify-between border border-slate-200/90 relative overflow-hidden group">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Reservasi Masuk</span>
            <div className="w-10 h-10 rounded-2xl bg-indigo-50 text-indigo-600 border border-indigo-200/60 flex items-center justify-center shadow-2xs">
              <span className="material-symbols-outlined text-[20px]">directions_car</span>
            </div>
          </div>
          <div className="my-4">
            <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-mono tracking-tight">
              {stats?.total_reservations ?? 32} <span className="text-sm font-bold text-slate-400">Unit</span>
            </div>
            <div className="flex items-center gap-1.5 mt-1 text-xs">
              <span className="inline-flex items-center text-blue-700 font-bold bg-blue-50 px-2 py-0.5 rounded border border-blue-200/80">
                <span className="material-symbols-outlined text-[14px]">add</span>
                8 Unit
              </span>
              <span className="text-slate-400 font-medium">vs rata-rata harian</span>
            </div>
          </div>
          <div className="pt-1">
            <svg className="w-full h-9 overflow-visible text-blue-600" fill="none" viewBox="0 0 120 28">
              <path
                d="M0 24 C 20 18, 35 20, 50 14 C 65 8, 80 15, 95 8 C 105 4, 112 7, 120 2"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2.5"
              ></path>
              <path
                d="M0 24 C 20 18, 35 20, 50 14 C 65 8, 80 15, 95 8 C 105 4, 112 7, 120 2 L 120 28 L 0 28 Z"
                fill="currentColor"
                fillOpacity="0.1"
              ></path>
              <circle className="fill-blue-600" cx="120" cy="2" r="3.5"></circle>
            </svg>
          </div>
        </div>

        {/* Metric 3: Completed Work Orders */}
        <div className="bg-white rounded-3xl p-6 shadow-xs hover:shadow-md transition-all flex flex-col justify-between border border-slate-200/90 relative overflow-hidden group">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Servis Selesai</span>
            <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-600 border border-emerald-200/60 flex items-center justify-center shadow-2xs">
              <span className="material-symbols-outlined text-[20px]">task_alt</span>
            </div>
          </div>
          <div className="my-4">
            <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-mono tracking-tight">
              {stats?.completed_reservations ?? 24} <span className="text-sm font-bold text-slate-400">SPK</span>
            </div>
            <div className="flex items-center gap-1.5 mt-1 text-xs">
              <span className="inline-flex items-center text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200/80">
                <span className="material-symbols-outlined text-[14px]">check_circle</span>
                92% Target
              </span>
              <span className="text-slate-400 font-medium">(Target: 26)</span>
            </div>
          </div>
          <div className="pt-1">
            <svg className="w-full h-9 overflow-visible text-emerald-500" fill="none" viewBox="0 0 120 28">
              <path
                d="M0 25 C 25 22, 35 15, 55 18 C 75 21, 85 9, 100 12 C 110 14, 115 6, 120 5"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2.5"
              ></path>
              <path
                d="M0 25 C 25 22, 35 15, 55 18 C 75 21, 85 9, 100 12 C 110 14, 115 6, 120 5 L 120 28 L 0 28 Z"
                fill="currentColor"
                fillOpacity="0.1"
              ></path>
              <circle className="fill-emerald-500" cx="120" cy="5" r="3.5"></circle>
            </svg>
          </div>
        </div>

        {/* Metric 4: Waiting Parts Warning */}
        <div className="bg-white rounded-3xl p-6 shadow-xs hover:shadow-md transition-all flex flex-col justify-between border border-slate-200/90 relative overflow-hidden group">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Menunggu Sparepart</span>
            <div className="w-10 h-10 rounded-2xl bg-amber-50 text-amber-600 border border-amber-200/60 flex items-center justify-center shadow-2xs">
              <span className="material-symbols-outlined text-[20px]">pending_actions</span>
            </div>
          </div>
          <div className="my-4">
            <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-mono tracking-tight">
              {stats?.low_stock_items ?? 4} <span className="text-sm font-bold text-slate-400">SKU</span>
            </div>
            <div className="flex items-center gap-1.5 mt-1 text-xs">
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200/80 font-bold">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                Gudang Part Pending
              </span>
            </div>
          </div>
          <div className="pt-1 flex items-center justify-between font-mono text-xs text-slate-400">
            <span>Est. Delay: &lt; 2.5 jam</span>
            <span className="text-amber-600 font-bold">Urgent</span>
          </div>
        </div>
      </div>

      {/* Section 3: Two Column Layout (Weekly Chart 60% + Recent SPK 40%) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Weekly Revenue Chart (7 cols) */}
        <div className="lg:col-span-7 bg-white rounded-3xl p-6 shadow-xs flex flex-col justify-between border border-slate-200/90">
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
              <div>
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-blue-600 text-[20px]">bar_chart</span>
                  <h2 className="text-base font-bold text-slate-900">
                    Grafik Pendapatan Mingguan
                  </h2>
                </div>
                <p className="text-xs text-slate-400 mt-0.5">
                  Senin - Minggu • Akumulasi Omset Bengkel
                </p>
              </div>

              {/* Segment Switcher */}
              <div className="inline-flex p-1 bg-slate-100 rounded-xl text-xs font-bold">
                <button
                  type="button"
                  onClick={() => setChartSegment('total')}
                  className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                    chartSegment === 'total'
                      ? 'bg-white text-slate-900 shadow-2xs font-extrabold'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  Total Omset
                </button>
                <button
                  type="button"
                  onClick={() => setChartSegment('jasa')}
                  className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                    chartSegment === 'jasa'
                      ? 'bg-white text-slate-900 shadow-2xs font-extrabold'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  Jasa Mekanik
                </button>
                <button
                  type="button"
                  onClick={() => setChartSegment('part')}
                  className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                    chartSegment === 'part'
                      ? 'bg-white text-slate-900 shadow-2xs font-extrabold'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  Sparepart
                </button>
              </div>
            </div>

            {/* Summary Metric Ribbon */}
            <div className="flex items-center gap-6 py-3 my-4 bg-slate-50 border border-slate-100 rounded-2xl px-5">
              <div>
                <div className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">
                  Total Minggu Ini
                </div>
                <div className="text-base sm:text-lg font-extrabold text-slate-900 font-mono">
                  {currentChart.total}
                </div>
              </div>
              <div className="h-8 w-px bg-slate-200"></div>
              <div>
                <div className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">
                  Rata-Rata / Hari
                </div>
                <div className="text-base sm:text-lg font-extrabold text-slate-800 font-mono">
                  {currentChart.avg}
                </div>
              </div>
              <div className="hidden sm:block ml-auto text-right">
                <div className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">
                  Puncak Operasional
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                  <span className="material-symbols-outlined text-[14px]">event</span>
                  {currentChart.peak}
                </span>
              </div>
            </div>

            {/* Vertical Bar Chart Visualizer */}
            <div className="relative pt-6 pb-2">
              <div className="relative grid grid-cols-7 gap-3 sm:gap-5 h-56 items-end px-2">
                {currentChart.bars.map((bar, idx) => (
                  <div key={idx} className="group relative flex flex-col items-center h-full justify-end cursor-pointer">
                    <div className="absolute -top-8 bg-slate-950 text-white font-mono text-[10px] px-2 py-1 rounded-md shadow-lg pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity z-20 whitespace-nowrap">
                      {bar.day}: {bar.amount}
                    </div>
                    <div
                      className="w-full max-w-[42px] bg-slate-100 group-hover:bg-blue-100 rounded-t-xl transition-all relative overflow-hidden flex flex-col justify-end"
                      style={{ height: `${bar.height}%` }}
                    >
                      <div
                        className={`w-full rounded-t-xl transition-all ${
                          bar.isPeak
                            ? 'bg-gradient-to-t from-blue-600 to-indigo-600 shadow-md shadow-blue-500/30'
                            : 'bg-blue-500 group-hover:bg-blue-600'
                        }`}
                        style={{ height: '100%' }}
                      ></div>
                    </div>
                    <span
                      className={`font-mono text-xs mt-2 font-bold ${
                        bar.isPeak ? 'text-blue-600 font-extrabold' : 'text-slate-500'
                      }`}
                    >
                      {bar.day}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Chart Footnote */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400">
            <div className="flex items-center gap-4">
              <span className="inline-flex items-center gap-1.5 font-medium">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-600"></span> Terverifikasi Kasir
              </span>
              <span className="inline-flex items-center gap-1.5 font-medium">
                <span className="w-2.5 h-2.5 rounded-full bg-slate-200"></span> Estimasi Pending
              </span>
            </div>
            <span className="font-mono text-[11px]">Sinkronisasi: 5 mnt lalu</span>
          </div>
        </div>

        {/* Right: Recent 5 Completed Services (5 cols) */}
        <div className="lg:col-span-5 bg-white rounded-3xl p-6 shadow-xs flex flex-col justify-between border border-slate-200/90">
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div>
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-emerald-600 text-[20px]">verified</span>
                  <h2 className="text-base font-bold text-slate-900">
                    5 Servis Terakhir Selesai
                  </h2>
                </div>
                <p className="text-xs text-slate-400 mt-0.5">
                  SPK terbit faktur &amp; lolos uji QC
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigateTab('work-orders')}
                className="font-mono text-xs font-bold text-blue-600 hover:underline cursor-pointer"
              >
                Semua SPK →
              </button>
            </div>

            {/* Feed List */}
            <div className="space-y-2 pt-3">
              {recentServices.map((srv) => (
                <div
                  key={srv.id}
                  className="p-3 rounded-2xl hover:bg-slate-50 border border-transparent hover:border-slate-100 transition-colors flex items-center justify-between gap-2"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-8 h-8 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600 shrink-0">
                      <span className="material-symbols-outlined text-[16px]">check</span>
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-slate-900">
                          {srv.wo}
                        </span>
                        <span className="font-mono text-[10px] px-1.5 py-0.2 rounded bg-slate-900 text-white font-bold">
                          {srv.plate}
                        </span>
                      </div>
                      <div className="text-xs text-slate-500 truncate mt-0.5">
                        {srv.vehicle} • PIC: <span className="font-semibold text-slate-700">{srv.pic}</span>
                      </div>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="font-mono text-xs font-extrabold text-slate-900">{srv.cost}</div>
                    <div className="font-mono text-[10px] text-slate-400">{srv.time}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-3 text-center">
            <button
              type="button"
              onClick={() => onNavigateTab('invoicing')}
              className="w-full py-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-bold transition-colors cursor-pointer"
            >
              Cetak Ringkasan Penutupan Kasir
            </button>
          </div>
        </div>
      </div>

      {/* Section 4: Workshop Pit & Bay Capacity Telemetry */}
      <div className="bg-white rounded-3xl p-6 shadow-xs border border-slate-200/90">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-blue-600 text-[22px]">garage</span>
              <h2 className="text-base sm:text-lg font-bold text-slate-900">
                Status Pit Kapasitas Bengkel
              </h2>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Pemantauan okupansi stall mekanik dan lift hidrolik secara real-time
            </p>
          </div>

          <div className="flex items-center flex-wrap gap-4 text-xs font-semibold">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
              <span className="text-slate-600">Sedang Dikerjakan (6)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-600"></span>
              <span className="text-slate-600">Inspeksi QC (2)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-slate-300"></span>
              <span className="text-slate-500">Tersedia (2)</span>
            </div>
            <div className="px-3 py-1 rounded-full bg-blue-50 border border-blue-200/80 text-blue-700 font-mono text-xs font-bold">
              Utilisasi: 6 / 8 Stall (75.0%)
            </div>
          </div>
        </div>

        {/* Bays Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-6">
          {bays.map((bay) => (
            <div
              key={bay.id}
              className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 hover:border-blue-300 hover:shadow-xs transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="font-extrabold text-sm text-slate-900">{bay.name}</span>
                  <span
                    className={`font-mono text-[10px] px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wide ${
                      bay.status === 'Dikerjakan'
                        ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                        : bay.status === 'Inspeksi QC'
                        ? 'bg-blue-100 text-blue-800 border border-blue-200'
                        : 'bg-slate-200 text-slate-600'
                    }`}
                  >
                    {bay.status}
                  </span>
                </div>
                <span className="text-xs text-slate-400 block mb-3 font-medium">{bay.type}</span>
                {bay.status !== 'Tersedia' ? (
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-slate-800">{bay.vehicle}</span>
                      <span className="font-mono text-[10px] px-1.5 py-0.2 bg-slate-900 text-white rounded font-bold">
                        {bay.plate}
                      </span>
                    </div>
                    <span className="text-[11px] text-slate-500 block font-medium">PIC: {bay.mechanic}</span>
                    <div className="w-full h-1.5 rounded-full bg-slate-200 overflow-hidden mt-2">
                      <div className="h-full bg-gradient-to-r from-blue-600 to-indigo-600 rounded-full" style={{ width: `${bay.progress}%` }}></div>
                    </div>
                  </div>
                ) : (
                  <div className="py-4 text-center text-xs text-slate-400 font-medium">
                    Stall Kosong / Siap Menerima Unit
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
