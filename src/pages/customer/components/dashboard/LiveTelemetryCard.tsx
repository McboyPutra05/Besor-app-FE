import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Clock,
  Phone,
  MessageSquare,
  Check,
  Settings,
  FileCheck,
  Key,
  Wrench,
  UserCheck,
  CalendarPlus,
} from 'lucide-react';

interface LiveTelemetryCardProps {
  onGoToGarasi: () => void;
  onOpenBooking?: () => void;
  activeReservation?: any;
  primaryVehicle?: any;
  loading?: boolean;
}

export default function LiveTelemetryCard({
  onGoToGarasi,
  onOpenBooking,
  activeReservation,
  primaryVehicle,
  loading = false,
}: LiveTelemetryCardProps) {
  if (loading) {
    return (
      <Card className="w-full rounded-3xl p-8 shadow-sm border border-slate-200/90 mb-8 bg-white text-center text-xs font-semibold text-slate-500">
        Memuat status pengerjaan bengkel Anda...
      </Card>
    );
  }

  if (!activeReservation) {
    return (
      <Card className="w-full rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-200/90 mb-8 bg-white">
        <CardContent className="p-0 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-600 border border-slate-200 flex items-center justify-center shrink-0">
              <Wrench className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900">
                Belum Ada Pengerjaan Aktif di Pit
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                {primaryVehicle
                  ? `Unit terdaftar Anda (${primaryVehicle.brand} ${primaryVehicle.model} · ${primaryVehicle.plate_number}) tidak sedang dalam antrean servis.`
                  : 'Tambahkan kendaraan di Garasi Saya lalu buat jadwal booking untuk memantau progres servis secara real-time.'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2.5 shrink-0">
            <Button type="button" variant="outline" onClick={onGoToGarasi} className="rounded-xl text-xs font-bold">
              Buka Garasi
            </Button>
            {onOpenBooking && (
              <Button type="button" onClick={onOpenBooking} className="rounded-xl text-xs font-bold gap-1.5">
                <CalendarPlus className="w-4 h-4" />
                Booking Servis
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    );
  }

  const plate = activeReservation.license_plate || primaryVehicle?.plate_number || '-';
  const vehicleTitle = primaryVehicle
    ? `${primaryVehicle.brand} ${primaryVehicle.model}`
    : activeReservation.vehicle_type || 'Unit Kendaraan';
  const vehicleMeta = primaryVehicle
    ? `${primaryVehicle.release_year || '-'} · ${primaryVehicle.color || '-'}`
    : activeReservation.vehicle_type || 'Terdaftar';

  const wo = activeReservation.work_order;
  const progress =
    wo?.progress ??
    (activeReservation.status === 'pending'
      ? 15
      : activeReservation.status === 'confirmed'
      ? 35
      : activeReservation.status === 'in_progress'
      ? 65
      : 100);

  const stallLabel = wo?.stall || 'Menunggu Alokasi Stall';
  const mechanicName = wo?.mechanic?.name || activeReservation.mechanic?.name || 'Menunggu Penugasan';
  const mechanicPhone = wo?.mechanic?.phone || activeReservation.mechanic?.phone || '';
  const cleanPhone = mechanicPhone.replace(/[^0-9]/g, '');
  const serviceInfo = activeReservation.service_type || 'Servis Berkala';
  const timeInfo = activeReservation.service_date
    ? `Jadwal Masuk: ${new Date(activeReservation.service_date).toLocaleDateString('id-ID')}, ${(activeReservation.service_time || '09:00').slice(0, 5)} WIB · ${stallLabel}`
    : stallLabel;

  const currentStage = progress >= 100 ? 4 : progress >= 80 ? 3 : progress >= 35 ? 2 : 1;

  const steps = [
    { num: 1, title: '1. Pengecekan', sub: 'Konfirmasi & Diagnosa', icon: Check },
    { num: 2, title: '2. Pengerjaan', sub: 'Proses Utama di Pit', icon: Settings },
    { num: 3, title: '3. Uji QC', sub: 'Pemeriksaan Akhir', icon: FileCheck },
    { num: 4, title: '4. Siap Diambil', sub: 'Serah Terima Unit', icon: Key },
  ];

  return (
    <Card className="w-full rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-200/90 mb-8 relative overflow-hidden bg-white">
      <CardContent className="p-0 relative z-10 flex flex-col gap-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-slate-100">
          <div className="flex flex-wrap items-center gap-4 sm:gap-6">
            <div
              onClick={onGoToGarasi}
              className="inline-flex items-center px-4 py-2 bg-slate-950 rounded-xl shadow-md border border-slate-800 cursor-pointer hover:border-blue-400 transition-colors"
              title="Buka detail kendaraan di Garasi Saya"
            >
              <span className="font-mono text-sm text-white font-bold tracking-widest uppercase">
                {plate}
              </span>
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-2.5 flex-wrap">
                <span className="text-lg sm:text-xl font-bold text-slate-900">{vehicleTitle}</span>
                <Badge variant="outline" className="font-medium text-xs bg-blue-50 text-blue-700 border-blue-200/60">
                  {vehicleMeta}
                </Badge>
              </div>
              <span className="text-xs text-slate-500 flex items-center gap-1.5 mt-1 font-medium">
                <Clock className="w-4 h-4 text-blue-600" />
                {timeInfo}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3.5 bg-slate-50/80 border border-slate-200/80 px-4 py-2.5 rounded-2xl self-start md:self-auto shadow-2xs">
            <div className="w-11 h-11 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-xs">
              <UserCheck className="w-6 h-6" />
            </div>
            <div className="flex flex-col">
              <span className="text-[11px] text-slate-400 uppercase font-bold tracking-wider">
                Mekanik / PIC
              </span>
              <span className="text-sm font-bold text-slate-800">{mechanicName}</span>
            </div>
            {cleanPhone && (
              <div className="flex items-center gap-1.5 ml-2">
                <a
                  className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200/80 flex items-center justify-center hover:bg-emerald-600 hover:text-white transition-all shadow-2xs"
                  href={`https://wa.me/${cleanPhone}`}
                  rel="noopener noreferrer"
                  target="_blank"
                  title="Chat WhatsApp Mekanik"
                >
                  <MessageSquare className="w-4 h-4" />
                </a>
                <a
                  className="w-8 h-8 rounded-lg bg-blue-50 text-blue-700 border border-blue-200/80 flex items-center justify-center hover:bg-blue-600 hover:text-white transition-all shadow-2xs"
                  href={`tel:${cleanPhone}`}
                  title="Telepon Mekanik"
                >
                  <Phone className="w-4 h-4" />
                </a>
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-6 pt-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-3 w-3 bg-blue-600" />
              </span>
              <span className="text-base font-bold text-slate-900">Tahap Pengerjaan Berjalan</span>
            </div>
            <Badge className="font-mono text-xs font-bold text-blue-700 bg-blue-50 border border-blue-200/80 rounded-full px-3.5 py-1 shadow-2xs">
              {progress}% Selesai
            </Badge>
          </div>

          <div className="relative w-full">
            <div className="absolute top-5 left-6 right-6 h-2 bg-slate-100 rounded-full -translate-y-1/2 z-0" />
            <div
              className="absolute top-5 left-6 h-2 bg-gradient-to-r from-emerald-500 via-blue-500 to-indigo-600 rounded-full -translate-y-1/2 z-0 transition-all duration-700 shadow-xs"
              style={{ width: `${Math.min(92, Math.max(8, progress * 0.9))}%` }}
            />

            <div className="relative z-10 grid grid-cols-4 gap-2 text-center">
              {steps.map((step) => {
                const Icon = step.icon;
                const isDone = currentStage > step.num || progress >= 100;
                const isActive = currentStage === step.num && progress < 100;

                return (
                  <div
                    key={step.num}
                    className={`flex flex-col items-center cursor-default ${!isDone && !isActive ? 'opacity-60' : ''}`}
                  >
                    <div
                      className={`w-10 h-10 rounded-2xl flex items-center justify-center ${
                        isDone
                          ? 'bg-emerald-500 text-white shadow-md shadow-emerald-500/20'
                          : isActive
                          ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/30 ring-4 ring-blue-100'
                          : 'bg-slate-100 text-slate-400 border border-slate-200'
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <span
                      className={`text-xs mt-3 ${
                        isActive ? 'text-blue-600 font-extrabold' : isDone ? 'text-slate-900 font-bold' : 'text-slate-500 font-medium'
                      }`}
                    >
                      {step.title}
                    </span>
                    <span className="text-[11px] text-slate-400 hidden sm:block">{step.sub}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-200/80 mt-2">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center shadow-2xs shrink-0">
                <Wrench className="w-5 h-5 text-blue-700" />
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">
                  Layanan Terdaftar
                </span>
                <span className="text-xs sm:text-sm text-slate-800 font-bold">{serviceInfo}</span>
              </div>
            </div>
            <div className="flex items-center gap-2 self-end sm:self-center bg-white px-3 py-1.5 rounded-xl border border-slate-200 shadow-2xs">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span className="text-xs text-slate-500 font-medium">Mekanik:</span>
              <span className="text-xs text-slate-800 font-bold">{mechanicName}</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
