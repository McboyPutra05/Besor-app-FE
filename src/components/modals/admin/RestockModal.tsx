import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '../../ui/dialog';
import { Button } from '../../ui/button';
import { Input } from '../../ui/input';
import { PackagePlus, Package, Building2, DollarSign } from 'lucide-react';
import CustomDropdown, { DropdownOption } from '../../dropdown/CustomDropdown';

export interface InventoryItemData {
  sku: string;
  barcode: string;
  name: string;
  brand: string;
  category: string;
  location: string;
  stock: number;
  minStock: number;
  costPrice: string;
  sellPrice: string;
  status: string;
}

interface RestockModalProps {
  isOpen: boolean;
  onClose: () => void;
  item: InventoryItemData | null;
  onRestockSuccess: (sku: string, addedQty: number, supplier: string) => void | Promise<void>;
}

const SUPPLIER_OPTIONS: DropdownOption[] = [
  { value: 'PT Astra Otoparts Tbk', label: 'PT Astra Otoparts Tbk', subLabel: 'Distributor Resmi OEM' },
  { value: 'Total Oil Indonesia', label: 'Total Oil Indonesia', subLabel: 'Pelumas & Fluida Mesin' },
  { value: 'Honda Genuine Parts Supplier', label: 'Honda Genuine Parts Supplier', subLabel: 'Komponen Orisinal Honda' },
  { value: 'Brembo Racing Indonesia', label: 'Brembo Racing Indonesia', subLabel: 'Sistem Pengereman' },
  { value: 'NGK Busi Indonesia', label: 'NGK Busi Indonesia', subLabel: 'Busi & Pengapian' },
];

export default function RestockModal({
  isOpen,
  onClose,
  item,
  onRestockSuccess,
}: RestockModalProps) {
  const [addQty, setAddQty] = useState('10');
  const [supplier, setSupplier] = useState('PT Astra Otoparts Tbk');
  const [poNumber, setPoNumber] = useState(`PO-2410-${Math.floor(100 + Math.random() * 900)}`);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen && item) {
      setAddQty('10');
      setSupplier('PT Astra Otoparts Tbk');
      setPoNumber(`PO-2410-${Math.floor(100 + Math.random() * 900)}`);
    }
  }, [isOpen, item?.sku]);

  if (!item) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const qty = parseInt(addQty, 10) || 0;
    if (qty <= 0 || submitting) return;

    setSubmitting(true);
    try {
      await onRestockSuccess(item.sku, qty, supplier);
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-md p-0 border border-slate-200 bg-white shadow-2xl rounded-3xl overflow-visible [&>button]:text-slate-400 [&>button]:hover:text-white [&>button]:hover:bg-slate-800">
        <div className="bg-slate-900 px-6 py-5 text-white flex items-center justify-between border-b border-slate-800 rounded-t-3xl">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600/30 border border-blue-500/40 flex items-center justify-center text-blue-400">
              <PackagePlus className="w-5 h-5" />
            </div>
            <div>
              <DialogTitle className="text-base font-bold text-white">
                Restock Suku Cadang
              </DialogTitle>
              <p className="text-xs text-slate-400">
                Penerimaan barang masuk &amp; pembaruan kartu stok fisik gudang
              </p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs text-slate-800">
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1">
            <span className="font-mono text-[11px] text-blue-700 font-bold block">{item.sku}</span>
            <span className="font-bold text-slate-900 text-sm block">{item.name}</span>
            <div className="flex justify-between text-slate-500 pt-1">
              <span>Stok Saat Ini: <b className="text-slate-800">{item.stock} Unit</b></span>
              <span>Lokasi: <b className="text-slate-800">{item.location}</b></span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="font-bold text-slate-700">Jumlah Unit Masuk *</label>
              <Input
                required
                type="number"
                min={1}
                value={addQty}
                onChange={(e) => setAddQty(e.target.value)}
                className="h-10 text-xs font-mono font-bold rounded-xl"
              />
            </div>
            <div className="space-y-1">
              <label className="font-bold text-slate-700">No. Surat Jalan / PO</label>
              <Input
                value={poNumber}
                onChange={(e) => setPoNumber(e.target.value)}
                className="h-10 text-xs font-mono rounded-xl"
              />
            </div>
          </div>

          <div>
            <CustomDropdown
              label="Distributor / Supplier"
              icon={<Building2 className="w-3.5 h-3.5 text-blue-600" />}
              value={supplier}
              onChange={(val) => setSupplier(val)}
              options={SUPPLIER_OPTIONS}
              searchable={true}
              accentColor="blue"
            />
          </div>

          <DialogFooter className="pt-2 gap-2">
            <Button type="button" variant="outline" onClick={onClose} disabled={submitting} className="text-xs font-bold rounded-xl">
              Batal
            </Button>
            <Button type="submit" disabled={submitting} className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-md shadow-blue-500/20">
              {submitting ? 'Menyimpan Stok...' : 'Konfirmasi Penerimaan Stok'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
