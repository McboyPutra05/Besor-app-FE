import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Receipt, Camera, PlusCircle, ShieldCheck } from 'lucide-react';

interface CostSummaryLedgerProps {
  onOpenPhotoModal: () => void;
  onOpenConfirmModal: () => void;
  activeReservation?: any;
}

export default function CostSummaryLedger({
  onOpenPhotoModal,
  onOpenConfirmModal,
  activeReservation,
}: CostSummaryLedgerProps) {
  const woItems: any[] = activeReservation?.work_order?.items || [];
  const baseServiceFee = Number(activeReservation?.total_price || 0);
  const partsTotal = woItems.reduce(
    (sum: number, item: any) => sum + Number(item.price_at_time || 0) * Number(item.quantity || 1),
    0
  );

  const serviceItems = activeReservation
    ? [
        {
          name: `Jasa ${activeReservation.service_type || 'Servis Berkala'}`,
          category: 'Biaya Jasa Mekanik',
          price: `Rp ${baseServiceFee.toLocaleString('id-ID')}`,
        },
        ...woItems.map((it: any) => ({
          name: `${it.inventory?.name || 'Suku Cadang'} (x${it.quantity || 1})`,
          category: 'Suku Cadang Terpasang',
          price: `Rp ${(Number(it.price_at_time || 0) * Number(it.quantity || 1)).toLocaleString('id-ID')}`,
        })),
      ]
    : [];

  const computedTotal = activeReservation ? baseServiceFee + partsTotal : 0;
  const formattedTotal = `Rp ${computedTotal.toLocaleString('id-ID')}`;

  return (
    <div className="flex flex-col gap-6">
      <Card className="rounded-3xl border border-slate-200/90 shadow-sm bg-white overflow-hidden">
        <CardHeader className="p-6 pb-4 border-b border-slate-100 flex flex-row items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Receipt className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <CardTitle className="text-base font-bold text-slate-900">
                Ringkasan Biaya Transparan
              </CardTitle>
              <p className="text-xs text-slate-500">Estimasi tagihan real-time pengerjaan pit</p>
            </div>
          </div>
          <Badge className="bg-emerald-50 text-emerald-800 border-emerald-200 text-[10px] font-bold">
            Live Ledger
          </Badge>
        </CardHeader>

        <CardContent className="p-6 flex flex-col gap-4">
          {serviceItems.length === 0 ? (
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 text-center text-xs text-slate-500">
              Belum ada rincian tagihan servis berjalan saat ini.
            </div>
          ) : (
            <div className="space-y-3">
              {serviceItems.map((item, idx) => (
                <div key={idx} className="flex items-start justify-between gap-3 text-xs">
                  <div className="flex flex-col">
                    <span className="font-semibold text-slate-800 leading-snug">{item.name}</span>
                    <span className="text-[11px] text-slate-400">{item.category}</span>
                  </div>
                  <span className="font-mono font-bold text-slate-900 whitespace-nowrap">
                    {item.price}
                  </span>
                </div>
              ))}
            </div>
          )}

          <Separator className="my-2" />

          <div className="space-y-2 text-xs">
            <div className="flex justify-between text-slate-500">
              <span>Subtotal Item &amp; Jasa</span>
              <span className="font-mono font-semibold text-slate-800">{formattedTotal}</span>
            </div>
            <div className="flex justify-between items-center pt-2 border-t border-slate-100">
              <span className="text-sm font-bold text-slate-900">Total Estimasi Tagihan</span>
              <span className="text-lg font-black font-mono text-blue-600">{formattedTotal}</span>
            </div>
          </div>

          <div className="flex flex-col gap-2.5 mt-2">
            <Button
              type="button"
              variant="outline"
              onClick={onOpenPhotoModal}
              disabled={!activeReservation}
              className="w-full h-11 rounded-xl border-blue-200 text-blue-700 hover:bg-blue-50 font-bold text-xs shadow-2xs gap-2"
            >
              <Camera className="w-4 h-4 text-blue-600" />
              <span>Lihat Bukti Foto Pengerjaan</span>
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={onOpenConfirmModal}
              disabled={!activeReservation}
              className="w-full h-11 rounded-xl border-slate-200 text-slate-800 hover:bg-slate-100 font-bold text-xs shadow-2xs gap-2"
            >
              <PlusCircle className="w-4 h-4 text-slate-600" />
              <span>Cek Tambahan Suku Cadang</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card className="rounded-2xl border border-slate-200 shadow-2xs bg-white">
        <CardContent className="p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-200 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5 text-emerald-600" />
          </div>
          <div className="flex flex-col">
            <span className="text-xs text-slate-900 font-bold">
              Garansi Pengerjaan Bengkel Ansor
            </span>
            <span className="text-xs text-slate-500">
              Garansi servis 1.000 KM atau 1 bulan untuk kenyamanan berkendara Anda.
            </span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
