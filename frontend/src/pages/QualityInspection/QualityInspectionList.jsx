import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  Plus,
  Search,
  Filter,
  Eye,
  Edit2,
  Trash2,
  Award,
  CheckCircle2,
  XCircle,
  FileText,
  AlertCircle,
  Layers,
} from 'lucide-react';
import api from '../../services/api';
import QualityInspectionModal from './QualityInspectionModal';
import InspectionCertificateModal from './InspectionCertificateModal';
import Modal from '../../components/Modal';

const QualityInspectionList = () => {
  const [inspections, setInspections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [resultFilter, setResultFilter] = useState('all');

  // Modals
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [certItem, setCertItem] = useState(null);
  const [deleteCandidate, setDeleteCandidate] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchInspections = async () => {
    try {
      setLoading(true);
      const params = {};
      if (search) params.search = search;
      if (resultFilter !== 'all') params.result = resultFilter;

      const res = await api.get('/quality-inspections', { params });
      if (res.data?.success) {
        setInspections(res.data.data);
      }
    } catch (err) {
      console.error('Failed to load quality inspections:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      fetchInspections();
    }, 250);
    return () => clearTimeout(delayDebounce);
  }, [search, resultFilter]);

  const handleDeleteConfirm = async () => {
    if (!deleteCandidate) return;
    setActionLoading(true);
    try {
      await api.delete(`/quality-inspections/${deleteCandidate._id}`);
      setDeleteCandidate(null);
      fetchInspections();
    } catch (err) {
      alert(err.response?.data?.message || 'Error deleting inspection record.');
    } finally {
      setActionLoading(false);
    }
  };

  const passCount = inspections.filter((i) => i.result === 'Pass').length;
  const failCount = inspections.filter((i) => i.result === 'Fail').length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Page Header */}
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '16px' }}>
        <div>
          <h2 style={{ fontSize: '24px', fontWeight: '800', color: '#0f172a', letterSpacing: '-0.02em', margin: 0 }}>
            Fabric Quality Inspection (QA)
          </h2>
          <p style={{ fontSize: '13px', color: '#64748b', marginTop: '4px' }}>
            ASTM D5430 4-Point System scoring, fabric GSM verification, tensile elasticity and defect auditing.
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
            placeholder="Search by Inspection ID, Batch ID, inspector or fabric..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          <select
            className="form-select"
            style={{ width: 'auto', minWidth: '160px' }}
            value={resultFilter}
            onChange={(e) => setResultFilter(e.target.value)}
          >
            <option value="all">All Results</option>
            <option value="Pass">Passed Only (Approved)</option>
            <option value="Fail">Failed Only (Rejected)</option>
          </select>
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
                <th>Length & GSM</th>
                <th>4-Point Score</th>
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
                      Click "New Fabric Inspection" to perform a quality audit on a production batch.
                    </div>
                  </td>
                </tr>
              ) : (
                inspections.map((insp) => (
                  <tr key={insp._id}>
                    <td>
                      <div style={{ fontWeight: '700', color: '#1e1b4b', fontFamily: 'monospace', fontSize: '13px' }}>
                        {insp.inspectionId}
                      </div>
                      {insp.images?.length > 0 && (
                        <div style={{ fontSize: '11px', color: '#6366f1' }}>
                          📷 {insp.images.length} photos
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
                          color: insp.fourPointScore <= 28 ? '#059669' : '#dc2626',
                          fontSize: '14px',
                        }}
                      >
                        {insp.fourPointScore} pts
                      </div>
                      <div style={{ fontSize: '10px', color: '#64748b' }}>
                        W:{insp.warpDefects} | F:{insp.weftDefects} | S:{insp.stainDefects}
                      </div>
                    </td>

                    <td>
                      <div style={{ fontSize: '12px', fontWeight: '600' }}>{insp.tensileStrength} N</div>
                      <div style={{ fontSize: '11px', color: '#64748b' }}>Grade {insp.colorFastness} • {insp.shrinkagePercent}% shk</div>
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
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create / Edit Inspection Modal */}
      <QualityInspectionModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={fetchInspections}
        initialData={editingItem}
      />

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

