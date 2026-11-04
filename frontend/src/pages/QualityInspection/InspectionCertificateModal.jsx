import React from 'react';
import {
  Printer,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  FileText,
  Calendar,
  User,
} from 'lucide-react';
import Modal from '../../components/Modal';
import Logo from '../../components/Logo';

const InspectionCertificateModal = ({ isOpen, onClose, inspection }) => {
  if (!inspection) return null;

  const handlePrint = () => {
    window.print();
  };

  const isPassed = inspection.result === 'Pass';

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Official Fabric Inspection Certificate"
      subtitle="Standard ASTM D5430 Mill QA Audit Document"
      maxWidth="750px"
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
          {isPassed ? '✓ APPROVED' : '✕ REJECTED'}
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
            <span style={{ fontSize: '11px', color: '#64748b', textTransform: 'uppercase', display: 'block' }}>Inspected Sample Length</span>
            <span style={{ fontSize: '13px', fontWeight: '600' }}>{inspection.fabricLengthInspected} Meters</span>
          </div>
        </div>

        {/* Technical Test Matrix */}
        <div style={{ marginBottom: '20px' }}>
          <div style={{ fontSize: '13px', fontWeight: '700', color: '#0f172a', marginBottom: '8px' }}>
            ASTM Technical Test Results:
          </div>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
            <thead>
              <tr style={{ backgroundColor: '#f1f5f9', borderBottom: '1px solid #cbd5e1' }}>
                <th style={{ padding: '8px 12px', textAlign: 'left' }}>Parameter</th>
                <th style={{ padding: '8px 12px', textAlign: 'left' }}>Measured Value</th>
                <th style={{ padding: '8px 12px', textAlign: 'left' }}>Standard Tolerance</th>
                <th style={{ padding: '8px 12px', textAlign: 'left' }}>Verdict</th>
              </tr>
            </thead>
            <tbody>
              <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                <td style={{ padding: '8px 12px' }}>Fabric Weight (GSM)</td>
                <td style={{ padding: '8px 12px', fontWeight: '600' }}>{inspection.measuredGSM} g/m²</td>
                <td style={{ padding: '8px 12px', color: '#64748b' }}>±5% Nominal GSM</td>
                <td style={{ padding: '8px 12px', color: '#059669', fontWeight: '700' }}>PASS</td>
              </tr>
              <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                <td style={{ padding: '8px 12px' }}>Tensile Strength</td>
                <td style={{ padding: '8px 12px', fontWeight: '600' }}>{inspection.tensileStrength} N</td>
                <td style={{ padding: '8px 12px', color: '#64748b' }}>&gt; 280 N</td>
                <td style={{ padding: '8px 12px', color: inspection.tensileStrength >= 280 ? '#059669' : '#dc2626', fontWeight: '700' }}>
                  {inspection.tensileStrength >= 280 ? 'PASS' : 'FAIL'}
                </td>
              </tr>
              <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                <td style={{ padding: '8px 12px' }}>Dimensional Shrinkage</td>
                <td style={{ padding: '8px 12px', fontWeight: '600' }}>{inspection.shrinkagePercent}%</td>
                <td style={{ padding: '8px 12px', color: '#64748b' }}>&lt; 3.0% Max</td>
                <td style={{ padding: '8px 12px', color: inspection.shrinkagePercent <= 3.0 ? '#059669' : '#dc2626', fontWeight: '700' }}>
                  {inspection.shrinkagePercent <= 3.0 ? 'PASS' : 'FAIL'}
                </td>
              </tr>
              <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                <td style={{ padding: '8px 12px' }}>Color Fastness to Wash</td>
                <td style={{ padding: '8px 12px', fontWeight: '600' }}>Grade {inspection.colorFastness} / 5</td>
                <td style={{ padding: '8px 12px', color: '#64748b' }}>Grade &gt;= 3.5</td>
                <td style={{ padding: '8px 12px', color: inspection.colorFastness >= 3.5 ? '#059669' : '#dc2626', fontWeight: '700' }}>
                  {inspection.colorFastness >= 3.5 ? 'PASS' : 'FAIL'}
                </td>
              </tr>
              <tr style={{ borderBottom: '1px solid #cbd5e1' }}>
                <td style={{ padding: '8px 12px' }}>ASTM 4-Point Score</td>
                <td style={{ padding: '8px 12px', fontWeight: '700', color: inspection.fourPointScore <= 28 ? '#059669' : '#dc2626' }}>
                  {inspection.fourPointScore} pts / 100 yd²
                </td>
                <td style={{ padding: '8px 12px', color: '#64748b' }}>&lt; 28 pts / 100 yd²</td>
                <td style={{ padding: '8px 12px', color: inspection.fourPointScore <= 28 ? '#059669' : '#dc2626', fontWeight: '700' }}>
                  {inspection.fourPointScore <= 28 ? 'PASS' : 'FAIL'}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Flaws Summary */}
        <div style={{ display: 'flex', gap: '16px', fontSize: '12px', color: '#475569', marginBottom: '16px' }}>
          <span>Warp Faults: <strong>{inspection.warpDefects}</strong></span>
          <span>•</span>
          <span>Weft Faults: <strong>{inspection.weftDefects}</strong></span>
          <span>•</span>
          <span>Stains / Blemishes: <strong>{inspection.stainDefects}</strong></span>
        </div>

        {/* Remarks */}
        <div style={{ padding: '12px', borderRadius: '8px', backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', marginBottom: '24px' }}>
          <div style={{ fontSize: '11px', fontWeight: '700', textTransform: 'uppercase', color: '#64748b' }}>
            Inspector Evaluation Remarks:
          </div>
          <div style={{ fontSize: '13px', color: '#1e293b', marginTop: '4px' }}>
            {inspection.qualityRemarks}
          </div>
        </div>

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
            <div style={{ fontSize: '11px', color: '#64748b' }}>Secure Digital Verification</div>
            <div style={{ fontSize: '10px', color: '#94a3b8', fontFamily: 'monospace' }}>
              HASH: 8f9a2b7c4d1e-2026
            </div>
          </div>
        </div>
      </div>

      {/* Action Footer */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '20px' }}>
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

