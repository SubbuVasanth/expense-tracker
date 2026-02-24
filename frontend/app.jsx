const { useState, useEffect, useMemo } = React;
const {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
    PieChart, Pie, Cell, AreaChart, Area
} = window.Recharts;

const API_URL = 'http://127.0.0.1:5000/api';
const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6', '#0ea5e9'];

// Utilities
const formatCurrency = (value) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value || 0);

// Icons
const IconWallet = () => <svg className="w-6 h-6 text-brand-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" /></svg>;
const IconTrendingUp = () => <svg className="w-6 h-6 text-success" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>;
const IconTrendingDown = () => <svg className="w-6 h-6 text-danger" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 17h8m0 0v-8m0 8l-8-8-4 4-6-6" /></svg>;
const IconPlus = () => <svg className="w-5 h-5 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>;
const IconTrash = () => <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>;

const StatCard = ({ title, value, icon, delay }) => (
    <div className={`glass-panel p-6 flex items-center justify-between animate-fade-in ${delay} hover:scale-[1.02] transition-transform duration-300`}>
        <div>
            <p className="text-slate-400 text-sm font-medium mb-1">{title}</p>
            <h3 className="text-2xl font-bold text-white tracking-tight">{formatCurrency(value)}</h3>
        </div>
        <div className="p-3 bg-slate-800/50 rounded-lg border border-slate-700/50">
            {icon}
        </div>
    </div>
);

const TransactionForm = ({ onAdd }) => {
    const [formData, setFormData] = useState({ type: 'expense', amount: '', category: 'Food', description: '' });
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formData.amount || isNaN(formData.amount)) return;

        setLoading(true);
        try {
            await onAdd(formData);
            setFormData({ ...formData, amount: '', description: '' });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="glass-panel p-6 animate-fade-in delay-200 h-full flex flex-col justify-center">
            <h3 className="text-xl font-semibold mb-6 text-white flex items-center">
                <IconPlus /> Add Transaction
            </h3>
            <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-xs font-medium text-slate-400 mb-1">Type</label>
                        <select
                            value={formData.type}
                            onChange={(e) => setFormData({ ...formData, type: e.target.value, category: e.target.value === 'expense' ? 'Food' : 'Salary' })}
                            className="w-full px-4 py-2.5 rounded-lg text-sm transition-all"
                        >
                            <option value="expense">Expense</option>
                            <option value="income">Income</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-xs font-medium text-slate-400 mb-1">Amount</label>
                        <input
                            type="number" step="0.01" required
                            value={formData.amount}
                            onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                            className="w-full px-4 py-2.5 rounded-lg text-sm transition-all"
                            placeholder="0.00"
                        />
                    </div>
                </div>

                <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1">Category</label>
                    <select
                        value={formData.category}
                        onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-lg text-sm transition-all"
                    >
                        {formData.type === 'expense' ? (
                            <>
                                <option value="Food">Food & Dining</option>
                                <option value="Transport">Transportation</option>
                                <option value="Housing">Housing</option>
                                <option value="Utilities">Utilities</option>
                                <option value="Entertainment">Entertainment</option>
                                <option value="Shopping">Shopping</option>
                                <option value="Other">Other</option>
                            </>
                        ) : (
                            <>
                                <option value="Salary">Salary</option>
                                <option value="Investment">Investment</option>
                                <option value="Gift">Gift</option>
                                <option value="Other">Other</option>
                            </>
                        )}
                    </select>
                </div>

                <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1">Description (Optional)</label>
                    <input
                        type="text"
                        value={formData.description}
                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-lg text-sm transition-all"
                        placeholder="What was this for?"
                    />
                </div>

                <button
                    type="submit"
                    disabled={loading}
                    className="w-full mt-4 bg-brand-600 hover:bg-brand-500 text-white font-medium py-3 rounded-lg transition-all duration-300 flex items-center justify-center hover:shadow-[0_0_15px_rgba(99,102,241,0.5)] disabled:opacity-70"
                >
                    {loading ? 'Adding...' : 'Save Transaction'}
                </button>
            </form>
        </div>
    );
};

