import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import PremiumLogo from '../components/PremiumLogo';

export default function Register() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', phone: '', email: '', password: '', confirm: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password !== form.confirm) return setError('Passwords do not match.');
    if (form.password.length < 6) return setError('Password must be at least 6 characters.');
    setLoading(true);
    try {
      const { data } = await api.post('/auth/reporter-register', {
        name: form.name, phone: form.phone, email: form.email, password: form.password,
      });
      login(data.token, data.user);
      navigate('/reporter');
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed.');
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-base-100 flex flex-col">
      <nav className="relative z-10 navbar glass-nav-premium px-6">
        <Link to="/" className="flex items-center gap-2">
          <span className="text-2xl">🛡️</span>
          <span className="font-bold text-white bg-gradient-to-r from-white via-slate-100 to-slate-400 bg-clip-text text-transparent">CivicShield</span>
        </Link>
        
        {/* Desktop Login Buttons */}
        <div className="ml-auto hidden lg:flex gap-2">
          <Link to="/login?portal=superadmin" className="btn btn-xs bg-blue-500/10 border border-blue-500/25 hover:bg-blue-600/20 hover:border-blue-400 text-blue-100 gap-1.5 rounded-xl text-[11px] font-semibold transition-all"><PremiumLogo portal="superadmin" size="sm" /> Admin</Link>
          <Link to="/login?portal=orgadmin" className="btn btn-xs bg-teal-500/10 border border-teal-500/25 hover:bg-teal-600/20 hover:border-teal-400 text-teal-100 gap-1.5 rounded-xl text-[11px] font-semibold transition-all"><PremiumLogo portal="orgadmin" size="sm" /> Organization</Link>
          <Link to="/login?portal=reporter" className="btn btn-xs bg-amber-500/10 border border-amber-500/25 hover:bg-amber-600/20 hover:border-amber-400 text-amber-100 gap-1.5 rounded-xl text-[11px] font-semibold transition-all"><PremiumLogo portal="reporter" size="sm" /> Reporter</Link>
        </div>

        {/* Mobile Dropdown for logins */}
        <div className="ml-auto dropdown dropdown-end lg:hidden">
          <div tabIndex={0} role="button" className="btn btn-ghost btn-sm bg-white/5 border-white/10 hover:bg-white/10 text-white rounded-full px-4 text-xs gap-1 flex items-center">
            <PremiumLogo portal="default" size="sm" /> Sign In ▾
          </div>
          <ul tabIndex={0} className="dropdown-content menu p-2 shadow-2xl bg-slate-900/95 backdrop-blur-2xl border border-white/10 rounded-2xl w-44 gap-1 mt-2 z-50 text-white">
            <li><Link to="/login?portal=superadmin" className="hover:bg-primary/20 py-2 text-xs flex items-center gap-2"><PremiumLogo portal="superadmin" size="sm" /> Admin</Link></li>
            <li><Link to="/login?portal=orgadmin" className="hover:bg-primary/20 py-2 text-xs flex items-center gap-2"><PremiumLogo portal="orgadmin" size="sm" /> Organization</Link></li>
            <li><Link to="/login?portal=reporter" className="hover:bg-primary/20 py-2 text-xs flex items-center gap-2"><PremiumLogo portal="reporter" size="sm" /> Reporter</Link></li>
          </ul>
        </div>
      </nav>
      <div className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <div className="text-5xl mb-3">📝</div>
            <h1 className="text-2xl font-bold">Create Reporter Account</h1>
            <p className="text-base-content/50 text-sm mt-1">Or <Link to="/report" className="link link-primary">report anonymously without an account</Link></p>
          </div>
          <div className="bg-[#131b2e]/95 backdrop-blur-2xl border-x border-b border-t-4 border-t-amber-500 border-white/10 rounded-2xl p-6 shadow-2xl relative overflow-hidden">
            {error && <div className="alert alert-error mb-4 text-sm py-2">{error}</div>}
            <form onSubmit={handleSubmit} className="space-y-4">
              {[
                { name: 'name', label: 'Full Name (optional)', type: 'text', placeholder: 'Your name' },
                { name: 'phone', label: 'Phone Number *', type: 'tel', placeholder: '+91XXXXXXXXXX' },
                { name: 'email', label: 'Email (optional)', type: 'email', placeholder: 'you@example.com' },
                { name: 'password', label: 'Password *', type: 'password', placeholder: 'Min 6 characters' },
                { name: 'confirm', label: 'Confirm Password *', type: 'password', placeholder: 'Repeat password' },
              ].map(f => {
                const icon = {
                  name: '👤',
                  phone: '📞',
                  email: '📧',
                  password: '🔒',
                  confirm: '🔐',
                }[f.name] || '📝';
                return (
                  <div key={f.name} className="form-control relative mt-6">
                    <label className="absolute -top-2.5 left-3 px-2 py-0.5 bg-gradient-to-r from-amber-600 to-orange-600 text-[9px] font-black text-white uppercase tracking-wider rounded-md shadow-md z-10">
                      {f.label}
                    </label>
                    <div className="relative mt-1">
                      <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-sm">{icon}</span>
                      <input type={f.type} name={f.name} value={form[f.name]} onChange={handleChange}
                        placeholder={f.placeholder} className="input input-bordered w-full pl-10 bg-slate-950/40 border-white/10 text-white focus:bg-slate-950/80 focus:border-amber-500 transition-all rounded-xl h-12"
                        required={f.label.includes('*')} />
                    </div>
                  </div>
                );
              })}
              <button type="submit" className="btn bg-gradient-to-r from-blue-600 to-violet-600 border-0 hover:from-blue-500 hover:to-violet-500 text-white shadow-[0_4px_15px_rgba(29,78,216,0.3)] hover:shadow-[0_4px_20px_rgba(29,78,216,0.45)] w-full font-bold transition-all duration-300 hover:scale-[1.02] active:scale-[0.98]" disabled={loading}>
                {loading ? <span className="loading loading-spinner loading-sm" /> : 'Create Account'}
              </button>
            </form>
            <p className="text-center text-xs mt-4 text-base-content/40">
              Already have an account? <Link to="/login?portal=reporter" className="link">Sign in</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
