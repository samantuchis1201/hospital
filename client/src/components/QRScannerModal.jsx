import React, { useEffect, useRef, useState } from 'react';
import { Camera, CheckCircle2, QrCode, Search, Upload, X } from 'lucide-react';
import { Html5Qrcode } from 'html5-qrcode';
import { apiFetch, fmtMXN } from '../services/api';

export default function QRScannerModal({ onClose, onCheckedIn }) {
  const [manualCode, setManualCode] = useState('');
  const [scanning, setScanning] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  const [checkinMsg, setCheckinMsg] = useState('');
  const scannerRef = useRef(null);

  const stopCamera = async () => {
    if (scannerRef.current) {
      try {
        await scannerRef.current.stop();
        scannerRef.current.clear();
      } catch {
        // ignore if already stopped
      }
      scannerRef.current = null;
    }
    setScanning(false);
  };

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  const verifyCode = async (codeText) => {
    setError('');
    setCheckinMsg('');
    try {
      const data = await apiFetch('/qr/verify', {
        method: 'POST',
        body: JSON.stringify({ qr_token: codeText.trim() }),
      });
      setResult(data);
    } catch (err) {
      setResult(null);
      setError(err.message);
    }
  };

  const startCamera = async () => {
    setError('');
    setResult(null);
    try {
      const qr = new Html5Qrcode('valmont-qr-reader');
      scannerRef.current = qr;
      setScanning(true);
      await qr.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 230, height: 230 } },
        async (decodedText) => {
          await stopCamera();
          setManualCode(decodedText);
          verifyCode(decodedText);
        },
        () => {}
      );
    } catch {
      setScanning(false);
      setError('No se pudo activar la cámara en este dispositivo. Puedes subir la imagen del QR o pegar el código abajo.');
    }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    try {
      const qr = new Html5Qrcode('valmont-qr-file-temp');
      const decodedText = await qr.scanFile(file, true);
      qr.clear();
      setManualCode(decodedText);
      verifyCode(decodedText);
    } catch {
      setError('No se detectó un código QR válido en la imagen seleccionada.');
    }
  };

  const handleCheckIn = async () => {
    if (!result?.appointment) return;
    try {
      const res = await apiFetch('/qr/checkin', {
        method: 'POST',
        body: JSON.stringify({ qr_token: result.appointment.qr_token }),
      });
      setResult((prev) => ({ ...prev, appointment: res.appointment }));
      setCheckinMsg('Ingreso (Check-in) registrado exitosamente.');
      if (onCheckedIn) onCheckedIn(res.appointment);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Escáner QR de Recepción">
      <div className="modal-box" style={{ maxWidth: '620px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <h2 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <QrCode size={22} /> Escáner QR de Pacientes
          </h2>
          <button type="button" className="btn btn-outline btn-sm" onClick={() => { stopCamera(); onClose(); }}>
            <X size={16} />
          </button>
        </div>

        <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap', marginBottom: '0.9rem' }}>
          {!scanning ? (
            <button type="button" className="btn btn-primary btn-sm" onClick={startCamera}>
              <Camera size={16} /> Abrir Cámara para Escanear
            </button>
          ) : (
            <button type="button" className="btn btn-danger btn-sm" onClick={stopCamera}>
              Detener Cámara
            </button>
          )}
          <label className="btn btn-outline btn-sm" style={{ margin: 0 }}>
            <Upload size={16} /> Escanear Imagen QR
            <input type="file" accept="image/*" onChange={handleImageUpload} style={{ display: 'none' }} />
          </label>
        </div>

        <div id="valmont-qr-reader" style={{ width: '100%', borderRadius: '12px', overflow: 'hidden', marginBottom: scanning ? '0.9rem' : 0 }} />
        <div id="valmont-qr-file-temp" style={{ display: 'none' }} />

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (manualCode.trim()) verifyCode(manualCode);
          }}
          style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}
        >
          <input
            className="input"
            placeholder="O pega el código QR / Folio (ej. VLM-QR-8492A-POLANCO)"
            value={manualCode}
            onChange={(e) => setManualCode(e.target.value)}
          />
          <button type="submit" className="btn btn-gold btn-sm">
            <Search size={16} /> Verificar
          </button>
        </form>

        {error && <div className="alert alert-danger" style={{ marginBottom: '1rem' }}>{error}</div>}
        {checkinMsg && <div className="alert alert-ok" style={{ marginBottom: '1rem' }}>{checkinMsg}</div>}

        {result?.valid && (
          <div className="card" style={{ background: '#FAF9F6', boxShadow: 'none' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
              <span className="badge badge-ok">QR VÁLIDO · HOSPITALES VALMONT</span>
              <span className={`badge ${result.appointment.payment_status === 'pagado' ? 'badge-ok' : 'badge-warn'}`}>
                {result.appointment.payment_status === 'pagado' ? 'PAGADO' : 'PENDIENTE EN CAJA'}
              </span>
            </div>

            <h3 style={{ margin: '0.2rem 0 0.6rem' }}>{result.appointment.patient_name}</h3>
            <div className="grid-2" style={{ gap: '0.5rem', fontSize: '0.88rem' }}>
              <div><strong>Folio:</strong> {result.appointment.code}</div>
              <div><strong>Teléfono:</strong> {result.appointment.patient_phone}</div>
              <div><strong>Hospital:</strong> {result.appointment.hospital?.name}</div>
              <div><strong>Especialidad:</strong> {result.appointment.specialty?.name}</div>
              <div><strong>Médico:</strong> {result.appointment.doctor?.full_name}</div>
              <div><strong>Cita:</strong> {result.appointment.date} · {result.appointment.time} hrs</div>
              <div><strong>Total:</strong> {fmtMXN(result.appointment.total_mxn)}</div>
              <div><strong>Alergias:</strong> {result.patient_profile?.allergies}</div>
            </div>

            <div style={{ marginTop: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
              {result.appointment.checked_in ? (
                <span className="badge badge-ok" style={{ fontSize: '0.85rem', padding: '0.45rem 0.85rem' }}>
                  <CheckCircle2 size={16} /> Paciente ya registrado en recepción
                </span>
              ) : (
                <button type="button" className="btn btn-primary" onClick={handleCheckIn}>
                  <CheckCircle2 size={16} /> Confirmar Ingreso (Check-in)
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
