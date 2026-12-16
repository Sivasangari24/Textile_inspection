import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Factory,
  ShieldCheck,
  Layers,
  CheckCircle2,
  XCircle,
  ArrowRight,
  BarChart3,
  Sparkles,
  PieChart,
  RefreshCw,
} from 'lucide-react';
import StatCard from '../components/StatCard';
import api from '../services/api';

const Dashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchDashboardStats = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await api.get('/dashboard/stats');
      if (res.data.success) {
        setData(res.data.data);
      }
    } catch (err) {
      console.error('Failed to load dashboard statistics:', err);
      setError('Failed to fetch live inspection telemetry from server.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', gap: '16px' }}>
        <div style={{ width: '40px', height: '40px', border: '3px solid #e2e8f0', borderTopColor: '#6366f1', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
        <p style={{ color: '#64748b', fontSize: '14px', fontWeight: '500' }}>Loading live mill metrics & inspection analytics...</p>
      </div>
    );
  }

  const summary = data?.summary || {
    totalProductionBatches: 0,
    totalFabricInspections: 0,
    totalYarnInspections: 0,
    approvedInspections: 0,
    rejectedInspections: 0,
    fabricPassCount: 0,
    fabricFailCount: 0,
    yarnApprovedCount: 0,
    yarnRejectedCount: 0,
    yarnPendingCount: 0,
    totalProductionMeters: 0,
    avgFabricGSM: 0,
  };

  const defectDist = data?.charts?.defectDistribution || {
    totalWarpDefects: 0,
    totalWeftDefects: 0,
    totalStainDefects: 0,
  };

  const fabricTypes = data?.charts?.fabricTypeBreakdown || [];
  const recentActivities = data?.recentActivities || [];
  const recentProductions = data?.recentProductions || [];

  const totalInspections = summary.totalFabricInspections + summary.totalYarnInspections;
  const decidedInspections = summary.approvedInspections + summary.rejectedInspections;
  const passRate = decidedInspections > 0
    ? Math.round((summary.approvedInspections / decidedInspections) * 100)
    : 0;

  // SVG Donut Chart Calculations
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const approvedArc = totalInspections > 0 ? (summary.approvedInspections / totalInspections) * circumference : 0;
  const rejectedArc = totalInspections > 0 ? (summary.rejectedInspections / totalInspections) * circumference : 0;
  const pendingArc = totalInspections > 0 ? (summary.yarnPendingCount / totalInspections) * circumference : 0;

  const maxFabricMeters = fabricTypes.length > 0
    ? Math.max(...fabricTypes.map((f) => Number(f.totalMeters) || 0), 1)
    : 1;

  const maxDefectCount = Math.max(
    defectDist.totalWarpDefects || 0,
    defectDist.totalWeftDefects || 0,
    defectDist.totalStainDefects || 0,
    1
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
      {error && (
        <div style={{ padding: '14px 18px', borderRadius: '12px', backgroundColor: '#fef2f2', border: '1px solid #fecaca', color: '#991b1b', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span>{error}</span>
          <button onClick={fetchDashboardStats} className="btn btn-secondary btn-sm">
            <RefreshCw size={14} /> Retry
          </button>
        </div>
      )}

      {/* Top Welcome Banner with Quick Actions */}
      <div
        style={{
          background: 'linear-gradient(135deg, #0b132b 0%, #1e1b4b 60%, #312e81 100%)',
          borderRadius: '20px',
          padding: '28px 32px',
          color: '#ffffff',
          position: 'relative',
          overflow: 'hidden',
          boxShadow: '0 10px 25px -5px rgba(11, 19, 43, 0.3)',
          border: '1px solid rgba(129, 140, 248, 0.25)',
        }}
      >
        <div style={{ position: 'relative', zIndex: 10, display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '20px' }}>
          <div style={{ maxWidth: '600px' }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '4px 10px', borderRadius: '9999px', backgroundColor: 'rgba(99, 102, 241, 0.25)', color: '#c7d2fe', fontSize: '12px', fontWeight: '700', marginBottom: '10px' }}>
              <Sparkles size={14} color="#fbbf24" />
              <span>Live MongoDB QA Operations</span>
            </div>
            <h2 style={{ fontSize: '26px', fontWeight: '800', color: '#ffffff', letterSpacing: '-0.02em', margin: 0 }}>
              Textile Quality Assurance Center
            </h2>
            <p style={{ color: '#cbd5e1', fontSize: '14px', marginTop: '6px', lineHeight: 1.5 }}>
              Real-time production output, ASTM D5430 4-Point fabric inspection scoring, and pre-production yarn quality metrics.
            </p>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
            <Link
              to="/production"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '10px 16px',
                borderRadius: '10px',
                backgroundColor: 'rgba(255, 255, 255, 0.12)',
                color: '#ffffff',
                border: '1px solid rgba(255, 255, 255, 0.25)',
                fontSize: '13px',
                fontWeight: '600',
                textDecoration: 'none',
              }}
            >
              <Factory size={16} />
              <span>Production</span>
            </Link>

            <Link
              to="/yarn-inspection"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '10px 16px',
                borderRadius: '10px',
                backgroundColor: 'rgba(255, 255, 255, 0.12)',
                color: '#ffffff',
                border: '1px solid rgba(255, 255, 255, 0.25)',
                fontSize: '13px',
                fontWeight: '600',
                textDecoration: 'none',
              }}
            >
              <Layers size={16} />
              <span>Yarn QA</span>
            </Link>

            <Link
              to="/quality-inspection"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '10px 18px',
                borderRadius: '10px',
                background: 'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)',
                color: '#ffffff',
                fontSize: '13px',
                fontWeight: '700',
                textDecoration: 'none',
                boxShadow: '0 4px 10px rgba(99, 102, 241, 0.4)',
              }}
            >
              <ShieldCheck size={16} />
              <span>Fabric QA</span>
            </Link>
          </div>
        </div>
      </div>

      {/* KPI Stat Cards Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '20px' }}>
        <StatCard
          title="Total Production Batches"
          value={summary.totalProductionBatches}
          subtitle={`${summary.totalProductionMeters.toLocaleString()} Meters • Avg ${summary.avgFabricGSM} GSM`}
          icon={Factory}
          variant="primary"
        />

        <StatCard
          title="Total Fabric Inspections"
          value={summary.totalFabricInspections}
          subtitle={`${summary.fabricPassCount} Passed • ${summary.fabricFailCount} Failed`}
          icon={ShieldCheck}
          variant="lavender"
        />

        <StatCard
          title="Total Yarn Inspections"
          value={summary.totalYarnInspections}
          subtitle={`${summary.yarnApprovedCount} Approved • ${summary.yarnPendingCount} Pending`}
          icon={Layers}
          variant="default"
        />

        <StatCard
          title="Approved Inspections"
          value={summary.approvedInspections}
          subtitle={`${passRate}% Compliance (of decided)`}
          icon={CheckCircle2}
          variant="success"
        />

        <StatCard
          title="Rejected Inspections"
          value={summary.rejectedInspections}
          subtitle={`${summary.fabricFailCount} Fabric • ${summary.yarnRejectedCount} Yarn`}
          icon={XCircle}
          variant="danger"
        />
      </div>

      {/* Visual Analytics Section: 3 Charts */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px' }}>
        {/* 1. Inspection Status Donut Chart */}
        <div className="qms-card">
          <div className="qms-card-header">
            <div>
              <h3 style={{ fontSize: '16px', fontWeight: '700', color: '#0f172a', margin: 0 }}>
                Inspection Verdict Distribution
              </h3>
              <p style={{ fontSize: '12px', color: '#64748b', margin: '2px 0 0' }}>
                Combined Fabric QA & Yarn Lot results
              </p>
            </div>
            <PieChart size={18} color="#6366f1" />
          </div>

          <div className="qms-card-body" style={{ display: 'flex', alignItems: 'center', gap: '24px', flexWrap: 'wrap', justifyContent: 'center' }}>
            <svg width="140" height="140" viewBox="0 0 140 140">
              <circle cx="70" cy="70" r={radius} fill="none" stroke="#f1f5f9" strokeWidth="16" />
              {totalInspections > 0 && (
                <>
                  <circle
                    cx="70"
                    cy="70"
                    r={radius}
                    fill="none"
                    stroke="#10b981"
                    strokeWidth="16"
                    strokeDasharray={`${approvedArc} ${circumference}`}
                    strokeDashoffset="0"
                    transform="rotate(-90 70 70)"
                  />
                  <circle
                    cx="70"
                    cy="70"
                    r={radius}
                    fill="none"
                    stroke="#ef4444"
                    strokeWidth="16"
                    strokeDasharray={`${rejectedArc} ${circumference}`}
                    strokeDashoffset={-approvedArc}
                    transform="rotate(-90 70 70)"
                  />
                  <circle
                    cx="70"
                    cy="70"
                    r={radius}
                    fill="none"
                    stroke="#f59e0b"
                    strokeWidth="16"
                    strokeDasharray={`${pendingArc} ${circumference}`}
                    strokeDashoffset={-(approvedArc + rejectedArc)}
                    transform="rotate(-90 70 70)"
                  />
                </>
              )}
              <text x="70" y="67" textAnchor="middle" fontSize="22" fontWeight="800" fill="#0f172a">
                {passRate}%
              </text>
              <text x="70" y="84" textAnchor="middle" fontSize="10" fontWeight="600" fill="#64748b">
                PASS RATE
              </text>
            </svg>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', flex: 1, minWidth: '140px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '13px' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#334155', fontWeight: '600' }}>
                  <span style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: '#10b981' }} />
                  Approved / Pass
                </span>
                <strong style={{ color: '#059669' }}>{summary.approvedInspections}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '13px' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#334155', fontWeight: '600' }}>
                  <span style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: '#ef4444' }} />
                  Rejected / Fail
                </span>
                <strong style={{ color: '#dc2626' }}>{summary.rejectedInspections}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '13px' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#334155', fontWeight: '600' }}>
                  <span style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: '#f59e0b' }} />
                  Pending Lab
                </span>
                <strong style={{ color: '#b45309' }}>{summary.yarnPendingCount}</strong>
              </div>
            </div>
          </div>
        </div>

        {/* 2. Production Volume by Fabric Type Bar Chart */}
        <div className="qms-card">
          <div className="qms-card-header">
            <div>
              <h3 style={{ fontSize: '16px', fontWeight: '700', color: '#0f172a', margin: 0 }}>
                Production Volume by Fabric
              </h3>
              <p style={{ fontSize: '12px', color: '#64748b', margin: '2px 0 0' }}>
                Meters produced across fabric types
              </p>
            </div>
            <Factory size={18} color="#4f46e5" />
          </div>

          <div className="qms-card-body">
            {fabricTypes.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {fabricTypes.slice(0, 5).map((item) => {
                  const pct = Math.round(((Number(item.totalMeters) || 0) / maxFabricMeters) * 100);
                  return (
                    <div key={item._id}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '4px' }}>
                        <span style={{ fontWeight: '600', color: '#334155' }}>{item._id}</span>
                        <span style={{ fontWeight: '700', color: '#1e1b4b' }}>
                          {Number(item.totalMeters).toLocaleString()} m
                        </span>
                      </div>
                      <div style={{ height: '8px', borderRadius: '4px', backgroundColor: '#ede9fe', overflow: 'hidden' }}>
                        <div
                          style={{
                            height: '100%',
                            width: `${pct}%`,
                            background: 'linear-gradient(90deg, #4f46e5 0%, #818cf8 100%)',
                            borderRadius: '4px',
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div style={{ textAlign: 'center', padding: '24px', color: '#94a3b8', fontSize: '13px' }}>
                No production volume data recorded yet.
              </div>
            )}
          </div>
        </div>

        {/* 3. Defect Telemetry Chart */}
        <div className="qms-card">
          <div className="qms-card-header">
            <div>
              <h3 style={{ fontSize: '16px', fontWeight: '700', color: '#0f172a', margin: 0 }}>
                Fabric Defect Telemetry
              </h3>
              <p style={{ fontSize: '12px', color: '#64748b', margin: '2px 0 0' }}>
                Recorded warp, weft and surface stain counts
              </p>
            </div>
            <BarChart3 size={18} color="#6366f1" />
          </div>

          <div className="qms-card-body">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '6px' }}>
                  <span style={{ fontWeight: '600', color: '#334155' }}>Warp Yarn Faults</span>
                  <span style={{ fontWeight: '700', color: '#4f46e5' }}>{defectDist.totalWarpDefects || 0}</span>
                </div>
                <div style={{ height: '8px', borderRadius: '4px', backgroundColor: '#e2e8f0', overflow: 'hidden' }}>
                  <div
                    style={{
                      height: '100%',
                      width: `${Math.round(((defectDist.totalWarpDefects || 0) / maxDefectCount) * 100)}%`,
                      backgroundColor: '#6366f1',
                    }}
                  />
                </div>
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '6px' }}>
                  <span style={{ fontWeight: '600', color: '#334155' }}>Weft Insertion Defects</span>
                  <span style={{ fontWeight: '700', color: '#0284c7' }}>{defectDist.totalWeftDefects || 0}</span>
                </div>
                <div style={{ height: '8px', borderRadius: '4px', backgroundColor: '#e2e8f0', overflow: 'hidden' }}>
                  <div
                    style={{
                      height: '100%',
                      width: `${Math.round(((defectDist.totalWeftDefects || 0) / maxDefectCount) * 100)}%`,
                      backgroundColor: '#0284c7',
                    }}
                  />
                </div>
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '6px' }}>
                  <span style={{ fontWeight: '600', color: '#334155' }}>Surface Oil / Dirt Stains</span>
                  <span style={{ fontWeight: '700', color: '#f59e0b' }}>{defectDist.totalStainDefects || 0}</span>
                </div>
                <div style={{ height: '8px', borderRadius: '4px', backgroundColor: '#e2e8f0', overflow: 'hidden' }}>
                  <div
                    style={{
                      height: '100%',
                      width: `${Math.round(((defectDist.totalStainDefects || 0) / maxDefectCount) * 100)}%`,
                      backgroundColor: '#f59e0b',
                    }}
                  />
                </div>
              </div>
            </div>

            <div style={{ marginTop: '18px', padding: '10px 12px', borderRadius: '8px', backgroundColor: '#ede9fe', color: '#4338ca', fontSize: '12px' }}>
              Metrics calculated directly from saved ASTM D5430 fabric inspection records.
            </div>
          </div>
        </div>
      </div>

      {/* Two Column Section: Recent Production Batches & Recent Inspection Activities */}
      <div className="dashboard-grid-2" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '24px' }}>
        {/* Recent Production Records */}
        <div className="qms-card">
          <div className="qms-card-header">
            <div>
              <h3 style={{ fontSize: '16px', fontWeight: '700', color: '#0f172a', margin: 0 }}>
                Recent Production Activities
              </h3>
              <p style={{ fontSize: '12px', color: '#64748b', margin: '2px 0 0' }}>
                Latest fabric batches registered in MongoDB
              </p>
            </div>
            <Link to="/production" style={{ fontSize: '13px', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <span>View All</span>
              <ArrowRight size={14} />
            </Link>
          </div>

          <div className="table-responsive">
            <table className="qms-table">
              <thead>
                <tr>
                  <th>Batch ID</th>
                  <th>Fabric</th>
                  <th>Quantity</th>
                  <th>GSM</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {recentProductions.length > 0 ? (
                  recentProductions.map((p) => (
                    <tr key={p._id}>
                      <td style={{ fontWeight: '700', color: '#1e1b4b', fontFamily: 'monospace' }}>
                        {p.batchId}
                      </td>
                      <td>
                        <div style={{ fontWeight: '600', color: '#0f172a' }}>{p.fabricName}</div>
                        <div style={{ fontSize: '11px', color: '#64748b' }}>{p.fabricType}</div>
                      </td>
                      <td style={{ fontWeight: '600' }}>{p.quantityProduced} m</td>
                      <td>{p.fabricGSM} g/m²</td>
                      <td>
                        <span className={`badge badge-${p.status.toLowerCase().replace(/\s+/g, '-')}`}>
                          {p.status}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5" style={{ textAlign: 'center', padding: '24px', color: '#94a3b8' }}>
                      No production records logged yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recent Inspection Activity Feed */}
        <div className="qms-card">
          <div className="qms-card-header">
            <div>
              <h3 style={{ fontSize: '16px', fontWeight: '700', color: '#0f172a', margin: 0 }}>
                Recent Quality Inspection Records
              </h3>
              <p style={{ fontSize: '12px', color: '#64748b', margin: '2px 0 0' }}>
                Latest fabric QA tests & incoming yarn lot evaluations
              </p>
            </div>
            <Link to="/quality-inspection" style={{ fontSize: '13px', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <span>Inspection Logs</span>
              <ArrowRight size={14} />
            </Link>
          </div>

          <div className="qms-card-body" style={{ padding: '16px 24px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {recentActivities.length > 0 ? (
                recentActivities.map((act, index) => {
                  const isApproved = act.status === 'Pass' || act.status === 'Approved' || act.status === 'Completed';
                  const isRejected = act.status === 'Fail' || act.status === 'Rejected';

                  return (
                    <div
                      key={act.id || index}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '12px',
                        padding: '12px 14px',
                        borderRadius: '12px',
                        backgroundColor: '#f8fafc',
                        border: '1px solid #f1f5f9',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
                        <div
                          style={{
                            width: '36px',
                            height: '36px',
                            borderRadius: '10px',
                            backgroundColor: isApproved ? '#ecfdf5' : isRejected ? '#fef2f2' : '#ede9fe',
                            color: isApproved ? '#059669' : isRejected ? '#dc2626' : '#6366f1',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0,
                          }}
                        >
                          {act.type === 'YARN_INSPECTION' ? (
                            <Layers size={18} />
                          ) : act.type === 'PRODUCTION_BATCH' ? (
                            <Factory size={18} />
                          ) : (
                            <ShieldCheck size={18} />
                          )}
                        </div>

                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontSize: '13px', fontWeight: '700', color: '#0f172a', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {act.title}
                          </div>
                          <div style={{ fontSize: '12px', color: '#64748b', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {act.subtitle}
                          </div>
                        </div>
                      </div>

                      <div style={{ textAlign: 'right', flexShrink: 0 }}>
                        <span
                          className={`badge ${
                            isApproved
                              ? 'badge-pass'
                              : isRejected
                              ? 'badge-fail'
                              : 'badge-pending'
                          }`}
                        >
                          {act.status}
                        </span>
                        <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '4px' }}>
                          By {act.inspector}
                        </div>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div style={{ textAlign: 'center', padding: '24px', color: '#94a3b8' }}>
                  No recent inspection activity.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
