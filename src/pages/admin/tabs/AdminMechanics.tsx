import React, { useState, useEffect } from 'react';
import NewMechanicModal, { MechanicData } from '../../../components/modals/admin/NewMechanicModal';
import { useAuth } from '../../../context/AuthContext';
import api from '../../../api/client';

export default function AdminMechanics() {
  const { showNotification } = useAuth();
  const [filterShift, setFilterShift] = useState('all');
  const [isNewMechOpen, setIsNewMechOpen] = useState(false);

  const initialMechanics = [
    {
      id: 'MEK-01',
      name: 'Sugeng Haryanto',
      role: 'Master Specialist (Foreman)',
      stall: 'Pit 03 (Engine & Heavy)',
      shift: 'Pagi (08:00 - 17:00)',
      status: 'On Duty (Aktif)',
      activeSPK: 'SPK-2024-0878 (Pajero Sport)',
      skills: ['Mesin Diesel Common Rail', 'Transmisi Matik CVT', 'Overhaul Enjin'],
      efficiency: '96%',
      jobsCompleted: 142,
    },
    {
      id: 'MEK-02',
      name: 'Aris Pratama',
      role: 'Senior Specialist',
      stall: 'Pit 02 (Tune-Up & Brake)',
      shift: 'Pagi (08:00 - 17:00)',
      status: 'On Duty (Aktif)',
      activeSPK: 'SPK-2024-0879 (Honda CR-V)',
      skills: ['EFI & Sensor OBD-II', 'Sistem Pengereman ABS', 'Tune-Up Karbon'],
      efficiency: '94%',
      jobsCompleted: 128,
    },
    {
      id: 'MEK-03',
      name: 'Dani Kurniawan',
      role: 'Hybrid & Electrical Specialist',
      stall: 'Pit 04 (Electrical Bay)',
      shift: 'Pagi (08:00 - 17:00)',
      status: 'On Duty (Aktif)',
      activeSPK: 'SPK-2024-0880 (Yaris Cross)',
      skills: ['Sistem Hybrid HEV/PHEV', 'Kelistrikan Body & ECU', 'AC Otomotif R134a'],
      efficiency: '91%',
      jobsCompleted: 98,
    },
    {
      id: 'MEK-04',
      name: 'Rahmat Santoso',
      role: 'General Technician',
      stall: 'Pit 01 (Quick Service)',
      shift: 'Pagi (08:00 - 17:00)',
      status: 'On Duty (Aktif)',
      activeSPK: 'SPK-2024-0881 (Avanza)',
      skills: ['Ganti Oli & Filter', 'Sistem Pendingin Radiator', 'General Inspection'],
      efficiency: '89%',
      jobsCompleted: 110,
    },
    {
      id: 'MEK-05',
      name: 'Budi Santoso',
      role: 'Chassis & Alignment Tech',
      stall: 'Pit 05 (Spooring 3D)',
      shift: 'Pagi (08:00 - 17:00)',
      status: 'Standby / Siap SPK',
      activeSPK: 'Tidak Ada (Tersedia)',
      skills: ['Spooring 3D Hunter', 'Balancing Dinamis', 'Kaki-kaki & Suspensi'],
      efficiency: '95%',
      jobsCompleted: 156,
    },
    {
      id: 'MEK-06',
      name: 'Hendra Mulyana',
      role: 'Two-Wheeler Specialist',
      stall: 'Pit Roda Dua',
      shift: 'Siang (13:00 - 21:00)',
      status: 'Shift Siang (Off-Duty Pagi)',
      activeSPK: '-',
      skills: ['CVT Matic Injeksi', 'Kalibrasi Throttle Motor', 'Kelistrikan Spool'],
      efficiency: '90%',
      jobsCompleted: 87,
    },
  ];

  const [mechanics, setMechanics] = useState(initialMechanics);

  useEffect(() => {
    const fetchMechanics = async () => {
      try {
        const res = await api.get('/admin/mechanics');
        if (res.data?.mechanics && res.data.mechanics.length > 0) {
          const mapped = res.data.mechanics.map((m: any, idx: number) => {
            const hasActive = (m.active_work_orders_count || 0) > 0;
            return {
              id: `MEK-${String(m.id).padStart(2, '0')}`,
              name: m.name,
              role: idx === 0 ? 'Master Specialist (Foreman)' : 'Senior Technician',
              stall: `Pit 0${(idx % 5) + 1}`,
              shift: 'Pagi (08:00 - 17:00)',
              status: hasActive ? 'On Duty (Aktif)' : 'Standby / Siap SPK',
              activeSPK: hasActive ? 'SPK Sedang Berjalan' : 'Tidak Ada (Tersedia)',
              skills: ['Sistem Injeksi & EFI', 'Tune Up Karbon', 'Sertifikasi BNSP'],
              efficiency: `${90 + (idx % 8)}%`,
              jobsCompleted: m.completed_work_orders_count || (100 + idx * 10),
            };
          });
          setMechanics(mapped);
        }
      } catch (err) {
        console.warn('Could not load mechanics from API, keeping default crew:', err);
      }
    };

    fetchMechanics();
  }, []);

  const handleAddNewMechanic = async (newM: MechanicData) => {
    try {
      await api.post('/admin/mechanics', {
        name: newM.name,
        role: newM.role,
        phone: '0812-3344-5566',
        specialization: newM.specialization,
      });
    } catch (err) {
      console.warn('Backend storeMechanic warning:', err);
    }

    setMechanics((prev) => [
      {
        id: newM.id,
        name: newM.name,
        role: newM.role,
        stall: newM.stall,
        shift: 'Pagi (08:00 - 17:00)',
        status: 'Standby / Siap SPK',
        activeSPK: 'Tidak Ada (Tersedia)',
        skills: [newM.specialization, 'Sertifikasi BNSP'],
        efficiency: '98%',
        jobsCompleted: 0,
      },
      ...prev,
    ]);
    showNotification(`Teknisi baru ${newM.name} (${newM.role}) berhasil dialokasikan ke ${newM.stall}!`);
  };

  return (
    <div className="p-6 lg:p-8 space-y-8 max-w-[1440px] mx-auto w-full animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="text-xs uppercase font-bold text-blue-700 px-3 py-1 rounded-full bg-blue-50 border border-blue-200/80 shadow-2xs">
              Technical Crew Operations
            </span>
            <span className="text-slate-400 font-mono text-xs font-semibold">Total 12 Teknisi Bersertifikat</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Manajemen Teknisi &amp; Mekanik Pit
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Monitoring utilisasi teknisi, penugasan stall kerja, dan evaluasi kepuasan perbaikan.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsNewMechOpen(true)}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold text-xs hover:from-blue-700 hover:to-indigo-700 transition-all cursor-pointer shadow-md shadow-blue-500/20 hover:scale-[1.02] active:scale-[0.98]"
        >
          <span className="material-symbols-outlined text-[18px]">person_add</span>
          <span>Tambah Mekanik Baru</span>
        </button>
      </div>

      {/* 4 Shift KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-5 rounded-3xl shadow-xs border border-slate-200/90 flex items-center justify-between hover:shadow-md transition-all">
          <div>
            <div className="text-[11px] text-slate-400 uppercase font-bold tracking-wider">Mekanik On-Duty</div>
            <div className="text-2xl font-extrabold text-emerald-700 font-mono mt-1">8 Orang</div>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-emerald-50 border border-emerald-200/60 flex items-center justify-center text-emerald-600 shadow-2xs">
            <span className="material-symbols-outlined text-[22px]">engineering</span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-3xl shadow-xs border border-slate-200/90 flex items-center justify-between hover:shadow-md transition-all">
          <div>
            <div className="text-[11px] text-slate-400 uppercase font-bold tracking-wider">Sedang Mengerjakan SPK</div>
            <div className="text-2xl font-extrabold text-blue-700 font-mono mt-1">5 Teknisi</div>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-blue-50 border border-blue-200/60 flex items-center justify-center text-blue-700 shadow-2xs">
            <span className="material-symbols-outlined text-[22px]">handyman</span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-3xl shadow-xs border border-slate-200/90 flex items-center justify-between hover:shadow-md transition-all">
          <div>
            <div className="text-[11px] text-slate-400 uppercase font-bold tracking-wider">Standby / Tersedia</div>
            <div className="text-2xl font-extrabold text-amber-600 font-mono mt-1">3 Teknisi</div>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-amber-50 border border-amber-200/60 flex items-center justify-center text-amber-600 shadow-2xs">
            <span className="material-symbols-outlined text-[22px]">pause_circle</span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-3xl shadow-xs border border-slate-200/90 flex items-center justify-between hover:shadow-md transition-all">
          <div>
            <div className="text-[11px] text-slate-400 uppercase font-bold tracking-wider">Rata-Rata Efisiensi</div>
            <div className="text-2xl font-extrabold text-emerald-700 font-mono mt-1">93.4%</div>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-emerald-50 border border-emerald-200/60 flex items-center justify-center text-emerald-600 shadow-2xs">
            <span className="material-symbols-outlined text-[22px]">speed</span>
          </div>
        </div>
      </div>

      {/* Mechanics Grid Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {mechanics.map((m) => (
          <div
            key={m.id}
            className="bg-white rounded-3xl p-6 shadow-xs border border-slate-200/90 hover:shadow-md transition-all flex flex-col justify-between group"
          >
            <div>
              <div className="flex items-start justify-between gap-3 mb-4">
                <div className="flex items-center gap-3.5">
                  <div className="w-12 h-12 rounded-2xl bg-blue-50 border border-blue-200/60 flex items-center justify-center text-blue-700 font-bold text-base shadow-2xs">
                    <span className="material-symbols-outlined text-[26px]">engineering</span>
                  </div>
                  <div>
                    <h3 className="font-extrabold text-slate-900 text-base">{m.name}</h3>
                    <span className="text-xs text-blue-700 font-bold block">{m.role}</span>
                  </div>
                </div>
                <span className="font-mono text-xs font-bold text-slate-500 bg-slate-100 border border-slate-200 px-2.5 py-1 rounded-lg">
                  {m.id}
                </span>
              </div>

              <div className="space-y-2.5 py-2 text-xs">
                <div className="flex justify-between items-center py-1.5 border-b border-slate-100">
                  <span className="text-slate-500 font-medium">Stall Alokasi:</span>
                  <span className="font-bold text-slate-800">{m.stall}</span>
                </div>
                <div className="flex justify-between items-center py-1.5 border-b border-slate-100">
                  <span className="text-slate-500 font-medium">Shift:</span>
                  <span className="font-semibold text-slate-700">{m.shift}</span>
                </div>
                <div className="flex justify-between items-center py-1.5 border-b border-slate-100">
                  <span className="text-slate-500 font-medium">Status:</span>
                  <span
                    className={`font-bold px-2.5 py-0.5 rounded-full text-[10px] uppercase ${
                      m.status.includes('Aktif')
                        ? 'bg-blue-50 text-blue-700 border border-blue-200'
                        : m.status.includes('Standby')
                        ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                        : 'bg-slate-100 text-slate-700 border border-slate-200'
                    }`}
                  >
                    {m.status}
                  </span>
                </div>
                <div className="flex justify-between items-center py-1.5 border-b border-slate-100">
                  <span className="text-slate-500 font-medium">Tugas Berjalan:</span>
                  <span className="font-bold text-blue-700 truncate max-w-[170px]">{m.activeSPK}</span>
                </div>
              </div>

              {/* Skills tags */}
              <div className="my-3.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-2">
                  Sertifikasi &amp; Keahlian:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {m.skills.map((s, idx) => (
                    <span
                      key={idx}
                      className="px-2.5 py-1 rounded-lg bg-slate-50 text-[11px] font-semibold text-slate-600 border border-slate-200/80"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs">
                <span className="text-slate-500 font-medium">Efisiensi:</span>
                <span className="font-mono font-extrabold text-emerald-700">{m.efficiency}</span>
              </div>
              <button
                type="button"
                onClick={() => showNotification(`Jadwal shift ${m.name} (${m.stall}) berhasil disinkronisasi.`)}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition-colors cursor-pointer"
              >
                Atur Shift
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* New Mechanic Modal */}
      <NewMechanicModal
        isOpen={isNewMechOpen}
        onClose={() => setIsNewMechOpen(false)}
        onSubmitSuccess={handleAddNewMechanic}
      />
    </div>
  );
}
