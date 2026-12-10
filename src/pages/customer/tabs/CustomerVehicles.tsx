import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { PlusCircle, ShieldCheck, Car } from 'lucide-react';
import GarageSummaryBanner from '../components/vehicles/GarageSummaryBanner';
import VehicleCard, { VehicleData } from '../components/vehicles/VehicleCard';
import DigitalServiceBookModal, { VehicleBookDetails } from '../components/vehicles/DigitalServiceBookModal';
import { useAuth } from '@/context/AuthContext';
import api from '@/api/client';

interface CustomerVehiclesProps {
  onOpenAddVehicle: () => void;
  onOpenBooking: () => void;
  refreshKey?: number;
}

export default function CustomerVehicles({
  onOpenAddVehicle,
  onOpenBooking,
  refreshKey,
}: CustomerVehiclesProps) {
  const { user } = useAuth();
  const [selectedBookVehicle, setSelectedBookVehicle] = useState<string | null>(null);
  const [rawVehiclesMap, setRawVehiclesMap] = useState<Record<string, VehicleBookDetails>>({});
  const [vehicles, setVehicles] = useState<VehicleData[]>([]);
  const [loading, setLoading] = useState(true);

  const loadVehicles = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/vehicles${user?.id ? `?user_id=${user.id}` : ''}`);
      if (res.data?.success && Array.isArray(res.data.vehicles)) {
        const bookMap: Record<string, VehicleBookDetails> = {};
        const mapped: VehicleData[] = res.data.vehicles.map((v: any) => {
          const isMotor = (v.vehicle_type || '').toLowerCase().includes('motor');
          const resList = Array.isArray(v.reservations) ? v.reservations : [];
          const hasActiveService = resList.some((r: any) =>
            ['pending', 'confirmed', 'in_progress'].includes(r.status)
          );
          const fullName = `${v.brand} ${v.model}`;

          bookMap[fullName] = {
            name: fullName,
            chassisNumber: v.chassis_number || '-',
            engineNumber: v.engine_number || '-',
            logs: resList.map((r: any) => ({
              date: r.service_date
                ? new Date(r.service_date).toLocaleDateString('id-ID', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric',
                  })
                : '-',
              km: 'Tercatat',
              service: r.service_type || 'Servis Berkala',
              workshop: 'Bengkel Ansor',
            })),
          };

          return {
            id: String(v.id),
            name: fullName,
            subTitle: `${v.release_year || '-'} · ${v.color || '-'}`,
            category: v.vehicle_type || (isMotor ? 'Motor' : 'Mobil'),
            plate: v.plate_number,
            image: isMotor
              ? 'https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?auto=format&fit=crop&w=800&q=80'
              : 'https://images.unsplash.com/photo-1590362891988-30159491b920?auto=format&fit=crop&w=800&q=80',
            statusBadge: {
              label: hasActiveService ? 'Sedang Servis' : 'Siap Jalan',
              variant: hasActiveService ? 'active' : 'ready',
            },
            odometer: '-',
            lastService: resList[0]?.service_type || 'Belum ada riwayat servis',
            taxExpiry: '-',
            statusNote: `${resList.length} Riwayat Servis`,
          };
        });
        setRawVehiclesMap(bookMap);
        setVehicles(mapped);
      } else {
        setVehicles([]);
      }
    } catch (err) {
      console.warn('Gagal memuat kendaraan dari API:', err);
      setVehicles([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadVehicles();
  }, [user?.id, refreshKey]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-in fade-in duration-300">
      <div className="flex flex-col w-full">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <Badge className="text-xs uppercase tracking-wider text-blue-700 font-bold px-3 py-1 rounded-full bg-blue-50 border border-blue-200/80 shadow-2xs">
                Garasi &amp; Inventaris
              </Badge>
              <span className="w-1.5 h-1.5 rounded-full bg-slate-300" />
              <span className="font-mono text-xs text-slate-500 font-semibold">
                {vehicles.length} Unit Terdaftar
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Garasi Saya
            </h1>
            <p className="text-sm sm:text-base text-slate-500 mt-1">
              Kelola riwayat servis, buku digital, dan dokumen kendaraan pribadi Anda dalam satu tempat.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center bg-white border border-slate-200 px-3.5 py-2 rounded-xl text-slate-600 text-xs font-semibold shadow-2xs gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>Buku Digital Terverifikasi</span>
            </div>
            <Button
              type="button"
              onClick={onOpenAddVehicle}
              className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-xs font-bold px-5 py-2.5 rounded-xl shadow-md shadow-blue-500/20 gap-2"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Tambah Kendaraan</span>
            </Button>
          </div>
        </div>

        <GarageSummaryBanner
          totalUnits={vehicles.length}
          readyCount={vehicles.filter((v) => v.statusBadge.variant === 'ready').length}
          inServiceCount={vehicles.filter((v) => v.statusBadge.variant === 'active').length}
        />

        {loading ? (
          <div className="p-12 text-center bg-white rounded-3xl border border-slate-200 text-xs font-semibold text-slate-500">
            Memuat daftar kendaraan Anda...
          </div>
        ) : vehicles.length === 0 ? (
          <div className="p-12 text-center bg-white rounded-3xl border border-slate-200 flex flex-col items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-500 flex items-center justify-center">
              <Car className="w-6 h-6" />
            </div>
            <p className="text-sm font-bold text-slate-800">Belum Ada Kendaraan di Garasi</p>
            <p className="text-xs text-slate-500 max-w-sm">
              Tambahkan kendaraan pribadi Anda untuk mempermudah booking servis dan pencatatan buku servis digital.
            </p>
            <Button type="button" onClick={onOpenAddVehicle} className="mt-1 rounded-xl text-xs font-bold gap-1.5">
              <PlusCircle className="w-4 h-4" />
              Tambah Kendaraan Pertama
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
            {vehicles.map((vehicle) => (
              <VehicleCard
                key={vehicle.id}
                vehicle={vehicle}
                onOpenBook={(name) => setSelectedBookVehicle(name)}
                onOpenBooking={onOpenBooking}
              />
            ))}
          </div>
        )}
      </div>

      <DigitalServiceBookModal
        vehicleName={selectedBookVehicle}
        vehicleDetail={selectedBookVehicle ? rawVehiclesMap[selectedBookVehicle] : null}
        onClose={() => setSelectedBookVehicle(null)}
      />
    </div>
  );
}
