import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../App';
import { verificationApi } from '../api/verification.api';

function FieldRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div className="text-xs font-semibold text-ink-4 uppercase tracking-wider">{label}</div>
      <div className="text-sm text-ink font-medium text-right break-words">{value}</div>
    </div>
  );
}

function StatusPill({ status }: { status: string }) {
  const s = String(status).toLowerCase();
  const styles: Record<string, string> = {
    pending: 'bg-accent-light text-accent-dark',
    approved: 'bg-success/10 text-success',
    rejected: 'bg-red-50 text-red-600',
    active: 'bg-brand-light text-brand',
    inactive: 'bg-surface-2 text-ink-3',
    completed: 'bg-surface-2 text-ink-2 border border-stone-warm',
  };

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold uppercase tracking-wide ${styles[s] || 'bg-surface-2 text-ink-3'}`}>
      {status}
    </span>
  );
}

export default function Profile() {
  const { user, updateProfile } = useApp();
  const [sellerVerification, setSellerVerification] = useState<any | null>(null);
  const [verifying, setVerifying] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [form, setForm] = useState({ name: '', username: '', phone: '', bio: '' });
  const [avatarFile, setAvatarFile] = useState<File | null>(null);

  const openEdit = () => {
    setForm({
      name: user?.name ?? '',
      username: user?.username ?? '',
      phone: (user as any)?.phone ?? '',
      bio: (user as any)?.bio ?? '',
    });
    setAvatarFile(null);
    setSaveError(null);
    setSaved(false);
    setEditing(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaveError(null);
    try {
      const fd = new FormData();
      fd.append('name', form.name);
      fd.append('username', form.username);
      fd.append('phone', form.phone ?? '');
      fd.append('bio', form.bio ?? '');
      if (avatarFile) fd.append('avatar', avatarFile);
      await updateProfile(fd);
      setEditing(false);
      setSaved(true);
    } catch (err: any) {
      const msg = err?.response?.data?.message;
      setSaveError(
        typeof msg === 'string'
          ? msg
          : msg
            ? Object.values(msg).flat().join(' ')
            : 'Gagal menyimpan perubahan profil.'
      );
    } finally {
      setSaving(false);
    }
  };

  useEffect(() => {
    let mounted = true;
    const loadSellerVerification = async () => {
      if (!user || user.role !== 'seller') return;
      setVerifying(true);
      setError(null);
      try {
        const res = await verificationApi.myStatus();
        if (!mounted) return;
        setSellerVerification(res);
      } catch (e) {
        if (!mounted) return;
        setError('Gagal memuat status verifikasi.');
      } finally {
        if (!mounted) return;
        setVerifying(false);
      }
    };
    loadSellerVerification();
    return () => {
      mounted = false;
    };
  }, [user]);

  const avatar = user?.avatar ? user.avatar : '';

  const profileHeader = useMemo(() => {
    if (!user) return null;
    const primary = user.role === 'seller' ? 'Panel Seller' : 'Panel Buyer';
    return primary;
  }, [user]);

  return (
    <div className="bg-surface min-h-screen">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <header className="mb-8">
          <p className="eyebrow mb-1">{profileHeader || 'Profil'}</p>
          <h1 className="text-headline text-ink">{user?.name}</h1>
          <p className="text-sm text-ink-3 mt-1.5">
            @{user?.username} • {user?.role}
          </p>
        </header>

        <div className="card p-6 mb-6">
          <div className="flex items-start gap-5">
            <div className="relative">
              <div className="w-20 h-20 rounded-2xl bg-brand-light border border-stone-warm overflow-hidden">
                {avatar ? (
                  <img
                    src={avatar}
                    alt=""
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = 'none';
                    }}
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-ink-3 font-bold">
                    {user?.name?.charAt(0)?.toUpperCase()}
                  </div>
                )}
              </div>
            </div>

            <div className="flex-1">
              {editing ? (
                <form onSubmit={handleSave} className="space-y-4">
                  <div>
                    <label htmlFor="p-name" className="text-xs font-semibold text-ink-4 uppercase tracking-wider">Nama</label>
                    <input
                      id="p-name" type="text" required maxLength={255}
                      className="input-field mt-1"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                    />
                  </div>
                  <div>
                    <label htmlFor="p-username" className="text-xs font-semibold text-ink-4 uppercase tracking-wider">Username</label>
                    <input
                      id="p-username" type="text" required maxLength={255}
                      className="input-field mt-1"
                      value={form.username}
                      onChange={(e) => setForm({ ...form, username: e.target.value })}
                    />
                  </div>
                  <div>
                    <label htmlFor="p-phone" className="text-xs font-semibold text-ink-4 uppercase tracking-wider">Nomor Telepon</label>
                    <input
                      id="p-phone" type="text" maxLength={20}
                      className="input-field mt-1"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    />
                  </div>
                  <div>
                    <label htmlFor="p-bio" className="text-xs font-semibold text-ink-4 uppercase tracking-wider">Bio</label>
                    <textarea
                      id="p-bio" rows={3} maxLength={500}
                      className="input-field mt-1"
                      value={form.bio}
                      onChange={(e) => setForm({ ...form, bio: e.target.value })}
                    />
                  </div>
                  <div>
                    <label htmlFor="p-avatar" className="text-xs font-semibold text-ink-4 uppercase tracking-wider">Foto Profil</label>
                    <input
                      id="p-avatar" type="file" accept="image/png,image/jpeg,image/webp"
                      className="mt-1 block w-full text-sm text-ink-3"
                      onChange={(e) => setAvatarFile(e.target.files?.[0] ?? null)}
                    />
                  </div>

                  {saveError && (
                    <p className="text-sm text-red-600" role="alert">{saveError}</p>
                  )}

                  <div className="flex flex-wrap gap-3">
                    <button type="submit" className="btn-primary" disabled={saving}>
                      {saving ? 'Menyimpan...' : 'Simpan Perubahan'}
                    </button>
                    <button type="button" className="btn-secondary" onClick={() => setEditing(false)} disabled={saving}>
                      Batal
                    </button>
                  </div>
                </form>
              ) : (
                <>
                  <div className="space-y-3">
                    <FieldRow label="Nama" value={user?.name ?? '-'} />
                    <FieldRow label="Username" value={`@${user?.username ?? '-'}`} />
                    <FieldRow label="Email" value={user?.email ?? '-'} />
                    <FieldRow label="Nomor Telepon" value={(user as any)?.phone || '-'} />
                    <FieldRow label="Bio" value={(user as any)?.bio || '-'} />
                    <FieldRow label="Role" value={<span className="font-semibold">{user?.role}</span>} />
                  </div>

                  {saved && (
                    <p className="mt-4 text-sm text-success">Profil berhasil diperbarui.</p>
                  )}

                  <div className="mt-6 flex flex-wrap gap-3">
                    <button type="button" className="btn-primary" onClick={openEdit}>
                      Edit Profil
                    </button>
                    <Link to={`/${user?.role}/dashboard`} className="btn-secondary">
                      Kembali ke Dashboard
                    </Link>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {user?.role === 'seller' && (
          <div className="card p-6">
            <div className="flex items-center justify-between gap-4 mb-4">
              <h2 className="text-lg font-heading font-bold text-ink">Status Seller</h2>
              {verifying ? <span className="text-sm text-ink-3">Memuat...</span> : null}
            </div>

            {error ? (
              <div className="text-sm text-red-600 mb-4">{error}</div>
            ) : null}

            {sellerVerification ? (
              <div className="space-y-4">
                <div className="flex items-center gap-3 flex-wrap">
                  <StatusPill status={sellerVerification.status} />
                  <span className="text-xs text-ink-3">
                    {sellerVerification.rejection_reason ? `Alasan: ${sellerVerification.rejection_reason}` : null}
                  </span>
                </div>

                <FieldRow label="Nama Verifikasi" value={sellerVerification.full_name || '-'} />
                <FieldRow label="NIK" value={sellerVerification.identity_number || '-'} />
                <FieldRow label="Nomor Telepon" value={sellerVerification.phone || '-'} />
                <FieldRow label="Bank" value={`${sellerVerification.bank_name || '-'} ${sellerVerification.bank_account_number ? `• ${sellerVerification.bank_account_number}` : ''}`} />
                <FieldRow label="Alamat" value={sellerVerification.address || '-'} />
                <FieldRow label="Portfolio" value={sellerVerification.portfolio_link || '-'} />
              </div>
            ) : (
              <div className="text-sm text-ink-3">
                {verifying ? 'Memuat...' : 'Belum ada pengajuan verifikasi seller.'}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

