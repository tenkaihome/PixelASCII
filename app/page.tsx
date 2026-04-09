"use client";

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { UploadCloud, Copy, Download, Code, Coffee, X, Image as ImageIcon } from 'lucide-react';
import QRCode from 'react-qr-code';

export default function PixelToASCII() {
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [density, setDensity] = useState<number>(100);
  const [contrast, setContrast] = useState<number>(1);
  const [charSet, setCharSet] = useState<string>('@%#*+=-:. ');
  const [asciiArt, setAsciiArt] = useState<string>('');
  
  // Setup color palettes according to the screenshot reference
  const colors = ['#ff6b4a', '#27c93f', '#ffbd2e', '#56b6c2', '#ffffff'];
  const [activeColor, setActiveColor] = useState<string>(colors[0]);
  
  const [isDonateOpen, setIsDonateOpen] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const DONATE_URL = "https://buymeacoffee.com/0xejebduoo";

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setImageSrc(event.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setImageSrc(event.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const generateASCII = useCallback((src: string, d: number, c: number, chars: string) => {
    const img = new Image();
    img.src = src;
    img.onload = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (!ctx) return;

      // Ensure at least 1 width. 
      // A typical monospace font character (like JetBrains Mono) has an aspect ratio of ~0.61 (width/height). 
      // To maintain the image's original proportions when rendering as text, we multiply by this factor.
      const width = Math.max(10, d);
      const height = Math.floor((img.height / img.width) * width * 0.61);
      
      canvas.width = width;
      canvas.height = Math.max(1, height);
      
      ctx.drawImage(img, 0, 0, width, height);
      const imageData = ctx.getImageData(0, 0, width, height);
      const data = imageData.data;
      
      let ascii = '';
      for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
          const offset = (y * width + x) * 4;
          const r = data[offset];
          const g = data[offset + 1];
          const b = data[offset + 2];
          
          // Grayscale calculation: luminance
          let v = r * 0.299 + g * 0.587 + b * 0.114;
          
          // Apply contrast adjustment around middle gray (128)
          v = (v - 128) * c + 128;
          v = Math.max(0, Math.min(255, v));
          
          // Normalize value from 0 to 1
          // Inverse relation because BỘ KÝ TỰ (SÁNG -> TỐI) implies:
          // characters at the start of string are for bright pixels.
          // e.g. if v == 255 (Brightest), we want index 0 -> "@"
          // if v == 0 (Darkest), we want index = length-1 -> " "
          const norm = (255 - v) / 255;
          let charIndex = Math.floor(norm * chars.length);
          if (charIndex >= chars.length) charIndex = chars.length - 1;
          if (chars.length === 0) {
            ascii += ' ';
          } else {
            ascii += chars[charIndex];
          }
        }
        ascii += '\n';
      }
      setAsciiArt(ascii);
    };
  }, []);

  useEffect(() => {
    if (imageSrc) {
      generateASCII(imageSrc, density, contrast, charSet);
    }
  }, [imageSrc, density, contrast, charSet, generateASCII]);

  const copyToClipboard = () => {
    if (asciiArt) {
      navigator.clipboard.writeText(asciiArt);
      alert('Đã chép mã!');
    }
  };

  const downloadFile = () => {
    if (!asciiArt) return;
    const blob = new Blob([asciiArt], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'ascii_art.txt';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="main-container-app">
      {/* Header */}
      <header className="header">
        <div className="logo">
          <Code />
          <span>PIXEL ASCII</span>
        </div>
        <button className="donate-btn" onClick={() => setIsDonateOpen(true)}>
          <Coffee size={18} />
          Buy me a coffee
        </button>
      </header>

      {/* Main Content */}
      <main className="main-container">
        {/* Left Settings Sidebar */}
        <aside className="sidebar">
          <div className="card">
            <div className="card-bg-number">01</div>
            <div className="card-header">THÔNG SỐ</div>

            <div 
              className={`upload-area ${imageSrc ? 'has-image' : ''}`}
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={handleDrop}
            >
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleImageUpload} 
                accept="image/*" 
                hidden 
              />
              {imageSrc ? (
                <>
                  <ImageIcon size={32} />
                  <span style={{ fontSize: '0.875rem', fontWeight: 600 }}>Dữ liệu đã nạp</span>
                </>
              ) : (
                <>
                  <UploadCloud size={32} />
                  <span style={{ fontSize: '0.875rem' }}>Bấm hoặc kéo thả ảnh</span>
                </>
              )}
            </div>

            <div className="control-group" style={{ marginTop: 24 }}>
              <div className="control-header">
                <span>MẬT ĐỘ</span>
                <span className="control-value">{density}PX</span>
              </div>
              <input 
                type="range" 
                min="20" 
                max="300" 
                value={density} 
                onChange={(e) => setDensity(Number(e.target.value))} 
              />
            </div>

            <div className="control-group">
              <div className="control-header">
                <span>TƯƠNG PHẢN</span>
                <span className="control-value">{contrast.toFixed(1)}X</span>
              </div>
              <input 
                type="range" 
                min="0.1" 
                max="3.0" 
                step="0.1"
                value={contrast} 
                onChange={(e) => setContrast(Number(e.target.value))} 
              />
            </div>

            <div className="control-group">
              <div className="control-header">
                <span>BỘ KÝ TỰ (SÁNG → TỐI)</span>
              </div>
              <input 
                type="text" 
                className="text-input" 
                value={charSet} 
                onChange={(e) => setCharSet(e.target.value)} 
              />
            </div>

            <div className="action-grid">
              <button className="action-btn" onClick={copyToClipboard} disabled={!imageSrc}>
                <Copy size={16} /> CHÉP MÃ
              </button>
              <button className="action-btn" onClick={downloadFile} disabled={!imageSrc}>
                <Download size={16} /> TẢI VỀ
              </button>
            </div>
          </div>

          <div className="geek-tip">
            <div className="geek-tip-title">GEEK TIP:</div>
            <div className="geek-tip-content">
              Mẹo: Dùng chuỗi "@%#*+=-:. " để có độ chuyển mịn nhất. Tăng tương phản để làm nổi bật chủ thể!
            </div>
          </div>
        </aside>

        {/* Right Renderer Panel */}
        <section className="renderer-panel">
          <div className="renderer-header">
            <div className="window-controls">
              <div className="dot red"></div>
              <div className="dot yellow"></div>
              <div className="dot green"></div>
            </div>
            <div className="renderer-title">REAL-TIME ASCII RENDERER // V1.0.0</div>
            <div style={{ width: 42 }}></div> {/* Spacer for balancing title */}
          </div>

          <div className="renderer-content">
            <pre className="ascii-output" style={{ color: activeColor }}>
              {asciiArt || "Tải ảnh lên để xem kết quả..."}
            </pre>
            
            <div className="color-palette">
              {colors.map((c) => (
                <div 
                  key={c}
                  className={`color-swatch ${c === activeColor ? 'active' : ''}`}
                  style={{ backgroundColor: c }}
                  onClick={() => setActiveColor(c)}
                  title={`Set hex: ${c}`}
                />
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Hidden canvas for pixel extraction */}
      <canvas ref={canvasRef} style={{ display: 'none' }} />

      {/* Donate Modal */}
      <div className={`modal-overlay ${isDonateOpen ? 'open' : ''}`}>
        <div className="modal-content">
          <button className="modal-close" onClick={() => setIsDonateOpen(false)}>
            <X size={20} />
          </button>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
             <Coffee size={40} color="var(--accent)" style={{ marginBottom: 16 }} />
             <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: 8 }}>Buy me a coffee</h2>
             <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Scan QR code below to donate</p>
             
             <div className="qr-container">
               <QRCode value={DONATE_URL} size={150} level="M" />
             </div>
             
             <a href={DONATE_URL} target="_blank" rel="noopener noreferrer" className="donate-link">
               {DONATE_URL}
             </a>
          </div>
        </div>
      </div>
    </div>
  );
}
