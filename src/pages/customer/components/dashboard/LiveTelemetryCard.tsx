import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Car,
  Clock,
  Phone,
  MessageSquare,
  Check,
  Settings,
  FileCheck,
  Key,
  Wrench,
  UserCheck,
} from 'lucide-react';

interface LiveTelemetryCardProps {
  onGoToGarasi: () => void;
  activeReservation?: any;
  primaryVehicle?: any;
  hasLiveLoaded?: boolean;
}

export default function LiveTelemetryCard({
  onGoToGarasi,
  activeReservation,
  primaryVehicle,
  hasLiveLoaded = false,
}: LiveTelemetryCardProps) {
  const plate = activeReservation?.license_plate || primaryVehicle?.plate_number || 'B 1945 ANS';
  const vehicleTitle = primaryVehicle
    ? `${primaryVehicle.brand} ${primaryVehicle.model}`
    : (activeReservation?.vehicle_type || 'Honda CR-V 1.5 Prestige Turbo');
  const vehicleMeta = primaryVehicle
    ? `${primaryVehicle.release_year || '2022'} • ${primaryVehicle.color || 'Hitam Metalik'}`
    : '2021 • Hitam Metalik';
  const wo = activeReservation?.work_order;
  const progress = activeReservation
    ? (wo?.progress ?? (activeReservation.status === 'pending' ? 15 : activeReservation.status === 'confirmed' ? 35 : 65))
    : hasLiveLoaded
    ? 0
    : 65;
  const stallLabel = wo?.stall || 'Stall 04 (Hydraulic Lift A)';
  const mechanicName = wo?.mechanic?.name || activeReservation?.mechanic?.name || 'Sugeng H. (Senior Specialist)';
  const serviceInfo = activeReservation?.service_type || (hasLiveLoaded ? 'Belum ada reservasi servis aktif saat ini' : 'Tune Up Throttle Body, Kalibrasi Idle & Kuras Minyak Rem DOT 4');
  const timeInfo = activeReservation?.service_date
    ? `Jadwal Masuk: ${new Date(activeReservation.service_date).toLocaleDateString('id-ID')}, ${(activeReservation.service_time || '09:00').slice(0, 5)} WIB • ${stallLabel}`
    : `Masuk Bengkel: Hari ini, 09:15 WIB • ${stallLabel}`;

  return (
    <Card className="w-full rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-200/90 mb-8 relative overflow-hidden bg-white">
      {/* Subtle Ambient Backdrop Accent */}
      <div className="absolute -right-20 -top-20 w-80 h-80 rounded-full bg-blue-500/5 blur-3xl pointer-events-none" />
      <div className="absolute -left-20 -bottom-20 w-80 h-80 rounded-full bg-indigo-500/5 blur-3xl pointer-events-none" />

      <CardContent className="p-0 relative z-10 flex flex-col gap-8">
        {/* Banner Meta Row: Vehicle, Plate, SA Info */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-slate-100">
          <div className="flex flex-wrap items-center gap-4 sm:gap-6">
            {/* License Plate Tag */}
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
                <span className="text-lg sm:text-xl font-bold text-slate-900">
                  {vehicleTitle}
                </span>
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

          {/* PIC Service Advisor Cardlet */}
          <div className="flex items-center gap-3.5 bg-slate-50/80 border border-slate-200/80 px-4 py-2.5 rounded-2xl self-start md:self-auto shadow-2xs">
            <div className="relative">
              <div className="w-11 h-11 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-xs">
                <UserCheck className="w-6 h-6" />
              </div>
              <span className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-emerald-500 ring-2 ring-white" />
            </div>
            <div className="flex flex-col">
              <span className="text-[11px] text-slate-400 uppercase font-bold tracking-wider">
                Service Advisor PIC
              </span>
              <span className="text-sm font-bold text-slate-800">
                Bayu Pratama
              </span>
            </div>
            <div className="flex items-center gap-1.5 ml-2">
              <a
                className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200/80 flex items-center justify-center hover:bg-emerald-600 hover:text-white transition-all shadow-2xs"
                href="https://wa.me/6281299887711"
                rel="noopener noreferrer"
                target="_blank"
                title="Chat WhatsApp Service Advisor"
              >
                <MessageSquare className="w-4 h-4" />
              </a>
              <a
                className="w-8 h-8 rounded-lg bg-blue-50 text-blue-700 border border-blue-200/80 flex items-center justify-center hover:bg-blue-600 hover:text-white transition-all shadow-2xs"
                href="tel:081299887711"
                title="Telepon Service Advisor"
              >
                <Phone className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>

        {/* Live Interactive Progress Tracking */}
        <div className="flex flex-col gap-6 pt-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-3 w-3 bg-blue-600" />
              </span>
              <span className="text-base font-bold text-slate-900">
                Tahap Pengerjaan Berjalan
              </span>
            </div>
            <Badge className="font-mono text-xs font-bold text-blue-700 bg-blue-50 border border-blue-200/80 rounded-full px-3.5 py-1 shadow-2xs">
              {progress}% Selesai
            </Badge>
          </div>

          {/* 4-Stage Step Visualizer */}
          <div className="relative w-full">
            {/* Background Progress Rail */}
            <div className="absolute top-5 left-6 right-6 h-2 bg-slate-100 rounded-full -translate-y-1/2 z-0" />
            {/* Filled Gradient Progress Rail */}
            <div
              className="absolute top-5 left-6 h-2 bg-gradient-to-r from-emerald-500 via-blue-500 to-indigo-600 rounded-full -translate-y-1/2 z-0 transition-all duration-700 shadow-xs"
              style={{ width: `${Math.min(92, Math.max(0, progress * 0.9))}%` }}
            />

            {/* Step Indicators Grid */}
            <div className="relative z-10 grid grid-cols-4 gap-2 text-center">
              {/* Stage 1: Pengecekan (Selesai) */}
              <div className="flex flex-col items-center group cursor-default">
                <div className="w-10 h-10 rounded-2xl bg-emerald-500 text-white flex items-center justify-center shadow-md shadow-emerald-500/20">
                  <Check className="w-5 h-5 font-bold" />
                </div>
                <span className="text-xs text-slate-900 font-bold mt-3">
                  1. Pengecekan
                </span>
                <span className="text-[11px] text-emerald-700 font-semibold hidden sm:block">
                  General Check Selesai
                </span>
              </div>

              {/* Stage 2: Pengerjaan (Aktif) */}
              <div className="flex flex-col items-center group cursor-default">
                <div className="relative">
                  <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center shadow-lg shadow-blue-500/30 ring-4 ring-blue-100">
                    <Settings className="w-5 h-5 animate-spin" style={{ animationDuration: '4s' }} />
                  </div>
                  <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-blue-600 ring-2 ring-white animate-pulse" />
                </div>
                <span className="text-xs text-blue-600 font-extrabold mt-3">
                  2. Pengerjaan
                </span>
                <span className="text-[11px] text-blue-600 font-semibold hidden sm:block">
                  Proses Utama (Aktif)
                </span>
              </div>

              {/* Stage 3: QC (Menunggu) */}
              <div className="flex flex-col items-center group cursor-default opacity-75">
                <div className="w-10 h-10 rounded-2xl bg-slate-100 text-slate-400 border border-slate-200 flex items-center justify-center">
                  <FileCheck className="w-5 h-5" />
                </div>
                <span className="text-xs text-slate-600 font-medium mt-3">
                  3. Uji QC
                </span>
                <span className="text-[11px] text-slate-400 hidden sm:block">
                  Antre Scan OBD &amp; Emisi
                </span>
              </div>

              {/* Stage 4: Siap Diambil */}
              <div className="flex flex-col items-center group cursor-default opacity-50">
                <div className="w-10 h-10 rounded-2xl bg-slate-100 text-slate-400 border border-slate-200 flex items-center justify-center">
                  <Key className="w-5 h-5" />
                </div>
                <span className="text-xs text-slate-500 font-medium mt-3">
                  4. Siap Diambil
                </span>
                <span className="text-[11px] text-slate-400 hidden sm:block">
                  Cuci Bersih &amp; Serah Terima
                </span>
              </div>
            </div>
          </div>

          {/* Real-Time Sub-detail Banner */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-200/80 mt-2">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center shadow-2xs shrink-0">
                <Wrench className="w-5 h-5 text-blue-700" />
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">
                  Pekerjaan Sedang Berlangsung
                </span>
                <span className="text-xs sm:text-sm text-slate-800 font-bold">
                  {serviceInfo}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2 self-end sm:self-center bg-white px-3 py-1.5 rounded-xl border border-slate-200 shadow-2xs">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span className="text-xs text-slate-500 font-medium">Mekanik:</span>
              <span className="text-xs text-slate-800 font-bold">
                {mechanicName}
              </span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
