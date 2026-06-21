import { useState, useEffect } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import PremiumLogo from '../components/PremiumLogo';

const BG_IMAGE = '/rightousness.jpeg';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [searchParams, setSearchParams] = useSearchParams();
  const portalParam = searchParams.get('portal');

  const [tab, setTabState] = useState(() => {
    if (portalParam === 'orgadmin' || portalParam === 'reporter') {
      return portalParam;
    }
    return 'superadmin';
  });

  useEffect(() => {
    if (portalParam && ['superadmin', 'orgadmin', 'reporter'].includes(portalParam)) {
      setTabState(portalParam);
    }
  }, [portalParam]);

  const setTab = (newTab) => {
    setTabState(newTab);
    setSearchParams({ portal: newTab });
  };
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [otpStep, setOtpStep] = useState(false);
  const [testOtp, setTestOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  // SuperAdmin elevation utility state
  const [promotePhone, setPromotePhone] = useState('');
  const [promoting, setPromoting] = useState(false);
  const [promoteMessage, setPromoteMessage] = useState('');
  const [promoteError, setPromoteError] = useState('');

  const handleMakeSuperAdmin = async (e) => {
    e.preventDefault();
    setPromoteMessage('');
    setPromoteError('');
    if (!promotePhone) return setPromoteError('Enter a phone number.');
    setPromoting(true);
    try {
      const { data } = await api.post('/auth/make-super-admin', { phone: promotePhone });
      setPromoteMessage(data.message);
      // Automatically prefill the fields
      setPhone(promotePhone);
      setPassword('Super@1234');
      setTab('superadmin');
    } catch (err) {
      setPromoteError(err.response?.data?.error || 'Failed to elevate user.');
    } finally {
      setPromoting(false);
    }
  };

  const handleSendOtp = async (e) => {
    e.preventDefault(); setError(''); setInfo('');
    if (!phone || !password) return setError('Enter phone and password first.');
    setLoading(true);
    try {
      const { data } = await api.post('/auth/send-otp', { phone, password });
      setInfo(data.message);
      if (data.testOTP) setTestOtp(data.testOTP);
      setOtpStep(true);
    } catch (err) { setError(err.response?.data?.error || 'Failed to send OTP.'); }
    finally { setLoading(false); }
  };

  const handleReporterLogin = async (e) => {
    e.preventDefault(); setError(''); setInfo('');
    if (!phone || !password) return setError('Enter phone and password first.');
    setLoading(true);
    try {
      const { data } = await api.post('/auth/reporter-login', { phone, password });
      login(data.token, data.user);
      redirectByRole(data.user.role);
    } catch (err) { setError(err.response?.data?.error || 'Login failed.'); }
    finally { setLoading(false); }
  };

  const handleVerifyLogin = async (e) => {
    e.preventDefault(); setError('');
    if (!otp) return setError('Enter the OTP.');
    setLoading(true);
    try {
      const { data } = await api.post('/auth/verify-otp', { phone, otp, password });
      login(data.token, data.user);
      redirectByRole(data.user.role);
    } catch (err) { setError(err.response?.data?.error || 'Login failed.'); }
    finally { setLoading(false); }
  };

  const redirectByRole = (role) => {
    if (role === 'SuperAdmin') navigate('/superadmin');
    else if (role === 'OrgAdmin' || role === 'Investigator') navigate('/orgadmin');
    else navigate('/reporter');
  };

  const getSubmitButtonClass = () => {
    let gradient = 'from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 shadow-[0_4px_15px_rgba(37,99,235,0.3)] hover:shadow-[0_4px_20px_rgba(37,99,235,0.45)]';
    if (tab === 'orgadmin') {
      gradient = 'from-teal-600 to-emerald-600 hover:from-teal-500 hover:to-emerald-500 shadow-[0_4px_15px_rgba(15,118,110,0.3)] hover:shadow-[0_4px_20px_rgba(15,118,110,0.45)]';
    } else if (tab === 'reporter') {
      gradient = 'from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 shadow-[0_4px_15px_rgba(217,119,6,0.3)] hover:shadow-[0_4px_20px_rgba(217,119,6,0.45)]';
    }
    return `btn bg-gradient-to-r ${gradient} border-0 text-white w-full font-bold transition-all duration-300 hover:scale-[1.02] active:scale-[0.98]`;
  };

  const getLabelPillClass = () => {
    let gradient = 'from-blue-600 to-indigo-600';
    if (tab === 'orgadmin') {
      gradient = 'from-teal-600 to-emerald-600';
    } else if (tab === 'reporter') {
      gradient = 'from-amber-600 to-orange-600';
    }
    return `bg-gradient-to-r ${gradient}`;
  };

  const getHelperBoxClass = () => {
    if (tab === 'orgadmin') {
      return 'bg-teal-500/5 border border-teal-500/15 border-l-4 border-l-teal-500 text-slate-200';
    } else if (tab === 'reporter') {
      return 'bg-amber-500/5 border border-amber-500/15 border-l-4 border-l-amber-500 text-slate-200';
    }
    return 'bg-blue-500/5 border border-blue-500/15 border-l-4 border-l-blue-500 text-slate-200';
  };

  const getCardBorderClass = () => {
    if (tab === 'orgadmin') return 'border-t-4 border-t-teal-500';
    if (tab === 'reporter') return 'border-t-4 border-t-amber-500';
    return 'border-t-4 border-t-blue-500';
  };

  return (
    <div
      className="min-h-screen flex flex-col relative"
      style={{
        backgroundImage: `url('${BG_IMAGE}')`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundAttachment: 'fixed',
      }}
    >
      {/* Light overlay — shows image, keeps card readable */}
      <div className="absolute inset-0 bg-black/42" />
      <div className="absolute inset-0 bg-gradient-to-br from-blue-900/25 to-teal-900/20" />

      {/* Navbar */}
      <nav className="relative z-10 navbar glass-nav-premium px-6">
        <Link to="/" className="flex items-center gap-2">
          <span className="text-2xl">🛡️</span>
          <span className="font-bold text-white bg-gradient-to-r from-white via-slate-100 to-slate-400 bg-clip-text text-transparent">CivicShield</span>
        </Link>
        <div className="ml-auto">
          <Link to="/report" className="btn btn-ghost btn-sm text-white/80 flex items-center gap-1.5"><PremiumLogo portal="report" size="sm" /> Report Anonymously</Link>
        </div>
      </nav>

      <div className="relative z-10 flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-md">

          <div className="text-center mb-8">
            <PremiumLogo portal={portalParam} />
            <h1 className="text-3xl font-bold text-white drop-shadow">
              {portalParam === 'superadmin' ? 'Admin Portal' : portalParam === 'orgadmin' ? 'Organization Portal' : portalParam === 'reporter' ? 'Reporter Portal' : 'Secure Sign In'}
            </h1>
            <p className="text-white/60 text-sm mt-2">
              {portalParam === 'superadmin' ? 'System administration & platform audits' :
               portalParam === 'orgadmin' ? 'Compliance officer & investigator dashboard' :
               portalParam === 'reporter' ? 'Follow up on your reported grievances' :
               'Access your CivicShield dashboard'}
            </p>
          </div>

          {/* Card — solid enough to read, translucent to show bg */}
          <div className={`bg-[#131b2e]/95 backdrop-blur-2xl border-x border-b border-white/10 ${getCardBorderClass()} rounded-2xl p-6 shadow-2xl relative overflow-hidden`}>

            {!portalParam && (
              <div className="tabs tabs-boxed bg-base-300/70 mb-6 w-full flex flex-wrap gap-1 md:flex-nowrap p-1">
                <button className={`tab flex-1 text-[11px] md:text-xs py-2 px-1 flex items-center justify-center gap-1.5 ${tab === 'superadmin' ? 'tab-active font-semibold shadow-sm' : 'text-base-content/60'}`}
                  onClick={() => { setTab('superadmin'); setError(''); setOtpStep(false); setPhone(''); setPassword(''); setOtp(''); setTestOtp(''); }}>
                  <PremiumLogo portal="superadmin" size="sm" /> Admin
                </button>
                <button className={`tab flex-1 text-[11px] md:text-xs py-2 px-1 flex items-center justify-center gap-1.5 ${tab === 'orgadmin' ? 'tab-active font-semibold shadow-sm' : 'text-base-content/60'}`}
                  onClick={() => { setTab('orgadmin'); setError(''); setOtpStep(false); setPhone(''); setPassword(''); setOtp(''); setTestOtp(''); }}>
                  <PremiumLogo portal="orgadmin" size="sm" /> Organization
                </button>
                <button className={`tab flex-1 text-[11px] md:text-xs py-2 px-1 flex items-center justify-center gap-1.5 ${tab === 'reporter' ? 'tab-active font-semibold shadow-sm' : 'text-base-content/60'}`}
                  onClick={() => { setTab('reporter'); setError(''); setOtpStep(false); setPhone(''); setPassword(''); setOtp(''); setTestOtp(''); }}>
                  <PremiumLogo portal="reporter" size="sm" /> Reporter
                </button>
              </div>
            )}

            {error && <div className="alert alert-error mb-4 text-sm py-2">{error}</div>}
            {info  && <div className="alert alert-info mb-4 text-sm py-2">{info}</div>}
            {testOtp && (
              <div className="alert alert-info border-teal-500/30 bg-teal-950/20 text-teal-300 mb-4 text-sm py-2 flex items-center gap-2">
                <span>🔑</span>
                <span><strong>Verification OTP: {testOtp}</strong></span>
              </div>
            )}

            {/* Step 1 — Phone & Password input */}
            {!otpStep && (
              <form onSubmit={tab === 'reporter' ? handleReporterLogin : handleSendOtp} className="space-y-4">
                {/* Helper Description Box */}
                <div className={`rounded-xl p-3 text-[11px] leading-relaxed shadow-inner flex items-start gap-2.5 transition-all ${getHelperBoxClass()}`}>
                  <span className="text-sm mt-0.5">
                    {tab === 'superadmin' && "👔"}
                    {tab === 'orgadmin' && "🏢"}
                    {tab === 'reporter' && "📝"}
                  </span>
                  <div>
                    {tab === 'superadmin' && "System Administrator portal for platform settings, system health, and database audits."}
                    {tab === 'orgadmin' && "Compliance officer portal for managing grievances, reviewing reports, and assigning cases."}
                    {tab === 'reporter' && "Whistleblower workspace for filing cases and following up on status updates anonymously."}
                  </div>
                </div>

                <div className="form-control relative mt-5">
                  <label className={`absolute -top-2.5 left-3 px-2 py-0.5 ${getLabelPillClass()} text-[9px] font-black text-white uppercase tracking-wider rounded-md shadow-md z-10`}>
                    Phone Number (with country code)
                  </label>
                  <div className="relative mt-1">
                    <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-sm">📞</span>
                    <input type="tel" value={phone} onChange={e => setPhone(e.target.value)}
                      placeholder={
                        tab === 'superadmin' ? "+919100000001" :
                        tab === 'orgadmin' ? "+919100000002" :
                        "+919200000001"
                      } 
                      className="input input-bordered w-full pl-10 bg-slate-950/40 border-white/10 text-white focus:bg-slate-950/80 focus:border-primary transition-all rounded-xl h-12" required />
                  </div>
                </div>

                <div className="form-control relative mt-6">
                  <label className={`absolute -top-2.5 left-3 px-2 py-0.5 ${getLabelPillClass()} text-[9px] font-black text-white uppercase tracking-wider rounded-md shadow-md z-10`}>
                    Password
                  </label>
                  <div className="relative mt-1">
                    <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-sm">🔒</span>
                    <input type="password" value={password} onChange={e => setPassword(e.target.value)}
                      placeholder="Your password" className="input input-bordered w-full pl-10 bg-slate-950/40 border-white/10 text-white focus:bg-slate-950/80 focus:border-primary transition-all rounded-xl h-12" required />
                  </div>
                </div>
                <button type="submit" className={getSubmitButtonClass()} disabled={loading}>
                  {loading ? <span className="loading loading-spinner loading-sm" /> : (tab === 'reporter' ? '✅ Sign In' : 'Send OTP →')}
                </button>
                {tab !== 'reporter' && (
                  <p className="text-xs text-center text-base-content/40">
                    A one-time password will be sent to your registered phone for 2FA.
                  </p>
                )}

                {tab === 'reporter' && (
                  <>
                    <div className="divider text-xs text-base-content/30">Don't have an account?</div>
                    <Link to="/register" className="btn btn-sm bg-amber-500/10 border border-amber-500/25 hover:bg-amber-500/20 hover:border-amber-400 text-amber-100 rounded-xl flex items-center justify-center gap-1.5 w-full transition-all">
                      <PremiumLogo portal="reporter" size="sm" /> Create Reporter Account
                    </Link>
                    <div className="divider text-xs text-base-content/30">or</div>
                    <Link to="/report" className="btn btn-sm bg-violet-500/10 border border-violet-500/25 hover:bg-violet-500/20 hover:border-violet-400 text-violet-100 rounded-xl flex items-center justify-center gap-1.5 w-full transition-all">
                      <PremiumLogo portal="report" size="sm" /> Report Anonymously (No Account)
                    </Link>
                  </>
                )}
              </form>
            )}

            {/* Step 2 — OTP Verification */}
            {otpStep && (
              <form onSubmit={handleVerifyLogin} className="space-y-4">
                <p className="text-sm text-center text-base-content/60">OTP sent to <strong>{phone}</strong></p>
                <div className="form-control relative mt-6">
                  <label className={`absolute -top-2.5 left-3 px-2 py-0.5 ${getLabelPillClass()} text-[9px] font-black text-white uppercase tracking-wider rounded-md shadow-md z-10`}>
                    Enter 6-Digit OTP
                  </label>
                  <div className="relative mt-1">
                    <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-sm">🔑</span>
                    <input type="text" value={otp}
                      onChange={e => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      placeholder="123456" maxLength={6}
                      className="input input-bordered w-full text-center text-2xl tracking-[0.5em] font-mono pl-10 bg-slate-950/40 border-white/10 text-white focus:bg-slate-950/80 focus:border-primary transition-all rounded-xl h-12"
                      autoFocus required />
                  </div>
                </div>
                <button type="submit" className={getSubmitButtonClass()} disabled={loading}>
                  {loading ? <span className="loading loading-spinner loading-sm" /> : '✅ Verify & Sign In'}
                </button>
                <button type="button" onClick={() => { setOtpStep(false); setOtp(''); setTestOtp(''); setInfo(''); }}
                  className="btn btn-ghost w-full btn-sm">← Change phone / password</button>
              </form>
            )}
          </div>


          {/* Demo credentials & Elevation Utility */}
          {!portalParam && (
            <div className="mt-4 bg-base-200/75 backdrop-blur border border-white/10 rounded-xl p-4 shadow-lg">
              <p className="text-xs font-semibold text-base-content/60 mb-2">🛡️ CivicShield Console & Demo Accounts</p>
              <div className="space-y-1 text-xs text-base-content/40 font-mono mb-3">
                <div>SuperAdmin: <span className="text-base-content/70">+919100000001 / Super@1234</span></div>
                <div>OrgAdmin:   <span className="text-base-content/70">+919100000002 / Admin@1234</span></div>
                <div>Reporter:   <span className="text-base-content/70">+919200000001 / Report@1234</span></div>
                <div>OTP Bypass: <span className="text-base-content/70">123456 (Permanent)</span></div>
              </div>

              <div className="border-t border-white/5 my-3" />

              <form onSubmit={handleMakeSuperAdmin} className="space-y-3">
                <span className="text-[10px] font-bold text-base-content/70 block uppercase tracking-wide">👑 Make Me Admin</span>
                <div className="flex gap-2">
                  <input
                    type="tel"
                    placeholder="Enter phone: e.g. +919999999999"
                    value={promotePhone}
                    onChange={e => setPromotePhone(e.target.value)}
                    className="input input-bordered input-sm flex-1 text-xs bg-slate-950/40 border-white/10 text-white rounded-xl focus:outline-none focus:border-primary"
                    required
                  />
                  <button
                    type="submit"
                    disabled={promoting}
                    className="btn bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white border-0 btn-sm text-[10px] uppercase font-black tracking-wider rounded-xl transition-all"
                  >
                    {promoting ? '...' : 'Promote'}
                  </button>
                </div>
                <p className="text-[10px] text-base-content/40 italic">
                  Creates/elevates the phone number to SuperAdmin. Default password: <span className="font-mono font-semibold">Super@1234</span>.
                </p>
                {promoteMessage && <div className="text-[10px] text-success font-medium">{promoteMessage}</div>}
                {promoteError && <div className="text-[10px] text-error font-medium">{promoteError}</div>}
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
