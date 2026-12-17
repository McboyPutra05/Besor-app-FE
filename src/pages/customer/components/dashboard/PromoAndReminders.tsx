import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/context/AuthContext';
import api from '@/api/client';
import {
  Tag,
  Copy,
  Check,
  Calendar,
  AlertTriangle,
  Lightbulb,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';

interface PromoItem {
  code: string;
  badge: string;
  title: string;
  description: string;
  valid_until: string;
}

interface PromoAndRemindersProps {
  onOpenBooking: (promoCode?: string) => void;
  reminderVehicle?: any;
}

export default function PromoAndReminders({
  onOpenBooking,
  reminderVehicle,
}: PromoAndRemindersProps) {
  const { showNotification } = useAuth();
  const [promos, setPromos] = useState<PromoItem[]>([]);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  useEffect(() => {
    api
      .get('/promos')
      .then((res) => {
        if (res.data?.success && Array.isArray(res.data.promos)) {
          setPromos(res.data.promos);
        }
      })
      .catch((err) => {
        console.warn('Gagal memuat promo aktif:', err);
      });
  }, []);

  const primaryPromo = promos[0] || null;
  const secondaryPromos = promos.slice(1);

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    showNotification(`Kode promo ${code} disalin! Gunakan saat booking servis.`, 'success');
    setTimeout(() => setCopiedCode(null), 2000);
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
          <Tag className="w-4 h-4 text-blue-600" />
        </div>
        <h2 className="text-lg font-bold text-slate-900">Promo &amp; Pengingat Servis</h2>
      </div>

      {primaryPromo ? (
        <Card className="rounded-3xl border-0 bg-gradient-to-br from-indigo-900 via-blue-900 to-slate-950 text-white shadow-xl relative overflow-hidden group">
          <CardContent className="p-6 sm:p-7 relative z-10 flex flex-col gap-5">
            <div className="flex items-center justify-between gap-2">
              <Badge className="bg-amber-400 text-slate-950 font-black text-[11px] px-3 py-1 shadow-md">
                {primaryPromo.badge}
              </Badge>
              <span className="text-xs text-blue-200/80 font-mono">
                Berlaku s/d {primaryPromo.valid_until}
              </span>
            </div>

            <div>
              <h3 className="text-xl sm:text-2xl font-black tracking-tight leading-tight">
                {primaryPromo.title}
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 mt-1.5 leading-relaxed">
                {primaryPromo.description}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <div className="flex items-center gap-2 bg-white/10 backdrop-blur-md px-4 py-2.5 rounded-2xl border border-white/20">
                <span className="font-mono text-sm sm:text-base font-extrabold tracking-widest text-amber-300">
                  {primaryPromo.code}
                </span>
                <button
                  type="button"
                  onClick={() => handleCopyCode(primaryPromo.code)}
                  className="ml-2 text-slate-300 hover:text-white transition-colors cursor-pointer"
                  title="Salin Kode Kupon"
                >
                  {copiedCode === primaryPromo.code ? (
                    <Check className="w-4 h-4 text-emerald-400" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </button>
              </div>
              <Button
                type="button"
                onClick={() => onOpenBooking(primaryPromo.code)}
                className="rounded-2xl bg-white text-slate-950 hover:bg-slate-100 font-extrabold text-xs px-5 shadow-lg shadow-black/20"
              >
                <span>Klaim &amp; Booking</span>
                <ArrowRight className="w-4 h-4 ml-1" />
              </Button>
            </div>

            {secondaryPromos.length > 0 && (
              <div className="pt-3 border-t border-white/10 flex flex-wrap gap-2">
                {secondaryPromos.map((p) => (
                  <button
                    key={p.code}
                    type="button"
                    onClick={() => onOpenBooking(p.code)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-[11px] font-semibold text-white transition-colors cursor-pointer"
                  >
                    <span className="font-mono font-bold text-amber-300">{p.code}</span>
                    <span>· {p.title}</span>
                  </button>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      ) : (
        <Card className="rounded-3xl border border-slate-200/90 shadow-xs bg-white">
          <CardContent className="p-6 text-xs text-slate-500">
            Memuat promo servis aktif...
          </CardContent>
        </Card>
      )}

      {reminderVehicle && (
        <Card className="rounded-3xl border border-slate-200/90 shadow-sm bg-white overflow-hidden">
          <CardContent className="p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="p-2 rounded-xl bg-amber-50 text-amber-700 border border-amber-200">
                  <AlertTriangle className="w-4 h-4" />
                </span>
                <div>
                  <h4 className="text-sm font-bold text-slate-900">Pengingat Servis Berkala</h4>
                  <p className="text-xs text-slate-500">Unit terdaftar di garasi Anda</p>
                </div>
              </div>
              <Badge variant="outline" className="text-[11px] bg-slate-50 text-slate-700 font-mono">
                {reminderVehicle.plate_number}
              </Badge>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div>
                <span className="text-sm font-bold text-slate-800 block">
                  {reminderVehicle.brand} {reminderVehicle.model}
                </span>
                <span className="text-xs text-slate-500 mt-0.5 block">
                  Pastikan perawatan berkala oli mesin dan pengereman terjadwal rutin.
                </span>
              </div>
              <Button
                type="button"
                onClick={() => onOpenBooking()}
                variant="outline"
                className="rounded-xl h-9 text-xs font-bold border-blue-200 text-blue-700 hover:bg-blue-50 shadow-2xs self-end sm:self-auto"
              >
                <Calendar className="w-3.5 h-3.5 mr-1.5" />
                Booking Jadwal
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <Card className="rounded-3xl border border-slate-200/90 shadow-sm bg-white overflow-hidden">
        <CardContent className="p-6 flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <Lightbulb className="w-5 h-5 text-amber-500" />
            <h4 className="text-sm font-bold text-slate-900">Tips Perawatan Kendaraan</h4>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            Periksa ketebalan tapak ban (minimal 2mm) dan karet bilah wiper secara rutin. Minyak rem sebaiknya diganti berkala setiap 2 tahun atau 40.000 KM untuk menjaga performa pengereman.
          </p>
          <div className="flex items-center gap-2 pt-2 text-[11px] font-semibold text-emerald-700">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>Tim Teknisi Bengkel Ansor siap membantu inspeksi kendaraan Anda.</span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
