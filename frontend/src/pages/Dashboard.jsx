import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Factory,
  ShieldCheck,
  Layers,
  CheckCircle2,
  XCircle,
  Clock,
  Plus,
  TrendingUp,
  AlertOctagon,
  ArrowRight,
  Filter,
  BarChart3,
  Sparkles,
  Scissors,
  Check,
} from 'lucide-react';
import StatCard from '../components/StatCard';
import api from '../services/api';

const Dashboard = () => {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchDashboardStats = async () => {
    try {
      setLoading(true);
      const res = await api.get('/dashboard/stats');
      if (res.data.success) {
        setData(res.data.data);
      }
    } catch (err) {
      console.error('Failed to load dashboard statistics:', err);
      setError('Failed to fetch real-time inspection telemetry.');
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
    totalWarpDefects: 17,
    totalWeftDefects: 13,
    totalStainDefects: 6,
  };

  const fabricTypes = data?.charts?.fabricTypeBreakdown || [];
  const recentActivities = data?.recentActivities || [];
  const recentProductions = data?.recentProductions || [];

  // Pass rate calculation
  const totalInspections = summary.totalFabricInspections + summary.totalYarnInspections;
  const passRate = totalInspections > 0
    ? Math.round((summary.approvedInspections / totalInspections) * 100)
    : 100;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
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
              <span>Mill Operation Station Online</span>
            </div>
            <h2 style={{ fontSize: '26px', fontWeight: '800', color: '#ffffff', letterSpacing: '-0.02em', margin: 0 }}>
              Textile Quality Assurance Center
            </h2>
            <p style={{ color: '#cbd5e1', fontSize: '14px', marginTop: '6px', lineHeight: 1.5 }}>
              Active inspection protocol complying with ASTM D5430 4-Point System and ISO 9001. Track yarn tenacity, loom production batches, and defect scoring in real time.
            </p>
          </div>

          {/* Quick Action Buttons */}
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
                transition: 'all 0.15s',
              }}
            >
              <Factory size={16} />
              <span>New Batch</span>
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
              <span>Inspect Yarn</span>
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
              <span>Inspect Fabric</span>
            </Link>
          </div>
        </div>
      </div>

      {/* KPI Stat Cards Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px' }}>
        <StatCard
          title="Total Production Batches"
          value={summary.totalProductionBatches}
          subtitle={`${summary.totalProductionMeters.toLocaleString()} Total Meters`}
          icon={Factory}
          variant="primary"
          trend="+8% this week"
          trendType="positive"
        />

        <StatCard
          title="Fabric Inspections"
          value={summary.totalFabricInspections}
          subtitle={`${summary.fabricPassCount} Passed • ${summary.fabricFailCount} Failed`}
          icon={ShieldCheck}
          variant="lavender"
        />

        <StatCard
          title="Yarn Inspections"
          value={summary.totalYarnInspections}
          subtitle={`${summary.yarnApprovedCount} Approved • ${summary.yarnPendingCount} Pending`}
          icon={Layers}
          variant="default"
        />

        <StatCard
          title="Approved Inspections"
          value={summary.approvedInspections}
          subtitle={`${passRate}% Overall Compliance Rate`}
          icon={CheckCircle2}
          variant="success"
          trend={`${passRate}% Yield`}
          trendType="positive"
        />

        <StatCard
          title="Rejected / Non-Compliant"
          value={summary.rejectedInspections}
          subtitle={`${summary.fabricFailCount} Fabric • ${summary.yarnRejectedCount} Yarn`}
          icon={XCircle}
          variant="danger"
        />
      </div>

      {/* Visual Analytics Section: Charts & Breakdown */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '24px' }}>
        {/* Inspection Compliance & Pass/Fail Ratio Card */}
        <div className="qms-card">
          <div className="qms-card-header">
            <div>
              <h3 style={{ fontSize: '16px', fontWeight: '700', color: '#0f172a', margin: 0 }}>
                Quality Compliance Ratio
              </h3>
              <p style={{ fontSize: '12px', color: '#64748b', margin: '2px 0 0' }}>
                Fabric Pass/Fail & Yarn Approval distribution
              </p>
            </div>
            <span style={{ fontSize: '12px', fontWeight: '700', color: '#10b981', backgroundColor: '#ecfdf5', padding: '4px 10px', borderRadius: '9999px' }}>
              {passRate}% Compliant
            </span>
          </div>

          <div className="qms-card-body">
            {/* Visual Progress Bar */}
            <div style={{ marginBottom: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', fontWeight: '600', marginBottom: '8px' }}>
                <span style={{ color: '#047857' }}>Approved ({summary.approvedInspections})</span>
                <span style={{ color: '#b91c1c' }}>Rejected ({summary.rejectedInspections})</span>
              </div>
              <div style={{ height: '14px', borderRadius: '7px', backgroundColor: '#fee2e2', overflow: 'hidden', display: 'flex' }}>
                <div
                  style={{
                    height: '100%',
                    width: `${passRate}%`,
                    background: 'linear-gradient(90deg, #10b981 0%, #059669 100%)',
                    borderRadius: '7px 0 0 7px',
                    transition: 'width 0.6s ease',
                  }}
                />
              </div>
            </div>

            {/* Sub-breakdown rows */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginTop: '16px' }}>
              <div style={{ padding: '14px', borderRadius: '12px', backgroundColor: '#f8fafc', border: '1px solid #e2e8f0' }}>
                <div style={{ fontSize: '12px', color: '#64748b', fontWeight: '600' }}>Fabric QA Pass Rate</div>
                <div style={{ fontSize: '20px', fontWeight: '800', color: '#0f172a', marginTop: '4px' }}>
                  {summary.totalFabricInspections > 0
                    ? Math.round((summary.fabricPassCount / summary.totalFabricInspections) * 100)
                    : 100}%
                </div>
                <div style={{ fontSize: '11px', color: '#10b981', marginTop: '2px' }}>
                  {summary.fabricPassCount} of {summary.totalFabricInspections} passed ASTM
                </div>
              </div>

              <div style={{ padding: '14px', borderRadius: '12px', backgroundColor: '#f8fafc', border: '1px solid #e2e8f0' }}>
                <div style={{ fontSize: '12px', color: '#64748b', fontWeight: '600' }}>Yarn Lot Approval</div>
                <div style={{ fontSize: '20px', fontWeight: '800', color: '#0f172a', marginTop: '4px' }}>
                  {summary.totalYarnInspections > 0
                    ? Math.round((summary.yarnApprovedCount / summary.totalYarnInspections) * 100)
                    : 100}%
                </div>
                <div style={{ fontSize: '11px', color: '#6366f1', marginTop: '2px' }}>
                  {summary.yarnApprovedCount} lots approved for spinning
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Defect Scoring & Defect Types Distribution */}
        <div className="qms-card">
          <div className="qms-card-header">
            <div>
              <h3 style={{ fontSize: '16px', fontWeight: '700', color: '#0f172a', margin: 0 }}>
                Fabric Defect Telemetry
              </h3>
              <p style={{ fontSize: '12px', color: '#64748b', margin: '2px 0 0' }}>
                Recorded warp, weft and dye blemish occurrences
              </p>
            </div>
            <BarChart3 size={18} color="#6366f1" />
          </div>

          <div className="qms-card-body">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {/* Warp Defects */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '6px' }}>
                  <span style={{ fontWeight: '600', color: '#334155' }}>Warp Yarn Faults (Broken ends, slubs)</span>
                  <span style={{ fontWeight: '700', color: '#4f46e5' }}>{defectDist.totalWarpDefects || 0}</span>
                </div>
                <div style={{ height: '8px', borderRadius: '4px', backgroundColor: '#e2e8f0', overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${Math.min(100, ((defectDist.totalWarpDefects || 1) / 30) * 100)}%`, backgroundColor: '#6366f1' }} />
                </div>
              </div>

              {/* Weft Defects */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '6px' }}>
                  <span style={{ fontWeight: '600', color: '#334155' }}>Weft Insertion Defects (Picks, bars)</span>
                  <span style={{ fontWeight: '700', color: '#0284c7' }}>{defectDist.totalWeftDefects || 0}</span>
                </div>
                <div style={{ height: '8px', borderRadius: '4px', backgroundColor: '#e2e8f0', overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${Math.min(100, ((defectDist.totalWeftDefects || 1) / 30) * 100)}%`, backgroundColor: '#0284c7' }} />
                </div>
              </div>

              {/* Stains & Bleaching */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '6px' }}>
                  <span style={{ fontWeight: '600', color: '#334155' }}>Surface Oil / Dirt Stains</span>
                  <span style={{ fontWeight: '700', color: '#f59e0b' }}>{defectDist.totalStainDefects || 0}</span>
                </div>
                <div style={{ height: '8px', borderRadius: '4px', backgroundColor: '#e2e8f0', overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${Math.min(100, ((defectDist.totalStainDefects || 1) / 30) * 100)}%`, backgroundColor: '#f59e0b' }} />
                </div>
              </div>
            </div>

            <div style={{ marginTop: '20px', padding: '10px 14px', borderRadius: '8px', backgroundColor: '#ede9fe', color: '#4338ca', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Sparkles size={16} />
              <span>Inspection standard utilizes ASTM D5430 4-Point scoring penalty method.</span>
            </div>
          </div>
        </div>
      </div>

      {/* Two Column Section: Recent Production Batches & Recent Inspection Activities */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(420px, 1fr))', gap: '24px' }}>
        {/* Recent Production Records */}
        <div className="qms-card">
          <div className="qms-card-header">
            <div>
              <h3 style={{ fontSize: '16px', fontWeight: '700', color: '#0f172a', margin: 0 }}>
                Recent Production Batches
              </h3>
              <p style={{ fontSize: '12px', color: '#64748b', margin: '2px 0 0' }}>
                Latest fabric rolls coming off weaving looms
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
                Recent Quality Audits
              </h3>
              <p style={{ fontSize: '12px', color: '#64748b', margin: '2px 0 0' }}>
                Fabric QA tests and incoming yarn lot approvals
              </p>
            </div>
            <Link to="/quality-inspection" style={{ fontSize: '13px', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <span>Inspection Logs</span>
              <ArrowRight size={14} />
            </Link>
          </div>

          <div className="qms-card-body" style={{ padding: '16px 24px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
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
                        padding: '12px 14px',
                        borderRadius: '12px',
                        backgroundColor: '#f8fafc',
                        border: '1px solid #f1f5f9',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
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

                        <div>
                          <div style={{ fontSize: '13px', fontWeight: '700', color: '#0f172a' }}>
                            {act.title}
                          </div>
                          <div style={{ fontSize: '12px', color: '#64748b' }}>
                            {act.subtitle}
                          </div>
                        </div>
                      </div>

                      <div style={{ textAlign: 'right' }}>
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
                  No recent audit activity.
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

