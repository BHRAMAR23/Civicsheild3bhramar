import { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import PremiumLogo from '../components/PremiumLogo';

const features = [
  { 
    icon: '🔒', 
    title: 'Absolute Anonymity', 
    desc: 'AES-256 encryption + metadata stripping. Zero IP logging. Your identity is mathematically protected.',
    longDesc: 'CivicShield implements multi-layered encryption protocols alongside hardware-level metadata stripping. When you submit a report or drop files, our system completely shreds EXIF records, browser signatures, IP data, and geographical tags before writing to the database. This guarantees you remain completely trace-free.',
    benefits: ['Zero server-side logs of your IP address', 'Exif & metadata stripped from files', 'Fully encrypted database records'],
    techTags: ['Metadata Shredder', 'AES-256-GCM', 'Zero-Knowledge Logs']
  },
  { 
    icon: '🤖', 
    title: 'AI Ethics Advisor', 
    desc: 'Consult our AI chatbot to understand policies and structure your report before submitting.',
    longDesc: 'Our built-in AI Advisor assists reporters in navigating complex organization handbooks, local legal statutes, and corporate bylaws. You can chat securely to refine the wording of your complaint and classify violations before submitting, ensuring high relevance and complete privacy.',
    benefits: ['Private handbook consultations', 'Automated violation classification', 'Assisted tone and clarity writing'],
    techTags: ['DeepSeek Context AI', 'Isolated Inference', 'Zero-Log Chat']
  },
  { 
    icon: '📊', 
    title: 'Smart Analytics', 
    desc: 'AI-powered report analysis, urgency scoring, and pattern detection for administrators.',
    longDesc: 'Compliance officers and board administrators gain access to high-performance analytics dashboards. Our system automatically aggregates data to identify cluster incidents, trends, priority levels, and systemic risks without exposing the whistleblower.',
    benefits: ['Urgency level scoring model', 'Pattern cluster notifications', 'Departmental risk heatmaps'],
    techTags: ['Vector Search', 'Interactive Charts', 'Predictive Urgency']
  },
  { 
    icon: '🏢', 
    title: 'Multi-Tenant SaaS', 
    desc: 'One platform serving universities, corporates, and government bodies with isolated data.',
    longDesc: 'Designed to cater to academic campuses, large corporate networks, and government bodies. We support full data containment where every single organization operates on a highly isolated database schema, complete with separate tenant configurations, custom policies, and portals.',
    benefits: ['Complete logical database isolation', 'Independent customization configurations', 'Role-Based Access Control (RBAC)'],
    techTags: ['Multi-Tenant Schemas', 'Vercel Subdomains', 'JWT Secure Handshakes']
  },
  { 
    icon: '📡', 
    title: 'Secure Communication', 
    desc: 'Two-way encrypted messaging between reporters and investigators — no identity revealed.',
    longDesc: 'The secure communication channel permits two-way dialogue between investigators and reporters. Investigators can ask follow-up questions or request supplemental documentation in real-time, and the whistleblower can respond safely using their 16-character tracking key.',
    benefits: ['Bidirectional encrypted mailbox', 'Secure document dropboxes', 'Live status message synchronization'],
    techTags: ['Secure WebSockets', 'Dual-Key Encrypt', 'Dynamic Inboxes']
  },
  { 
    icon: '⚡', 
    title: 'Real-Time Tracking', 
    desc: 'Track your report status with a unique 16-character ID. No account needed.',
    longDesc: 'Check the status of your submitted grievance instantly using a randomly generated 16-character tracking key. The system displays investigation logs, resolution notes, and messaging capabilities without requiring any login credentials, emails, or passwords.',
    benefits: ['Completely credential-free tracking', 'Real-time timeline milestone steps', 'One-click feedback resolution logs'],
    techTags: ['Tracking Key Hashes', 'Milestone Timelines', 'Credential-Free Access']
  },
];

const steps = [
  { num: '01', title: 'Consult AI Advisor', desc: 'Chat with our AI Ethics Advisor to understand if your concern is a reportable violation.' },
  { num: '02', title: 'Submit Anonymously', desc: 'File your report. Your metadata is stripped and content is encrypted before storage.' },
  { num: '03', title: 'Get Tracking ID', desc: 'Receive a unique 16-character ID. Use it to monitor progress and communicate safely.' },
  { num: '04', title: 'Resolution', desc: 'Admins investigate, update status, and communicate findings — all without knowing who you are.' },
];
const BG = {
  hero: '/rightousness.jpeg',
  stats: '/rightousness.jpeg',
  howItWorks: '/rightousness.jpeg',
};

export default function Landing() {
  const [leadForm, setLeadForm] = useState({
    orgName: '',
    contactName: '',
    workEmail: '',
    message: ''
  });
  const [leadLoading, setLeadLoading] = useState(false);
  const [leadSubmitted, setLeadSubmitted] = useState(false);
  const [activeFeature, setActiveFeature] = useState(null);

  const handleLeadSubmit = async (e) => {
    e.preventDefault();
    if (!leadForm.orgName || !leadForm.contactName || !leadForm.workEmail) return;
    setLeadLoading(true);
    try {
      await api.post('/inquiries', {
        orgName: leadForm.orgName,
        contactName: leadForm.contactName,
        workEmail: leadForm.workEmail,
        message: leadForm.message
      });
      setLeadSubmitted(true);
    } catch (err) {
      console.error('Failed to submit inquiry:', err);
      alert(err.response?.data?.error || 'Failed to submit inquiry. Please try again.');
    } finally {
      setLeadLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-base-100 text-base-content relative overflow-hidden">

      {/* ── NAVBAR ── */}
      <nav className="navbar glass-nav-premium sticky top-0 z-40 px-6 h-20">
        {/* Left Section: Logo & Mobile Hamburger */}
        <div className="navbar-start">
          {/* Mobile Drawer/Hamburger for links (visible on mobile only) */}
          <div className="dropdown md:hidden mr-2">
            <div tabIndex={0} role="button" className="btn btn-ghost btn-circle text-slate-300">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h7" />
              </svg>
            </div>
            <ul tabIndex={0} className="menu menu-sm dropdown-content mt-3 z-50 p-3.5 shadow-2xl bg-slate-900/95 backdrop-blur-2xl border border-white/10 rounded-2xl w-52 gap-1.5 text-white">
              <li><a href="#how-it-works" className="py-2.5 font-semibold">How It Works</a></li>
              <li><a href="#features" className="py-2.5 font-semibold">Platform Features</a></li>
              <li><a href="#for-workplaces" className="py-2.5 font-semibold">For Workplaces</a></li>
              <div className="divider my-1 border-white/10" />
              <li className="menu-title text-slate-400 text-[10px] uppercase font-bold tracking-wider px-3">Logins</li>
              <li><Link to="/login?portal=superadmin" className="py-2.5 flex items-center gap-2"><PremiumLogo portal="superadmin" size="sm" /> Admin Access</Link></li>
              <li><Link to="/login?portal=orgadmin" className="py-2.5 flex items-center gap-2"><PremiumLogo portal="orgadmin" size="sm" /> Organization</Link></li>
              <li><Link to="/login?portal=reporter" className="py-2.5 flex items-center gap-2"><PremiumLogo portal="reporter" size="sm" /> Reporter Login</Link></li>
            </ul>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-2xl">🛡️</span>
            <span className="font-extrabold text-lg hidden sm:block bg-gradient-to-r from-white via-slate-100 to-slate-400 bg-clip-text text-transparent">CivicShield</span>
          </div>
        </div>

        {/* Center Section: Navigation Links (visible on md and above) */}
        <div className="navbar-center hidden md:flex">
          <div className="flex items-center gap-8 text-sm font-semibold text-slate-300">
            <a href="#how-it-works" className="hover:text-white transition-colors duration-200">How It Works</a>
            <a href="#features" className="hover:text-white transition-colors duration-200">Platform Features</a>
            <a href="#for-workplaces" className="hover:text-white transition-colors duration-200">For Workplaces</a>
          </div>
        </div>

        {/* Right Section: Actions & Logins */}
        <div className="navbar-end gap-3">
          {/* Log In Dropdown (visible on md and above) */}
          <div className="dropdown dropdown-end hidden md:block">
            <div tabIndex={0} role="button" className="text-sm font-semibold text-slate-300 hover:text-white transition-colors py-2 px-3 flex items-center gap-1 cursor-pointer">
              Log In <span className="text-xs opacity-60">▾</span>
            </div>
            <ul tabIndex={0} className="dropdown-content menu p-2.5 shadow-2xl bg-slate-900/95 backdrop-blur-2xl border border-white/10 rounded-2xl w-48 gap-1 mt-2 z-50 text-white">
              <li><Link to="/login?portal=superadmin" className="hover:bg-white/10 py-2.5 text-xs flex items-center gap-2"><PremiumLogo portal="superadmin" size="sm" /> Admin Access</Link></li>
              <li><Link to="/login?portal=orgadmin" className="hover:bg-white/10 py-2.5 text-xs flex items-center gap-2"><PremiumLogo portal="orgadmin" size="sm" /> Organization</Link></li>
              <li><Link to="/login?portal=reporter" className="hover:bg-white/10 py-2.5 text-xs flex items-center gap-2"><PremiumLogo portal="reporter" size="sm" /> Reporter Login</Link></li>
            </ul>
          </div>

          <Link to="/track" className="btn btn-sm bg-teal-500/10 border border-teal-500/25 hover:bg-teal-500/25 hover:border-teal-400 text-teal-100 hidden sm:flex items-center gap-1.5 rounded-full transition-all px-4 py-2 h-auto"><PremiumLogo portal="track" size="sm" /> Track Report</Link>
          
          <Link to="/report" className="btn btn-sm bg-gradient-to-r from-blue-600 to-violet-600 border-0 hover:from-blue-500 hover:to-violet-500 text-white gap-1.5 rounded-full transition-all shadow-[0_2px_10px_rgba(29,78,216,0.25)] hover:shadow-[0_2px_15px_rgba(29,78,216,0.4)] flex items-center px-5 py-2 h-auto"><PremiumLogo portal="report" size="sm" /> File Report</Link>
        </div>
      </nav>

      {/* ── HERO ── */}
      <section
        className="relative min-h-screen flex items-center justify-center overflow-hidden"
        style={{
          backgroundImage: `url('${BG.hero}')`,
          backgroundSize: 'cover',
          backgroundPosition: 'center top',
          backgroundAttachment: 'fixed',
        }}
      >
        {/* Original lighter image overlay */}
        <div className="absolute inset-0 bg-black/20" />
        <div className="absolute inset-0 bg-gradient-to-br from-blue-900/20 via-transparent to-teal-900/15" />

        <div className="relative z-10 max-w-4xl mx-auto text-center px-4 py-24">
          <div className="inline-flex items-center gap-2 bg-white/5 backdrop-blur-md border border-white/15 rounded-full px-5 py-2 mb-8 hover:bg-white/10 transition-all duration-300">
            <span className="w-2 h-2 bg-primary rounded-full animate-pulse" />
            <span className="text-xs text-white/90 font-semibold tracking-wider uppercase">AI-Powered Whistleblower Protection</span>
          </div>

          <h1 className="text-5xl md:text-7xl font-black leading-none mb-6 uppercase tracking-tight text-white bg-gradient-to-r from-blue-400 via-indigo-100 to-teal-200 bg-clip-text text-transparent drop-shadow-[0_2px_15px_rgba(29,78,216,0.3)]">
            SPEAK UP. STAY SAFE.
          </h1>

          <p className="text-white/80 text-lg md:text-xl max-w-2xl mx-auto mb-10 leading-relaxed drop-shadow">
            CivicShield provides a mathematically anonymous, AI-guided grievance reporting platform
            for organizations. Your identity is protected by design — not just by policy.
          </p>

          <div className="flex flex-wrap gap-4 justify-center mb-10">
            <Link to="/report" className="btn btn-lg bg-gradient-to-r from-blue-600 to-violet-600 border-0 hover:from-blue-500 hover:to-violet-500 text-white gap-2 rounded-2xl font-bold shadow-[0_4px_20px_rgba(29,78,216,0.35)] hover:shadow-[0_4px_25px_rgba(29,78,216,0.5)] transition-all duration-300 hover:scale-105 active:scale-95 flex items-center">
              <PremiumLogo portal="report" size="sm" /> File Anonymous Report
            </Link>
            <Link to="/track" className="btn btn-lg bg-gradient-to-r from-teal-600 to-emerald-600 border-0 hover:from-teal-500 hover:to-emerald-500 text-white gap-2 rounded-2xl font-bold shadow-[0_4px_20px_rgba(15,118,110,0.3)] hover:shadow-[0_4px_25px_rgba(15,118,110,0.45)] transition-all duration-300 hover:scale-105 active:scale-95 flex items-center">
              <PremiumLogo portal="track" size="sm" /> Track My Report
            </Link>
          </div>

          <p className="text-xs text-white/40">
            No account required · No personal data collected · End-to-end encrypted
          </p>

          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1 text-white/30 animate-bounce">
            <span className="text-xs">Scroll</span>
            <div className="w-0.5 h-6 bg-gradient-to-b from-white/30 to-transparent" />
          </div>
        </div>
      </section>

      {/* ── STATS BAR ── */}
      <section
        className="relative py-12 overflow-hidden"
        style={{
          backgroundImage: `url('${BG.stats}')`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        <div className="absolute inset-0 bg-black/50" />
        <div className="absolute inset-0 bg-gradient-to-r from-primary/15 to-secondary/15" />
        <div className="relative z-10 max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6 px-4 text-center">
          {[
            ['AES-256', 'Encryption Standard'],
            ['100%', 'Identity Protected'],
            ['0', 'IP Logs Stored'],
            ['AI-Powered', 'Analytics Engine'],
          ].map(([v, l]) => (
            <div key={l} className="group">
              <div className="text-3xl font-extrabold text-white group-hover:text-primary transition-colors drop-shadow">{v}</div>
              <div className="text-xs text-white/60 mt-1">{l}</div>
            </div>
          ))}
        </div>
      </section>



      {/* ── HOW IT WORKS ── */}
      <section
        id="how-it-works"
        className="relative py-24 px-4 overflow-hidden"
        style={{
          backgroundImage: `url('${BG.howItWorks}')`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundAttachment: 'fixed',
        }}
      >
        {/* Lighter overlay so the background shows through nicely */}
        <div className="absolute inset-0 bg-[#0b0f19]/70" />
        <div className="absolute inset-0 bg-gradient-to-b from-blue-900/20 to-black/30" />

        <div className="relative z-10 max-w-4xl mx-auto">
          <div className="text-center mb-16">
            <div className="badge badge-outline border-white/30 text-white/70 mb-4 px-4 py-3">Process</div>
            <h2 className="text-4xl font-bold text-white drop-shadow mb-4">How It Works</h2>
            <p className="text-white/60">From concern to resolution — safely and anonymously.</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {steps.map(s => (
              <div key={s.num} className="text-center group">
                <div
                  className="w-16 h-16 mx-auto mb-4 rounded-2xl flex items-center justify-center text-2xl font-black text-white shadow-lg group-hover:scale-110 transition-transform"
                  style={{ background: 'linear-gradient(135deg, #1d4ed8, #0f766e)' }}
                >
                  {s.num}
                </div>
                <h3 className="font-semibold text-white text-sm mb-2 drop-shadow">{s.title}</h3>
                <p className="text-xs text-white/60 leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FOR ORGANIZATIONS ── */}
      <section id="for-workplaces" className="bg-slate-50 py-24 px-6 md:px-12 relative overflow-hidden">
        <div className="max-w-7xl mx-auto grid md:grid-cols-2 gap-12 items-center">
          
          {/* Left Column: Workplace Text & Checklist */}
          <div>
            <div className="inline-flex items-center justify-center px-4 py-1.5 text-xs font-semibold bg-[#3b2fc9] text-white rounded-lg mb-6 shadow-sm">
              For Organizations
            </div>
            
            <h2 className="text-4xl md:text-5xl font-black text-slate-900 leading-tight mb-6 tracking-tight">
              Bring CivicShield to<br />your Workplace
            </h2>
            
            <p className="text-slate-600 text-base md:text-lg leading-relaxed mb-8 max-w-lg">
              Join the network of transparent organizations. Our platform integrates seamlessly into your existing ERP or as a standalone secure portal.
            </p>
            
            <div className="space-y-6">
              {[
                { title: 'Custom Policies', desc: 'Implement your unique code of conduct.' },
                { title: 'AI Ethics Advisor', desc: 'Give your employees a 24/7 legal guide.' },
                { title: 'Full Audit Trail', desc: 'Maintain compliance with a secure log.' }
              ].map((item, idx) => (
                <div key={idx} className="flex items-start gap-3">
                  <span className="text-[#10b981] font-bold text-xl leading-none">✓</span>
                  <div>
                    <h4 className="font-bold text-slate-900 text-sm">{item.title}</h4>
                    <p className="text-slate-500 text-xs mt-0.5">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Column: Contact/Lead Card */}
          <div className="bg-white rounded-3xl p-8 md:p-10 shadow-[0_20px_50px_rgba(0,0,0,0.05)] border border-slate-100 relative">
            {leadSubmitted ? (
              <div className="text-center py-12 flex flex-col items-center justify-center">
                <div className="w-16 h-16 bg-emerald-100 text-[#10b981] rounded-full flex items-center justify-center text-3xl font-bold mb-6 animate-bounce">
                  ✓
                </div>
                <h3 className="text-2xl font-bold text-slate-900 mb-2">Request Submitted!</h3>
                <p className="text-slate-500 text-sm max-w-sm">
                  Thank you for your interest. We will get in touch with you at <strong className="text-indigo-600">{leadForm.workEmail}</strong> shortly.
                </p>
                <button 
                  onClick={() => {
                    setLeadSubmitted(false);
                    setLeadForm({ orgName: '', contactName: '', workEmail: '', message: '' });
                  }}
                  className="mt-8 text-xs font-semibold text-indigo-600 hover:text-indigo-800 transition-colors"
                >
                  Submit another inquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleLeadSubmit} className="space-y-6">
                
                {/* Organization & Contact Person Row */}
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                      Organization
                    </label>
                    <input 
                      type="text" 
                      required
                      placeholder="Organization Name"
                      value={leadForm.orgName}
                      onChange={(e) => setLeadForm({ ...leadForm, orgName: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50/50 text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:bg-white text-sm transition-all"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                      Contact Person
                    </label>
                    <input 
                      type="text" 
                      required
                      placeholder="Your Name"
                      value={leadForm.contactName}
                      onChange={(e) => setLeadForm({ ...leadForm, contactName: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50/50 text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:bg-white text-sm transition-all"
                    />
                  </div>
                </div>

                {/* Work Email */}
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                    Work Email
                  </label>
                  <input 
                    type="email" 
                    required
                    placeholder="email@organization.com"
                    value={leadForm.workEmail}
                    onChange={(e) => setLeadForm({ ...leadForm, workEmail: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50/50 text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:bg-white text-sm transition-all"
                  />
                </div>

                {/* Message */}
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                    Message
                  </label>
                  <textarea 
                    placeholder="Tell us about your organization..."
                    value={leadForm.message}
                    onChange={(e) => setLeadForm({ ...leadForm, message: e.target.value })}
                    rows={4}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50/50 text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:bg-white text-sm transition-all resize-none"
                  />
                </div>

                {/* Get Started Button */}
                <button 
                  type="submit"
                  disabled={leadLoading}
                  className="w-full py-4 bg-[#f1f0fd] border-b-2 border-indigo-200 text-indigo-950 font-bold rounded-2xl hover:bg-[#eae8fd] hover:border-indigo-300 transition-all text-sm shadow-[0_4px_12px_rgba(0,0,0,0.02)] flex items-center justify-center gap-2"
                >
                  {leadLoading ? (
                    <span className="w-5 h-5 border-2 border-indigo-950 border-t-transparent rounded-full animate-spin" />
                  ) : 'Get Started'}
                </button>

                {/* Direct Contact Info */}
                <p className="text-center text-[11px] text-slate-400 mt-4">
                  Or contact directly at{' '}
                  <a href="mailto:bhramarkakati4@gmail.com" className="text-[#3b2fc9] hover:underline font-semibold">
                    bhramarkakati4@gmail.com
                  </a>
                </p>
              </form>
            )}
          </div>

        </div>
      </section>

      {/* ── CTA ── */}
      <section 
        className="relative py-24 px-4 overflow-hidden z-10"
        style={{
          backgroundImage: `url('${BG.hero}')`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundAttachment: 'fixed',
        }}
      >
        <div className="absolute inset-0 bg-[#0b0f19]/70" />
        <div className="max-w-2xl mx-auto text-center relative z-10">
          <div className="glass-card p-12 relative overflow-hidden">
            <div className="absolute inset-0 shield-gradient opacity-5 rounded-2xl" />
            <div className="relative z-10">
              <div className="text-6xl mb-5"></div>
              <h2 className="text-3xl font-bold mb-4 text-white">Ready to Report Safely?</h2>
              <p className="text-slate-200 text-sm mb-8 max-w-md mx-auto">
                Your safety is our architecture. Not an afterthought.
                Every byte encrypted. Every identity protected.
              </p>
              <div className="flex flex-wrap gap-3 justify-center">
                <Link to="/report" className="btn btn-lg bg-gradient-to-r from-blue-600 to-violet-600 border-0 hover:from-blue-500 hover:to-violet-500 text-white gap-2 rounded-2xl font-bold shadow-[0_4px_20px_rgba(29,78,216,0.35)] hover:shadow-[0_4px_25px_rgba(29,78,216,0.5)] transition-all duration-300 hover:scale-105 active:scale-95 flex items-center">
                  <PremiumLogo portal="report" size="sm" /> Submit Anonymous Report
                </Link>
                <Link to="/login" className="btn btn-lg bg-white/5 border border-white/10 text-white hover:bg-white/15 hover:border-white/20 transition-all duration-300 hover:scale-105 active:scale-95 rounded-2xl flex items-center">Admin Access →</Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── FEATURES ── */}
      <section 
        id="features"
        className="relative py-24 px-4 overflow-hidden z-10 bg-white border-t border-slate-100"
      >
        <div className="relative z-10 max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <div className="badge badge-primary badge-outline mb-4 px-4 py-3 text-indigo-600 border-indigo-200 bg-indigo-50/50">Platform Features</div>
            <h2 className="text-4xl font-bold mb-4 text-slate-900">Built for Trust. Designed for Safety.</h2>
            <p className="text-slate-500 max-w-xl mx-auto">
              Every feature is engineered around one principle — the whistleblower must always be safe.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {features.map(f => (
              <div key={f.title}
                onClick={() => setActiveFeature(f)}
                className="p-6 rounded-2xl border border-slate-100 bg-slate-50/50 shadow-[0_4px_20px_rgba(0,0,0,0.01)] hover:border-indigo-500/20 transition-all duration-300 group hover:-translate-y-1 hover:shadow-lg hover:bg-white cursor-pointer select-none flex flex-col items-start text-left">
                <div className="text-3xl mb-4 group-hover:scale-110 transition-transform inline-block">{f.icon}</div>
                <h3 className="font-bold text-slate-900 text-lg mb-2">{f.title}</h3>
                <p className="text-sm text-slate-500 leading-relaxed mb-4">{f.desc}</p>
                <div className="text-xs font-bold text-[#3b2fc9] group-hover:text-indigo-800 transition-colors flex items-center gap-1.5 mt-auto">
                  Learn more <span>→</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer className="bg-base-950/60 border-t border-white/10 py-10 px-4 text-center relative z-10">
        <div className="flex items-center justify-center gap-2 mb-3">
          <span className="text-2xl">🛡️</span>
          <span className="font-bold text-base">CivicShield</span>
        </div>
        <p className="text-xs text-base-content/30">AI-Powered Secure Anonymous Reporting & Compliance Platform</p>
        <p className="text-xs text-base-content/20 mt-1">
          Built with Maximum Security for absolute whistleblower protection
        </p>
      </footer>

      {/* ── INTERACTIVE DETAIL MODAL ── */}
      {activeFeature && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-md p-4 animate-in fade-in duration-200"
          onClick={() => setActiveFeature(null)}
        >
          <div 
            className="bg-white rounded-3xl p-6 md:p-8 max-w-xl w-full border border-slate-100 shadow-2xl relative animate-in zoom-in-95 duration-200 flex flex-col gap-6"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-indigo-50 flex items-center justify-center text-2xl">
                  {activeFeature.icon}
                </div>
                <div>
                  <h3 className="text-xl font-black text-slate-900 leading-tight">
                    {activeFeature.title}
                  </h3>
                  <span className="text-[10px] font-bold text-indigo-600 tracking-wider uppercase">
                    Platform Capability
                  </span>
                </div>
              </div>
              
              <button 
                onClick={() => setActiveFeature(null)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 flex items-center justify-center text-lg transition-colors cursor-pointer border-0"
              >
                ✕
              </button>
            </div>

            {/* Description */}
            <div>
              <p className="text-slate-600 text-sm leading-relaxed">
                {activeFeature.longDesc}
              </p>
            </div>

            {/* Key Benefits */}
            <div>
              <h4 className="text-[10px] font-bold tracking-wider text-slate-400 uppercase mb-3">
                Key Benefits
              </h4>
              <ul className="space-y-2.5">
                {activeFeature.benefits.map((benefit, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-xs text-slate-600">
                    <span className="text-[#10b981] font-bold">✓</span>
                    <span>{benefit}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Tech Stack / Tags */}
            <div>
              <h4 className="text-[10px] font-bold tracking-wider text-slate-400 uppercase mb-3">
                System Architecture
              </h4>
              <div className="flex flex-wrap gap-2">
                {activeFeature.techTags.map((tag, idx) => (
                  <span 
                    key={idx} 
                    className="text-[11px] font-semibold text-indigo-700 bg-indigo-50 border border-indigo-100/30 px-3 py-1.5 rounded-lg"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            {/* Close Button */}
            <button 
              onClick={() => setActiveFeature(null)}
              className="w-full py-3.5 bg-slate-900 hover:bg-slate-800 text-white rounded-2xl font-bold text-sm transition-colors cursor-pointer shadow-[0_4px_12px_rgba(0,0,0,0.1)] mt-2 border-0 animate-pulse hover:animate-none"
            >
              Close Details
            </button>

          </div>
        </div>
      )}
    </div>
  );
}