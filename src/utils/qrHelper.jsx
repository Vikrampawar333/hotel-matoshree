import React, { useState, useEffect } from 'react';
import QRCode from 'qrcode';

// Generates real, standards-compliant ISO/IEC 18004 QR Codes
// Scannable by any smartphone camera (iPhone, Android, Google Lens, Paytm, WhatsApp)
export function QRCodeSVG({ 
  value = "TABLE_01", 
  size = 180, 
  title = "SCAN TO ORDER",
  color = "#000000",
  bgColor = "#ffffff"
}) {
  const [dataUrl, setDataUrl] = useState('');

  useEffect(() => {
    if (!value) return;

    QRCode.toDataURL(value, {
      width: size * 2, // 2x resolution for crisp camera scanning
      margin: 2,
      color: {
        dark: '#000000', // pure black modules ensure 100% camera readability
        light: '#ffffff'
      },
      errorCorrectionLevel: 'M'
    })
    .then(url => setDataUrl(url))
    .catch(err => console.error('QR code generation error:', err));
  }, [value, size]);

  if (!dataUrl) {
    return (
      <div 
        style={{ width: size, height: size }} 
        className="bg-slate-100 rounded-lg animate-pulse flex items-center justify-center text-xs text-slate-400"
      >
        Generating QR...
      </div>
    );
  }

  return (
    <img 
      src={dataUrl} 
      alt={title || `QR Code for ${value}`}
      width={size}
      height={size}
      className="rounded-lg shadow-sm select-none block mx-auto border border-slate-100"
      style={{ imageRendering: 'pixelated' }}
    />
  );
}
