import React, { useState, useEffect } from 'react';
import api from '../../../api/client';
import { useAuth } from '../../../context/AuthContext';
import { ServiceItem, Vehicle } from '../../../types';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '../../ui/dialog';
import { Button } from '../../ui/button';
import { Input } from '../../ui/input';
import { Badge } from '../../ui/badge';
import { Calendar, Clock, Car, Wrench, Tag, CheckCircle2, X } from 'lucide-react';
import CustomDropdown, { DropdownOption } from '../../dropdown/CustomDropdown';

interface BookingServiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  initialPromoCode?: string;
}

interface AppliedPromo {
  code: string;
  title: string;
  type: 'percent' | 'fixed';
  value: number;
  discount_amount: number;
  final_price: number;
}

const TIME_SLOT_OPTIONS: DropdownOption[] = [
  { value: '08:30', label: '08:30 WIB (Pagi)' },
  { value: '09:30', label: '09:30 WIB (Pagi)' },
  { value: '10:30', label: '10:30 WIB (Pagi)' },
  { value: '13:30', label: '13:30 WIB (Siang)' },
  { value: '15:00', label: '15:00 WIB (Sore)' },
];

export default function BookingServiceModal({
  isOpen,
  onClose,
  onSuccess,
  initialPromoCode = '',
}: BookingServiceModalProps) {
  const { user, showNotification } = useAuth();
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [vehicleId, setVehicleId] = useState('');
  const [serviceId, setServiceId] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('09:30');
  const [notes, setNotes] = useState('');
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<AppliedPromo | null>(null);
  const [promoError, setPromoError] = useState<string | null>(null);
  const [checkingPromo, setCheckingPromo] = useState(false);
  const [loading, setLoading] = useState(false);

  const selectedService = services.find((s) => String(s.id) === String(serviceId));
  const basePrice = Number(selectedService?.price || 0);

  const applyPromoCode = async (codeToCheck: string, priceAmount: number, silent = false) => {
    const cleaned = codeToCheck.trim().toUpperCase();
    if (!cleaned) {
      setAppliedPromo(null);
      setPromoError(null);
      return;
    }

    setCheckingPromo(true);
    setPromoError(null);
    try {
      const res = await api.post('/promos/validate', {
        promo_code: cleaned,
        price: priceAmount,
      });
      if (res.data?.success && res.data?.promo) {
        setAppliedPromo(res.data.promo);
        setPromoInput(res.data.promo.code);
        if (!silent) {
          showNotification(res.data.message || `Promo ${cleaned} diterapkan!`, 'success');
        }
      }
    } catch (err: any) {
      setAppliedPromo(null);
      const msg = err.response?.data?.message || 'Kode promo tidak valid.';
      setPromoError(msg);
      if (!silent) showNotification(msg, 'error');
    } finally {
      setCheckingPromo(false);
    }
  };

  useEffect(() => {
    if (isOpen && user) {
      api.get(`/vehicles?user_id=${user.id}`).then((res) => {
        const vList = res.data.vehicles || [];
        setVehicles(vList);
        if (vList.length) setVehicleId(String(vList[0].id));
      });
      api.get('/services').then((res) => {
        const sList = res.data.services || [];
        setServices(sList);
        if (sList.length) {
          setServiceId(String(sList[0].id));
          if (initialPromoCode) {
            setPromoInput(initialPromoCode);
            applyPromoCode(initialPromoCode, Number(sList[0].price || 0), true);
          }
        }
      });
      if (!initialPromoCode) {
        setPromoInput('');
        setAppliedPromo(null);
        setPromoError(null);
      }
    }
  }, [isOpen, user, initialPromoCode]);

  useEffect(() => {
    if (appliedPromo && basePrice > 0) {
      const discountAmount =
        appliedPromo.type === 'percent'
          ? Math.round(basePrice * (appliedPromo.value / 100))
          : Math.min(basePrice, appliedPromo.value);
      setAppliedPromo((prev) =>
        prev
          ? {
              ...prev,
              discount_amount: discountAmount,
              final_price: Math.max(0, basePrice - discountAmount),
            }
          : null
      );
    }
  }, [basePrice]);

  const vehicleOptions: DropdownOption[] = vehicles.length
    ? vehicles.map((v) => ({
        value: String(v.id),
        label: `${v.brand} ${v.model} (${v.plate_number})`,
      }))
    : [{ value: '', label: 'Belum ada kendaraan (Tambah di Garasi)', disabled: true }];

  const serviceOptions: DropdownOption[] = services.map((s) => ({
    value: String(s.id),
    label: s.name,
    subLabel: `Rp ${Number(s.price).toLocaleString('id-ID')} (${s.duration_estimate} mnt)`,
  }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!vehicleId || !serviceId || !date) {
      showNotification('Silakan lengkapi semua bidang yang wajib diisi!', 'error');
      return;
    }

    setLoading(true);
    try {
      const res = await api.post('/reservations', {
        user_id: user?.id,
        vehicle_id: vehicleId,
        service_id: serviceId,
        scheduled_at: `${date} ${time}:00`,
        notes,
        promo_code: appliedPromo?.code || undefined,
      });
      showNotification(
        res.data?.message || 'Booking servis berhasil dibuat! Kami menantikan kedatangan Anda.',
        'success'
      );
      setNotes('');
      setPromoInput('');
      setAppliedPromo(null);
      setPromoError(null);
      onSuccess();
      onClose();
    } catch (err: any) {
      showNotification(err.response?.data?.message || 'Gagal membuat reservasi.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-md p-6 rounded-2xl shadow-xl">
        <DialogHeader className="mb-4">
          <DialogTitle className="text-lg font-bold flex items-center gap-2 text-slate-900">
            <Calendar className="w-5 h-5 text-blue-600" />
            <span>Booking Servis Kendaraan</span>
          </DialogTitle>
          <p className="text-xs text-slate-500">
            Pilih kendaraan terdaftar, jenis perawatan, dan jadwal kedatangan Anda.
          </p>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs font-semibold text-slate-700">
          <div>
            <CustomDropdown
              label="Pilih Kendaraan Anda"
              icon={<Car className="w-4 h-4 text-blue-600" />}
              value={vehicleId}
              onChange={(val) => setVehicleId(val)}
              options={vehicleOptions}
              placeholder="-- Pilih Mobil dari Garasi --"
              accentColor="blue"
            />
          </div>

          <div>
            <CustomDropdown
              label="Jenis Layanan / Perawatan"
              icon={<Wrench className="w-4 h-4 text-blue-600" />}
              value={serviceId}
              onChange={(val) => setServiceId(val)}
              options={serviceOptions}
              placeholder="-- Pilih Paket Servis --"
              accentColor="blue"
            />
          </div>

          <div className="grid grid-cols-2 gap-3 items-end">
            <div>
              <label className="block mb-1.5">Tanggal Kunjungan</label>
              <Input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                min={new Date().toISOString().split('T')[0]}
                className="h-10 text-xs rounded-xl"
                required
              />
            </div>
            <div>
              <CustomDropdown
                label="Pilihan Jam (Slot)"
                value={time}
                onChange={(val) => setTime(val)}
                options={TIME_SLOT_OPTIONS}
                triggerClassName="h-10 py-2 rounded-xl"
                accentColor="blue"
              />
            </div>
          </div>

          <div>
            <label className="block mb-1.5 flex items-center gap-1.5">
              <Tag className="w-3.5 h-3.5 text-blue-600" />
              <span>Kode Promo / Kupon (Opsional)</span>
            </label>
            <div className="flex items-center gap-2">
              <Input
                type="text"
                value={promoInput}
                onChange={(e) => {
                  setPromoInput(e.target.value.toUpperCase());
                  setPromoError(null);
                }}
                placeholder="Contoh: ANSORCARE"
                className="h-10 text-xs font-mono uppercase rounded-xl flex-1"
              />
              {appliedPromo ? (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setAppliedPromo(null);
                    setPromoInput('');
                    setPromoError(null);
                  }}
                  className="h-10 px-3 rounded-xl text-xs border-rose-200 text-rose-700 hover:bg-rose-50"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Hapus</span>
                </Button>
              ) : (
                <Button
                  type="button"
                  variant="outline"
                  disabled={checkingPromo || !promoInput.trim()}
                  onClick={() => applyPromoCode(promoInput, basePrice)}
                  className="h-10 px-4 rounded-xl text-xs font-bold border-blue-200 text-blue-700 hover:bg-blue-50"
                >
                  {checkingPromo ? 'Cek...' : 'Terapkan'}
                </Button>
              )}
            </div>
            {appliedPromo && (
              <div className="mt-2 p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 flex items-center justify-between gap-2 text-[11px]">
                <span className="flex items-center gap-1.5 font-semibold">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  {appliedPromo.code}: {appliedPromo.title}
                </span>
                <span className="font-mono font-bold whitespace-nowrap">
                  -Rp {Number(appliedPromo.discount_amount || 0).toLocaleString('id-ID')}
                </span>
              </div>
            )}
            {promoError && (
              <p className="mt-1.5 text-[11px] font-medium text-rose-600">{promoError}</p>
            )}
          </div>

          {selectedService && (
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1 text-xs">
              <div className="flex justify-between text-slate-600 font-normal">
                <span>Estimasi Jasa</span>
                <span className="font-mono">Rp {basePrice.toLocaleString('id-ID')}</span>
              </div>
              {appliedPromo && (
                <div className="flex justify-between text-emerald-700 font-semibold">
                  <span>Potongan ({appliedPromo.code})</span>
                  <span className="font-mono">
                    -Rp {Number(appliedPromo.discount_amount || 0).toLocaleString('id-ID')}
                  </span>
                </div>
              )}
              <div className="flex justify-between text-slate-900 font-bold pt-1 border-t border-slate-200">
                <span>Total Estimasi</span>
                <span className="font-mono text-blue-700">
                  Rp {(appliedPromo ? appliedPromo.final_price : basePrice).toLocaleString('id-ID')}
                </span>
              </div>
            </div>
          )}

          <div>
            <label className="block mb-1.5">Keluhan / Catatan Tambahan (Opsional)</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Contoh: Bunyi decit saat rem diinjak atau getaran pada stir saat jalan cepat..."
              rows={3}
              className="w-full p-2.5 rounded-xl border border-slate-200 bg-white text-xs font-normal text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          <DialogFooter className="pt-2">
            <Button type="button" variant="outline" size="sm" onClick={onClose} className="rounded-xl">
              Batal
            </Button>
            <Button type="submit" size="sm" disabled={loading} className="font-bold rounded-xl">
              {loading ? 'Menyimpan...' : 'Konfirmasi Booking'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