const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
        return (
            <div className="glass-panel p-3 border-none !bg-slate-800/90 shadow-xl">
                <p className="text-slate-300 text-xs mb-1">{label}</p>
                {payload.map((entry, index) => (
                    <p key={index} className="text-sm font-semibold" style={{ color: entry.color || entry.fill }}>
                        {entry.name}: {formatCurrency(entry.value)}
                    </p>
                ))}
            </div>
        );
    }
    return null;
};

const App = () => {
    const [transactions, setTransactions] = useState([]);
    const [summary, setSummary] = useState({ totalIncome: 0, totalExpense: 0, balance: 0, categoryData: [], monthlyData: [] });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchData = async () => {
        try {
            setError(null);
            const [txRes, sumRes] = await Promise.all([
                fetch(`${API_URL}/transactions`),
                fetch(`${API_URL}/summary`)
            ]);

            if (!txRes.ok || !sumRes.ok) throw new Error('API Error');

            const txData = await txRes.json();
            const sumData = await sumRes.json();

            setTransactions(txData);
            setSummary(sumData);
        } catch (err) {
            console.error("Fetch error:", err);
            setError("Could not connect to backend Python server. Showing demo data.");
            // Demo data fallback
            setSummary({
                totalIncome: 8500, totalExpense: 3240, balance: 5260,
                categoryData: [{ name: 'Housing', value: 1500 }, { name: 'Food', value: 800 }, { name: 'Transport', value: 340 }, { name: 'Entertainment', value: 600 }],
                monthlyData: [
                    { date: 'Oct 1', income: 4000, expense: 2800 },
                    { date: 'Nov 1', income: 4200, expense: 3100 },
                    { date: 'Dec 1', income: 8500, expense: 3240 }
                ]
            });
            setTransactions([
                { id: 1, type: 'income', amount: 4300, category: 'Salary', date: new Date().toISOString(), description: 'Monthly Salary' },
                { id: 2, type: 'expense', amount: 120, category: 'Food', date: new Date(Date.now() - 86400000).toISOString(), description: 'Groceries' },
                { id: 3, type: 'expense', amount: 65, category: 'Entertainment', date: new Date(Date.now() - 172800000).toISOString(), description: 'Movie night' }
            ]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleAdd = async (data) => {
        try {
            const res = await fetch(`${API_URL}/transactions`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
            if (res.ok) await fetchData();
            else throw new Error("Failed to add component in backend");
        } catch (err) {
            console.warn("API Add failed, faking local update for demo");
            const newTx = { ...data, id: Date.now(), date: new Date().toISOString() };
            setTransactions([newTx, ...transactions]);
            if (data.type === 'expense') {
                setSummary(s => ({ ...s, totalExpense: s.totalExpense + parseFloat(data.amount), balance: s.balance - parseFloat(data.amount) }));
            } else {
                setSummary(s => ({ ...s, totalIncome: s.totalIncome + parseFloat(data.amount), balance: s.balance + parseFloat(data.amount) }));
            }
        }
    };

    const handleDelete = async (id) => {
        try {
            await fetch(`${API_URL}/transactions/${id}`, { method: 'DELETE' });
            await fetchData();
        } catch (err) {
            setTransactions(transactions.filter(t => t.id !== id));
        }
    };

    if (loading) return (
        <div className="min-h-screen flex items-center justify-center">
            <div className="w-12 h-12 border-4 border-brand-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
    );

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="flex items-center justify-between mb-8 animate-fade-in">
                <div>
                    <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-brand-400 to-indigo-300">
                        Expense Tracker
                    </h1>
                    <p className="text-slate-400 text-sm mt-1">Control your wealth, beautifully.</p>
                </div>
                {error && <span className="px-3 py-1 bg-warning/20 text-warning text-xs rounded-full border border-warning/30">{error}</span>}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <StatCard title="Total Balance" value={summary.balance} icon={<IconWallet />} delay="delay-100" />
                <StatCard title="Total Income" value={summary.totalIncome} icon={<IconTrendingUp />} delay="delay-200" />
                <StatCard title="Total Expenses" value={summary.totalExpense} icon={<IconTrendingDown />} delay="delay-300" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
                <div className="lg:col-span-1 h-full">
                    <TransactionForm onAdd={handleAdd} />
                </div>

                <div className="lg:col-span-2 space-y-8 h-full">
                    <div className="glass-panel p-6 animate-fade-in delay-200 h-[380px]">
                        <h3 className="text-lg font-medium text-white mb-4">Cash Flow Overview</h3>
                        <ResponsiveContainer width="100%" height="85%">
                            <AreaChart data={summary.monthlyData}>
                                <defs>
                                    <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                                    </linearGradient>
                                    <linearGradient id="colorExpense" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="#f43f5e" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                                <XAxis dataKey="date" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                                <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(v) => `$${v}`} />
                                <Tooltip content={<CustomTooltip />} />
                                <Area type="monotone" dataKey="income" stroke="#10b981" fillOpacity={1} fill="url(#colorIncome)" strokeWidth={3} />
                                <Area type="monotone" dataKey="expense" stroke="#f43f5e" fillOpacity={1} fill="url(#colorExpense)" strokeWidth={3} />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="glass-panel p-6 animate-fade-in delay-300 h-[400px]">
                    <h3 className="text-lg font-medium text-white mb-4">Expenses by Category</h3>
                    {summary.categoryData.length > 0 ? (
                        <ResponsiveContainer width="100%" height="85%">
                            <PieChart>
                                <Pie
                                    data={summary.categoryData}
                                    cx="50%" cy="50%"
                                    innerRadius={70}
                                    outerRadius={90}
                                    paddingAngle={5}
                                    dataKey="value"
                                    stroke="none"
                                >
                                    {summary.categoryData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip content={<CustomTooltip />} />
                                <Legend verticalAlign="bottom" height={36} iconType="circle" />
                            </PieChart>
                        </ResponsiveContainer>
                    ) : (
                        <div className="flex items-center justify-center h-[80%] text-slate-500">No expenses yet</div>
                    )}
                </div>

                <div className="glass-panel p-6 lg:col-span-2 flex flex-col h-[400px] animate-fade-in delay-300">
                    <h3 className="text-lg font-medium text-white mb-4">Recent Transactions</h3>
                    <div className="flex-1 overflow-y-auto pr-2 space-y-3">
                        {transactions.length === 0 ? (
                            <div className="text-center text-slate-500 mt-10">No transactions recorded. Add one above!</div>
                        ) : transactions.map(tx => (
                            <div key={tx.id} className="flex items-center justify-between p-4 bg-slate-800/40 border border-slate-700/50 rounded-xl hover:bg-slate-800/60 transition-colors group">
                                <div className="flex items-center gap-4">
                                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${tx.type === 'income' ? 'bg-success/20 text-success' : 'bg-danger/20 text-danger'}`}>
                                        {tx.type === 'income' ? <IconTrendingUp /> : <IconTrendingDown />}
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium text-white">{tx.category}</p>
                                        <p className="text-xs text-slate-400">
                                            {new Date(tx.date).toLocaleDateString()} {tx.description ? `• ${tx.description}` : ''}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-4">
                                    <span className={`font-medium ${tx.type === 'income' ? 'text-success' : 'text-danger'}`}>
                                        {tx.type === 'income' ? '+' : '-'}{formatCurrency(tx.amount)}
                                    </span>
                                    <button
                                        onClick={() => handleDelete(tx.id)}
                                        className="text-slate-500 hover:text-danger opacity-0 group-hover:opacity-100 transition-all ml-2"
                                        title="Delete"
                                    >
                                        <IconTrash />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            <div className="text-center mt-12 text-slate-500 text-sm animate-fade-in delay-300">
                Expense Tracker Dashboard
            </div>
        </div>
    );
};

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);
