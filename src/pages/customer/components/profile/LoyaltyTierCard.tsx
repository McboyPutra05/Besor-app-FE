import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/context/AuthContext';
import api from '@/api/client';
import { Award, Star, Gift } from 'lucide-react';

interface LoyaltyTierCardProps {
  onUsePromo?: (code: string) => void;
}

interface PromoVoucher {
  code: string;
  title: string;
  description: string;
  badge: string;
}

export default function LoyaltyTierCard({ onUsePromo }: LoyaltyTierCardProps) {
  const { user, showNotification } = useAuth();
  const [completedCount, setCompletedCount] = useState(0);
  const [promos, setPromos] = useState<PromoVoucher[]>([]);

  useEffect(() => {
    api
      .get(`/customer/reservations${user?.id ? `?user_id=${user.id}` : ''}`)
      .then((res) => {
        if (res.data?.success && Array.isArray(res.data.reservations)) {
          const done = res.data.reservations.filter((r: any) => r.status === 'completed').length;
          setCompletedCount(done);
        }
      })
      .catch(() => {});

    api
      .get('/promos')
      .then((res) => {
        if (res.data?.success && Array.isArray(res.data.promos)) {
          setPromos(res.data.promos);
        }
      })
      .catch(() => {});
  }, [user?.id]);

  const points = completedCount * 150;
  const tier = points >= 1000 ? 'Gold Member' : points >= 450 ? 'Silver Member' : 'Bronze Member';
  const nextTarget = points >= 1000 ? 2000 : points >= 450 ? 1000 : 450;
  const nextTierName = points >= 1000 ? 'Platinum' : points >= 450 ? 'Gold' : 'Silver';
  const remainingPoints = Math.max(0, nextTarget - points);
  const progressPct = Math.min(100, Math.round((points / nextTarget) * 100));

  const handleUseVoucher = (voucher: PromoVoucher) => {
    navigator.clipboard.writeText(voucher.code);
    showNotification(`Kode promo ${voucher.code} dipilih dan siap digunakan saat booking!`, 'success');
    onUsePromo?.(voucher.code);
  };

  return (
    <Card className="rounded-3xl border border-slate-200/90 shadow-xs bg-white overflow-hidden">
      <CardHeader className="p-6 pb-4 border-b border-slate-100 flex flex-row items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 border border-amber-200/60 flex items-center justify-center">
            <Award className="w-5 h-5 text-amber-500" />
          </div>
          <div>
            <CardTitle className="text-base font-bold text-slate-900">
              Loyalty &amp; Promo Member
            </CardTitle>
            <p className="text-xs text-slate-500">150 PTS untuk setiap transaksi servis selesai</p>
          </div>
        </div>
        <Badge className="bg-amber-100 text-amber-800 border-amber-300 font-bold text-xs gap-1">
          <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
          {tier}
        </Badge>
      </CardHeader>

      <CardContent className="p-6 flex flex-col gap-5">
        <div className="p-5 rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-950 to-blue-950 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-md">
          <div className="flex flex-col">
            <span className="text-xs text-blue-200 font-medium">Saldo Poin Anda</span>
            <span className="text-3xl font-black font-mono tracking-tight text-amber-300 mt-0.5">
              {points.toLocaleString('id-ID')} <span className="text-sm font-sans font-semibold text-white">PTS</span>
            </span>
            <span className="text-[11px] text-slate-300 mt-1">
              Dari {completedCount} transaksi servis selesai
            </span>
          </div>
          <div className="flex flex-col sm:items-end">
            <span className="text-[11px] text-slate-400">Menuju Tingkat {nextTierName}:</span>
            <div className="w-36 h-2 bg-white/20 rounded-full mt-1.5 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-amber-400 to-amber-200 rounded-full transition-all"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <span className="text-[10px] text-amber-300 font-mono mt-1">
              {remainingPoints} Pts lagi ke {nextTierName}
            </span>
          </div>
        </div>

        <div>
          <span className="text-xs font-bold text-slate-800 mb-2.5 block">
            Kupon Promo Aktif yang Dapat Digunakan:
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {promos.map((v) => (
              <div
                key={v.code}
                className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 flex flex-col justify-between gap-2.5 hover:border-blue-300 transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <Badge variant="outline" className="text-[10px] bg-amber-50 text-amber-800 border-amber-300 font-mono">
                      {v.code}
                    </Badge>
                    <Gift className="w-3.5 h-3.5 text-blue-600" />
                  </div>
                  <span className="text-xs font-bold text-slate-900 block leading-tight">{v.title}</span>
                  <span className="text-[10px] text-slate-500 mt-0.5 block line-clamp-2">{v.description}</span>
                </div>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => handleUseVoucher(v)}
                  className="w-full h-8 text-[11px] rounded-xl font-bold border-slate-200 hover:bg-blue-50 hover:text-blue-700"
                >
                  Pakai Kupon
                </Button>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
