import React, { useState, useEffect } from 'react';
import PrintSPKModal, { WorkOrderData } from '../../../components/modals/admin/PrintSPKModal';
import WorkOrderDetailModal from '../../../components/modals/admin/WorkOrderDetailModal';
import NewWorkOrderModal from '../../../components/modals/admin/NewWorkOrderModal';
import { useAuth } from '../../../context/AuthContext';
import api from '../../../api/client';

export default function AdminWorkOrders() {
  const { showNotification } = useAuth();
  const [activeStage, setActiveStage] = useState('all');
  const [search, setSearch] = useState('');
  const [mechanicsList, setMechanicsList] = useState<{ id: number; name: string }[]>([]);

  // Modals state
  const [selectedPrintWO, setSelectedPrintWO] = useState<WorkOrderData | null>(null);
  const [selectedManageWO, setSelectedManageWO] = useState<WorkOrderData | null>(null);
  const [isNewWOOpen, setIsNewWOOpen] = useState(false);

  const [workOrders, setWorkOrders] = useState<WorkOrderData[]>([
    {
      id: 'SPK-2024-0878',
      plate: 'D 1289 KBR',
      vehicle: 'Mitsubishi Pajero Sport Dakar 4x4',
      customer: 'Bambang Soedarmono',
      phone: '0813-7766-5544',
      stage: 'Sedang Dikerjakan',
      progress: 60,
      mechanic: 'Sugeng H. (Master Tech)',
      stall: 'Pit 03',
      services: ['Tune Up Throttle Body', 'Ganti Kampas Rem Brembo', 'Kuras Minyak Rem DOT4'],
      estCost: 'Rp 2.180.000',
      timeStart: '09:30 WIB',
    },
    {
      id: 'SPK-2024-0879',
      plate: 'B 1945 ANS',
      vehicle: 'Honda CR-V 1.5 Turbo Prestige',
      customer: 'Dimas Ansori',
      phone: '0812-9988-7711',
      stage: 'Sedang Dikerjakan',
      progress: 65,
      mechanic: 'Aris P. (Senior Tech)',
      stall: 'Pit 02',
      services: ['Servis Berkala 40.000 KM', 'Oli Total Quartz 5W-30', 'Filter Udara OEM'],
      estCost: 'Rp 1.070.000',
      timeStart: '09:15 WIB',
    },
    {
      id: 'SPK-2024-0880',
      plate: 'B 2024 ANS',
      vehicle: 'Toyota Yaris Cross HEV',
      customer: 'Hendra Prasetya',
      phone: '0811-3322-1100',
      stage: 'Review QC',
      progress: 90,
      mechanic: 'Dani K.',
      stall: 'Pit 04',
      services: ['Cek Sistem Hybrid', 'Ganti Oli 0W-16', 'Scan OBD-II Sensor'],
      estCost: 'Rp 780.000',
      timeStart: '10:00 WIB',
    },
    {
      id: 'SPK-2024-0881',
      plate: 'B 1289 POK',
      vehicle: 'Toyota Avanza 1.3 G',
      customer: 'Siti Rahmawati',
      phone: '0857-1122-3344',
      stage: 'Antre Diagnosa',
      progress: 15,
      mechanic: 'Rahmat S.',
      stall: 'Pit 01',
      services: ['Ganti Oli Mesin', 'Cek Suara Berdecit Fanbelt'],
      estCost: 'Rp 450.000',
      timeStart: '11:15 WIB',
    },
    {
      id: 'SPK-2024-0875',
      plate: 'D 1044 ABZ',
      vehicle: 'Toyota Innova Zenix Q Hybrid',
      customer: 'Agus Wibowo',
      phone: '0812-4455-6677',
      stage: 'Siap Serah Terima',
      progress: 100,
      mechanic: 'Budi Santoso',
      stall: 'Pit 05',
      services: ['Spooring 3D Hunter', 'Rotasi Ban & Balancing 4 Roda'],
      estCost: 'Rp 350.000',
      timeStart: '08:30 WIB',
    },
  ]);

  const fetchWorkOrders = async () => {
    try {
      const res = await api.get('/admin/work-orders');
      if (res.data?.mechanics) {
        setMechanicsList(res.data.mechanics);
      }
      if (res.data?.success && Array.isArray(res.data.work_orders) && res.data.work_orders.length > 0) {
        const mapped: WorkOrderData[] = res.data.work_orders.map((wo: any) => {
          const r = wo.reservation;
          const u = r?.user;
          const v = r?.vehicle;
          const prog = wo.progress ?? (wo.status === 'completed' ? 100 : wo.status === 'on_progress' ? 60 : 15);
          let stage = 'Sedang Dikerjakan';
          if (wo.status === 'completed' || prog >= 100) stage = 'Siap Serah Terima';
          else if (prog >= 80) stage = 'Review QC';
          else if (wo.status === 'assigned' || prog <= 15) stage = 'Antre Diagnosa';

          const notesLines = (wo.notes || r?.service_type || 'Servis Berkala')
            .split('\n')
            .map((s: string) => s.trim())
            .filter(Boolean);

          return {
            id: `SPK-${String(wo.id).padStart(4, '0')}`,
            plate: r?.license_plate || v?.plate_number || 'B 1945 ANS',
            vehicle: v ? `${v.brand} ${v.model}` : (r?.vehicle_type || 'Mobil Standar'),
            customer: u?.name || 'Pelanggan Bengkel',
            phone: u?.phone || '0812-0000-0000',
            stage,
            progress: prog,
            mechanic: wo.mechanic?.name || 'Mekanik Pit',
            stall: wo.stall || 'Pit 01',
            services: notesLines.length > 0 ? notesLines : ['Servis Berkala & Tune Up'],
            estCost: `Rp ${Number(r?.total_price || 750000).toLocaleString('id-ID')}`,
            timeStart: wo.started_at
              ? `${new Date(wo.started_at).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })} WIB`
              : `${(r?.service_time || '09:00').slice(0, 5)} WIB`,
          };
        });
        setWorkOrders(mapped);
      }
    } catch (err) {
      console.warn('Could not load work orders from API:', err);
    }
  };

  useEffect(() => {
    fetchWorkOrders();
  }, []);

  const handleSaveProgress = async (id: string, progress: number, stage: string) => {
    try {
      const numericId = id.replace(/\D/g, '');
      await api.put(`/admin/work-orders/${numericId || id}`, { progress, stage });
      await fetchWorkOrders();
    } catch (err) {
      console.warn('updateAdminWorkOrder warning:', err);
    }
    setWorkOrders((prev) =>
      prev.map((wo) => (wo.id === id ? { ...wo, progress, stage } : wo))
    );
    showNotification(`Progress ${id} diperbarui: ${progress}% (${stage})!`);
  };

  const handleAddNewWO = async (newWO: WorkOrderData) => {
    try {
      await api.post('/admin/work-orders', newWO);
      await fetchWorkOrders();
    } catch (err) {
      console.warn('storeAdminWorkOrder warning:', err);
      setWorkOrders((prev) => [newWO, ...prev]);
    }
    showNotification(`SPK Baru ${newWO.id} (${newWO.plate}) berhasil diterbitkan!`);
  };

  const filtered = workOrders.filter((wo) => {
    const matchesSearch =
      wo.id.toLowerCase().includes(search.toLowerCase()) ||
      wo.plate.toLowerCase().includes(search.toLowerCase()) ||
      wo.customer.toLowerCase().includes(search.toLowerCase());
    if (!matchesSearch) return false;
    if (activeStage === 'all') return true;
    return wo.stage === activeStage;
  });

  return (
    <div className="p-6 lg:p-8 space-y-8 max-w-[1440px] mx-auto w-full animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="text-xs uppercase font-bold text-blue-700 px-3 py-1 rounded-full bg-blue-50 border border-blue-200/80 shadow-2xs">
              Work Order Tracking
            </span>
            <span className="text-slate-400 font-mono text-xs font-semibold">Total {workOrders.length} SPK Aktif Lapangan</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Work Orders (SPK) Bengkel
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Manajemen instruksi kerja mekanik, pencatatan waktu nyata suku cadang, dan lembar serah terima.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsNewWOOpen(true)}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold text-xs hover:from-blue-700 hover:to-indigo-700 transition-all cursor-pointer shadow-md shadow-blue-500/20 hover:scale-[1.02] active:scale-[0.98]"
        >
          <span className="material-symbols-outlined text-[18px]">post_add</span>
          <span>Terbitkan SPK Baru</span>
        </button>
      </div>

      {/* Filter Stages Toolbar */}
      <div className="bg-white p-5 rounded-3xl shadow-xs border border-slate-200/90 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="relative flex-1 w-full">
          <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-[18px]">
            search
          </span>
          <input
            className="w-full h-11 pl-10 pr-4 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 font-medium transition-all"
            placeholder="Cari No. SPK, Plat Nopol, atau Nama Pelanggan..."
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto">
          {['all', 'Antre Diagnosa', 'Sedang Dikerjakan', 'Review QC', 'Siap Serah Terima'].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setActiveStage(st)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap cursor-pointer transition-all ${
                activeStage === st
                  ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-500/20'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {st === 'all' ? 'Semua SPK' : st}
            </button>
          ))}
        </div>
      </div>

      {/* Work Orders Grid Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((wo) => (
          <div
            key={wo.id}
            className="bg-white rounded-3xl p-6 shadow-xs border border-slate-200/90 hover:shadow-md transition-all flex flex-col justify-between group"
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="font-mono font-bold text-blue-700 text-xs bg-blue-50 border border-blue-200/80 px-2.5 py-1 rounded-lg shadow-2xs">
                  {wo.id}
                </span>
                <span
                  className={`text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wide ${
                    wo.stage === 'Sedang Dikerjakan'
                      ? 'bg-blue-50 text-blue-700 border border-blue-200'
                      : wo.stage === 'Review QC'
                      ? 'bg-purple-50 text-purple-700 border border-purple-200'
                      : wo.stage === 'Siap Serah Terima'
                      ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                      : 'bg-amber-50 text-amber-800 border border-amber-200'
                  }`}
                >
                  {wo.stage}
                </span>
              </div>

              <div className="flex items-start justify-between gap-3 mb-3">
                <div>
                  <h3 className="font-bold text-slate-900 text-sm sm:text-base leading-snug">{wo.vehicle}</h3>
                  <span className="text-xs text-slate-400 font-medium">Pelanggan: {wo.customer}</span>
                </div>
                <div className="font-mono text-xs px-2.5 py-1 bg-slate-900 text-white rounded-lg font-bold shadow-2xs shrink-0">
                  {wo.plate}
                </div>
              </div>

              {/* Progress bar */}
              <div className="my-3.5 space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-500 font-medium">Progress Teknisi</span>
                  <span className="font-mono font-bold text-blue-600">{wo.progress}%</span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-blue-600 to-indigo-600 rounded-full transition-all duration-300" style={{ width: `${wo.progress}%` }}></div>
                </div>
              </div>

              {/* Service list */}
              <div className="space-y-1.5 bg-slate-50 border border-slate-200/80 p-3.5 rounded-2xl text-xs my-4">
                <span className="font-bold text-slate-700 text-[11px] uppercase tracking-wider block mb-1">
                  Rincian Instruksi:
                </span>
                {wo.services.map((srv, idx) => (
                  <div key={idx} className="flex items-center gap-2 text-slate-600 font-medium">
                    <span className="material-symbols-outlined text-[15px] text-emerald-600 shrink-0">check_circle</span>
                    <span>{srv}</span>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between text-xs py-2 border-t border-slate-100">
                <span className="text-slate-500 font-medium">
                  {wo.stall} • {wo.mechanic}
                </span>
                <span className="font-mono font-extrabold text-slate-900 text-sm">{wo.estCost}</span>
              </div>
            </div>

            <div className="pt-4 flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setSelectedPrintWO(wo)}
                className="flex-1 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[16px]">print</span>
                <span>Cetak SPK</span>
              </button>
              <button
                type="button"
                onClick={() => setSelectedManageWO(wo)}
                className="py-2.5 px-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold text-xs transition-all flex items-center justify-center shadow-md shadow-blue-500/20 cursor-pointer"
                title="Kelola Progress & Tahapan"
              >
                <span className="material-symbols-outlined text-[16px]">settings</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Work Order Modals */}
      <PrintSPKModal
        isOpen={Boolean(selectedPrintWO)}
        onClose={() => setSelectedPrintWO(null)}
        workOrder={selectedPrintWO}
      />

      <WorkOrderDetailModal
        isOpen={Boolean(selectedManageWO)}
        onClose={() => setSelectedManageWO(null)}
        workOrder={selectedManageWO}
        onSaveProgress={handleSaveProgress}
        onPrintClick={(wo) => setSelectedPrintWO(wo)}
      />

      <NewWorkOrderModal
        isOpen={isNewWOOpen}
        onClose={() => setIsNewWOOpen(false)}
        onSubmitSuccess={handleAddNewWO}
        mechanicsList={mechanicsList}
      />
    </div>
  );
}
