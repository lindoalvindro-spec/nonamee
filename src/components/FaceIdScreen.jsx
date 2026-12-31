import React, { useRef, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { Check, Scan } from 'lucide-react';

export default function FaceIdScreen({ onComplete }) {
  const containerRef = useRef(null);
  const scanBoxRef = useRef(null);
  const laserRef = useRef(null);
  const statusRef = useRef(null);
  const checkmarkRef = useRef(null);
  const photoRef = useRef(null);

  const [scanState, setScanState] = useState('scanning'); // 'scanning' | 'verified'
  const [statusText, setStatusText] = useState('Mendeteksi Wajah...');

  useGSAP(() => {
    // 1. Initial entrance of the scanner box
    gsap.fromTo(scanBoxRef.current,
      { scale: 0.7, opacity: 0 },
      { scale: 1, opacity: 1, duration: 0.6, ease: 'back.out(1.7)' }
    );

    // 2. Continuous sweep of scanning laser line
    const laserTween = gsap.fromTo(laserRef.current,
      { top: '8%', opacity: 0.3 },
      {
        top: '88%',
        opacity: 1,
        duration: 1.1,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      }
    );

    // 3. Viewfinder corners breathing pulse
    gsap.to('.scan-bracket', {
      scale: 1.08,
      duration: 0.8,
      repeat: -1,
      yoyo: true,
      ease: 'sine.inOut',
      stagger: 0.1,
    });

    let fadeTween = null;

    // 4. Timeline for biometric verification progression
    const timer1 = setTimeout(() => {
      setStatusText('Memverifikasi Identitas: Alfin...');
    }, 1200);

    const timer2 = setTimeout(() => {
      laserTween.kill();
      setScanState('verified');
      setStatusText('Face ID Verified ✨');

      // Checkmark bounce in
      gsap.fromTo(checkmarkRef.current,
        { scale: 0, rotate: -45, opacity: 0 },
        { scale: 1, rotate: 0, opacity: 1, duration: 0.6, ease: 'elastic.out(1.2, 0.4)' }
      );

      // Photo and box success glow
      gsap.to(scanBoxRef.current, {
        borderColor: '#ffffff',
        boxShadow: '0 0 32px rgba(255, 255, 255, 0.3), inset 0 0 20px rgba(255, 255, 255, 0.12)',
        duration: 0.4,
      });

      // 5. Fade out to PITCH BLACK for the New Year fireworks screen
      fadeTween = gsap.to(containerRef.current, {
        opacity: 0,
        backgroundColor: '#000000',
        duration: 0.8,
        delay: 1.3,
        ease: 'power2.inOut',
        onComplete: () => {
          if (onComplete) onComplete();
        },
      });
    }, 2800);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      if (fadeTween) fadeTween.kill();
    };
  }, { scope: containerRef });

  return (
    <div
      ref={containerRef}
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 100,
        background: 'radial-gradient(circle at 50% 35%, #141414 0%, #060606 55%, #000000 100%)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px 16px',
        overflow: 'hidden',
        width: '100%',
        height: '100%',
      }}
    >
      {/* Top Header Badge */}
      <div
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '8px',
          padding: '6px 18px',
          background: '#161616',
          border: '1px solid rgba(255, 255, 255, 0.2)',
          borderRadius: '20px',
          boxShadow: '0 4px 16px rgba(0, 0, 0, 0.6)',
          marginBottom: '28px',
        }}
      >
        <Scan size={16} color="#e5e5e5" />
        <span style={{ fontSize: '0.85rem', fontWeight: '600', color: '#f5f5f5', letterSpacing: '0.5px' }}>
          New Year 2027 Access
        </span>
      </div>

      {/* Main Face ID Viewfinder Frame */}
      <div
        ref={scanBoxRef}
        style={{
          position: 'relative',
          width: '200px',
          height: '200px',
          borderRadius: '40px',
          background: 'rgba(18, 18, 18, 0.9)',
          backdropFilter: 'blur(10px)',
          border: scanState === 'verified' ? '2px solid #ffffff' : '2px solid rgba(255, 255, 255, 0.35)',
          boxShadow: scanState === 'verified'
            ? '0 15px 40px rgba(255, 255, 255, 0.2)'
            : '0 15px 40px rgba(0, 0, 0, 0.75)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden',
          marginBottom: '32px',
          transition: 'border-color 0.4s ease, box-shadow 0.4s ease',
        }}
      >
        {/* 4 Corner Viewfinder Brackets */}
        <div
          className="scan-bracket"
          style={{
            position: 'absolute',
            top: '12px',
            left: '12px',
            width: '22px',
            height: '22px',
            borderTop: '3px solid #f5f5f5',
            borderLeft: '3px solid #f5f5f5',
            borderTopLeftRadius: '12px',
            pointerEvents: 'none',
          }}
        />
        <div
          className="scan-bracket"
          style={{
            position: 'absolute',
            top: '12px',
            right: '12px',
            width: '22px',
            height: '22px',
            borderTop: '3px solid #f5f5f5',
            borderRight: '3px solid #f5f5f5',
            borderTopRightRadius: '12px',
            pointerEvents: 'none',
          }}
        />
        <div
          className="scan-bracket"
          style={{
            position: 'absolute',
            bottom: '12px',
            left: '12px',
            width: '22px',
            height: '22px',
            borderBottom: '3px solid #f5f5f5',
            borderLeft: '3px solid #f5f5f5',
            borderBottomLeftRadius: '12px',
            pointerEvents: 'none',
          }}
        />
        <div
          className="scan-bracket"
          style={{
            position: 'absolute',
            bottom: '12px',
            right: '12px',
            width: '22px',
            height: '22px',
            borderBottom: '3px solid #f5f5f5',
            borderRight: '3px solid #f5f5f5',
            borderBottomRightRadius: '12px',
            pointerEvents: 'none',
          }}
        />

        {/* Center Target: Alfin's Photo */}
        <div
          ref={photoRef}
          style={{
            position: 'relative',
            width: '135px',
            height: '135px',
            borderRadius: '50%',
            overflow: 'hidden',
            border: '2px solid rgba(255, 255, 255, 0.45)',
            boxShadow: '0 6px 18px rgba(0,0,0,0.55)',
          }}
        >
          <img
            src="./gambar 8.jpeg"
            alt="Alfin Face ID"
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              objectPosition: 'center 35%',
              filter: scanState === 'verified' ? 'none' : 'contrast(1.05)',
            }}
          />

          {/* Biometric Mesh Dots Overlay */}
          {scanState === 'scanning' && (
            <div
              style={{
                position: 'absolute',
                inset: 0,
                background: 'radial-gradient(circle, transparent 40%, rgba(255, 255, 255, 0.16) 100%)',
                mixBlendMode: 'overlay',
              }}
            />
          )}
        </div>

        {/* Laser Sweep Line */}
        {scanState === 'scanning' && (
          <div
            ref={laserRef}
            style={{
              position: 'absolute',
              left: '15px',
              right: '15px',
              height: '2.5px',
              background: 'linear-gradient(90deg, transparent, #d4d4d4, #ffffff, #d4d4d4, transparent)',
              boxShadow: '0 0 12px #ffffff, 0 0 20px rgba(255, 255, 255, 0.6)',
              borderRadius: '2px',
              pointerEvents: 'none',
              zIndex: 10,
            }}
          />
        )}

        {/* Success Verified Checkmark Overlay */}
        {scanState === 'verified' && (
          <div
            ref={checkmarkRef}
            style={{
              position: 'absolute',
              inset: 0,
              background: 'rgba(0, 0, 0, 0.62)',
              backdropFilter: 'blur(4px)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 20,
            }}
          >
            <div
              style={{
                width: '64px',
                height: '64px',
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #2e2e2e 0%, #0d0d0d 100%)',
                border: '2px solid #ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 8px 24px rgba(255, 255, 255, 0.25)',
              }}
            >
              <Check size={34} color="#ffffff" strokeWidth={3} />
            </div>
          </div>
        )}
      </div>

      {/* Dynamic Status Text */}
      <div ref={statusRef} style={{ textAlign: 'center' }}>
        <h3
          style={{
            fontSize: '1.25rem',
            fontWeight: '700',
            fontFamily: 'var(--font-display)',
            color: '#f5f5f5',
            marginBottom: '6px',
            transition: 'color 0.3s ease',
          }}
        >
          {statusText}
        </h3>
        <p
          style={{
            fontSize: '0.85rem',
            color: '#a3a3a3',
            fontFamily: 'var(--font-body)',
          }}
        >
          {scanState === 'verified'
            ? 'Selamat Tahun Baru 2027, Alfin 🎆🤍'
            : 'Membuka kenangan tahun baru...'}
        </p>
      </div>
    </div>
  );
}
