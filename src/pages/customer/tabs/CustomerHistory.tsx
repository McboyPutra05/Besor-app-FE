import React, { useState, useEffect, useMemo } from 'react';
import { useAuth } from '@/context/AuthContext';
import { Badge } from '@/components/ui/badge';
import HistoryStatsCards from '../components/history/HistoryStatsCards';
import HistoryFilterBar from '../components/history/HistoryFilterBar';
import HistoryTable from '../components/history/HistoryTable';
import InvoiceDetailModal, { ServiceRecord } from '../components/history/InvoiceDetailModal';
import ServiceReviewModal from '../components/history/ServiceReviewModal';
import api from '@/api/client';

interface CustomerHistoryProps {
  refreshKey?: number;
}

interface ExtendedServiceRecord extends ServiceRecord {
  numericCost: number;
}

export default function CustomerHistory({ refreshKey }: CustomerHistoryProps = {}) {
  const { user, showNotification } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedInvoice, setSelectedInvoice] = useState<ServiceRecord | null>(null);
  const [selectedReview, setSelectedReview] = useState<ServiceRecord | null>(null);
  const [allRecords, setAllRecords] = useState<ExtendedServiceRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadHistory = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/customer/reservations${user?.id ? `?user_id=${user.id}` : ''}`);
        if (res.data?.success && Array.isArray(res.data.reservations)) {
          const mapped: ExtendedServiceRecord[] = res.data.reservations.map((r: any) => {
            const isCompleted = r.status === 'completed';
            const isCancelled = r.status === 'cancelled';
            const vName = r.vehicle ? `${r.vehicle.brand} ${r.vehicle.model}` : (r.vehicle_type || 'Kendaraan');
            const partsList =
              r.work_order?.items?.length > 0
                ? r.work_order.items.map((it: any) => it.inventory?.name || 'Komponen Suku Cadang')
                : [r.service_type || 'Jasa Servis'];
            const numericCost = Number(r.payment?.total ?? r.total_price ?? 0);

            const statusLabel = isCompleted
              ? 'Selesai & Lunas'
              : isCancelled
              ? 'Dibatalkan'
              : r.status === 'in_progress'
              ? 'Proses Pengerjaan'
              : r.status === 'confirmed'
              ? 'Terkonfirmasi'
              : 'Menunggu Konfirmasi';

            return {
              id: r.id,
              date: r.service_date
                ? new Date(r.service_date).toLocaleDateString('id-ID', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric',
                  })
                : '-',
              time: `${(r.service_time || '09:00').slice(0, 5)} WIB`,
              code: r.payment
                ? `INV-BKL-${String(r.payment.id).padStart(4, '0')}`
                : `WO-${String(r.id).padStart(4, '0')}`,
              mechanic: r.mechanic ? r.mechanic.name : 'Menunggu Penugasan',
              vehicle: vName,
              plate: r.license_plate || r.vehicle?.plate_number || '-',
              vehicleKey: (r.license_plate || vName).toLowerCase(),
              serviceTitle: r.service_type || 'Servis Berkala',
              parts: partsList,
              cost: `Rp ${numericCost.toLocaleString('id-ID')}`,
              numericCost,
              costNote: isCompleted
                ? r.payment?.status === 'paid'
                  ? 'Lunas Terverifikasi'
                  : 'Menunggu Pelunasan'
                : isCancelled
                ? 'Dibatalkan'
                : 'Estimasi Tagihan',
              status: statusLabel,
              statusType: isCompleted ? 'done' : 'process',
              isFinalInvoice: isCompleted,
            };
          });
          setAllRecords(mapped);
        } else {
          setAllRecords([]);
        }
      } catch (err) {
        console.error('Gagal memuat riwayat servis:', err);
        setAllRecords([]);
      } finally {
        setLoading(false);
      }
    };

    loadHistory();
  }, [user?.id, refreshKey]);

  const filteredRecords = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return allRecords;

    return allRecords.filter(
      (rec) =>
        rec.code.toLowerCase().includes(q) ||
        rec.serviceTitle.toLowerCase().includes(q) ||
        rec.vehicle.toLowerCase().includes(q) ||
        rec.plate.toLowerCase().includes(q) ||
        rec.mechanic.toLowerCase().includes(q) ||
        rec.status.toLowerCase().includes(q) ||
        rec.parts.some((p) => p.toLowerCase().includes(q))
    );
  }, [allRecords, searchQuery]);

  const stats = useMemo(() => {
    const uniqueVehicles = Array.from(
      new Set(allRecords.map((r) => (r.plate !== '-' ? r.plate : r.vehicle)))
    );
    const totalSpentValue = allRecords.reduce((acc, r) => acc + r.numericCost, 0);
    const completedCount = allRecords.filter((r) => r.isFinalInvoice).length;
    return {
      totalVisits: allRecords.length,
      totalVehicles: uniqueVehicles.length,
      vehicleSummary:
        uniqueVehicles.length > 0 ? uniqueVehicles.slice(0, 3).join(', ') : 'Belum ada kendaraan tercatat',
      totalSpent: `Rp ${totalSpentValue.toLocaleString('id-ID')}`,
      activeWarranty: `${completedCount} Servis Selesai`,
    };
  }, [allRecords]);

  const handleExportCsv = () => {
    if (filteredRecords.length === 0) {
      showNotification('Belum ada data riwayat servis untuk diekspor.', 'info');
      return;
    }

    const header = ['Kode', 'Tanggal', 'Kendaraan', 'Plat Nomor', 'Layanan', 'Mekanik', 'Biaya', 'Status'];
    const rows = filteredRecords.map((r) => [
      r.code,
      `${r.date} ${r.time}`,
      r.vehicle,
      r.plate,
      r.serviceTitle,
      r.mechanic,
      r.cost,
      r.status,
    ]);
    const csvContent = [header, ...rows]
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'riwayat-servis-bengkel-ansor.csv';
    link.click();
    URL.revokeObjectURL(url);
    showNotification(`Rekap ${filteredRecords.length} transaksi riwayat servis berhasil diunduh.`, 'success');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-in fade-in duration-300">
      <div className="flex flex-col w-full">
        <div className="flex flex-col gap-1.5 mb-8">
          <div className="flex items-center gap-2">
            <Badge className="bg-blue-50 text-blue-700 border-blue-200/80 text-xs font-bold uppercase tracking-wider px-3 py-1 shadow-2xs">
              Histori &amp; Garansi
            </Badge>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Riwayat Servis &amp; Faktur
          </h1>
          <p className="text-sm sm:text-base text-slate-500">
            Arsip lengkap pengerjaan mekanik, suku cadang terpasang, faktur resmi, dan ulasan kepuasan.
          </p>
        </div>

        <HistoryStatsCards
          totalVisits={stats.totalVisits}
          totalVehicles={stats.totalVehicles}
          vehicleSummary={stats.vehicleSummary}
          totalSpent={stats.totalSpent}
          activeWarranty={stats.activeWarranty}
        />

        <HistoryFilterBar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onResetFilter={() => setSearchQuery('')}
          onExportPdf={handleExportCsv}
          totalCount={allRecords.length}
          filteredCount={filteredRecords.length}
        />

        {loading ? (
          <div className="p-12 text-center bg-white rounded-3xl border border-slate-200 text-xs font-semibold text-slate-500">
            Memuat riwayat servis Anda...
          </div>
        ) : (
          <HistoryTable
            records={filteredRecords}
            onViewInvoice={(record) => setSelectedInvoice(record)}
            onReviewService={(record) => setSelectedReview(record)}
          />
        )}
      </div>

      <InvoiceDetailModal
        record={selectedInvoice}
        onClose={() => setSelectedInvoice(null)}
      />
      <ServiceReviewModal
        record={selectedReview}
        onClose={() => setSelectedReview(null)}
      />
    </div>
  );
}
