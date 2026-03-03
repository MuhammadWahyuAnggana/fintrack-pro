import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  ArrowUpCircle, 
  ArrowDownCircle, 
  Users, 
  Wallet, 
  History, 
  Plus, 
  Trash2, 
  Settings,
  TrendingUp,
  TrendingDown,
  DollarSign,
  PieChart,
  ChevronRight,
  LogOut
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Transaction, Member, Withdrawal, Summary } from './types';

// --- Components ---

const StatCard = ({ title, value, icon: Icon, color, subtitle }: any) => (
  <div className="glass-card p-6 rounded-2xl flex flex-col gap-2">
    <div className="flex justify-between items-start">
      <div className={`p-2 rounded-xl ${color} bg-opacity-10`}>
        <Icon className={`w-6 h-6 ${color.replace('bg-', 'text-')}`} />
      </div>
      <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">{title}</span>
    </div>
    <div className="mt-4">
      <h3 className="text-2xl font-bold text-slate-800">
        {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(value)}
      </h3>
      {subtitle && <p className="text-xs text-slate-500 mt-1">{subtitle}</p>}
    </div>
  </div>
);

const TransactionForm = ({ onAdd, type }: { onAdd: () => void, type: 'income' | 'expense' }) => {
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || !description) return;
    setLoading(true);
    await fetch('/api/transactions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type, amount: parseFloat(amount), description })
    });
    setAmount('');
    setDescription('');
    setLoading(false);
    onAdd();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Jumlah</label>
        <input 
          type="number" 
          value={amount} 
          onChange={(e) => setAmount(e.target.value)}
          className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
          placeholder="0"
        />
      </div>
      <div>
        <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Keterangan</label>
        <input 
          type="text" 
          value={description} 
          onChange={(e) => setDescription(e.target.value)}
          className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
          placeholder="Contoh: Penjualan Produk A"
        />
      </div>
      <button 
        disabled={loading}
        className={`w-full py-3 rounded-xl font-bold text-white transition-all flex items-center justify-center gap-2 ${
          type === 'income' ? 'bg-emerald-500 hover:bg-emerald-600' : 'bg-rose-500 hover:bg-rose-600'
        }`}
      >
        <Plus className="w-5 h-5" />
        Tambah {type === 'income' ? 'Pemasukan' : 'Pengeluaran'}
      </button>
    </form>
  );
};

const MemberForm = ({ onAdd }: { onAdd: () => void }) => {
  const [name, setName] = useState('');
  const [rate, setRate] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !rate) return;
    await fetch('/api/members', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, commission_rate: parseFloat(rate) })
    });
    setName('');
    setRate('');
    onAdd();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Nama Anggota</label>
          <input 
            type="text" 
            value={name} 
            onChange={(e) => setName(e.target.value)}
            className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Komisi (%)</label>
          <input 
            type="number" 
            value={rate} 
            onChange={(e) => setRate(e.target.value)}
            className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
          />
        </div>
      </div>
      <button className="w-full py-3 bg-indigo-500 hover:bg-indigo-600 rounded-xl font-bold text-white transition-all">
        Tambah Anggota
      </button>
    </form>
  );
};

