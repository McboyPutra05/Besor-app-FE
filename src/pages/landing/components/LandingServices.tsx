import React, { useEffect, useState } from 'react';
import api from '../../../api/client';

interface ServiceCatalog {
  id: number;
  name: string;
  description?: string;
  price: number;
  duration_estimate?: number;
}

const FALLBACK_SERVICES: ServiceCatalog[] = [
  {
    id: 1,
    name: 'Servis Berkala & Tune-Up',
    description:
      'Pembersihan injector, kalibrasi throttle body, penggantian oli mesin sintetik, dan pengecekan kelistrikan 50 titik.',
    price: 350000,
    duration_estimate: 75,
  },
  {
    id: 2,
    name: 'Pengereman & Kaki-kaki',
    description:
      'Penggantian brake pad, bubut piringan rotor disc, perbaikan tierod/balljoint, dan penggantian shockbreaker.',
    price: 280000,
    duration_estimate: 90,
  },
  {
    id: 3,
    name: 'AC & Kelistrikan Mobil',
    description:
      'Flushing freon, ganti filter kabin karbon aktif, kuras oli kompresor, dan scan sensor blower digital.',
    price: 250000,
    duration_estimate: 60,
  },
];

const CARD_THEMES = [
  {
    icon: 'car_repair',
    iconBg: 'bg-blue-50 text-primary group-hover:bg-primary group-hover:text-white',
    badge: 'Est. 60-90 Mnt',
  },
  {
    icon: 'adjust',
    iconBg: 'bg-emerald-50 text-emerald-700 group-hover:bg-emerald-600 group-hover:text-white',
    badge: 'Garansi 6 Bulan',
  },
  {
    icon: 'ac_unit',
    iconBg: 'bg-purple-50 text-purple-700 group-hover:bg-purple-600 group-hover:text-white',
    badge: 'Dingin Maksimal',
  },
];

export default function LandingServices() {
  const [services, setServices] = useState<ServiceCatalog[]>(FALLBACK_SERVICES);

  useEffect(() => {
    api
      .get('/services')
      .then((res) => {
        if (res.data?.services && res.data.services.length > 0) {
          setServices(res.data.services.slice(0, 6));
        }
      })
      .catch((err) => {
        console.warn('Using fallback services catalog:', err);
      });
  }, []);

  return (
    <section className="w-full py-20 px-6 lg:px-12 bg-surface scroll-mt-16" id="layanan">
      <div className="max-w-7xl mx-auto flex flex-col gap-12">
        <div className="flex flex-col items-center text-center max-w-2xl mx-auto gap-3">
          <span className="px-3 py-1 rounded-full bg-surface-container font-mono text-xs font-bold text-primary tracking-wider uppercase">
            Layanan &amp; Fasilitas
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-on-surface tracking-tight">
            Solusi Lengkap untuk Segala Masalah Mobil Anda
          </h2>
          <p className="text-sm sm:text-base text-on-surface-variant">
            Ditangani mekanik berpengalaman bersertifikasi dengan alat canggih dan garansi penuh.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {services.map((srv, idx) => {
            const theme = CARD_THEMES[idx % CARD_THEMES.length];
            return (
              <div
                key={srv.id}
                className="bg-surface-container-lowest rounded-2xl p-6 flex flex-col gap-4 border border-outline-variant/40 shadow-xs hover:shadow-md hover:border-primary/40 transition-all group"
              >
                <div
                  className={`w-12 h-12 rounded-xl flex items-center justify-center transition-colors ${theme.iconBg}`}
                >
                  <span className="material-symbols-outlined text-[26px]">{theme.icon}</span>
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-bold text-on-surface">{srv.name}</h3>
                  <p className="text-xs text-on-surface-variant mt-2 leading-relaxed">
                    {srv.description || 'Perawatan profesional dengan standar bengkel resmi dan suku cadang terjamin.'}
                  </p>
                </div>
                <div className="pt-3 border-t border-outline-variant/20 flex justify-between items-center text-xs">
                  <span className="font-mono font-bold text-primary">
                    Mulai Rp {Number(srv.price || 0).toLocaleString('id-ID')}
                  </span>
                  <span className="text-secondary font-medium">
                    {srv.duration_estimate ? `Est. ${srv.duration_estimate} Mnt` : theme.badge}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
