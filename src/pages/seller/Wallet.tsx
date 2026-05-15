import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Wallet as WalletIcon, ArrowUpRight, ArrowDownLeft, Clock, CheckCircle2, AlertCircle, TrendingUp, Sliders } from 'lucide-react';
import { useApp } from '../../App';
import { clsx } from 'clsx';

export default function Wallet() {
  const { user } = useApp();
  const [balance, setBalance] = useState(8500000);
  const [isWithdrawModalOpen, setIsWithdrawModalOpen] = useState(false);
  const [withdrawAmount, setWithdrawAmount] = useState('');
  
  // Mock transactions
  const [transactions, setTransactions] = useState([
    { id: 'TX-12345', type: 'income', amount: 500000, description: 'Pembayaran Project Logo', status: 'completed', date: '2024-05-14T10:00:00Z' },
    { id: 'TX-12344', type: 'withdrawal', amount: 1000000, description: 'Penarikan Dana ke BCA', status: 'pending', date: '2024-05-13T15:30:00Z' },
    { id: 'TX-12343', type: 'income', amount: 1500000, description: 'Pembayaran Landing Page', status: 'completed', date: '2024-05-12T09:15:00Z' },
    { id: 'TX-12342', type: 'income', amount: 250000, description: 'Tips Client', status: 'completed', date: '2024-05-11T19:00:00Z' },
  ]);

  const handleWithdraw = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = Number(withdrawAmount);
    
    if (amount > balance) {
      alert('Saldo tidak mencukupi!');
      return;
    }

    if (amount < 50000) {
      alert('Minimal penarikan adalah Rp 50.000');
      return;
    }

    // Process withdrawal
    setBalance(prev => prev - amount);
    const newTx = {
      id: `TX-${Math.floor(Math.random() * 100000)}`,
      type: 'withdrawal',
      amount: amount,
      description: 'Penarikan Dana Baru',
      status: 'pending',
      date: new Date().toISOString(),
    };
    setTransactions([newTx, ...transactions]);
    setIsWithdrawModalOpen(false);
    setWithdrawAmount('');
    alert('Permintaan penarikan dana berhasil diajukan!');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <header className="mb-10">
        <h1 className="text-3xl font-heading font-black text-slate-900 mb-2">Dompet & Saldo 💳</h1>
        <p className="text-slate-500">Kelola pendapatan dan penarikan dana hasil jasamu.</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Balance Card */}
        <div className="bg-brand rounded-[2.5rem] p-10 text-white relative overflow-hidden shadow-2xl shadow-brand/20">
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-2xl"></div>
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-8">
              <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
                <WalletIcon className="h-5 w-5" />
              </div>
              <span className="text-xs font-black uppercase tracking-widest opacity-80">Saldo Tersedia</span>
            </div>
            <h2 className="text-4xl font-heading font-black mb-8 tracking-tighter">
              Rp {balance.toLocaleString('id-ID')}
            </h2>
            <button 
              onClick={() => setIsWithdrawModalOpen(true)}
              className="w-full py-4 bg-white text-brand rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-slate-50 transition-all shadow-lg active:scale-95"
            >
              Tarik Saldo
            </button>
          </div>
        </div>

        {/* Stats Summary */}
        <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm flex items-center gap-6">
            <div className="w-14 h-14 bg-emerald-50 text-emerald-500 rounded-2xl flex items-center justify-center">
              <TrendingUp className="h-6 w-6" />
            </div>
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Pendapatan Bersih</p>
              <p className="text-2xl font-black text-slate-900">Rp 12.450.000</p>
            </div>
          </div>
          <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm flex items-center gap-6">
            <div className="w-14 h-14 bg-blue-50 text-blue-500 rounded-2xl flex items-center justify-center">
              <Clock className="h-6 w-6" />
            </div>
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Dana Tertahan (Escrow)</p>
              <p className="text-2xl font-black text-slate-900">Rp 1.200.000</p>
            </div>
          </div>
        </div>
      </div>

      {/* Transaction History */}
      <div className="mt-12 bg-white rounded-[2.5rem] shadow-sm border border-slate-100 overflow-hidden">
        <div className="px-10 py-8 border-b border-slate-50 flex items-center justify-between">
          <h3 className="text-xl font-heading font-black text-slate-900 tracking-tight">Riwayat Transaksi</h3>
          <button className="p-3 bg-slate-50 rounded-xl text-slate-400 hover:text-brand transition-all">
            <Sliders className="h-5 w-5" />
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50/50 text-[10px] font-black text-slate-400 uppercase tracking-widest">
              <tr>
                <th className="px-10 py-5">Tipe</th>
                <th className="px-10 py-5">Deskripsi</th>
                <th className="px-10 py-5">Jumlah</th>
                <th className="px-10 py-5">Tanggal</th>
                <th className="px-10 py-5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {transactions.map(tx => (
                <tr key={tx.id} className="text-sm font-medium hover:bg-slate-50/30 transition-colors">
                  <td className="px-10 py-6">
                    <div className={clsx(
                      "w-10 h-10 rounded-xl flex items-center justify-center",
                      tx.type === 'income' ? "bg-emerald-50 text-emerald-500" : "bg-red-50 text-red-500"
                    )}>
                      {tx.type === 'income' ? <ArrowDownLeft className="h-5 w-5" /> : <ArrowUpRight className="h-5 w-5" />}
                    </div>
                  </td>
                  <td className="px-10 py-6">
                    <p className="text-slate-900 font-bold mb-0.5">{tx.description}</p>
                    <p className="text-[10px] text-slate-400 font-mono tracking-tighter uppercase">{tx.id}</p>
                  </td>
                  <td className={clsx(
                    "px-10 py-6 font-black",
                    tx.type === 'income' ? "text-emerald-500" : "text-red-500"
                  )}>
                    {tx.type === 'income' ? '+' : '-'} Rp {tx.amount.toLocaleString('id-ID')}
                  </td>
                  <td className="px-10 py-6 text-slate-500 font-bold">
                    {new Date(tx.date).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })}
                  </td>
                  <td className="px-10 py-6">
                    <span className={clsx(
                      "px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest",
                      tx.status === 'completed' ? "bg-emerald-50 text-emerald-600" : "bg-amber-50 text-amber-600"
                    )}>
                      {tx.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Withdraw Modal */}
      {isWithdrawModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md">
          <motion.div 
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-[2.5rem] w-full max-w-lg p-10 shadow-2xl relative"
          >
            <h3 className="text-2xl font-heading font-black text-slate-900 mb-2">Tarik Dana ke Bank 🏦</h3>
            <p className="text-sm text-slate-500 mb-8 font-medium">Dana akan dikirim ke rekening terdaftar dalam 1-3 hari kerja.</p>
            
            <form onSubmit={handleWithdraw} className="space-y-6">
              <div className="space-y-3">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Nominal Penarikan</label>
                <div className="relative">
                  <span className="absolute left-6 top-1/2 -translate-y-1/2 font-black text-slate-400 text-lg">Rp</span>
                  <input 
                    type="number" 
                    value={withdrawAmount}
                    onChange={(e) => setWithdrawAmount(e.target.value)}
                    placeholder="Minimal 50.000"
                    className="w-full pl-16 pr-6 py-5 bg-slate-50 rounded-2xl border-none focus:ring-4 focus:ring-brand/10 text-xl font-black transition-all"
                    required
                  />
                </div>
                <div className="flex justify-between px-2">
                  <p className="text-[10px] font-bold text-slate-400 italic">Saldo: Rp {balance.toLocaleString('id-ID')}</p>
                </div>
              </div>

              <div className="p-6 bg-amber-50 rounded-2xl border border-amber-100 flex gap-4">
                <AlertCircle className="h-5 w-5 text-amber-500 shrink-0" />
                <p className="text-[11px] font-bold text-amber-700 leading-relaxed uppercase tracking-wider">
                  Pastikan nama akun bank Anda sesuai dengan nama profil JASAQ untuk menghindari penundaan.
                </p>
              </div>

              <div className="flex gap-4 pt-4">
                <button 
                  type="button"
                  onClick={() => setIsWithdrawModalOpen(false)}
                  className="flex-1 py-4 bg-slate-50 text-slate-500 rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-slate-100 transition-all"
                >
                  Batal
                </button>
                <button 
                  type="submit"
                  className="flex-1 py-4 bg-brand text-white rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-brand-dark transition-all shadow-lg active:scale-95"
                >
                  Ajukan Sekarang
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}
