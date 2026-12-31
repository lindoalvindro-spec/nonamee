import React, { useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { Delete, X, Sparkles, Lock } from 'lucide-react';

export default function PasscodeScreen({ onUnlock }) {
  const containerRef = useRef(null);
  const cardRef = useRef(null);
  const titleRef = useRef(null);
  const dotsRef = useRef(null);
  const keypadRef = useRef(null);
  const iconRingRef = useRef(null);
  
  const [pin, setPin] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  
  const CORRECT_PIN = '230626';
  const PIN_LENGTH = 6;

  const bgParticles = useMemo(
    () =>
      Array.from({ length: 16 }).map((_, i) => ({
        id: i,
        left: `${6 + ((i * 5.8 + 3) % 86)}%`,
        size: 11 + ((i * 7) % 11),
        duration: 6 + ((i * 1.3) % 5),
        delay: (i * 0.45) % 4,
        symbol: i % 4 === 0 ? '🎆' : i % 4 === 1 ? '✨' : i % 4 === 2 ? '🤍' : '🖤',
      })),
    []
  );

  useGSAP(() => {
    const tl = gsap.timeline({ defaults: { ease: 'back.out(1.5)', duration: 0.7 } });
    
    tl.fromTo(cardRef.current, 
      { opacity: 0, scale: 0.88, y: 25 },
      { opacity: 1, scale: 1, y: 0 }
    )
    .fromTo(titleRef.current,
      { opacity: 0, y: -15 },
      { opacity: 1, y: 0, duration: 0.45 },
      '-=0.4'
    )
    .fromTo(dotsRef.current,
      { opacity: 0, scale: 0.75 },
      { opacity: 1, scale: 1, duration: 0.35 },
      '-=0.25'
    )
    .fromTo('.keypad-btn-pink',
      { opacity: 0, scale: 0.5, y: 15 },
      { opacity: 1, scale: 1, y: 0, stagger: 0.03, duration: 0.4 },
      '-=0.2'
    );

    gsap.to(iconRingRef.current, {
      rotation: 360,
      duration: 12,
      repeat: -1,
      ease: 'none',
    });
  }, { scope: containerRef });

  const handleKeyPress = (e, num) => {
    if (pin.length < PIN_LENGTH) {
      const newPin = pin + num;
      setPin(newPin);
      setErrorMsg('');

      const btn = e.currentTarget;
      gsap.timeline()
        .to(btn, { scale: 0.88, backgroundColor: '#2e2e2e', duration: 0.1 })
        .to(btn, { scale: 1, backgroundColor: '#171717', duration: 0.25, ease: 'back.out(2)' });

      const targetDot = dotsRef.current?.children[pin.length];
      if (targetDot) {
        gsap.fromTo(targetDot,
          { scale: 0.6, rotate: -20 },
          { scale: 1.3, rotate: 0, duration: 0.2, yoyo: true, repeat: 1 }
        );
      }

      if (newPin.length === PIN_LENGTH) {
        verifyPin(newPin);
      }
    }
  };

  const handleDelete = () => {
    if (pin.length > 0) {
      setPin(pin.slice(0, -1));
      setErrorMsg('');
    }
  };

  const handleClear = () => {
    setPin('');
    setErrorMsg('');
  };

  const verifyPin = (enteredPin) => {
    if (enteredPin === CORRECT_PIN) {
      const tl = gsap.timeline();
      
      tl.to(dotsRef.current, {
        scale: 1.15,
        filter: 'drop-shadow(0 0 14px rgba(255, 255, 255, 0.65))',
        duration: 0.3,
      })
      .to(cardRef.current, {
        scale: 1.03,
        boxShadow: '0 20px 50px rgba(0, 0, 0, 0.9), 0 0 28px rgba(255, 255, 255, 0.16)',
        duration: 0.3,
      })
      .to(containerRef.current, {
        opacity: 0,
        scale: 1.05,
        duration: 0.6,
        ease: 'power2.inOut',
        onComplete: () => {
          if (onUnlock) onUnlock();
        }
      });
    } else {
      setErrorMsg('Kode sandi belum tepat, coba lagi ya sayang 🤍');
      
      gsap.to(dotsRef.current, {
        x: [-12, 12, -8, 8, -4, 4, 0],
        duration: 0.45,
        ease: 'power2.inOut',
      });
      
      gsap.fromTo(cardRef.current,
        { border: '1.5px solid #e5e5e5', boxShadow: '0 0 25px rgba(255, 255, 255, 0.22)' },
        { border: '1.5px solid rgba(255, 255, 255, 0.16)', boxShadow: '0 20px 45px rgba(0, 0, 0, 0.8)', duration: 0.8 }
      );
      
      setTimeout(() => {
        setPin('');
      }, 700);
    }
  };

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
        padding: '16px 14px',
        overflowY: 'auto',
        overflowX: 'hidden',
        width: '100%',
        height: '100%',
      }}
    >
      {/* Background Floating Petals & Hearts */}
      <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'hidden' }}>
        {bgParticles.map((p) => (
          <div
            key={p.id}
            style={{
              position: 'absolute',
              left: p.left,
              bottom: '-20px',
              fontSize: `${p.size}px`,
              opacity: 0.5,
              animation: `floatPetal ${p.duration}s linear infinite`,
              animationDelay: `${p.delay}s`,
            }}
          >
            {p.symbol}
          </div>
        ))}
      </div>

      {/* Subtle Monochrome Backdrop Aura */}
      <div
        style={{
          position: 'absolute',
          width: '280px',
          height: '280px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(255, 255, 255, 0.08) 0%, transparent 70%)',
          filter: 'blur(35px)',
          pointerEvents: 'none',
        }}
      />

      {/* Main Black Passcode Card */}
      <div
        ref={cardRef}
        style={{
          width: '100%',
          maxWidth: '330px',
          background: 'rgba(16, 16, 16, 0.94)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          borderRadius: '32px',
          border: '1.5px solid rgba(255, 255, 255, 0.16)',
          boxShadow: '0 22px 50px rgba(0, 0, 0, 0.85), 0 0 0 1px rgba(255, 255, 255, 0.04)',
          padding: '22px 18px 18px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          position: 'relative',
          margin: 'auto 0',
        }}
      >
        {/* Decorative Sparkles */}
        <div style={{ position: 'absolute', top: '16px', left: '18px', opacity: 0.75 }}>
          <Sparkles size={16} color="#d4d4d4" />
        </div>
        <div style={{ position: 'absolute', top: '16px', right: '18px', opacity: 0.75 }}>
          <Sparkles size={16} color="#d4d4d4" />
        </div>

        {/* Top Animated Icon Container */}
        <div
          style={{
            position: 'relative',
            width: '58px',
            height: '58px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: '12px',
          }}
        >
          {/* Rotating Dashed Orbit Ring */}
          <div
            ref={iconRingRef}
            style={{
              position: 'absolute',
              inset: 0,
              borderRadius: '50%',
              border: '1.5px dashed rgba(255, 255, 255, 0.35)',
            }}
          />

          {/* Obsidian & Silver Center Badge */}
          <div
            style={{
              width: '44px',
              height: '44px',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #2e2e2e 0%, #0d0d0d 100%)',
              border: '1px solid rgba(255, 255, 255, 0.3)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 8px 20px rgba(0, 0, 0, 0.65)',
            }}
          >
            <Lock size={19} color="#ffffff" />
          </div>
        </div>

        {/* Title Header */}
        <div ref={titleRef} style={{ textAlign: 'center', marginBottom: '16px' }}>
          <p
            style={{
              fontSize: '0.66rem',
              letterSpacing: '2px',
              textTransform: 'uppercase',
              color: '#e5e5e5',
              fontWeight: '700',
              marginBottom: '6px',
              background: '#1f1f1f',
              padding: '2px 10px',
              borderRadius: '12px',
              display: 'inline-block',
              border: '1px solid rgba(255, 255, 255, 0.18)',
            }}
          >
            🎆 Happy New Year 2027
          </p>
          <h2
            style={{
              fontSize: '1.45rem',
              fontWeight: '700',
              fontFamily: 'var(--font-display)',
              color: '#f5f5f5',
              marginBottom: '3px',
              letterSpacing: '0.3px',
            }}
          >
            For You, Alfin 🤍
          </h2>
          <p
            style={{
              fontSize: '0.84rem',
              color: '#a3a3a3',
              fontFamily: 'var(--font-body)',
            }}
          >
            Enter our secret New Year passcode
          </p>
          <p
            style={{
              fontSize: '0.78rem',
              color: '#f5f5f5',
              fontWeight: '600',
              fontFamily: 'var(--font-body)',
              marginTop: '6px',
              background: '#1f1f1f',
              border: '1px solid rgba(255, 255, 255, 0.18)',
              padding: '3px 12px',
              borderRadius: '12px',
              display: 'inline-block',
            }}
          >
            Clue: 230626 🖤
          </p>
        </div>

        {/* 6-PIN Dots Container */}
        <div
          ref={dotsRef}
          style={{
            display: 'flex',
            gap: '12px',
            marginBottom: '18px',
            padding: '10px 18px',
            background: '#0a0a0a',
            borderRadius: '24px',
            border: '1px solid rgba(255, 255, 255, 0.16)',
            boxShadow: 'inset 0 2px 6px rgba(0,0,0,0.5)',
          }}
        >
          {Array.from({ length: 6 }).map((_, idx) => {
            const isFilled = idx < pin.length;
            return (
              <div
                key={idx}
                style={{
                  width: '14px',
                  height: '14px',
                  borderRadius: '50%',
                  border: isFilled ? '1.5px solid #ffffff' : '1.5px solid rgba(255, 255, 255, 0.3)',
                  background: isFilled
                    ? 'linear-gradient(135deg, #ffffff 0%, #a3a3a3 100%)'
                    : 'transparent',
                  boxShadow: isFilled
                    ? '0 0 10px rgba(255, 255, 255, 0.55)'
                    : 'none',
                  transition: 'all 0.25s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
                }}
              />
            );
          })}
        </div>

        {/* Error Feedback Message */}
        {errorMsg && (
          <p
            style={{
              fontSize: '0.78rem',
              color: '#f5f5f5',
              marginBottom: '10px',
              textAlign: 'center',
              fontWeight: '600',
            }}
          >
            {errorMsg}
          </p>
        )}

        {/* Keypad Grid 3x4 */}
        <div
          ref={keypadRef}
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: '12px',
            width: '100%',
            maxWidth: '245px',
            marginBottom: '8px',
          }}
        >
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
            <button
              key={num}
              className="keypad-btn-pink"
              onClick={(e) => handleKeyPress(e, num.toString())}
              style={{
                width: '54px',
                height: '54px',
                borderRadius: '50%',
                background: '#171717',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                color: '#f5f5f5',
                fontSize: '1.3rem',
                fontWeight: '600',
                fontFamily: 'var(--font-body)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto',
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.55)',
                transition: 'all 0.15s ease',
              }}
            >
              {num}
            </button>
          ))}

          {/* Clear Button */}
          <button
            className="keypad-btn-pink"
            onClick={handleClear}
            style={{
              width: '54px',
              height: '54px',
              borderRadius: '50%',
              background: '#0f0f0f',
              border: '1px solid rgba(255, 255, 255, 0.14)',
              color: '#a3a3a3',
              fontSize: '1rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto',
            }}
          >
            <X size={18} />
          </button>

          {/* 0 Button */}
          <button
            className="keypad-btn-pink"
            onClick={(e) => handleKeyPress(e, '0')}
            style={{
              width: '54px',
              height: '54px',
              borderRadius: '50%',
              background: '#171717',
              border: '1px solid rgba(255, 255, 255, 0.2)',
              color: '#f5f5f5',
              fontSize: '1.3rem',
              fontWeight: '600',
              fontFamily: 'var(--font-body)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto',
              boxShadow: '0 4px 12px rgba(0, 0, 0, 0.55)',
            }}
          >
            0
          </button>

          {/* Backspace Delete Button */}
          <button
            className="keypad-btn-pink"
            onClick={handleDelete}
            style={{
              width: '54px',
              height: '54px',
              borderRadius: '50%',
              background: '#222222',
              border: '1px solid rgba(255, 255, 255, 0.24)',
              color: '#f5f5f5',
              fontSize: '1rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto',
              boxShadow: '0 2px 10px rgba(0, 0, 0, 0.5)',
            }}
          >
            <Delete size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}
