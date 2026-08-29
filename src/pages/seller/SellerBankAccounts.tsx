import { useEffect, useState } from 'react';
import { apiClient, client } from '../../api/client';
import { Landmark, Plus, Trash2, Check, Pencil, X, Star } from 'lucide-react';
import { motion } from 'motion/react';
import { toast } from '../../components/ui/Toast';

type BankAccount = {
  id: number;
  bank_name: string;
  account_number: string;
  account_holder_name: string;
  is_primary: boolean;
};

type FormState = {
  bank_name: string;
  account_number: string;
  account_holder_name: string;
};

const KOSONG: FormState = { bank_name: '', account_number: '', account_holder_name: '' };

// Laravel mengembalikan { status: 'error', message: string | { field: string[] } }
function pesanGalat(err: any, fallback: string) {
  const m = err?.message ?? err?.response?.data?.message;
  if (typeof m === 'string') return m;
  if (m && typeof m === 'object') {
    const first = Object.values(m)[0];
    if (Array.isArray(first) && typeof first[0] === 'string') return first[0];
  }
  return fallback;
}

export default function SellerBankAccounts() {
  const [accounts, setAccounts] = useState<BankAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<BankAccount | null>(null);
  const [form, setForm] = useState<FormState>(KOSONG);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<number | null>(null);

  const fetchAccounts = async () => {
    setLoading(true);
    try {
      const res = await apiClient.get<any>('/seller/bank-accounts');
      setAccounts(Array.isArray(res) ? res : ((res as any)?.data ?? []));
    } catch (err) {
      toast.error(pesanGalat(err, 'Gagal memuat data rekening.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAccounts();
  }, []);

  const bukaTambah = () => {
    setEditing(null);
    setForm(KOSONG);
    setModalOpen(true);
  };

  const bukaUbah = (a: BankAccount) => {
    setEditing(a);
    setForm({
      bank_name: a.bank_name ?? '',
      account_number: a.account_number ?? '',
      account_holder_name: a.account_holder_name ?? '',
    });
    setModalOpen(true);
  };

  const simpan = async () => {
    if (!form.bank_name.trim() || !form.account_number.trim() || !form.account_holder_name.trim()) {
      toast.error('Nama bank, nomor rekening, dan nama pemilik wajib diisi.');
      return;
    }

    setSaving(true);
    try {
      if (editing) {
        await apiClient.put(`/seller/bank-accounts/${editing.id}`, form);
        toast.success('Data rekening berhasil diperbarui.');
      } else {
        // Rekening pertama otomatis menjadi rekening utama di sisi server.
        await apiClient.post('/seller/bank-accounts', { ...form, is_primary: accounts.length === 0 });
        toast.success('Rekening bank berhasil ditambahkan.');
      }
      setModalOpen(false);
      await fetchAccounts();
    } catch (err) {
      toast.error(pesanGalat(err, 'Data rekening gagal disimpan.'));
    } finally {
      setSaving(false);
    }
  };

  const jadikanUtama = async (a: BankAccount) => {
    setBusyId(a.id);
    try {
      await apiClient.post(`/seller/bank-accounts/${a.id}/set-primary`);
      toast.success(`${a.bank_name} dijadikan rekening utama.`);
      await fetchAccounts();
    } catch (err) {
      toast.error(pesanGalat(err, 'Gagal menetapkan rekening utama.'));
    } finally {
      setBusyId(null);
    }
  };

  const hapus = async (a: BankAccount) => {
    if (!window.confirm(`Hapus rekening ${a.bank_name} - ${a.account_number}?`)) return;

    setBusyId(a.id);
    try {
      await client.delete(`/seller/bank-accounts/${a.id}`);
      toast.success('Rekening bank berhasil dihapus.');
      await fetchAccounts();
    } catch (err: any) {
      // 400 = masih rekening utama, 409 = sudah dipakai untuk pencairan dana
      toast.error(pesanGalat(err?.response?.data ?? err, 'Rekening gagal dihapus.'));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="card p-6">
      <div className="flex items-center justify-between gap-4 mb-5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-brand-light rounded-2xl flex items-center justify-center">
            <Landmark className="h-5 w-5 text-brand" />
          </div>
          <div>
            <h3 className="font-heading font-bold text-ink">Data Rekening</h3>
            <p className="text-xs text-ink-3">Kelola rekening bank untuk pencairan.</p>
          </div>
        </div>
        <button
          onClick={bukaTambah}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-brand text-white rounded-2xl font-extrabold text-xs uppercase tracking-wide hover:bg-brand-dark transition-all active:scale-95"
        >
          <Plus className="h-4 w-4" /> Tambah
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-10">
          <div className="w-8 h-8 border-4 border-brand/20 border-t-brand rounded-full animate-spin" />
        </div>
      ) : accounts.length === 0 ? (
        <div className="text-center py-16 text-ink-4 text-sm">
          Rekening bank belum terdaftar.
          <br />
          <span className="text-xs">Tambahkan rekening agar dana hasil transaksi dapat dicairkan.</span>
        </div>
      ) : (
        <div className="space-y-3">
          {accounts.map((a) => (
            <div key={a.id} className="p-4 rounded-2xl border border-stone-warm hover:bg-surface transition-colors">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-xs font-extrabold text-ink-3 uppercase tracking-wider">{a.bank_name}</p>
                  <p className="text-sm font-bold text-ink mt-1">{a.account_holder_name ?? ''}</p>
                  <p className="text-xs text-ink-3 mt-1">
                    No. Rekening: <span className="font-mono font-bold">{a.account_number}</span>
                  </p>
                </div>
                {a.is_primary ? (
                  <div className="px-3 py-1 rounded-xl bg-success/10 text-success text-[11px] font-extrabold uppercase tracking-wide flex items-center gap-1 shrink-0">
                    <Check className="h-3 w-3" /> Utama
                  </div>
                ) : null}
              </div>

              <div className="flex flex-wrap items-center gap-2 mt-4 pt-4 border-t border-stone-warm">
                {!a.is_primary && (
                  <button
                    onClick={() => jadikanUtama(a)}
                    disabled={busyId === a.id}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-stone-warm text-ink-2 text-[11px] font-extrabold uppercase tracking-wide hover:border-brand hover:text-brand transition-all active:scale-95 disabled:opacity-50"
                  >
                    <Star className="h-3 w-3" /> Jadikan Utama
                  </button>
                )}
                <button
                  onClick={() => bukaUbah(a)}
                  disabled={busyId === a.id}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-stone-warm text-ink-2 text-[11px] font-extrabold uppercase tracking-wide hover:border-brand hover:text-brand transition-all active:scale-95 disabled:opacity-50"
                >
                  <Pencil className="h-3 w-3" /> Ubah
                </button>
                <button
                  onClick={() => hapus(a)}
                  disabled={busyId === a.id}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-stone-warm text-ink-3 text-[11px] font-extrabold uppercase tracking-wide hover:border-danger hover:text-danger transition-all active:scale-95 disabled:opacity-50"
                >
                  <Trash2 className="h-3 w-3" /> Hapus
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Sengaja tanpa AnimatePresence/animasi keluar. Node yang gagal dilepas
          menyisakan overlay tak terlihat (opacity 0, pointer-events auto) yang
          menutupi seluruh dashboard dan memakan setiap klik. */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-ink/40 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => !saving && setModalOpen(false)}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-stone-warm overflow-hidden"
          >
              <div className="flex items-center justify-between p-6 border-b border-stone-warm">
                <h4 className="font-heading font-extrabold text-ink">
                  {editing ? 'Ubah Rekening Bank' : 'Tambah Rekening Bank'}
                </h4>
                <button
                  onClick={() => !saving && setModalOpen(false)}
                  className="p-2 rounded-xl hover:bg-surface transition-colors"
                >
                  <X className="h-4 w-4 text-ink-3" />
                </button>
              </div>

              <div className="p-6 space-y-4">
                <div>
                  <label className="text-[11px] font-extrabold text-ink-3 uppercase tracking-wide">Nama Bank</label>
                  <input
                    value={form.bank_name}
                    onChange={(e) => setForm({ ...form, bank_name: e.target.value })}
                    placeholder="Contoh: Bank BCA"
                    className="w-full mt-2 px-4 py-3 rounded-2xl border border-stone-warm text-sm font-medium text-ink focus:border-brand focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-extrabold text-ink-3 uppercase tracking-wide">Nomor Rekening</label>
                  <input
                    value={form.account_number}
                    onChange={(e) => setForm({ ...form, account_number: e.target.value.replace(/[^0-9]/g, '') })}
                    inputMode="numeric"
                    placeholder="Contoh: 1234567890"
                    className="w-full mt-2 px-4 py-3 rounded-2xl border border-stone-warm text-sm font-mono font-bold text-ink focus:border-brand focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-extrabold text-ink-3 uppercase tracking-wide">Nama Pemilik Rekening</label>
                  <input
                    value={form.account_holder_name}
                    onChange={(e) => setForm({ ...form, account_holder_name: e.target.value })}
                    placeholder="Sesuai buku tabungan"
                    className="w-full mt-2 px-4 py-3 rounded-2xl border border-stone-warm text-sm font-medium text-ink focus:border-brand focus:outline-none"
                  />
                </div>
                <p className="text-xs text-ink-4 leading-relaxed">
                  Pastikan data sesuai buku tabungan. Rekening utama digunakan sebagai tujuan pencairan dana hasil transaksi.
                </p>
              </div>

              <div className="flex gap-3 p-6 border-t border-stone-warm">
                <button
                  onClick={() => setModalOpen(false)}
                  disabled={saving}
                  className="flex-1 py-3.5 rounded-2xl border border-stone-warm text-ink-2 font-extrabold text-xs uppercase tracking-wide hover:bg-surface transition-all active:scale-95 disabled:opacity-50"
                >
                  Batal
                </button>
                <button
                  onClick={simpan}
                  disabled={saving}
                  className="flex-1 py-3.5 rounded-2xl bg-brand text-white font-extrabold text-xs uppercase tracking-wide hover:bg-brand-dark transition-all active:scale-95 disabled:opacity-60"
                >
                  {saving ? 'Menyimpan...' : 'Simpan'}
                </button>
              </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
