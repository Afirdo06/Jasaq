import { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  Plus,
  Trash2,
  Pencil,
  X,
  AlertTriangle,
  LayoutGrid,
  RefreshCcw,
  Search,
} from 'lucide-react';
import { categoryApi } from '../../api/category.api';

type Category = {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  icon: string | null;
  status: 'active' | 'inactive';
};

export default function AdminCategoryManagement() {
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState<Category[]>([]);
  const [error, setError] = useState<string>('');

  const [search, setSearch] = useState('');
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return categories;
    return categories.filter((c) =>
      [c.name, c.slug, c.description].some((v) => (v ?? '').toLowerCase().includes(q)),
    );
  }, [categories, search]);

  const fetchAll = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await categoryApi.fetchAllAdmin();
      setCategories(data);
    } catch (e: any) {
      setError(e?.message || 'Gagal memuat kategori.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, []);

  // Form state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formMode, setFormMode] = useState<'create' | 'edit'>('create');
  const [selectedId, setSelectedId] = useState<number | null>(null);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [icon, setIcon] = useState('');
  const [status, setStatus] = useState<'active' | 'inactive'>('active');

  const resetForm = () => {
    setName('');
    setDescription('');
    setIcon('');
    setStatus('active');
    setSelectedId(null);
  };

  const openCreate = () => {
    setFormMode('create');
    resetForm();
    setIsFormOpen(true);
  };

  const openEdit = (c: Category) => {
    setFormMode('edit');
    setSelectedId(c.id);
    setName(c.name ?? '');
    setDescription(c.description ?? '');
    setIcon(c.icon ?? '');
    setStatus(c.status ?? 'active');
    setIsFormOpen(true);
  };

  const closeForm = () => {
    setIsFormOpen(false);
    resetForm();
  };

  const handleSubmit = async () => {
    if (!name.trim()) return alert('Nama kategori wajib diisi.');

    try {
      if (formMode === 'create') {
        await categoryApi.create({
          name: name.trim(),
          description: description.trim() ? description.trim() : undefined,
          icon: icon.trim() ? icon.trim() : undefined,
        });
      } else {
        if (!selectedId) throw new Error('ID kategori tidak ditemukan.');
        await categoryApi.update(selectedId, {
          name: name.trim(),
          description: description.trim() ? description.trim() : null,
          icon: icon.trim() ? icon.trim() : null,
          status,
        });
      }
      closeForm();
      fetchAll();
    } catch (e: any) {
      alert(e?.message || 'Gagal menyimpan kategori.');
    }
  };

  const handleInactivate = async (id: number) => {
    const ok = confirm('Nonaktifkan kategori ini? Jasa terkait tidak akan tampil di marketplace.');
    if (!ok) return;

    try {
      await categoryApi.setStatus(id, 'inactive');
      fetchAll();
    } catch (e: any) {
      alert(e?.message || 'Gagal menonaktifkan kategori.');
    }
  };

  const handleDelete = async (id: number) => {
    const ok = confirm('Hapus kategori ini secara permanen? (Jika masih punya jasa, operasi bisa ditolak oleh server)');
    if (!ok) return;

    try {
      await categoryApi.deleteAdmin(id);
      fetchAll();
    } catch (e: any) {
      alert(e?.message || 'Gagal menghapus kategori.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-heading font-extrabold text-ink mb-1">Kategori Jasa</h1>
          <p className="text-ink-3">Kelola kategori jasa: tambah, edit, nonaktifkan/hapus dari dashboard admin.</p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative w-full sm:w-[280px]">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-ink-4">
              <Search className="h-4 w-4" />
            </span>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari kategori..."
              className="w-full pl-10 pr-4 py-3 bg-white border border-stone-warm rounded-2xl text-xs font-medium focus:outline-none focus:border-brand focus:ring-1 focus:ring-brand transition-all"
            />
          </div>

          <button
            onClick={openCreate}
            className="px-4 py-3 bg-brand hover:bg-brand-dark text-white rounded-2xl font-extrabold text-xs uppercase tracking-wider shadow-lg shadow-brand/10 active:scale-95 transition-all flex items-center justify-center gap-2"
          >
            <Plus className="h-4 w-4" />
            Tambah Kategori
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-100 rounded-2xl text-red-700 text-sm font-bold flex items-center gap-2">
          <AlertTriangle className="h-4 w-4" />
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="w-10 h-10 border-4 border-brand/20 border-t-brand rounded-full animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-[2rem] border border-stone-warm py-16 text-center shadow-sm">
          <LayoutGrid className="h-12 w-12 text-ink-4 mx-auto mb-4" />
          <p className="text-ink-4 font-bold text-base">Tidak ada kategori ditemukan.</p>
        </div>
      ) : (
        <div className="bg-white rounded-[2rem] shadow-sm border border-stone-warm overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-stone-warm">
            <p className="text-xs font-extrabold text-ink-4 uppercase tracking-wide">
              Total: {filtered.length}
            </p>
            <button
              className="text-xs font-extrabold text-brand/80 hover:text-brand flex items-center gap-2"
              onClick={fetchAll}
            >
              <RefreshCcw className="h-4 w-4" />
              Refresh
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-surface border-b border-stone-warm">
                <tr>
                  <th className="px-6 py-4 text-[11px] font-extrabold text-ink-4 uppercase tracking-wide">Nama</th>
                  <th className="px-6 py-4 text-[11px] font-extrabold text-ink-4 uppercase tracking-wide">Slug</th>
                  <th className="px-6 py-4 text-[11px] font-extrabold text-ink-4 uppercase tracking-wide">Deskripsi</th>
                  <th className="px-6 py-4 text-[11px] font-extrabold text-ink-4 uppercase tracking-wide">Status</th>
                  <th className="px-6 py-4 text-[11px] font-extrabold text-ink-4 uppercase tracking-wide text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface text-sm">
                {filtered.map((c) => (
                  <tr key={c.id} className="hover:bg-surface/30 transition-colors">
                    <td className="px-6 py-5">
                      <div className="space-y-0.5">
                        <p className="font-extrabold text-ink">{c.name}</p>
                        {c.icon && <p className="text-xs text-ink-4 font-mono">icon: {c.icon}</p>}
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      <span className="font-mono text-xs text-ink-2">{c.slug}</span>
                    </td>
                    <td className="px-6 py-5">
                      <p className="text-xs text-ink-3 max-w-[320px] truncate">{c.description ?? '-'}</p>
                    </td>
                    <td className="px-6 py-5">
                      <span
                        className={`px-3 py-1.5 rounded-xl text-[11px] font-extrabold uppercase tracking-wider border ${
                          c.status === 'active'
                            ? 'bg-success/15 text-success border-success/30'
                            : 'bg-amber-100 text-amber-800 border-amber-200'
                        }`}
                      >
                        {c.status}
                      </span>
                    </td>
                    <td className="px-6 py-5 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          onClick={() => openEdit(c)}
                          className="p-2 bg-brand/10 text-brand rounded-xl hover:bg-brand hover:text-white transition-all"
                          title="Edit"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>

                        {c.status === 'active' && (
                          <button
                            onClick={() => handleInactivate(c.id)}
                            className="p-2 bg-amber-50 text-amber-700 rounded-xl hover:bg-amber-100 transition-all"
                            title="Nonaktifkan"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}

                        <button
                          onClick={() => handleDelete(c.id)}
                          className="p-2 bg-red-50 text-red-700 rounded-xl hover:bg-red-100 transition-all"
                          title="Hapus"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal form */}
        {isFormOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.98, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.98, opacity: 0 }}
              className="bg-white rounded-2xl w-full max-w-2xl shadow-[var(--shadow-strong)] overflow-hidden"
            >
              <div className="p-6 border-b border-stone-warm flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-brand/10 text-brand rounded-xl flex items-center justify-center">
                    <LayoutGrid className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-heading font-extrabold text-ink text-xl">
                      {formMode === 'create' ? 'Tambah Kategori' : 'Edit Kategori'}
                    </h3>
                    <p className="text-xs text-ink-4">
                      {formMode === 'create' ? 'Buat kategori baru untuk jasa' : 'Perbarui data kategori'}
                    </p>
                  </div>
                </div>
                <button
                  onClick={closeForm}
                  className="p-2 hover:bg-red-50 hover:text-red-500 rounded-xl transition-all"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="p-6 space-y-5">
                <div className="space-y-2">
                  <label className="text-xs font-extrabold text-ink-3 uppercase tracking-wide">Nama</label>
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-4 py-3 bg-white border border-stone-warm rounded-2xl outline-none focus:ring-1 focus:ring-brand focus:border-brand text-sm font-medium"
                    placeholder="Contoh: Desain Logo"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-extrabold text-ink-3 uppercase tracking-wide">Deskripsi</label>
                  <textarea
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full px-4 py-3 bg-white border border-stone-warm rounded-2xl outline-none focus:ring-1 focus:ring-brand focus:border-brand text-sm font-medium"
                    placeholder="Deskripsi singkat kategori..."
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-extrabold text-ink-3 uppercase tracking-wide">Icon (opsional)</label>
                  <input
                    value={icon}
                    onChange={(e) => setIcon(e.target.value)}
                    className="w-full px-4 py-3 bg-white border border-stone-warm rounded-2xl outline-none focus:ring-1 focus:ring-brand focus:border-brand text-sm font-medium"
                    placeholder="Contoh: fa-solid fa-pen-nib"
                  />
                </div>

                {formMode === 'edit' && (
                  <div className="space-y-2">
                    <label className="text-xs font-extrabold text-ink-3 uppercase tracking-wide">Status</label>
                    <select
                      value={status}
                      onChange={(e) => setStatus(e.target.value as any)}
                      className="w-full px-4 py-3 bg-white border border-stone-warm rounded-2xl outline-none focus:ring-1 focus:ring-brand focus:border-brand text-sm font-medium"
                    >
                      <option value="active">active</option>
                      <option value="inactive">inactive</option>
                    </select>
                    <p className="text-[11px] text-ink-4">
                      Nonaktif akan menyembunyikan kategori dari marketplace.
                    </p>
                  </div>
                )}
              </div>

              <div className="p-6 border-t border-stone-warm flex gap-3">
                <button
                  onClick={closeForm}
                  className="flex-1 py-3 bg-white border border-stone-warm rounded-2xl font-extrabold text-ink-3 hover:bg-surface transition-all"
                >
                  Batal
                </button>
                <button
                  onClick={handleSubmit}
                  className="flex-[2] py-3 bg-brand text-white rounded-2xl font-extrabold shadow-lg shadow-brand/20 hover:bg-brand-dark transition-all flex items-center justify-center gap-2"
                >
                  {formMode === 'create' ? 'Simpan' : 'Update'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
    </div>
  );
}

