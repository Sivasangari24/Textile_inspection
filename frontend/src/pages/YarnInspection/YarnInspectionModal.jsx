import React, { useState, useEffect, useRef } from 'react';
import {
  RotateCw,
  Save,
  CheckCircle2,
  XCircle,
  Clock,
  Camera,
  Upload,
  X,
  RefreshCw,
  Info,
} from 'lucide-react';
import Modal from '../../components/Modal';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const YARN_TYPES = [
  'Ring Spun Combed',
  'Ring Spun Carded',
  'Open-End Rotor',
  'Vortex / Air Jet',
  'Filament Yarn',
  'Texturized Yarn',
  'Slub Yarn',
  'Melange Yarn',
  'Other',
];

const STATUS_OPTIONS = ['Pending', 'Approved', 'Rejected'];
const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
const ALLOWED_EXT_REGEX = /\.(jpg|jpeg|png|webp)$/i;
const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10MB
const MAX_IMAGES_COUNT = 5;

const YarnInspectionModal = ({ isOpen, onClose, onSuccess, initialData = null }) => {
  const isEdit = !!initialData;
  const { user, showToast } = useAuth();

  const [formData, setFormData] = useState({
    yarnInspectionId: '',
    yarnType: 'Ring Spun Combed',
    yarnMaterial: '',
    yarnCount: '',
    yarnColor: '',
    lotNumber: '',
    supplierName: '',
    supplierDetails: '',
    yarnStrength: '',
    yarnUniformity: '',
    hairinessIndex: '',
    defectsObservations: '',
    inspectionDate: new Date().toISOString().split('T')[0],
    status: 'Pending',
    inspectorRemarks: '',
    inspectorName: user?.name || '',
  });

  // Image states: existing server images + newly selected/captured files
  const [existingImages, setExistingImages] = useState([]);
  const [newImages, setNewImages] = useState([]); // Array<{ file, preview, source: 'upload' | 'camera' }>
  const [imageError, setImageError] = useState('');

  // Camera capture states
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const uploadInputRef = useRef(null);
  const nativeCameraInputRef = useRef(null);
  const replaceInputRef = useRef(null);
  const [replaceTarget, setReplaceTarget] = useState(null); // { type: 'existing' | 'new', index: number }

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const stopCameraStream = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  const fetchNextId = async () => {
    try {
      const res = await api.get('/yarn-inspections/next-id');
      if (res.data?.nextId) {
        setFormData((prev) => ({ ...prev, yarnInspectionId: res.data.nextId }));
      }
    } catch (err) {
      console.warn('Could not auto-generate yarn ID:', err.message);
    }
  };

  useEffect(() => {
    if (initialData) {
      setFormData({
        yarnInspectionId: initialData.yarnInspectionId || '',
        yarnType: initialData.yarnType || 'Ring Spun Combed',
        yarnMaterial: initialData.yarnMaterial || '',
        yarnCount: initialData.yarnCount || '',
        yarnColor: initialData.yarnColor || '',
        lotNumber: initialData.lotNumber || '',
        supplierName: initialData.supplierName || '',
        supplierDetails: initialData.supplierDetails || '',
        yarnStrength: initialData.yarnStrength ?? '',
        yarnUniformity: initialData.yarnUniformity ?? '',
        hairinessIndex: initialData.hairinessIndex ?? '',
        defectsObservations: initialData.defectsObservations || '',
        inspectionDate: initialData.inspectionDate
          ? new Date(initialData.inspectionDate).toISOString().split('T')[0]
          : new Date().toISOString().split('T')[0],
        status: initialData.status || 'Pending',
        inspectorRemarks: initialData.inspectorRemarks || '',
        inspectorName: initialData.inspectorName || user?.name || '',
      });
      setExistingImages(initialData.images || []);
      setNewImages([]);
    } else {
      setFormData({
        yarnInspectionId: '',
        yarnType: 'Ring Spun Combed',
        yarnMaterial: '',
        yarnCount: '',
        yarnColor: '',
        lotNumber: '',
        supplierName: '',
        supplierDetails: '',
        yarnStrength: '',
        yarnUniformity: '',
        hairinessIndex: '',
        defectsObservations: '',
        inspectionDate: new Date().toISOString().split('T')[0],
        status: 'Pending',
        inspectorRemarks: '',
        inspectorName: user?.name || '',
      });
      setExistingImages([]);
      setNewImages([]);
      if (isOpen) fetchNextId();
    }
    setError('');
    setImageError('');
    setCameraError('');
    stopCameraStream();
  }, [initialData, isOpen]);

  // Cleanup camera & object URLs on unmount or close
  useEffect(() => {
    return () => {
      stopCameraStream();
    };
  }, []);

  const handleCloseModal = () => {
    stopCameraStream();
    onClose();
  };

  const hasStrength = formData.yarnStrength !== '' && Number(formData.yarnStrength) > 0;
  const hasUniformity = formData.yarnUniformity !== '' && Number(formData.yarnUniformity) >= 0;
  const hasValidMetrics = hasStrength && hasUniformity;

  const strengthPass = hasStrength && Number(formData.yarnStrength) >= 16.0;
  const uniformityPass = hasUniformity && Number(formData.yarnUniformity) <= 13.5;

  const handleQualityChange = (field, rawVal) => {
    const updated = { ...formData, [field]: rawVal };
    const sValid = updated.yarnStrength !== '' && Number(updated.yarnStrength) > 0;
    const uValid = updated.yarnUniformity !== '' && Number(updated.yarnUniformity) >= 0;

    if (sValid && uValid) {
      const s = Number(updated.yarnStrength);
      const u = Number(updated.yarnUniformity);
      if (s < 14 || u > 16) {
        updated.status = 'Rejected';
      } else if (s >= 16 && u <= 13.5) {
        updated.status = 'Approved';
      } else {
        updated.status = 'Pending';
      }
    } else {
      updated.status = 'Pending';
    }

    setFormData(updated);
  };

  const validateImageFile = (file) => {
    if (!file) return 'No file selected.';
    const mimeOk = ALLOWED_MIME_TYPES.includes(file.type.toLowerCase());
    const extOk = ALLOWED_EXT_REGEX.test(file.name);
    if (!mimeOk || !extOk) {
      return `Invalid format for "${file.name}". Only JPG, JPEG, PNG, and WEBP images are supported.`;
    }
    if (file.size > MAX_FILE_SIZE_BYTES) {
      return `Image "${file.name}" exceeds the 10MB size limit.`;
    }
    return null;
  };

  const readFileAsDataUrl = (file) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result);
      reader.onerror = () => reject(new Error('Failed to read selected image file.'));
      reader.readAsDataURL(file);
    });

  const addValidatedFiles = async (fileList, source = 'upload') => {
    setImageError('');
    const files = Array.from(fileList || []);
    if (files.length === 0) return;

    const currentTotal = existingImages.length + newImages.length;
    if (currentTotal + files.length > MAX_IMAGES_COUNT) {
      setImageError(`Maximum ${MAX_IMAGES_COUNT} yarn images allowed per inspection.`);
      return;
    }

    const validEntries = [];
    for (const file of files) {
      const validationMsg = validateImageFile(file);
      if (validationMsg) {
        setImageError(validationMsg);
        return;
      }
      const preview = await readFileAsDataUrl(file);
      validEntries.push({ file, preview, source });
    }

    setNewImages((prev) => [...prev, ...validEntries]);
  };

  // Start device camera stream
  const handleStartCamera = async () => {
    setCameraError('');
    setImageError('');

    const currentTotal = existingImages.length + newImages.length;
    if (currentTotal >= MAX_IMAGES_COUNT) {
      setImageError(`Maximum ${MAX_IMAGES_COUNT} yarn images reached. Remove an image first to capture another.`);
      return;
    }

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      // Fallback to native mobile camera input
      if (nativeCameraInputRef.current) {
        nativeCameraInputRef.current.click();
      } else {
        setCameraError('Camera capture is not supported in this browser. Please use Upload Yarn Image.');
      }
      return;
    }

    try {
      let stream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: 'environment' } },
          audio: false,
        });
      } catch {
        stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      }
      streamRef.current = stream;
      setCameraActive(true);
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      }, 50);
    } catch (err) {
      setCameraError('Could not access device camera (permission denied or no camera found). Opening fallback capture...');
      if (nativeCameraInputRef.current) {
        nativeCameraInputRef.current.click();
      }
    }
  };

  // Capture photo frame from live video stream
  const handleSnapPhoto = () => {
    if (!videoRef.current) return;
    const video = videoRef.current;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 1280;
    canvas.height = video.videoHeight || 720;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    canvas.toBlob(
      async (blob) => {
        if (!blob) {
          setCameraError('Failed to capture image frame from camera.');
          return;
        }
        const capturedFile = new File([blob], `yarn-capture-${Date.now()}.jpg`, {
          type: 'image/jpeg',
        });
        await addValidatedFiles([capturedFile], 'camera');
        stopCameraStream();
      },
      'image/jpeg',
      0.92
    );
  };

  const handleRemoveExisting = (index) => {
    setExistingImages((prev) => prev.filter((_, i) => i !== index));
    setImageError('');
  };

  const handleRemoveNew = (index) => {
    setNewImages((prev) => prev.filter((_, i) => i !== index));
    setImageError('');
  };

  const triggerReplace = (type, index) => {
    setReplaceTarget({ type, index });
    if (replaceInputRef.current) {
      replaceInputRef.current.value = '';
      replaceInputRef.current.click();
    }
  };

  const handleReplaceSelected = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !replaceTarget) return;

    const validationMsg = validateImageFile(file);
    if (validationMsg) {
      setImageError(validationMsg);
      setReplaceTarget(null);
      return;
    }

    const preview = await readFileAsDataUrl(file);
    if (replaceTarget.type === 'existing') {
      setExistingImages((prev) => prev.filter((_, i) => i !== replaceTarget.index));
      setNewImages((prev) => [...prev, { file, preview, source: 'upload' }]);
    } else {
      setNewImages((prev) =>
        prev.map((item, i) => (i === replaceTarget.index ? { file, preview, source: 'upload' } : item))
      );
    }
    setImageError('');
    setReplaceTarget(null);
  };

  const totalImagesCount = existingImages.length + newImages.length;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setImageError('');

    if (!formData.yarnMaterial.trim()) {
      setError('Yarn material composition is required.');
      return;
    }
    if (!formData.yarnCount.trim()) {
      setError('Yarn count is required.');
      return;
    }
    if (!formData.yarnColor.trim()) {
      setError('Yarn colour is required.');
      return;
    }
    if (!formData.lotNumber.trim()) {
      setError('Yarn lot/batch number is required.');
      return;
    }
    if (!formData.supplierName.trim()) {
      setError('Supplier name is required.');
      return;
    }
    if (!hasStrength) {
      setError('Valid recorded yarn strength (RKM / cN/tex) is required.');
      return;
    }
    if (!hasUniformity) {
      setError('Valid recorded yarn uniformity (CVm%) is required.');
      return;
    }
    if (!formData.inspectorName.trim()) {
      setError('Inspector name is required.');
      return;
    }

    // Yarn image is mandatory before submitting a new inspection (or if existing images were all removed)
    const imageMandatory = !isEdit || (initialData?.images && initialData.images.length > 0);
    if (imageMandatory && totalImagesCount === 0) {
      const msg = 'Yarn inspection image is mandatory. Please capture or upload at least one yarn image.';
      setImageError(msg);
      setError(msg);
      return;
    }

    setLoading(true);
    try {
      const submitData = new FormData();
      Object.keys(formData).forEach((key) => {
        if (key === 'yarnStrength' || key === 'yarnUniformity') {
          submitData.append(key, Number(formData[key]));
        } else if (key === 'hairinessIndex') {
          submitData.append(key, formData.hairinessIndex !== '' ? Number(formData.hairinessIndex) : 0);
        } else {
          submitData.append(key, formData[key]);
        }
      });

      submitData.append('images', JSON.stringify(existingImages));
      newImages.forEach((entry) => {
        submitData.append('images', entry.file);
      });

      if (isEdit) {
        await api.put(`/yarn-inspections/${initialData._id}`, submitData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        showToast(`Yarn inspection ${formData.yarnInspectionId} updated.`, 'success');
      } else {
        await api.post('/yarn-inspections', submitData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        showToast(`Yarn inspection ${formData.yarnInspectionId} saved with ${totalImagesCount} image(s).`, 'success');
      }
      stopCameraStream();
      onSuccess();
      onClose();
    } catch (err) {
      const msg = err.response?.data?.message || 'Error saving yarn inspection record.';
      setError(msg);
      showToast(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleCloseModal}
      title={isEdit ? `Edit Yarn Inspection: ${initialData.yarnInspectionId}` : 'New Pre-Production Yarn Quality Inspection'}
      subtitle="Record laboratory yarn strength (cN/tex), uniformity (CVm%), count, defects, and yarn inspection photos"
      maxWidth="780px"
    >
      {error && (
        <div style={{ padding: '12px', borderRadius: '8px', backgroundColor: '#fee2e2', color: '#b91c1c', fontSize: '13px', marginBottom: '18px' }}>
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate>
        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Yarn Inspection ID *</label>
            <div style={{ display: 'flex', gap: '8px' }}>
              <input
                type="text"
                className="form-control"
                value={formData.yarnInspectionId}
                onChange={(e) => setFormData({ ...formData, yarnInspectionId: e.target.value.toUpperCase() })}
                required
                style={{ fontFamily: 'monospace', fontWeight: '700' }}
              />
              {!isEdit && (
                <button
                  type="button"
                  onClick={fetchNextId}
                  className="btn btn-secondary btn-sm"
                  title="Generate Unique Yarn ID"
                >
                  <RotateCw size={14} />
                </button>
              )}
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Yarn Spinning Type *</label>
            <select
              className="form-select"
              value={formData.yarnType}
              onChange={(e) => setFormData({ ...formData, yarnType: e.target.value })}
              required
            >
              {YARN_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="form-row">
          <div className="form-group" style={{ flex: 2 }}>
            <label className="form-label">Yarn Material Composition *</label>
            <input
              type="text"
              className="form-control"
              placeholder="e.g. 100% Giza Combed Ring-Spun Cotton"
              value={formData.yarnMaterial}
              onChange={(e) => setFormData({ ...formData, yarnMaterial: e.target.value })}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Yarn Count (Ne / Nm / Denier) *</label>
            <input
              type="text"
              className="form-control"
              placeholder="e.g. 40s Ne Compact"
              value={formData.yarnCount}
              onChange={(e) => setFormData({ ...formData, yarnCount: e.target.value })}
              required
            />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Yarn Colour *</label>
            <input
              type="text"
              className="form-control"
              placeholder="e.g. Raw Greige White"
              value={formData.yarnColor}
              onChange={(e) => setFormData({ ...formData, yarnColor: e.target.value })}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Yarn Lot / Batch No *</label>
            <input
              type="text"
              className="form-control"
              placeholder="e.g. LOT-GZ-8821"
              value={formData.lotNumber}
              onChange={(e) => setFormData({ ...formData, lotNumber: e.target.value })}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Supplier / Mill Name *</label>
            <input
              type="text"
              className="form-control"
              placeholder="e.g. Nile Valley Spinners Ltd"
              value={formData.supplierName}
              onChange={(e) => setFormData({ ...formData, supplierName: e.target.value })}
              required
            />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Supplier Mill Location / Certification Details</label>
          <input
            type="text"
            className="form-control"
            placeholder="e.g. Spinning Unit #4, ISO 9001:2015 certified"
            value={formData.supplierDetails}
            onChange={(e) => setFormData({ ...formData, supplierDetails: e.target.value })}
          />
        </div>

        {/* Recorded Physical Quality Parameters */}
        <div style={{ padding: '16px', borderRadius: '12px', backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', margin: '8px 0 16px' }}>
          <div style={{ fontSize: '13px', fontWeight: '700', color: '#1e1b4b', marginBottom: '10px' }}>
            Recorded Laboratory Yarn Test Measurements
          </div>

          <div className="form-row">
            <div className="form-group" style={{ marginBottom: '6px' }}>
              <label className="form-label">Yarn Strength (cN/tex) *</label>
              <input
                type="number"
                step="0.1"
                min="0.1"
                placeholder="Enter tested strength"
                className="form-control"
                value={formData.yarnStrength}
                onChange={(e) => handleQualityChange('yarnStrength', e.target.value)}
                required
              />
              <span style={{ fontSize: '11px', color: '#64748b' }}>Target &ge; 16.0 cN/tex (Min 14.0)</span>
            </div>

            <div className="form-group" style={{ marginBottom: '6px' }}>
              <label className="form-label">Uniformity CVm (%) *</label>
              <input
                type="number"
                step="0.1"
                min="0"
                placeholder="Enter tested CVm%"
                className="form-control"
                value={formData.yarnUniformity}
                onChange={(e) => handleQualityChange('yarnUniformity', e.target.value)}
                required
              />
              <span style={{ fontSize: '11px', color: '#64748b' }}>Target &le; 13.5% CVm (Max 16.0%)</span>
            </div>

            <div className="form-group" style={{ marginBottom: '6px' }}>
              <label className="form-label">Hairiness Index (H)</label>
              <input
                type="number"
                step="0.1"
                min="0"
                placeholder="Optional H index"
                className="form-control"
                value={formData.hairinessIndex}
                onChange={(e) => setFormData({ ...formData, hairinessIndex: e.target.value })}
              />
              <span style={{ fontSize: '11px', color: '#64748b' }}>Target &lt; 5.5</span>
            </div>
          </div>

          {hasValidMetrics ? (
            <div style={{ marginTop: '10px', padding: '10px 12px', borderRadius: '8px', backgroundColor: '#ffffff', border: '1px solid #e2e8f0', display: 'flex', flexWrap: 'wrap', gap: '14px', fontSize: '12px' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', color: strengthPass ? '#059669' : '#dc2626', fontWeight: '600' }}>
                {strengthPass ? <CheckCircle2 size={14} /> : <XCircle size={14} />}
                Strength: {formData.yarnStrength} cN/tex ({strengthPass ? 'Meets Target' : 'Below Benchmark'})
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', color: uniformityPass ? '#059669' : '#dc2626', fontWeight: '600' }}>
                {uniformityPass ? <CheckCircle2 size={14} /> : <XCircle size={14} />}
                Uniformity: {formData.yarnUniformity}% CVm ({uniformityPass ? 'Uniform' : 'High Variation'})
              </span>
            </div>
          ) : (
            <div style={{ marginTop: '10px', padding: '8px 12px', borderRadius: '8px', backgroundColor: '#fffbeb', color: '#92400e', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Clock size={14} />
              <span>Enter valid Yarn Strength and Uniformity CVm% measurements to evaluate lot status.</span>
            </div>
          )}
        </div>

        <div className="form-group">
          <label className="form-label">Yarn Defects & Physical Observations</label>
          <input
            type="text"
            className="form-control"
            placeholder="Document neps count per km, slubs, thin/thick places, twist uniformity..."
            value={formData.defectsObservations}
            onChange={(e) => setFormData({ ...formData, defectsObservations: e.target.value })}
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Inspection Date *</label>
            <input
              type="date"
              className="form-control"
              value={formData.inspectionDate}
              onChange={(e) => setFormData({ ...formData, inspectionDate: e.target.value })}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Inspector Name *</label>
            <input
              type="text"
              className="form-control"
              placeholder="Enter inspector full name"
              value={formData.inspectorName}
              onChange={(e) => setFormData({ ...formData, inspectorName: e.target.value })}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Inspection Status *</label>
            <select
              className="form-select"
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value })}
            >
              {STATUS_OPTIONS.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Inspector Remarks & Action Directive</label>
          <textarea
            rows="2"
            className="form-control"
            placeholder="Approved for warping beam, rejected due to low tenacity, or pending lab conditioning..."
            value={formData.inspectorRemarks}
            onChange={(e) => setFormData({ ...formData, inspectorRemarks: e.target.value })}
          />
        </div>

        {/* Yarn Image Capture & Upload Section */}
        <div
          className="form-group"
          style={{
            padding: '16px',
            borderRadius: '12px',
            backgroundColor: '#f8fafc',
            border: imageError ? '1.5px solid #ef4444' : '1px solid #e2e8f0',
          }}
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '8px', marginBottom: '10px' }}>
            <div>
              <label className="form-label" style={{ marginBottom: '2px' }}>
                Yarn Inspection Images * ({totalImagesCount}/{MAX_IMAGES_COUNT} attached)
              </label>
              <div style={{ fontSize: '11px', color: '#64748b' }}>
                Supported formats: JPG, JPEG, PNG, WEBP (Max 10MB each • Mandatory for new inspection)
              </div>
            </div>

            {/* Action Buttons: Capture & Upload */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              <button
                type="button"
                onClick={handleStartCamera}
                className="btn btn-navy btn-sm"
                disabled={loading || totalImagesCount >= MAX_IMAGES_COUNT}
              >
                <Camera size={15} />
                <span>Capture Yarn Image</span>
              </button>

              <button
                type="button"
                onClick={() => uploadInputRef.current?.click()}
                className="btn btn-primary btn-sm"
                disabled={loading || totalImagesCount >= MAX_IMAGES_COUNT}
              >
                <Upload size={15} />
                <span>Upload Yarn Image</span>
              </button>
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              fontSize: '11px',
              color: '#475569',
              backgroundColor: '#f1f5f9',
              padding: '8px 10px',
              borderRadius: '8px',
              marginBottom: '12px',
            }}
          >
            <Info size={14} color="#6366f1" style={{ flexShrink: 0 }} />
            <span>
              Images are captured/uploaded for manual inspector verification and saved securely with this Yarn Inspection ID.
            </span>
          </div>

          {/* Hidden File Inputs */}
          <input
            ref={uploadInputRef}
            type="file"
            multiple
            accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
            onChange={(e) => {
              addValidatedFiles(e.target.files, 'upload');
              e.target.value = '';
            }}
            style={{ display: 'none' }}
          />
          <input
            ref={nativeCameraInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            capture="environment"
            onChange={(e) => {
              addValidatedFiles(e.target.files, 'camera');
              e.target.value = '';
            }}
            style={{ display: 'none' }}
          />
          <input
            ref={replaceInputRef}
            type="file"
            accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
            onChange={handleReplaceSelected}
            style={{ display: 'none' }}
          />

          {/* Live Camera Capture Viewfinder */}
          {cameraActive && (
            <div
              style={{
                marginBottom: '14px',
                padding: '12px',
                borderRadius: '10px',
                backgroundColor: '#0b132b',
                border: '1px solid #4f46e5',
                textAlign: 'center',
              }}
            >
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                style={{
                  width: '100%',
                  maxHeight: '260px',
                  borderRadius: '8px',
                  backgroundColor: '#000',
                  objectFit: 'cover',
                }}
              />
              <div style={{ display: 'flex', justifyContent: 'center', gap: '10px', marginTop: '10px' }}>
                <button
                  type="button"
                  onClick={handleSnapPhoto}
                  className="btn btn-primary btn-sm"
                >
                  <Camera size={14} />
                  <span>Take Photo</span>
                </button>
                <button
                  type="button"
                  onClick={stopCameraStream}
                  className="btn btn-secondary btn-sm"
                >
                  Cancel Camera
                </button>
              </div>
            </div>
          )}

          {cameraError && (
            <div style={{ padding: '8px 12px', borderRadius: '6px', backgroundColor: '#fffbeb', color: '#92400e', fontSize: '12px', marginBottom: '10px' }}>
              {cameraError}
            </div>
          )}

          {imageError && (
            <div style={{ padding: '8px 12px', borderRadius: '6px', backgroundColor: '#fee2e2', color: '#b91c1c', fontSize: '12px', marginBottom: '10px', fontWeight: '600' }}>
              {imageError}
            </div>
          )}

          {/* Image Preview Gallery */}
          {totalImagesCount > 0 ? (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
              {existingImages.map((imgSrc, idx) => (
                <div
                  key={`existing-${idx}`}
                  style={{
                    position: 'relative',
                    width: '104px',
                    borderRadius: '10px',
                    overflow: 'hidden',
                    border: '1px solid #cbd5e1',
                    backgroundColor: '#ffffff',
                  }}
                >
                  <img
                    src={imgSrc}
                    alt={`Saved Yarn ${idx + 1}`}
                    style={{ width: '100%', height: '84px', objectFit: 'cover', display: 'block' }}
                  />
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '4px 6px', backgroundColor: '#f8fafc', borderTop: '1px solid #e2e8f0' }}>
                    <span style={{ fontSize: '10px', fontWeight: '600', color: '#475569' }}>Saved</span>
                    <div style={{ display: 'flex', gap: '4px' }}>
                      <button
                        type="button"
                        onClick={() => triggerReplace('existing', idx)}
                        title="Replace Image"
                        style={{ border: 'none', background: 'none', cursor: 'pointer', color: '#4f46e5', padding: '2px' }}
                      >
                        <RefreshCw size={12} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemoveExisting(idx)}
                        title="Remove Image"
                        style={{ border: 'none', background: 'none', cursor: 'pointer', color: '#ef4444', padding: '2px' }}
                      >
                        <X size={13} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}

              {newImages.map((item, idx) => (
                <div
                  key={`new-${idx}`}
                  style={{
                    position: 'relative',
                    width: '104px',
                    borderRadius: '10px',
                    overflow: 'hidden',
                    border: '2px solid #6366f1',
                    backgroundColor: '#ffffff',
                  }}
                >
                  <img
                    src={item.preview}
                    alt={`New Yarn ${idx + 1}`}
                    style={{ width: '100%', height: '84px', objectFit: 'cover', display: 'block' }}
                  />
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '4px 6px', backgroundColor: '#f5f3ff', borderTop: '1px solid #ddd6fe' }}>
                    <span style={{ fontSize: '10px', fontWeight: '600', color: '#4338ca' }}>
                      {item.source === 'camera' ? 'Captured' : 'Ready'}
                    </span>
                    <div style={{ display: 'flex', gap: '4px' }}>
                      <button
                        type="button"
                        onClick={() => triggerReplace('new', idx)}
                        title="Replace Image"
                        style={{ border: 'none', background: 'none', cursor: 'pointer', color: '#4f46e5', padding: '2px' }}
                      >
                        <RefreshCw size={12} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemoveNew(idx)}
                        title="Remove Image"
                        style={{ border: 'none', background: 'none', cursor: 'pointer', color: '#ef4444', padding: '2px' }}
                      >
                        <X size={13} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div
              onClick={() => uploadInputRef.current?.click()}
              style={{
                border: '2px dashed #cbd5e1',
                borderRadius: '10px',
                padding: '18px',
                textAlign: 'center',
                backgroundColor: '#ffffff',
                cursor: 'pointer',
                color: '#64748b',
                fontSize: '13px',
              }}
            >
              No yarn images selected yet. Click <strong>Capture Yarn Image</strong> or <strong>Upload Yarn Image</strong> above.
            </div>
          )}
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '24px', paddingTop: '16px', borderTop: '1px solid #f1f5f9' }}>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={handleCloseModal}
            disabled={loading}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading}
          >
            <Save size={16} />
            <span>{loading ? 'Saving Record...' : isEdit ? 'Update Yarn Inspection' : 'Save Yarn Inspection'}</span>
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default YarnInspectionModal;
