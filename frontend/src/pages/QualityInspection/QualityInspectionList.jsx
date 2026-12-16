import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  Plus,
  Search,
  Eye,
  Edit2,
  Trash2,
  Award,
  CheckCircle2,
  XCircle,
  FileText,
  AlertCircle,
  RotateCcw,
} from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import QualityInspectionModal from './QualityInspectionModal';
import InspectionCertificateModal from './InspectionCertificateModal';
import Modal from '../../components/Modal';

const QualityInspectionList = () => {
  const { showToast } = useAuth();
  const [inspections, setInspections] = useState([]);
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [resultFilter, setResultFilter] = useState('all');
  const [batchFilter, setBatchFilter] = useState('all');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  // Modals
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [viewingItem, setViewingItem] = useState(null);
  const [certItem, setCertItem] = useState(null);
  const [deleteCandidate, setDeleteCandidate] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchBatchesForFilter = async () => {
    try {
      const res = await api.get('/production?limit=100');
      if (res.data?.data) setBatches(res.data.data);
    } catch (err) {
      console.warn('Could not load batch filter list:', err.message);
    }
  };

  const fetchInspections = async () => {
    try {
      setLoading(true);
      const params = {};
      if (search) params.search = search;
      if (resultFilter !== 'all') params.result = resultFilter;
      if (batchFilter !== 'all') params.batchId = batchFilter;
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;

      const res = await api.get('/quality-inspections', { params });
      if (res.data?.success) {
        setInspections(res.data.data);
      }
    } catch (err) {
      console.error('Failed to load quality inspections:', err);
      showToast('Failed to load quality inspection records.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBatchesForFilter();
  }, []);

  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      fetchInspections();
    }, 250);
    return () => clearTimeout(delayDebounce);
  }, [search, resultFilter, batchFilter, startDate, endDate]);

  const handleClearFilters = () => {
    setSearch('');
    setResultFilter('all');
    setBatchFilter('all');
    setStartDate('');
    setEndDate('');
  };

  const handleDeleteConfirm = async () => {
    if (!deleteCandidate) return;
    setActionLoading(true);
    try {
      await api.delete(`/quality-inspections/${deleteCandidate._id}`);
      showToast(`Inspection ${deleteCandidate.inspectionId} deleted.`, 'info');
      setDeleteCandidate(null);
      fetchInspections();
    } catch (err) {
      showToast(err.response?.data?.message || 'Error deleting inspection record.', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const passCount = inspections.filter((i) => i.result === 'Pass').length;
  const failCount = inspections.filter((i) => i.result === 'Fail').length;
  const hasFilters = search || resultFilter !== 'all' || batchFilter !== 'all' || startDate || endDate;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Page Header */}
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '16px' }}>
        <div>
          <h2 style={{ fontSize: '24px', fontWeight: '800', color: '#0f172a', letterSpacing: '-0.02em', margin: 0 }}>
            Fabric Quality Inspection (QA)
          </h2>
          <p style={{ fontSize: '13px', color: '#64748b', marginTop: '4px' }}>
            ASTM D5430 4-Point System scoring, configurable acceptance limits, tensile elasticity and manual visual evidence.
          </p>
        </div>

        <button
          onClick={() => {
            setEditingItem(null);
            setIsModalOpen(true);
          }}
          className="btn btn-primary"
        >
          <Plus size={18} />
          <span>New Fabric Inspection</span>
        </button>
      </div>

      {/* Mini Stats Banner */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
        <div style={{ padding: '16px 20px', borderRadius: '12px', backgroundColor: '#ffffff', border: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <div style={{ fontSize: '12px', color: '#64748b', fontWeight: '600' }}>Total Inspected</div>
            <div style={{ fontSize: '24px', fontWeight: '800', color: '#0f172a' }}>{inspections.length}</div>
          </div>
          <FileText size={28} color="#6366f1" />
        </div>

        <div style={{ padding: '16px 20px', borderRadius: '12px', backgroundColor: '#ecfdf5', border: '1px solid #a7f3d0', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <div style={{ fontSize: '12px', color: '#047857', fontWeight: '600' }}>Passed & Certified</div>
            <div style={{ fontSize: '24px', fontWeight: '800', color: '#065f46' }}>{passCount}</div>
          </div>
          <CheckCircle2 size={28} color="#10b981" />
        </div>

        <div style={{ padding: '16px 20px', borderRadius: '12px', backgroundColor: '#fef2f2', border: '1px solid #fecaca', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <div style={{ fontSize: '12px', color: '#b91c1c', fontWeight: '600' }}>Failed / Rework</div>
            <div style={{ fontSize: '24px', fontWeight: '800', color: '#991b1b' }}>{failCount}</div>
          </div>
          <XCircle size={28} color="#ef4444" />
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="filter-bar">
        <div className="search-input-group">
          <Search size={16} className="search-icon" />
          <input
            type="text"
            className="form-control"
            placeholder="Search Inspection ID, Batch, inspector or fabric..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'center' }}>
          <select
            className="form-select"
            style={{ width: 'auto', minWidth: '150px' }}
            value={batchFilter}
            onChange={(e) => setBatchFilter(e.target.value)}
          >
            <option value="all">All Batches</option>
            {batches.map((b) => (
              <option key={b._id} value={b.batchId}>
                {b.batchId}
              </option>
            ))}
          </select>

          <select
            className="form-select"
            style={{ width: 'auto', minWidth: '150px' }}
            value={resultFilter}
            onChange={(e) => setResultFilter(e.target.value)}
          >
            <option value="all">All Results</option>
            <option value="Pass">Pass Only</option>
            <option value="Fail">Fail Only</option>
          </select>

          <input
            type="date"
            className="form-control"
            style={{ width: 'auto' }}
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            title="Filter From Date"
          />
          <input
            type="date"
            className="form-control"
            style={{ width: 'auto' }}
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            title="Filter To Date"
          />

          {hasFilters && (
            <button onClick={handleClearFilters} className="btn btn-secondary btn-sm" title="Clear All Filters">
              <RotateCcw size={14} />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      {/* Inspections Table Card */}
      <div className="qms-card">
        <div className="table-responsive">
          <table className="qms-table">
            <thead>
              <tr>
                <th>Inspection ID</th>
                <th>Batch & Fabric</th>
                <th>Sample & GSM</th>
                <th>ASTM 4-Pt Score</th>
                <th>Tensile & Fastness</th>
                <th>Inspector</th>
                <th>Date</th>
                <th>Verdict</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="9" style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>
                    Loading inspection records...
                  </td>
                </tr>
              ) : inspections.length === 0 ? (
                <tr>
                  <td colSpan="9" style={{ textAlign: 'center', padding: '48px', color: '#94a3b8' }}>
                    <ShieldCheck size={40} style={{ margin: '0 auto 12px', display: 'block', opacity: 0.3 }} />
                    <div style={{ fontWeight: '600', fontSize: '15px' }}>No fabric inspection records found</div>
                    <div style={{ fontSize: '12px', marginTop: '4px' }}>
                      {hasFilters
                        ? 'Try adjusting or resetting your date, batch, or status filters.'
                        : 'Click "New Fabric Inspection" to perform a quality audit on a production batch.'}
                    </div>
                  </td>
                </tr>
              ) : (
                inspections.map((insp) => {
                  const limit = insp.maxAllowedScore ?? 28;
                  return (
                    <tr key={insp._id}>
                      <td>
                        <div style={{ fontWeight: '700', color: '#1e1b4b', fontFamily: 'monospace', fontSize: '13px' }}>
                          {insp.inspectionId}
                        </div>
                        {insp.images?.length > 0 && (
                          <div style={{ fontSize: '11px', color: '#6366f1' }}>
                            {insp.images.length} photo(s)
                          </div>
                        )}
                      </td>

                      <td>
                        <div style={{ fontWeight: '600', color: '#0f172a' }}>{insp.fabricName}</div>
                        <div style={{ fontSize: '11px', color: '#64748b', fontFamily: 'monospace' }}>
                          Batch: {insp.batchId} ({insp.fabricType})
                        </div>
                      </td>

                      <td>
                        <div style={{ fontWeight: '600' }}>{insp.fabricLengthInspected} m</div>
                        <div style={{ fontSize: '11px', color: '#64748b' }}>{insp.measuredGSM} g/m²</div>
                      </td>

                      <td>
                        <div
                          style={{
                            fontWeight: '800',
                            color: insp.fourPointScore <= limit ? '#059669' : '#dc2626',
                            fontSize: '14px',
                          }}
                        >
                          {insp.fourPointScore} pts
                        </div>
                        <div style={{ fontSize: '10px', color: '#64748b' }}>
                          Limit &le;{limit} • Raw {insp.totalPenaltyPoints || 0} pts
                        </div>
                      </td>

                      <td>
                        <div style={{ fontSize: '12px', fontWeight: '600' }}>{insp.tensileStrength} N</div>
                        <div style={{ fontSize: '11px', color: '#64748b' }}>
                          Grade {insp.colorFastness} • {insp.shrinkagePercent}% shk
                        </div>
                      </td>

                      <td style={{ fontSize: '13px', color: '#334155' }}>
                        {insp.inspectorName}
                      </td>

                      <td style={{ fontSize: '12px', color: '#64748b' }}>
                        {new Date(insp.inspectionDate).toLocaleDateString()}
                      </td>

                      <td>
                        <span className={`badge ${insp.result === 'Pass' ? 'badge-pass' : 'badge-fail'}`}>
                          {insp.result === 'Pass' ? '✓ PASS' : '✕ FAIL'}
                        </span>
                      </td>

                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', gap: '6px' }}>
                          <button
                            onClick={() => setViewingItem(insp)}
                            className="btn-icon"
                            title="View Full Inspection Details"
                          >
                            <Eye size={15} />
                          </button>
                          <button
                            onClick={() => setCertItem(insp)}
                            className="btn-icon"
                            style={{ color: '#4f46e5' }}
                            title="Generate Inspection Certificate"
                          >
                            <Award size={15} />
                          </button>
                          <button
                            onClick={() => {
                              setEditingItem(insp);
                              setIsModalOpen(true);
                            }}
                            className="btn-icon"
                            title="Edit Inspection Details"
                          >
                            <Edit2 size={15} />
                          </button>
                          <button
                            onClick={() => setDeleteCandidate(insp)}
                            className="btn-icon"
                            style={{ color: '#ef4444' }}
                            title="Delete Record"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create / Edit Inspection Modal */}
      <QualityInspectionModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={() => {
          fetchInspections();
          fetchBatchesForFilter();
        }}
        initialData={editingItem}
      />

      {/* View Full Inspection Details Modal */}
      <Modal
        isOpen={!!viewingItem}
        onClose={() => setViewingItem(null)}
        title={`Inspection Audit: ${viewingItem?.inspectionId}`}
        subtitle={`Batch ${viewingItem?.batchId} • ${viewingItem?.fabricName}`}
        maxWidth="660px"
      >
        {viewingItem && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ padding: '16px', borderRadius: '12px', backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <span style={{ fontSize: '11px', color: '#64748b', textTransform: 'uppercase' }}>Verdict</span>
                <div>
                  <span className={`badge ${viewingItem.result === 'Pass' ? 'badge-pass' : 'badge-fail'}`}>
                    {viewingItem.result}
                  </span>
                </div>
              </div>
              <div>
                <span style={{ fontSize: '11px', color: '#64748b', textTransform: 'uppercase' }}>ASTM 4-Point Score</span>
                <div style={{ fontSize: '15px', fontWeight: '800', color: viewingItem.fourPointScore <= (viewingItem.maxAllowedScore ?? 28) ? '#059669' : '#dc2626' }}>
                  {viewingItem.fourPointScore} pts / 100 yd² (Max {viewingItem.maxAllowedScore ?? 28})
                </div>
              </div>
              <div>
                <span style={{ fontSize: '11px', color: '#64748b', textTransform: 'uppercase' }}>Sample Inspected</span>
                <div style={{ fontSize: '14px', fontWeight: '600' }}>
                  {viewingItem.fabricLengthInspected} m × {viewingItem.fabricWidthInches || 58}&quot;
                </div>
              </div>
              <div>
                <span style={{ fontSize: '11px', color: '#64748b', textTransform: 'uppercase' }}>Measured GSM</span>
                <div style={{ fontSize: '14px', fontWeight: '700' }}>{viewingItem.measuredGSM} g/m²</div>
              </div>
              <div>
                <span style={{ fontSize: '11px', color: '#64748b', textTransform: 'uppercase' }}>Tensile Strength</span>
                <div style={{ fontSize: '14px', fontWeight: '600' }}>{viewingItem.tensileStrength} N</div>
              </div>
              <div>
                <span style={{ fontSize: '11px', color: '#64748b', textTransform: 'uppercase' }}>Fastness & Shrinkage</span>
                <div style={{ fontSize: '14px', fontWeight: '600' }}>
                  Grade {viewingItem.colorFastness}/5 (Min {viewingItem.minColorFastnessLimit ?? 3.5}) • {viewingItem.shrinkagePercent}% (Max {viewingItem.maxShrinkageLimit ?? 3.0}%)
                </div>
              </div>
            </div>

            <div style={{ fontSize: '12px', color: '#475569', backgroundColor: '#f5f3ff', padding: '10px 14px', borderRadius: '8px' }}>
              <strong>ASTM Penalty Breakdown ({viewingItem.totalPenaltyPoints || 0} raw pts):</strong>{' '}
              1-Pt: {viewingItem.defects1Pt || 0} | 2-Pt: {viewingItem.defects2Pt || 0} | 3-Pt: {viewingItem.defects3Pt || 0} | 4-Pt: {viewingItem.defects4Pt || 0}
              {' • '}
              <strong>Types:</strong> Warp {viewingItem.warpDefects}, Weft {viewingItem.weftDefects}, Stains {viewingItem.stainDefects}
            </div>

            <div>
              <span style={{ fontSize: '12px', fontWeight: '600', color: '#475569' }}>Quality Remarks:</span>
              <p style={{ fontSize: '13px', color: '#0f172a', backgroundColor: '#f1f5f9', padding: '10px', borderRadius: '8px', marginTop: '4px' }}>
                {viewingItem.qualityRemarks || 'No remarks entered.'}
              </p>
            </div>

            {viewingItem.images && viewingItem.images.length > 0 && (
              <div>
                <span style={{ fontSize: '12px', fontWeight: '600', color: '#475569', display: 'block', marginBottom: '6px' }}>
                  Manual Visual Inspection Photos:
                </span>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                  {viewingItem.images.map((src, idx) => (
                    <a key={idx} href={src} target="_blank" rel="noreferrer">
                      <img
                        src={src}
                        alt={`Fabric defect ${idx + 1}`}
                        style={{ width: '96px', height: '96px', objectFit: 'cover', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                      />
                    </a>
                  ))}
                </div>
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '12px', borderTop: '1px solid #e2e8f0' }}>
              <span style={{ fontSize: '12px', color: '#64748b' }}>
                Inspector: <strong>{viewingItem.inspectorName}</strong> • {new Date(viewingItem.inspectionDate).toLocaleDateString()}
              </span>
              <button type="button" className="btn btn-secondary" onClick={() => setViewingItem(null)}>
                Close
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* View Printable Certificate Modal */}
      <InspectionCertificateModal
        isOpen={!!certItem}
        onClose={() => setCertItem(null)}
        inspection={certItem}
      />

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={!!deleteCandidate}
        onClose={() => setDeleteCandidate(null)}
        title="Confirm Record Deletion"
        subtitle="This action cannot be undone"
        maxWidth="460px"
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px', color: '#b91c1c' }}>
            <AlertCircle size={32} />
            <div style={{ fontSize: '14px', color: '#334155', lineHeight: 1.5 }}>
              Are you sure you want to permanently delete fabric inspection record <strong>{deleteCandidate?.inspectionId}</strong>?
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '12px' }}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setDeleteCandidate(null)}
              disabled={actionLoading}
            >
              Cancel
            </button>
            <button
              type="button"
              className="btn btn-danger"
              onClick={handleDeleteConfirm}
              disabled={actionLoading}
            >
              {actionLoading ? 'Deleting...' : 'Delete Record'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default QualityInspectionList;