const WithdrawalForm = ({ members, onAdd }: { members: Member[], onAdd: () => void }) => {
  const [memberId, setMemberId] = useState('');
  const [amount, setAmount] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!memberId || !amount) return;
    await fetch('/api/withdrawals', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ member_id: parseInt(memberId), amount: parseFloat(amount) })
    });
    setMemberId('');
    setAmount('');
    onAdd();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Pilih Anggota</label>
        <select 
          value={memberId} 
          onChange={(e) => setMemberId(e.target.value)}
          className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
        >
          <option value="">Pilih Anggota</option>
          {members.map(m => (
            <option key={m.id} value={m.id}>{m.name} (Sisa: {new Intl.NumberFormat('id-ID').format(m.balance)})</option>
          ))}
        </select>
      </div>
      <div>
        <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Jumlah Pencairan</label>
        <input 
          type="number" 
          value={amount} 
          onChange={(e) => setAmount(e.target.value)}
          className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
        />
      </div>
      <button className="w-full py-3 bg-amber-500 hover:bg-amber-600 rounded-xl font-bold text-white transition-all">
        Proses Pencairan
      </button>
    </form>
  );
};

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [summary, setSummary] = useState<Summary | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [withdrawals, setWithdrawals] = useState<Withdrawal[]>([]);
  const [showCapitalModal, setShowCapitalModal] = useState(false);
  const [newCapital, setNewCapital] = useState('');

  const fetchData = async () => {
    const [sRes, tRes, mRes, wRes] = await Promise.all([
      fetch('/api/summary'),
      fetch('/api/transactions'),
      fetch('/api/members'),
      fetch('/api/withdrawals')
    ]);
    setSummary(await sRes.json());
    setTransactions(await tRes.json());
    setMembers(await mRes.json());
    setWithdrawals(await wRes.json());
  };

  useEffect(() => {
    fetchData();
  }, []);

  const updateCapital = async () => {
    await fetch('/api/settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ initialCapital: parseFloat(newCapital) })
    });
    setShowCapitalModal(false);
    fetchData();
  };

  const deleteTransaction = async (id: number) => {
    if (!confirm('Hapus transaksi ini?')) return;
    await fetch(`/api/transactions/${id}`, { method: 'DELETE' });
    fetchData();
  };

  const deleteMember = async (id: number) => {
    if (!confirm('Hapus anggota ini? Semua data pencairan terkait akan hilang.')) return;
    await fetch(`/api/members/${id}`, { method: 'DELETE' });
    fetchData();
  };

  const netProfit = summary ? summary.totalIncome - summary.totalExpense : 0;
  const roi = summary ? (netProfit / summary.initialCapital) * 100 : 0;
  const balance = summary ? summary.initialCapital + netProfit - summary.totalWithdrawals : 0;

  return (
    <div className="min-h-screen flex bg-slate-50">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-slate-200 flex flex-col">
        <div className="p-8">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-bold text-xl">F</div>
            <h1 className="font-bold text-xl tracking-tight">FinTrack Pro</h1>
          </div>
          
          <nav className="space-y-2">
            {[
              { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
              { id: 'transactions', label: 'Transaksi', icon: History },
              { id: 'members', label: 'Anggota', icon: Users },
              { id: 'withdrawals', label: 'Pencairan', icon: Wallet },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                  activeTab === item.id 
                    ? 'bg-indigo-50 text-indigo-600 font-semibold shadow-sm' 
                    : 'text-slate-500 hover:bg-slate-50 hover:text-slate-700'
                }`}
              >
                <item.icon className="w-5 h-5" />
                {item.label}
              </button>
            ))}
          </nav>
        </div>
        
        <div className="mt-auto p-8 border-t border-slate-100">
          <button 
            onClick={() => setShowCapitalModal(true)}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-slate-500 hover:bg-slate-50 transition-all"
          >
            <Settings className="w-5 h-5" />
            Pengaturan Modal
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-10 overflow-y-auto">
        <header className="flex justify-between items-center mb-10">
          <div>
            <h2 className="text-3xl font-bold text-slate-800 capitalize">{activeTab}</h2>
            <p className="text-slate-500">Kelola keuangan internal Anda dengan mudah.</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest">Saldo Saat Ini</p>
              <p className="text-xl font-bold text-indigo-600">
                {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(balance)}
              </p>
            </div>
          </div>
        </header>

        <AnimatePresence mode="wait">
          {activeTab === 'dashboard' && (
            <motion.div 
              key="dashboard"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-8"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard 
                  title="Modal Awal" 
                  value={summary?.initialCapital || 0} 
                  icon={Wallet} 
                  color="bg-indigo-500" 
                />
                <StatCard 
                  title="Total Pemasukan" 
                  value={summary?.totalIncome || 0} 
                  icon={TrendingUp} 
                  color="bg-emerald-500" 
                />
                <StatCard 
                  title="Total Pengeluaran" 
                  value={summary?.totalExpense || 0} 
                  icon={TrendingDown} 
                  color="bg-rose-500" 
                />
                <StatCard 
                  title="Laba Bersih" 
                  value={netProfit} 
                  icon={PieChart} 
                  color="bg-amber-500"
                  subtitle={`ROI: ${roi.toFixed(1)}%`}
                />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 glass-card rounded-3xl p-8">
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="text-xl font-bold">Transaksi Terakhir</h3>
                    <button onClick={() => setActiveTab('transactions')} className="text-indigo-600 text-sm font-semibold hover:underline">Lihat Semua</button>
                  </div>
                  <div className="space-y-4">
                    {transactions.slice(0, 5).map((t) => (
                      <div key={t.id} className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 hover:bg-slate-100 transition-all group">
                        <div className="flex items-center gap-4">
                          <div className={`p-2 rounded-xl ${t.type === 'income' ? 'bg-emerald-100 text-emerald-600' : 'bg-rose-100 text-rose-600'}`}>
                            {t.type === 'income' ? <ArrowUpCircle className="w-5 h-5" /> : <ArrowDownCircle className="w-5 h-5" />}
                          </div>
                          <div>
                            <p className="font-semibold text-slate-800">{t.description}</p>
                            <p className="text-xs text-slate-400">{new Date(t.date).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                          </div>
                        </div>
                        <p className={`font-bold ${t.type === 'income' ? 'text-emerald-600' : 'text-rose-600'}`}>
                          {t.type === 'income' ? '+' : '-'} {new Intl.NumberFormat('id-ID').format(t.amount)}
                        </p>
                      </div>
                    ))}
                    {transactions.length === 0 && <p className="text-center text-slate-400 py-10">Belum ada transaksi.</p>}
                  </div>
                </div>

                <div className="space-y-8">
                  <div className="glass-card rounded-3xl p-8">
                    <h3 className="text-xl font-bold mb-6">Input Cepat</h3>
                    <div className="space-y-6">
                      <div>
                        <h4 className="text-xs font-bold text-slate-400 uppercase mb-4">Pemasukan</h4>
                        <TransactionForm type="income" onAdd={fetchData} />
                      </div>
                      <div className="pt-6 border-t border-slate-100">
                        <h4 className="text-xs font-bold text-slate-400 uppercase mb-4">Pengeluaran</h4>
                        <TransactionForm type="expense" onAdd={fetchData} />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'transactions' && (
            <motion.div 
              key="transactions"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="glass-card rounded-3xl p-8"
            >
              <div className="flex justify-between items-center mb-8">
                <h3 className="text-xl font-bold">Riwayat Transaksi Lengkap</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-100">
                      <th className="pb-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Tanggal</th>
                      <th className="pb-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Keterangan</th>
                      <th className="pb-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Tipe</th>
                      <th className="pb-4 text-xs font-bold text-slate-400 uppercase tracking-widest text-right">Jumlah</th>
                      <th className="pb-4 text-xs font-bold text-slate-400 uppercase tracking-widest text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {transactions.map((t) => (
                      <tr key={t.id} className="group hover:bg-slate-50 transition-all">
                        <td className="py-4 text-sm text-slate-600">{new Date(t.date).toLocaleDateString('id-ID')}</td>
                        <td className="py-4 font-medium text-slate-800">{t.description}</td>
                        <td className="py-4">
                          <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                            t.type === 'income' ? 'bg-emerald-100 text-emerald-600' : 'bg-rose-100 text-rose-600'
                          }`}>
                            {t.type === 'income' ? 'Pemasukan' : 'Pengeluaran'}
                          </span>
                        </td>
                        <td className={`py-4 font-bold text-right ${t.type === 'income' ? 'text-emerald-600' : 'text-rose-600'}`}>
                          {t.type === 'income' ? '+' : '-'} {new Intl.NumberFormat('id-ID').format(t.amount)}
                        </td>
                        <td className="py-4 text-right">
                          <button onClick={() => deleteTransaction(t.id)} className="p-2 text-slate-300 hover:text-rose-500 transition-all">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>
          )}

          {activeTab === 'members' && (
            <motion.div 
              key="members"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.05 }}
              className="grid grid-cols-1 lg:grid-cols-3 gap-8"
            >
              <div className="lg:col-span-2 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {members.map((m) => (
                    <div key={m.id} className="glass-card rounded-3xl p-6 relative overflow-hidden group">
                      <div className="absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-all">
                        <button onClick={() => deleteMember(m.id)} className="text-rose-500 hover:scale-110 transition-all">
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                      <div className="flex items-center gap-4 mb-6">
                        <div className="w-12 h-12 rounded-2xl bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold text-xl">
                          {m.name.charAt(0)}
                        </div>
                        <div>
                          <h4 className="font-bold text-lg">{m.name}</h4>
                          <p className="text-xs text-slate-400 font-medium uppercase tracking-wider">Komisi: {m.commission_rate}%</p>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="p-3 rounded-2xl bg-slate-50">
                          <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Total Komisi</p>
                          <p className="font-bold text-indigo-600">{new Intl.NumberFormat('id-ID').format(m.earned)}</p>
                        </div>
                        <div className="p-3 rounded-2xl bg-slate-50">
                          <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Sisa Saldo</p>
                          <p className="font-bold text-emerald-600">{new Intl.NumberFormat('id-ID').format(m.balance)}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                {members.length === 0 && <div className="glass-card rounded-3xl p-20 text-center text-slate-400">Belum ada anggota.</div>}
              </div>
              <div className="glass-card rounded-3xl p-8 h-fit">
                <h3 className="text-xl font-bold mb-6">Tambah Anggota Baru</h3>
                <MemberForm onAdd={fetchData} />
              </div>
            </motion.div>
          )}

          {activeTab === 'withdrawals' && (
            <motion.div 
              key="withdrawals"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="grid grid-cols-1 lg:grid-cols-3 gap-8"
            >
              <div className="lg:col-span-2 glass-card rounded-3xl p-8">
                <h3 className="text-xl font-bold mb-8">Riwayat Pencairan Komisi</h3>
                <div className="space-y-4">
                  {withdrawals.map((w) => (
                    <div key={w.id} className="flex items-center justify-between p-4 rounded-2xl bg-slate-50">
                      <div className="flex items-center gap-4">
                        <div className="p-2 rounded-xl bg-amber-100 text-amber-600">
                          <Wallet className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="font-semibold text-slate-800">{w.member_name}</p>
                          <p className="text-xs text-slate-400">{new Date(w.date).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                        </div>
                      </div>
                      <p className="font-bold text-amber-600">
                        - {new Intl.NumberFormat('id-ID').format(w.amount)}
                      </p>
                    </div>
                  ))}
                  {withdrawals.length === 0 && <p className="text-center text-slate-400 py-10">Belum ada riwayat pencairan.</p>}
                </div>
              </div>
              <div className="glass-card rounded-3xl p-8 h-fit">
                <h3 className="text-xl font-bold mb-6">Proses Pencairan Baru</h3>
                <WithdrawalForm members={members} onAdd={fetchData} />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Capital Modal */}
      {showCapitalModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-3xl p-8 w-full max-w-md shadow-2xl"
          >
            <h3 className="text-2xl font-bold mb-2">Pengaturan Modal Awal</h3>
            <p className="text-slate-500 mb-6">Atur modal awal bisnis Anda untuk menghitung ROI dan status balik modal.</p>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Jumlah Modal (IDR)</label>
                <input 
                  type="number" 
                  value={newCapital} 
                  onChange={(e) => setNewCapital(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                  placeholder={summary?.initialCapital.toString()}
                />
              </div>
              <div className="flex gap-3 pt-4">
                <button 
                  onClick={() => setShowCapitalModal(false)}
                  className="flex-1 py-3 rounded-xl font-bold text-slate-500 hover:bg-slate-50 transition-all"
                >
                  Batal
                </button>
                <button 
                  onClick={updateCapital}
                  className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-700 rounded-xl font-bold text-white shadow-lg shadow-indigo-200 transition-all"
                >
                  Simpan Modal
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
