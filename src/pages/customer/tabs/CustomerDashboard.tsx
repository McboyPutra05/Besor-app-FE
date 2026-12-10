import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { Badge } from '@/components/ui/badge';
import LiveTelemetryCard from '../components/dashboard/LiveTelemetryCard';
import PromoAndReminders from '../components/dashboard/PromoAndReminders';
import CostSummaryLedger from '../components/dashboard/CostSummaryLedger';
import PhotoDocumentationModal from '../components/dashboard/PhotoDocumentationModal';
import PartApprovalModal from '../components/dashboard/PartApprovalModal';
import api from '@/api/client';

interface CustomerDashboardProps {
  onOpenBooking: (promoCode?: string) => void;
  onGoToGarasi: () => void;
  refreshKey?: number;
}

export default function CustomerDashboard({
  onOpenBooking,
  onGoToGarasi,
  refreshKey,
}: CustomerDashboardProps) {
  const { user } = useAuth();
  const [showPhotoModal, setShowPhotoModal] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/customer/dashboard${user?.id ? `?user_id=${user.id}` : ''}`);
        if (res.data?.success) {
          setDashboardData(res.data);
        }
      } catch (err) {
        console.warn('Gagal memuat dashboard pelanggan:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, [user?.id, refreshKey]);

  const activeRes = dashboardData?.active_reservations?.[0] || null;
  const vehicles: any[] = dashboardData?.vehicles || [];
  const primaryVehicle = activeRes?.vehicle || vehicles[0] || null;
  const secondaryVehicle = vehicles.find((v) => v.id !== activeRes?.vehicle_id) || vehicles[0] || null;

  const activePlate = activeRes?.license_plate || primaryVehicle?.plate_number || 'Belum Ada Unit';
  const activeVehicleName = primaryVehicle
    ? `${primaryVehicle.brand} ${primaryVehicle.model}`
    : activeRes?.vehicle_type || null;

  const statusBadgeText = activeRes
    ? activeRes.status === 'pending'
      ? 'Menunggu Konfirmasi'
      : activeRes.status === 'confirmed'
      ? 'Siap Masuk Pit'
      : 'Sedang Dikerjakan'
    : 'Tidak Ada Servis Aktif';

  const woCode = activeRes?.work_order
    ? `${activeRes.work_order.stall || 'PIT-01'} / WO-${String(activeRes.work_order.id).padStart(4, '0')}`
    : activeRes
    ? `RES-${String(activeRes.id).padStart(4, '0')}`
    : `${vehicles.length} Unit di Garasi`;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-in fade-in duration-300">
      <div className="flex flex-col w-full">
        <section className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-8">
          <div className="flex flex-col">
            <div className="flex items-center gap-2 mb-2">
              <Badge className="bg-blue-50 text-blue-700 border-blue-200/80 text-xs font-bold tracking-wide uppercase px-3 py-1 shadow-2xs">
                <span className={`w-2 h-2 rounded-full mr-1.5 ${activeRes ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'}`} />
                Live Workshop Telemetry
              </Badge>
              <Badge variant="outline" className="font-mono text-xs font-semibold px-2.5 py-1 bg-slate-100 text-slate-700 border-slate-200">
                {loading ? 'Memuat...' : woCode}
              </Badge>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Selamat Datang, {user?.name || 'Pelanggan'}
            </h1>
            <p className="text-sm sm:text-base text-slate-500 mt-1">
              {activeRes && activeVehicleName ? (
                <>
                  Pemantauan langsung status pengerjaan unit aktif:{' '}
                  <span className="font-semibold text-slate-800">{activeVehicleName}</span>
                </>
              ) : (
                'Pantau status pengerjaan bengkel, klaim promo servis, dan kelola kendaraan garasi Anda.'
              )}
            </p>
          </div>

          <div
            onClick={onGoToGarasi}
            className="flex items-center gap-3 bg-white p-2.5 rounded-2xl border border-slate-200 shadow-xs hover:border-blue-400 hover:shadow-md transition-all self-start lg:self-center cursor-pointer group"
            title="Klik untuk ke Garasi Saya"
          >
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900 text-white shadow-xs">
              <span className="material-symbols-outlined text-blue-400 text-[18px]">directions_car</span>
              <span className="font-mono text-xs font-bold tracking-wider">{activePlate}</span>
            </div>
            <span
              className={`text-xs uppercase font-extrabold px-3 py-1.5 rounded-xl flex items-center gap-1.5 border ${
                activeRes
                  ? 'text-emerald-700 bg-emerald-50 border-emerald-200'
                  : 'text-slate-600 bg-slate-50 border-slate-200'
              }`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${activeRes ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'}`} />
              {statusBadgeText}
            </span>
          </div>
        </section>

        <LiveTelemetryCard
          onGoToGarasi={onGoToGarasi}
          onOpenBooking={() => onOpenBooking()}
          activeReservation={activeRes}
          primaryVehicle={primaryVehicle}
          loading={loading}
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7">
            <PromoAndReminders
              onOpenBooking={onOpenBooking}
              reminderVehicle={secondaryVehicle}
            />
          </div>
          <div className="lg:col-span-5">
            <CostSummaryLedger
              onOpenPhotoModal={() => setShowPhotoModal(true)}
              onOpenConfirmModal={() => setShowConfirmModal(true)}
              activeReservation={activeRes}
            />
          </div>
        </div>
      </div>

      <PhotoDocumentationModal
        isOpen={showPhotoModal}
        onClose={() => setShowPhotoModal(false)}
        activeReservation={activeRes}
      />
      <PartApprovalModal
        isOpen={showConfirmModal}
        onClose={() => setShowConfirmModal(false)}
        activeReservation={activeRes}
      />
    </div>
  );
}
