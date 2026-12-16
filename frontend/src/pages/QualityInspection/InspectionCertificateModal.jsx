import React from 'react';
import { Printer } from 'lucide-react';
import Modal from '../../components/Modal';
import Logo from '../../components/Logo';

const InspectionCertificateModal = ({ isOpen, onClose, inspection }) => {
  if (!inspection) return null;

  const handlePrint = () => {
    window.print();
  };

  const isPassed = inspection.result === 'Pass';
  const maxScore = inspection.maxAllowedScore ?? 28;
  const maxShrinkage = inspection.maxShrinkageLimit ?? 3.0;
  const minFastness = inspection.minColorFastnessLimit ?? 3.5;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Official Fabric Inspection Certificate"
      subtitle="Standard ASTM D5430 Mill QA Audit Document"
      maxWidth="760px"
    >
      <div
        id="printable-certificate"
        style={{
          border: '2px solid #1e1b4b',
          borderRadius: '12px',
          padding: '28px',
          backgroundColor: '#ffffff',
          position: 'relative',
        }}
      >
        {/* Certificate Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '2px solid #e2e8f0', paddingBottom: '16px', marginBottom: '20px' }}>
          <div>
            <Logo size="md" showText={true} light={true} />
            <div style={{ fontSize: '11px', color: '#64748b', marginTop: '4px' }}>
              Textile Quality Assurance Division • Accreditation ISO 9001:2015
            </div>
          </div>

          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '12px', fontWeight: '700', color: '#4f46e5', textTransform: 'uppercase' }}>
              Certificate of Quality
            </div>
            <div style={{ fontSize: '14px', fontWeight: '800', fontFamily: 'monospace', color: '#0f172a' }}>
              {inspection.inspectionId}
            </div>
            <div style={{ fontSize: '11px', color: '#64748b' }}>
              Date: {new Date(inspection.inspectionDate).toLocaleDateString()}
            </div>
          </div>
        </div>

        {/* Verification Result Stamp */}
        <div
          style={{
            position: 'absolute',
            right: '40px',
            top: '110px',
            transform: 'rotate(-12deg)',
            padding: '8px 24px',
            borderRadius: '8px',
            border: isPassed ? '3px dashed #10b981' : '3px dashed #ef4444',
            color: isPassed ? '#059669' : '#dc2626',
            fontWeight: '900',
            fontSize: '22px',
            letterSpacing: '0.1em',
            textTransform: 'uppercase',
            opacity: 0.85,
            pointerEvents: 'none',
          }}
        >
          {isPassed ? '✓ PASS' : '✕ FAIL'}
        </div>

        {/* Fabric & Batch Details Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '20px', backgroundColor: '#f8fafc', padding: '16px', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
          <div>
            <span style={{ fontSize: '11px', color: '#64748b', textTransform: 'uppercase', display: 'block' }}>Production Batch ID</span>
            <strong style={{ fontSize: '15px', color: '#1e1b4b', fontFamily: 'monospace' }}>{inspection.batchId}</strong>
          </div>
          <div>
            <span style={{ fontSize: '11px', color: '#64748b', textTransform: 'uppercase', display: 'block' }}>Fabric Construction</span>
            <strong style={{ fontSize: '15px', color: '#0f172a' }}>{inspection.fabricName}</strong>
          </div>
          <div>
            <span style={{ fontSize: '11px', color: '#64748b', textTransform: 'uppercase', display: 'block' }}>Fabric Classification</span>
            <span style={{ fontSize: '13px', fontWeight: '600', color: '#4f46e5' }}>{inspection.fabricType}</span>
          </div>
          <div>
            <span style={{ fontSize: '11px', color: '#64748b', textTransform: 'uppercase', display: 'block' }}>Sample Inspected</span>
            <span style={{ fontSize: '13px', fontWeight: '600' }}>
              {inspection.fabricLengthInspected} Meters × {inspection.fabricWidthInches || 58}&quot; Width
            </span>
          </div>
        </div>

        {/* Technical Test Matrix */}
        <div style={{ marginBottom: '20px' }}>
          <div style={{ fontSize: '13px', fontWeight: '700', color: '#0f172a', marginBottom: '8px' }}>
            ASTM Technical Test Results & Configured Acceptance Criteria:
          </div>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
            <thead>
              <tr style={{ backgroundColor: '#f1f5f9', borderBottom: '1px solid #cbd5e1' }}>
                <th style={{ padding: '8px 12px', textAlign: 'left' }}>Parameter</th>
                <th style={{ padding: '8px 12px', textAlign: 'left' }}>Measured Value</th>
                <th style={{ padding: '8px 12px', textAlign: 'left' }}>Configured Limit</th>
                <th style={{ padding: '8px 12px', textAlign: 'left' }}>Status</th>
              </tr>
            </thead>
            <tbody>
              <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                <td style={{ padding: '8px 12px' }}>Fabric Weight (GSM)</td>
                <td style={{ padding: '8px 12px', fontWeight: '600' }}>{inspection.measuredGSM} g/m²</td>
                <td style={{ padding: '8px 12px', color: '#64748b' }}>Batch Spec Reference</td>
                <td style={{ padding: '8px 12px', color: '#059669', fontWeight: '700' }}>RECORDED</td>
              </tr>
              <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                <td style={{ padding: '8px 12px' }}>Tensile Strength</td>
                <td style={{ padding: '8px 12px', fontWeight: '600' }}>{inspection.tensileStrength} N</td>
                <td style={{ padding: '8px 12px', color: '#64748b' }}>&ge; 250 N</td>
                <td style={{ padding: '8px 12px', color: inspection.tensileStrength >= 250 ? '#059669' : '#dc2626', fontWeight: '700' }}>
                  {inspection.tensileStrength >= 250 ? 'PASS' : 'FAIL'}
                </td>
              </tr>
              <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                <td style={{ padding: '8px 12px' }}>Dimensional Shrinkage</td>
                <td style={{ padding: '8px 12px', fontWeight: '600' }}>{inspection.shrinkagePercent}%</td>
                <td style={{ padding: '8px 12px', color: '#64748b' }}>&le; {maxShrinkage}%</td>
                <td style={{ padding: '8px 12px', color: inspection.shrinkagePercent <= maxShrinkage ? '#059669' : '#dc2626', fontWeight: '700' }}>
                  {inspection.shrinkagePercent <= maxShrinkage ? 'PASS' : 'FAIL'}
                </td>
              </tr>
              <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                <td style={{ padding: '8px 12px' }}>Color Fastness to Wash</td>
                <td style={{ padding: '8px 12px', fontWeight: '600' }}>Grade {inspection.colorFastness} / 5</td>
                <td style={{ padding: '8px 12px', color: '#64748b' }}>&ge; Grade {minFastness}</td>
                <td style={{ padding: '8px 12px', color: inspection.colorFastness >= minFastness ? '#059669' : '#dc2626', fontWeight: '700' }}>
                  {inspection.colorFastness >= minFastness ? 'PASS' : 'FAIL'}
                </td>
              </tr>
              <tr style={{ borderBottom: '1px solid #cbd5e1' }}>
                <td style={{ padding: '8px 12px' }}>ASTM 4-Point Score</td>
                <td style={{ padding: '8px 12px', fontWeight: '700', color: inspection.fourPointScore <= maxScore ? '#059669' : '#dc2626' }}>
                  {inspection.fourPointScore} pts / 100 yd² ({inspection.totalPenaltyPoints || 0} raw pts)
                </td>
                <td style={{ padding: '8px 12px', color: '#64748b' }}>&le; {maxScore} pts / 100 yd²</td>
                <td style={{ padding: '8px 12px', color: inspection.fourPointScore <= maxScore ? '#059669' : '#dc2626', fontWeight: '700' }}>
                  {inspection.fourPointScore <= maxScore ? 'PASS' : 'FAIL'}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Defect Length & Category Summary */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '14px', fontSize: '12px', color: '#475569', marginBottom: '16px' }}>
          <span>1-Pt (&le;3&quot;): <strong>{inspection.defects1Pt || 0}</strong></span>
          <span>2-Pt (3&quot;-6&quot;): <strong>{inspection.defects2Pt || 0}</strong></span>
          <span>3-Pt (6&quot;-9&quot;): <strong>{inspection.defects3Pt || 0}</strong></span>
          <span>4-Pt (&gt;9&quot;): <strong>{inspection.defects4Pt || 0}</strong></span>
          <span>|</span>
          <span>Warp: <strong>{inspection.warpDefects}</strong></span>
          <span>Weft: <strong>{inspection.weftDefects}</strong></span>
          <span>Stains: <strong>{inspection.stainDefects}</strong></span>
        </div>

        {/* Remarks */}
        <div style={{ padding: '12px', borderRadius: '8px', backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', marginBottom: '18px' }}>
          <div style={{ fontSize: '11px', fontWeight: '700', textTransform: 'uppercase', color: '#64748b' }}>
            Inspector Evaluation Remarks:
          </div>
          <div style={{ fontSize: '13px', color: '#1e293b', marginTop: '4px' }}>
            {inspection.qualityRemarks}
          </div>
        </div>

        {/* Manual Inspection Evidence Photos */}
        {inspection.images && inspection.images.length > 0 && (
          <div style={{ marginBottom: '18px' }}>
            <div style={{ fontSize: '11px', fontWeight: '700', textTransform: 'uppercase', color: '#64748b', marginBottom: '8px' }}>
              Manual Visual Inspection Photos:
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
              {inspection.images.map((src, idx) => (
                <img
                  key={idx}
                  src={src}
                  alt={`Fabric Evidence ${idx + 1}`}
                  style={{ width: '90px', height: '90px', objectFit: 'cover', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                />
              ))}
            </div>
          </div>
        )}

        {/* Signatures */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', paddingTop: '16px', borderTop: '1px solid #cbd5e1' }}>
          <div>
            <div style={{ fontSize: '12px', color: '#64748b' }}>Verified Lead Inspector:</div>
            <div style={{ fontSize: '14px', fontWeight: '700', color: '#0f172a', fontFamily: 'serif' }}>
              {inspection.inspectorName}
            </div>
            <div style={{ fontSize: '11px', color: '#94a3b8' }}>Certified Textile QA Officer</div>
          </div>

          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '11px', color: '#64748b' }}>Audit Record ID</div>
            <div style={{ fontSize: '10px', color: '#94a3b8', fontFamily: 'monospace' }}>
              {inspection._id}
            </div>
          </div>
        </div>
      </div>

      {/* Action Footer */}
      <div className="no-print" style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '20px' }}>
        <button type="button" className="btn btn-secondary" onClick={onClose}>
          Close
        </button>
        <button type="button" className="btn btn-primary" onClick={handlePrint}>
          <Printer size={16} />
          <span>Print Certificate</span>
        </button>
      </div>
    </Modal>
  );
};

export default InspectionCertificateModal;
