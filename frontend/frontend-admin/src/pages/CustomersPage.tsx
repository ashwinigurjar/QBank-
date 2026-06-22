import React, { useState, useMemo } from 'react';
import { CONSUMERS } from '../data/mockData';
import { Consumer } from '../types';
import Consumer360Drawer from '../components/Consumer360Drawer';

type KycFilter = 'All' | 'Verified' | 'Pending' | 'Flagged';
type TypeFilter = 'All' | 'Personal' | 'Business';

const kycBadgeStyle = (status: string): React.CSSProperties => {
  switch (status) {
    case 'Verified':
      return { background: '#dcfce7', color: '#16a34a', padding: '2px 10px', borderRadius: 6, fontWeight: 600, fontSize: 13, display: 'inline-block' };
    case 'Pending':
      return { background: '#fef3c7', color: '#d97706', padding: '2px 10px', borderRadius: 6, fontWeight: 600, fontSize: 13, display: 'inline-block' };
    case 'Flagged':
      return { background: '#fee2e2', color: '#dc2626', padding: '2px 10px', borderRadius: 6, fontWeight: 600, fontSize: 13, display: 'inline-block' };
    default:
      return { background: '#f1f5f9', color: '#64748b', padding: '2px 10px', borderRadius: 6, fontWeight: 600, fontSize: 13, display: 'inline-block' };
  }
};

const typeBadgeStyle = (type: string): React.CSSProperties => {
  switch (type) {
    case 'Business':
      return { background: '#ede9fe', color: '#7c3aed', padding: '2px 10px', borderRadius: 6, fontWeight: 600, fontSize: 13, display: 'inline-block' };
    case 'Personal':
      return { background: '#f0f4ff', color: '#2563eb', padding: '2px 10px', borderRadius: 6, fontWeight: 600, fontSize: 13, display: 'inline-block' };
    default:
      return { background: '#f1f5f9', color: '#64748b', padding: '2px 10px', borderRadius: 6, fontWeight: 600, fontSize: 13, display: 'inline-block' };
  }
};

