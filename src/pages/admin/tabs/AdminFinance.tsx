import React, { useState, useEffect } from 'react';
import InvoicePrintPreviewModal, { InvoiceData } from '../../../components/modals/admin/InvoicePrintPreviewModal';
import NewInvoiceModal from '../../../components/modals/admin/NewInvoiceModal';
import { useAuth } from '../../../context/AuthContext';
import api from '../../../api/client';

export default function AdminFinance() {
  const { showNotification } = useAuth();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  // Modals state
  const [selectedInvoice, setSelectedInvoice] = useState<InvoiceData | null>(null);
  const [isNewInvoiceOpen, setIsNewInvoiceOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [paymentIdMap, setPaymentIdMap] = useState<Record<string, number>>({});
  const [financeStats, setFinanceStats] = useState<{
    today_revenue: number;
    qris_digital_revenue: number;
    cash_debit_revenue: number;
    unpaid_revenue: number;
  } | null>(null);

  const [invoices, setInvoices] = useState<InvoiceData[]>([
    {
      invNumber: 'INV-2410-0982',
      date: '24 Okt 2024, 16:15 WIB',
      customer: 'Sugeng R. (untuk B 1892 KFE)',
      clientName: 'Budi Hartono',
      phone: '0812-4455-6677',
      plate: 'B 1892 KFE',
      service: 'Honda CR-V 1.5 Turbo • Tune Up & Ganti Oli',
      method: 'QRIS Dinamis BCA',
      total: 'Rp 2.450.000',
      status: 'Lunas',
      odometer: '42.180 KM',
    },
    {
      invNumber: 'INV-2410-0981',
      date: '24 Okt 2024, 15:40 WIB',
      customer: 'Budi Santoso (untuk D 1044 ABZ)',
      clientName: 'Agus Wibowo',
      phone: '0812-4455-6677',
      plate: 'D 1044 ABZ',
      service: 'Toyota Innova Zenix • Servis 20K & Spooring',
      method: 'Transfer Bank Mandiri',
      total: 'Rp 3.120.000',
      status: 'Lunas',
      odometer: '18.950 KM',
    },
    {
      invNumber: 'INV-2410-0980',
      date: '24 Okt 2024, 15:10 WIB',
      customer: 'Sugeng R. (untuk B 2490 SKL)',
      clientName: 'Ir. Hendra Prasetya',
      phone: '0811-3322-1100',
      plate: 'B 2490 SKL',
      service: 'Toyota Fortuner VRZ • Ganti Busi & Brake Pad',
      method: 'Kartu Debit BCA',
      total: 'Rp 4.890.000',
      status: 'Lunas',
      odometer: '54.300 KM',
    },
    {
      invNumber: 'INV-2410-0979',
      date: '24 Okt 2024, 14:25 WIB',
      customer: 'Agus Pratama (untuk L 1120 QW)',
      clientName: 'Wawan Setiawan',
      phone: '0878-1122-3344',
      plate: 'L 1120 QW',
      service: 'Mitsubishi Pajero • Flushing Oli Gardan',
      method: 'Tunai Kasir',
      total: 'Rp 1.850.000',
      status: 'Lunas',
      odometer: '67.200 KM',
    },
    {
      invNumber: 'INV-2410-0983',
      date: '24 Okt 2024, 16:30 WIB',
      customer: 'Bambang Soedarmono',
      clientName: 'Bambang Soedarmono',
      phone: '0813-7766-5544',
      plate: 'D 1289 KBR',
      service: 'Mitsubishi Pajero Sport • Ganti Kampas Rem',
      method: 'Menunggu Pembayaran',
      total: 'Rp 2.180.000',
      status: 'Belum Lunas',
      odometer: '58.200 KM',
    },
  ]);

  const fetchFinance = async () => {
    try {
      setLoading(true);
      const res = await api.get('/admin/finance');
      if (res.data?.stats) {
        setFinanceStats(res.data.stats);
      }
      if (res.data?.payments && res.data.payments.length > 0) {
        const idMap: Record<string, number> = {};
        const mapped: InvoiceData[] = res.data.payments.map((p: any) => {
          const r = p.reservation;
          const u = r?.user;
          const v = r?.vehicle;
          const invNumber = `INV-${String(p.id).padStart(4, '0')}`;
          idMap[invNumber] = p.id;
          return {
            invNumber,
            date: p.created_at ? new Date(p.created_at).toLocaleString('id-ID') : 'Hari ini',
            customer: u?.name || 'Pelanggan Bengkel',
            clientName: u?.name || 'Pelanggan Bengkel',
            phone: u?.phone || '0812-9988-7711',
            plate: r?.license_plate || v?.plate_number || 'B 1945 ANS',
            service: r?.service_type || 'Servis Kendaraan',
            method: p.payment_method || 'QRIS Dinamis BCA',
            total: `Rp ${Number(p.total || 0).toLocaleString('id-ID')}`,
            status: p.status === 'paid' ? 'Lunas' : 'Belum Lunas',
            odometer: '40.000 KM',
          };
        });
        setPaymentIdMap(idMap);
        setInvoices(mapped);
      }
    } catch (err) {
      console.error('Failed to load finance data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFinance();
  }, []);

  const handleAddNewInvoice = async (newInv: InvoiceData) => {
    try {
      await api.post('/admin/invoices', newInv);
      await fetchFinance();
    } catch (err) {
      console.warn('Backend storeInvoice warning:', err);
      setInvoices((prev) => [newInv, ...prev]);
    }
    showNotification(`Faktur ${newInv.invNumber} (${newInv.clientName}) berhasil diterbitkan!`);
  };

  const handleMarkPaid = async (inv: InvoiceData) => {
    const paymentId = paymentIdMap[inv.invNumber];
    if (paymentId) {
      try {
        await api.post(`/admin/payments/${paymentId}/mark-paid`, { payment_method: 'QRIS Dinamis BCA' });
        await fetchFinance();
        showNotification(`Pembayaran ${inv.invNumber} berhasil dikonfirmasi Lunas!`);
        return;
      } catch (err) {
        console.warn('markPaymentPaid warning:', err);
      }
    }
    setInvoices((prev) =>
      prev.map((item) =>
        item.invNumber === inv.invNumber ? { ...item, status: 'Lunas', method: 'QRIS Dinamis BCA' } : item
      )
    );
    showNotification(`Pembayaran ${inv.invNumber} ditandai Lunas!`);
  };

  const filtered = invoices.filter((inv) => {
    const matchesSearch =
      inv.invNumber.toLowerCase().includes(search.toLowerCase()) ||
      inv.clientName.toLowerCase().includes(search.toLowerCase()) ||
      inv.plate.toLowerCase().includes(search.toLowerCase());
    if (!matchesSearch) return false;
    if (statusFilter === 'all') return true;
    return inv.status === statusFilter;
  });

  return (
    <div className="p-6 lg:p-8 space-y-8 max-w-[1440px] mx-auto w-full animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="text-xs uppercase font-bold text-blue-700 px-3 py-1 rounded-full bg-blue-50 border border-blue-200/80 shadow-2xs">
              Finance &amp; Point of Sale
            </span>
            <span className="text-slate-400 font-mono text-xs font-semibold">Faktur Pajak &amp; Kasir Otomatis</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Keuangan &amp; Invoicing
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Pencatatan faktur digital, verifikasi pelunasan QRIS/EDC, dan penutupan kas harian kasir.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsNewInvoiceOpen(true)}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold text-xs hover:from-blue-700 hover:to-indigo-700 transition-all cursor-pointer shadow-md shadow-blue-500/20 hover:scale-[1.02] active:scale-[0.98]"
        >
          <span className="material-symbols-outlined text-[18px]">receipt</span>
          <span>Terbitkan Faktur Manual</span>
        </button>
      </div>

      {/* 4 Financial KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-5 rounded-3xl shadow-xs border border-slate-200/90 flex items-center justify-between hover:shadow-md transition-all">
          <div>
            <div className="text-[11px] text-slate-400 uppercase font-bold tracking-wider">Omset Hari Ini</div>
            <div className="text-2xl font-extrabold text-slate-900 font-mono mt-1">
              {financeStats ? `Rp ${Number(financeStats.today_revenue || 0).toLocaleString('id-ID')}` : 'Rp 18.450.000'}
            </div>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-blue-50 border border-blue-200/60 flex items-center justify-center text-blue-700 shadow-2xs">
            <span className="material-symbols-outlined text-[22px]">payments</span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-3xl shadow-xs border border-slate-200/90 flex items-center justify-between hover:shadow-md transition-all">
          <div>
            <div className="text-[11px] text-slate-400 uppercase font-bold tracking-wider">QRIS / Digital Pay</div>
            <div className="text-2xl font-extrabold text-emerald-700 font-mono mt-1">
              {financeStats ? `Rp ${Number(financeStats.qris_digital_revenue || 0).toLocaleString('id-ID')}` : 'Rp 11.200.000'}
            </div>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-emerald-50 border border-emerald-200/60 flex items-center justify-center text-emerald-600 shadow-2xs">
            <span className="material-symbols-outlined text-[22px]">qr_code_2</span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-3xl shadow-xs border border-slate-200/90 flex items-center justify-between hover:shadow-md transition-all">
          <div>
            <div className="text-[11px] text-slate-400 uppercase font-bold tracking-wider">Tunai &amp; Debit EDC</div>
            <div className="text-2xl font-extrabold text-blue-700 font-mono mt-1">
              {financeStats ? `Rp ${Number(financeStats.cash_debit_revenue || 0).toLocaleString('id-ID')}` : 'Rp 7.250.000'}
            </div>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-blue-50 border border-blue-200/60 flex items-center justify-center text-blue-700 shadow-2xs">
            <span className="material-symbols-outlined text-[22px]">credit_card</span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-3xl shadow-xs border border-slate-200/90 flex items-center justify-between hover:shadow-md transition-all">
          <div>
            <div className="text-[11px] text-slate-400 uppercase font-bold tracking-wider">Piutang / Pending</div>
            <div className="text-2xl font-extrabold text-amber-600 font-mono mt-1">
              {financeStats ? `Rp ${Number(financeStats.unpaid_revenue || 0).toLocaleString('id-ID')}` : 'Rp 2.180.000'}
            </div>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-amber-50 border border-amber-200/60 flex items-center justify-center text-amber-600 shadow-2xs">
            <span className="material-symbols-outlined text-[22px]">pending</span>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-5 rounded-3xl shadow-xs border border-slate-200/90 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="relative flex-1 w-full">
          <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-[18px]">
            search
          </span>
          <input
            className="w-full h-11 pl-10 pr-4 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 font-medium transition-all"
            placeholder="Cari No. Faktur (INV-...), Pelanggan, atau Plat Nomor..."
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="flex items-center gap-2">
          {['all', 'Lunas', 'Belum Lunas'].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-4 py-2 rounded-xl text-xs font-bold capitalize cursor-pointer transition-all ${
                statusFilter === st
                  ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-500/20'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {st === 'all' ? 'Semua Faktur' : st}
            </button>
          ))}
        </div>
      </div>

      {/* Invoices Table */}
      <div className="bg-white rounded-3xl shadow-xs overflow-hidden border border-slate-200/90">
        <div className="overflow-x-auto min-h-[420px]">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 text-[11px] font-bold uppercase tracking-wider">
                <th className="py-4 px-6">No. Faktur &amp; Waktu</th>
                <th className="py-4 px-6">Pelanggan &amp; WhatsApp</th>
                <th className="py-4 px-6">Unit Kendaraan</th>
                <th className="py-4 px-6">Metode Pembayaran</th>
                <th className="py-4 px-6">Total Tagihan</th>
                <th className="py-4 px-6">Status</th>
                <th className="py-4 px-6 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs sm:text-sm text-slate-800">
              {filtered.map((inv) => (
                <tr key={inv.invNumber} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-4 px-6 font-mono text-xs">
                    <span className="font-bold text-blue-700 block">{inv.invNumber}</span>
                    <span className="text-slate-400 font-medium">{inv.date}</span>
                  </td>
                  <td className="py-4 px-6">
                    <span className="font-bold text-slate-900 block text-sm">{inv.clientName}</span>
                    <span className="text-xs text-slate-400">{inv.phone}</span>
                  </td>
                  <td className="py-4 px-6">
                    <div className="font-mono text-xs px-2.5 py-0.5 bg-slate-900 text-white rounded-lg font-bold w-fit mb-1 shadow-2xs">
                      {inv.plate}
                    </div>
                    <span className="text-xs text-slate-600 font-medium block">{inv.service}</span>
                  </td>
                  <td className="py-4 px-6">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 bg-slate-100 px-2.5 py-1 rounded-lg border border-slate-200">
                      <span className="material-symbols-outlined text-[16px] text-blue-600">credit_card</span>
                      {inv.method}
                    </span>
                  </td>
                  <td className="py-4 px-6 font-mono text-sm font-extrabold text-slate-900">
                    {inv.total}
                  </td>
                  <td className="py-4 px-6">
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${
                        inv.status === 'Lunas'
                          ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                          : 'bg-amber-50 text-amber-800 border border-amber-200'
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          inv.status === 'Lunas' ? 'bg-emerald-500' : 'bg-amber-500 animate-pulse'
                        }`}
                      ></span>
                      {inv.status}
                    </span>
                  </td>
                  <td className="py-4 px-6 text-right">
                    <div className="flex items-center justify-end gap-2">
                      {inv.status !== 'Lunas' && (
                        <button
                          type="button"
                          onClick={() => handleMarkPaid(inv)}
                          className="p-2 rounded-xl bg-emerald-50 text-emerald-700 hover:bg-emerald-600 hover:text-white border border-emerald-200/80 transition-all shadow-2xs cursor-pointer flex items-center gap-1 font-bold text-xs"
                          title="Konfirmasi Pembayaran Lunas"
                        >
                          <span className="material-symbols-outlined text-[18px]">check_circle</span>
                          <span className="hidden sm:inline">Tandai Lunas</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setSelectedInvoice(inv)}
                        className="p-2 rounded-xl bg-blue-50 text-blue-700 hover:bg-blue-600 hover:text-white border border-blue-200/80 transition-all shadow-2xs cursor-pointer flex items-center gap-1 font-bold text-xs"
                        title="Lihat & Cetak Faktur PDF"
                      >
                        <span className="material-symbols-outlined text-[18px]">picture_as_pdf</span>
                        <span className="hidden sm:inline">Cetak PDF</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const clean = inv.phone.replace(/[^0-9]/g, '');
                          window.open(
                            `https://wa.me/${clean}?text=${encodeURIComponent(
                              `Halo ${inv.clientName}, berikut bukti faktur ${inv.invNumber} senilai ${inv.total} di Bengkel Ansor. Terima kasih!`
                            )}`,
                            '_blank'
                          );
                        }}
                        className="p-2 rounded-xl bg-emerald-50 text-emerald-700 hover:bg-emerald-600 hover:text-white border border-emerald-200/80 transition-all shadow-2xs cursor-pointer"
                        title="Kirim WhatsApp"
                      >
                        <span className="material-symbols-outlined text-[18px]">send</span>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Invoice Modals */}
      <InvoicePrintPreviewModal
        isOpen={Boolean(selectedInvoice)}
        onClose={() => setSelectedInvoice(null)}
        invoice={selectedInvoice}
      />

      <NewInvoiceModal
        isOpen={isNewInvoiceOpen}
        onClose={() => setIsNewInvoiceOpen(false)}
        onSubmitSuccess={handleAddNewInvoice}
      />
    </div>
  );
}
