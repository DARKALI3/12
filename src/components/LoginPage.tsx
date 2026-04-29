'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/lib/store';

export default function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuthStore();
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    const success = await login(username, password);
    if (success) {
      router.push('/dashboard');
    } else {
      setError('Invalid username or password');
    }
    setIsLoading(false);
  };

  return (
    <div className="login-bg">
      {/* Floating orbs */}
      <div style={{
        position: 'absolute', width: 200, height: 200, borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(99,102,241,0.08), transparent 70%)',
        top: '30%', left: '15%', animation: 'float 5s ease-in-out infinite',
      }} />
      <div style={{
        position: 'absolute', width: 150, height: 150, borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(236,72,153,0.06), transparent 70%)',
        bottom: '20%', right: '20%', animation: 'float 7s ease-in-out infinite reverse',
      }} />

      <div className="animate-fade-in-scale" style={{
        width: '100%', maxWidth: 420, padding: '0 20px', position: 'relative', zIndex: 10,
      }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 40 }}>
          <div style={{
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            width: 56, height: 56, borderRadius: 16,
            background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
            marginBottom: 16, boxShadow: '0 8px 32px rgba(99,102,241,0.3)',
          }}>
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
              <polyline points="22 4 12 14.01 9 11.01" />
            </svg>
          </div>
          <h1 style={{ fontSize: 28, fontWeight: 800, color: '#f1f5f9', letterSpacing: '-0.02em' }}>
            Task<span style={{ color: '#818cf8' }}>Flow</span>
          </h1>
          <p style={{ color: '#64748b', fontSize: 14, marginTop: 8 }}>
            Premium Task Management & Progress Tracking
          </p>
        </div>

        {/* Login Card */}
        <div style={{
          background: 'rgba(26, 31, 46, 0.9)', backdropFilter: 'blur(20px)',
          border: '1px solid rgba(255,255,255,0.06)', borderRadius: 20,
          padding: 32, boxShadow: '0 25px 50px -12px rgba(0,0,0,0.4)',
        }}>
          <h2 style={{ fontSize: 20, fontWeight: 700, color: '#f1f5f9', marginBottom: 4 }}>
            Welcome back
          </h2>
          <p style={{ color: '#64748b', fontSize: 14, marginBottom: 28 }}>
            Sign in to your account to continue
          </p>

          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: 18 }}>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: '#94a3b8', marginBottom: 6 }}>
                Username or Email
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter your username"
                required
                style={{
                  width: '100%', padding: '12px 14px', fontSize: 14,
                  background: '#111827', border: '1px solid #1e293b',
                  borderRadius: 10, color: '#f1f5f9', outline: 'none',
                  transition: 'border-color 0.2s, box-shadow 0.2s',
                  fontFamily: 'inherit',
                }}
                onFocus={(e) => { e.target.style.borderColor = '#6366f1'; e.target.style.boxShadow = '0 0 0 3px rgba(99,102,241,0.15)'; }}
                onBlur={(e) => { e.target.style.borderColor = '#1e293b'; e.target.style.boxShadow = 'none'; }}
              />
            </div>

            <div style={{ marginBottom: 24 }}>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: '#94a3b8', marginBottom: 6 }}>
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                required
                style={{
                  width: '100%', padding: '12px 14px', fontSize: 14,
                  background: '#111827', border: '1px solid #1e293b',
                  borderRadius: 10, color: '#f1f5f9', outline: 'none',
                  transition: 'border-color 0.2s, box-shadow 0.2s',
                  fontFamily: 'inherit',
                }}
                onFocus={(e) => { e.target.style.borderColor = '#6366f1'; e.target.style.boxShadow = '0 0 0 3px rgba(99,102,241,0.15)'; }}
                onBlur={(e) => { e.target.style.borderColor = '#1e293b'; e.target.style.boxShadow = 'none'; }}
              />
            </div>

            {error && (
              <div style={{
                padding: '10px 14px', background: 'rgba(239,68,68,0.1)',
                border: '1px solid rgba(239,68,68,0.2)', borderRadius: 10,
                color: '#f87171', fontSize: 13, marginBottom: 18,
                animation: 'fadeIn 0.3s ease',
              }}>
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              style={{
                width: '100%', padding: '13px 20px', fontSize: 15, fontWeight: 600,
                background: 'linear-gradient(135deg, #6366f1, #4f46e5)',
                color: 'white', border: 'none', borderRadius: 12,
                cursor: isLoading ? 'not-allowed' : 'pointer',
                opacity: isLoading ? 0.7 : 1,
                transition: 'all 0.2s ease',
                boxShadow: '0 4px 16px rgba(99,102,241,0.3)',
                fontFamily: 'inherit',
              }}
              onMouseOver={(e) => { if (!isLoading) (e.target as HTMLButtonElement).style.boxShadow = '0 6px 24px rgba(99,102,241,0.4)'; }}
              onMouseOut={(e) => { (e.target as HTMLButtonElement).style.boxShadow = '0 4px 16px rgba(99,102,241,0.3)'; }}
            >
              {isLoading ? (
                <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                  <svg width="18" height="18" viewBox="0 0 24 24" style={{ animation: 'spin 1s linear infinite' }}>
                    <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
                    <circle cx="12" cy="12" r="10" stroke="white" strokeWidth="3" fill="none" opacity="0.3" />
                    <path d="M12 2a10 10 0 0 1 10 10" stroke="white" strokeWidth="3" fill="none" strokeLinecap="round" />
                  </svg>
                  Signing in...
                </span>
              ) : 'Sign In'}
            </button>
          </form>

          {/* Demo credentials */}
          <div style={{
            marginTop: 24, padding: '14px 16px',
            background: 'rgba(99,102,241,0.06)', borderRadius: 10,
            border: '1px solid rgba(99,102,241,0.1)',
          }}>
            <p style={{ fontSize: 12, fontWeight: 600, color: '#818cf8', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Demo Credentials
            </p>
            <div style={{ display: 'flex', gap: 16 }}>
              <button
                onClick={() => { setUsername('admin'); setPassword('admin123'); }}
                style={{
                  flex: 1, padding: '8px 12px', background: 'rgba(99,102,241,0.1)',
                  border: '1px solid rgba(99,102,241,0.2)', borderRadius: 8,
                  color: '#a5b4fc', fontSize: 12, cursor: 'pointer',
                  transition: 'all 0.2s', fontFamily: 'inherit',
                }}
                onMouseOver={(e) => { (e.target as HTMLButtonElement).style.background = 'rgba(99,102,241,0.2)'; }}
                onMouseOut={(e) => { (e.target as HTMLButtonElement).style.background = 'rgba(99,102,241,0.1)'; }}
              >
                👑 Admin
              </button>
              <button
                onClick={() => { setUsername('user'); setPassword('user123'); }}
                style={{
                  flex: 1, padding: '8px 12px', background: 'rgba(16,185,129,0.1)',
                  border: '1px solid rgba(16,185,129,0.2)', borderRadius: 8,
                  color: '#6ee7b7', fontSize: 12, cursor: 'pointer',
                  transition: 'all 0.2s', fontFamily: 'inherit',
                }}
                onMouseOver={(e) => { (e.target as HTMLButtonElement).style.background = 'rgba(16,185,129,0.2)'; }}
                onMouseOut={(e) => { (e.target as HTMLButtonElement).style.background = 'rgba(16,185,129,0.1)'; }}
              >
                👤 User
              </button>
            </div>
          </div>
        </div>

        <p style={{ textAlign: 'center', color: '#475569', fontSize: 12, marginTop: 24 }}>
          © 2024 TaskFlow. Built with precision.
        </p>
      </div>
    </div>
  );
}