const CustomersPage: React.FC = () => {
  const [search, setSearch] = useState('');
  const [kycFilter, setKycFilter] = useState<KycFilter>('All');
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('All');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedConsumer, setSelectedConsumer] = useState<Consumer | null>(null);
  const [hoveredRow, setHoveredRow] = useState<string | null>(null);

  const filtered = useMemo(() => {
    return CONSUMERS.filter((c: Consumer) => {
      const q = search.toLowerCase();
      const matchesSearch =
        !q ||
        (c.name && c.name.toLowerCase().includes(q)) ||
        (c.accountNumber && c.accountNumber.toLowerCase().includes(q));
      const matchesKyc = kycFilter === 'All' || c.kycStatus === kycFilter;
      const matchesType = typeFilter === 'All' || c.type === typeFilter;
      return matchesSearch && matchesKyc && matchesType;
    });
  }, [search, kycFilter, typeFilter]);

  const handleView = (consumer: Consumer) => {
    setSelectedConsumer(consumer);
    setDrawerOpen(true);
  };

  const filterBtnStyle = (active: boolean): React.CSSProperties => ({
    padding: '6px 16px',
    borderRadius: 8,
    border: active ? '1.5px solid #2563eb' : '1.5px solid #d1d9f0',
    background: active ? '#f0f4ff' : 'white',
    color: active ? '#2563eb' : '#64748b',
    fontWeight: active ? 600 : 400,
    fontSize: 13,
    cursor: 'pointer',
    transition: 'all 0.15s',
  });

  return (
    <div style={{ fontFamily: "'Inter', -apple-system, sans-serif", background: '#f8fafc', minHeight: '100vh', padding: 28 }}>
      {/* Page Header */}
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 22, fontWeight: 700, color: '#1a3c6e', margin: 0 }}>Customers</h1>
        <p style={{ color: '#64748b', fontSize: 14, marginTop: 4 }}>Manage and review all consumer accounts</p>
      </div>

      {/* Filters Card */}
      <div style={{ background: 'white', borderRadius: 12, border: '1px solid #d1d9f0', padding: 20, marginBottom: 20 }}>
        {/* Search */}
        <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', alignItems: 'center' }}>
          <div style={{ position: 'relative', flex: '1 1 260px', minWidth: 200 }}>
            <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#94a3b8', fontSize: 16 }}>
              &#128269;
            </span>
            <input
              type="text"
              placeholder="Search by name or account number..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={{
                width: '100%',
                padding: '9px 12px 9px 36px',
                borderRadius: 8,
                border: '1px solid #d1d9f0',
                fontSize: 14,
                outline: 'none',
                color: '#1e293b',
                boxSizing: 'border-box',
              }}
            />
          </div>

          {/* KYC Filter */}
          <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
            <span style={{ fontSize: 13, color: '#64748b', fontWeight: 500, marginRight: 4 }}>KYC:</span>
            {(['All', 'Verified', 'Pending', 'Flagged'] as KycFilter[]).map(k => (
              <button key={k} style={filterBtnStyle(kycFilter === k)} onClick={() => setKycFilter(k)}>{k}</button>
            ))}
          </div>

          {/* Type Filter */}
          <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
            <span style={{ fontSize: 13, color: '#64748b', fontWeight: 500, marginRight: 4 }}>Type:</span>
            {(['All', 'Personal', 'Business'] as TypeFilter[]).map(t => (
              <button key={t} style={filterBtnStyle(typeFilter === t)} onClick={() => setTypeFilter(t)}>{t}</button>
            ))}
          </div>

          <span style={{ marginLeft: 'auto', fontSize: 13, color: '#64748b' }}>
            {filtered.length} result{filtered.length !== 1 ? 's' : ''}
          </span>
        </div>
      </div>

      {/* Table */}
      <div style={{ border: '1px solid #d1d9f0', borderRadius: 12, overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
          <thead>
            <tr style={{ background: '#1a3c6e' }}>
              <th style={{ padding: '13px 16px', textAlign: 'left', color: 'white', fontWeight: 600, fontSize: 13 }}>Customer</th>
              <th style={{ padding: '13px 16px', textAlign: 'left', color: 'white', fontWeight: 600, fontSize: 13 }}>Account Number</th>
              <th style={{ padding: '13px 16px', textAlign: 'left', color: 'white', fontWeight: 600, fontSize: 13 }}>Type</th>
              <th style={{ padding: '13px 16px', textAlign: 'right', color: 'white', fontWeight: 600, fontSize: 13 }}>Balance</th>
              <th style={{ padding: '13px 16px', textAlign: 'left', color: 'white', fontWeight: 600, fontSize: 13 }}>KYC Status</th>
              <th style={{ padding: '13px 16px', textAlign: 'left', color: 'white', fontWeight: 600, fontSize: 13 }}>Joined</th>
              <th style={{ padding: '13px 16px', textAlign: 'center', color: 'white', fontWeight: 600, fontSize: 13 }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={7} style={{ padding: '36px 16px', textAlign: 'center', color: '#94a3b8', background: 'white' }}>
                  No customers match your filters.
                </td>
              </tr>
            ) : (
              filtered.map((consumer: Consumer, idx: number) => {
                const isHovered = hoveredRow === consumer.id;
                const rowBg = isHovered ? '#e8eeff' : idx % 2 === 0 ? 'white' : '#f0f4ff';
                return (
                  <tr
                    key={consumer.id}
                    style={{ background: rowBg, transition: 'background 0.12s', cursor: 'default' }}
                    onMouseEnter={() => setHoveredRow(consumer.id)}
                    onMouseLeave={() => setHoveredRow(null)}
                  >
                    <td style={{ padding: '12px 16px', color: '#1e293b', fontWeight: 500 }}>
                      <span>{consumer.name}</span>
                      {consumer.frozen && (
                        <span title="Frozen Account" style={{ marginLeft: 6, fontSize: 14 }}>&#128274;</span>
                      )}
                    </td>
                    <td style={{ padding: '12px 16px', color: '#64748b', fontFamily: 'monospace', fontSize: 13 }}>
                      {consumer.accountNumber}
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <span style={typeBadgeStyle(consumer.type)}>{consumer.type}</span>
                    </td>
                    <td style={{ padding: '12px 16px', textAlign: 'right', color: '#1e293b', fontWeight: 600 }}>
                      {consumer.currency ?? 'AED'} {typeof consumer.balance === 'number' ? consumer.balance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : consumer.balance}
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <span style={kycBadgeStyle(consumer.kycStatus)}>{consumer.kycStatus}</span>
                    </td>
                    <td style={{ padding: '12px 16px', color: '#64748b', fontSize: 13 }}>
                      {consumer.joinedDate ?? consumer.createdAt ?? '—'}
                    </td>
                    <td style={{ padding: '12px 16px', textAlign: 'center' }}>
                      <button
                        onClick={() => handleView(consumer)}
                        style={{
                          background: '#1a3c6e',
                          color: 'white',
                          border: 'none',
                          borderRadius: 8,
                          padding: '6px 18px',
                          fontWeight: 600,
                          fontSize: 13,
                          cursor: 'pointer',
                          transition: 'background 0.15s',
                        }}
                        onMouseEnter={e => (e.currentTarget.style.background = '#2563eb')}
                        onMouseLeave={e => (e.currentTarget.style.background = '#1a3c6e')}
                      >
                        View
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Consumer360 Drawer */}
      <Consumer360Drawer
        open={drawerOpen}
        consumer={selectedConsumer}
        onClose={() => setDrawerOpen(false)}
        userRole="operations"
        userLevel={2}
      />
    </div>
  );
};

export default CustomersPage;
