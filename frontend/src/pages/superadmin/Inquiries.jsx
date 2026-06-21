import { useEffect, useState } from 'react';
import api from '../../api/axios';

export default function Inquiries() {
  const [inquiries, setInquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [search, setSearch] = useState('');

  const loadInquiries = async () => {
    setLoading(true);
    try {
      const r = await api.get('/inquiries');
      setInquiries(r.data.inquiries || []);
    } catch (e) {
      console.error('Failed to load inquiries:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInquiries();
  }, []);

  const filtered = inquiries.filter(i =>
    (i.orgName || '').toLowerCase().includes(search.toLowerCase()) ||
    (i.contactName || '').toLowerCase().includes(search.toLowerCase()) ||
    (i.workEmail || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold">📧 Workplace Inquiries</h1>
          <p className="text-base-content/50 text-sm mt-1">
            Review registration and pilot requests submitted from the public landing page.
          </p>
        </div>
        <button onClick={loadInquiries} className="btn btn-ghost btn-sm gap-2">
          🔄 Refresh
        </button>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="stat-card">
          <div className="text-2xl">📥</div>
          <div className="text-3xl font-black text-primary">{inquiries.length}</div>
          <div className="text-xs text-base-content/50">Total Inquiries Received</div>
        </div>
        <div className="stat-card">
          <div className="text-2xl">⏳</div>
          <div className="text-3xl font-black text-warning">
            {inquiries.filter(i => new Date(i.createdAt) > new Date(Date.now() - 7 * 24 * 3600 * 1000)).length}
          </div>
          <div className="text-xs text-base-content/50">Received This Week</div>
        </div>
        <div className="stat-card">
          <div className="text-2xl">🏢</div>
          <div className="text-3xl font-black text-success">
            {new Set(inquiries.map(i => i.orgName)).size}
          </div>
          <div className="text-xs text-base-content/50">Unique Organizations</div>
        </div>
      </div>

      {/* Search */}
      <div className="form-control max-w-sm">
        <input
          type="text"
          placeholder="Search by org, contact or email..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="input input-bordered input-sm"
        />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Inquiries list */}
        <div className="lg:col-span-1 space-y-3">
          {loading ? (
            <div className="flex justify-center py-12">
              <span className="loading loading-spinner text-primary" />
            </div>
          ) : filtered.length === 0 ? (
            <div className="glass-card p-8 text-center text-base-content/40 text-sm">
              No inquiries found.
            </div>
          ) : (
            filtered.map(item => (
              <div
                key={item._id}
                onClick={() => setSelected(item)}
                className={`glass-card p-4 cursor-pointer transition-all hover:border-primary/40 ${
                  selected?._id === item._id ? 'border-primary bg-primary/5' : ''
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="font-semibold text-sm truncate">{item.orgName}</div>
                    <div className="text-xs text-base-content/50 truncate mt-0.5">{item.contactName}</div>
                  </div>
                  <span className="text-[10px] text-base-content/30 flex-shrink-0">
                    {new Date(item.createdAt).toLocaleDateString('en-IN', {
                      dateStyle: 'short'
                    })}
                  </span>
                </div>
                <div className="text-xs text-primary/70 mt-2 truncate">{item.workEmail}</div>
                {item.message && (
                  <p className="text-xs text-base-content/40 mt-1 line-clamp-1 italic">
                    "{item.message}"
                  </p>
                )}
              </div>
            ))
          )}
        </div>

        {/* Detail Panel */}
        <div className="lg:col-span-2">
          {!selected ? (
            <div className="glass-card p-12 text-center text-base-content/40">
              <div className="text-4xl mb-3">📧</div>
              <p className="text-sm">Select an inquiry from the list to view full request detail.</p>
            </div>
          ) : (
            <div className="glass-card p-6 space-y-6">
              <div className="flex items-start justify-between border-b border-base-300 pb-4">
                <div>
                  <h2 className="text-xl font-bold">{selected.orgName}</h2>
                  <p className="text-xs text-base-content/50 mt-1">
                    Submitted on {new Date(selected.createdAt).toLocaleString('en-IN')}
                  </p>
                </div>
                <span className="badge badge-primary font-semibold py-2">Lead</span>
              </div>

              <div className="grid sm:grid-cols-2 gap-4 text-xs">
                <div className="bg-base-300 rounded-lg p-3">
                  <div className="text-base-content/40 mb-1">Contact Person</div>
                  <div className="font-bold text-sm">{selected.contactName}</div>
                </div>
                <div className="bg-base-300 rounded-lg p-3">
                  <div className="text-base-content/40 mb-1">Work Email</div>
                  <a
                    href={`mailto:${selected.workEmail}`}
                    className="font-bold text-sm text-[#3b2fc9] hover:underline"
                  >
                    {selected.workEmail}
                  </a>
                </div>
              </div>

              <div>
                <h4 className="text-[10px] font-bold tracking-wider text-slate-400 uppercase mb-2">
                  Message Details
                </h4>
                <div className="bg-base-300/40 rounded-xl p-4 border border-base-300 min-h-[120px] text-sm leading-relaxed text-base-content whitespace-pre-wrap">
                  {selected.message || (
                    <span className="italic text-base-content/30">No message provided.</span>
                  )}
                </div>
              </div>

              <div className="flex gap-2">
                <a
                  href={`mailto:${selected.workEmail}?subject=CivicShield%20Inquiry%20-%20${encodeURIComponent(
                    selected.orgName
                  )}`}
                  className="btn btn-primary btn-sm rounded-xl"
                >
                  ✉️ Reply via Email
                </a>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
