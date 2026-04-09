import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

function Login() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [remember, setRemember] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    setError('')
    if (!email || !password) return setError('Please fill in all fields.')
    if (!email.includes('@')) return setError('Enter a valid email address.')
    if (password.length < 4) return setError('Password is too short.')
    setLoading(true)
    setTimeout(() => { setLoading(false); navigate('/chat') }, 1200)
  }

  return (
    <>
      <style>{`
        * { margin: 0; padding: 0; box-sizing: border-box; }
        html, body, #root { height: 100%; width: 100%; }
        body { font-family: 'Plus Jakarta Sans', 'Segoe UI', sans-serif; }

        .login-page {
          width: 100vw;
          height: 100vh;
          display: grid;
          grid-template-columns: 1fr 480px;
          background: #0D0D14;
          overflow: hidden;
        }

        .login-left {
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 3rem;
          background: linear-gradient(135deg, #0D0D14 0%, #13131F 60%, #1A1A2E 100%);
          position: relative;
          overflow: hidden;
        }

        .login-left::before {
          content: '';
          position: absolute;
          top: -100px; left: -100px;
          width: 600px; height: 600px;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(108,99,255,0.2) 0%, transparent 65%);
          pointer-events: none;
        }

        .login-left::after {
          content: '';
          position: absolute;
          bottom: -100px; right: -50px;
          width: 450px; height: 450px;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(255,101,132,0.15) 0%, transparent 65%);
          pointer-events: none;
        }

        .login-left-inner {
          position: relative;
          z-index: 2;
          text-align: center;
          max-width: 440px;
          width: 100%;
        }

        .login-logo {
          width: 80px; height: 80px;
          background: linear-gradient(135deg, #6C63FF, #FF6584);
          border-radius: 20px;
          display: flex; align-items: center; justify-content: center;
          font-size: 38px;
          margin: 0 auto 2rem;
          box-shadow: 0 8px 32px rgba(108,99,255,0.4);
        }

        .login-headline {
          font-size: 50px;
          font-weight: 800;
          letter-spacing: -2px;
          line-height: 1.05;
          color: #EEEEFF;
          margin-bottom: 1rem;
        }

        .login-headline span {
          background: linear-gradient(135deg, #6C63FF, #FF6584);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }

        .login-desc {
          font-size: 15px;
          color: #8888AA;
          line-height: 1.8;
          margin-bottom: 2.5rem;
        }

        .login-features {
          display: flex;
          flex-direction: column;
          gap: 10px;
          text-align: left;
        }

        .login-feature {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 13px 16px;
          background: rgba(255,255,255,0.04);
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 12px;
        }

        .login-feature-icon {
          width: 38px; height: 38px;
          background: rgba(108,99,255,0.15);
          border-radius: 9px;
          display: flex; align-items: center; justify-content: center;
          font-size: 17px;
          flex-shrink: 0;
        }

        .login-feature-title { font-size: 14px; font-weight: 600; color: #EEEEFF; margin-bottom: 2px; }
        .login-feature-desc  { font-size: 12px; color: #8888AA; }

        /* ── RIGHT PANEL ── */
        .login-right {
          background: #13131F;
          border-left: 1px solid rgba(255,255,255,0.08);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 3rem 2.5rem;
          overflow-y: auto;
        }

        .login-form-box {
          width: 100%;
          max-width: 340px;
        }

        .login-form-title    { font-size: 28px; font-weight: 800; color: #EEEEFF; letter-spacing: -0.8px; margin-bottom: 6px; }
        .login-form-subtitle { font-size: 14px; color: #8888AA; margin-bottom: 2rem; }

        .login-error {
          display: flex; align-items: center; gap: 8px;
          padding: 10px 14px;
          background: rgba(239,68,68,0.1);
          border: 1px solid rgba(239,68,68,0.3);
          border-radius: 9px;
          font-size: 13px; color: #FCA5A5;
          margin-bottom: 1.25rem;
        }

        .login-field { margin-bottom: 16px; }

        .login-label {
          display: block;
          font-size: 11px; font-weight: 700; color: #8888AA;
          text-transform: uppercase; letter-spacing: 0.8px;
          margin-bottom: 7px;
        }

        .login-input-wrap { position: relative; }

        .login-input-icon {
          position: absolute;
          left: 13px; top: 50%; transform: translateY(-50%);
          font-size: 15px; pointer-events: none;
        }

        .login-input {
          width: 100%;
          background: #1E1E30;
          border: 1.5px solid rgba(255,255,255,0.08);
          border-radius: 10px;
          padding: 12px 14px 12px 44px;
          font-size: 14px; color: #EEEEFF;
          outline: none;
          transition: border-color 0.2s, box-shadow 0.2s;
          font-family: inherit;
        }
        .login-input::placeholder { color: #4A4A6A; }
        .login-input:focus {
          border-color: rgba(108,99,255,0.6);
          box-shadow: 0 0 0 3px rgba(108,99,255,0.15);
        }

        .login-pw-toggle {
          position: absolute;
          right: 11px; top: 50%; transform: translateY(-50%);
          background: none; border: none; cursor: pointer;
          font-size: 15px; color: #4A4A6A; padding: 4px;
          transition: color 0.15s;
        }
        .login-pw-toggle:hover { color: #EEEEFF; }

        .login-options {
          display: flex; align-items: center;
          justify-content: space-between;
          margin: 4px 0 20px;
        }

        .login-remember {
          display: flex; align-items: center; gap: 7px;
          font-size: 13px; color: #8888AA; cursor: pointer;
        }
        .login-remember input { accent-color: #6C63FF; cursor: pointer; }

        .login-forgot { font-size: 13px; color: #6C63FF; font-weight: 600; text-decoration: none; }
        .login-forgot:hover { opacity: 0.8; }

        .login-btn {
          width: 100%;
          background: linear-gradient(135deg, #6C63FF, #5A52E0);
          color: #fff; border: none; cursor: pointer;
          padding: 14px; border-radius: 10px;
          font-size: 15px; font-weight: 700;
          font-family: inherit;
          transition: transform 0.15s, box-shadow 0.15s;
        }
        .login-btn:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 8px 24px rgba(108,99,255,0.4);
        }
        .login-btn:disabled { opacity: 0.6; cursor: not-allowed; }

        .login-btn-inner {
          display: flex; align-items: center;
          justify-content: center; gap: 10px;
        }

        .login-spinner {
          width: 16px; height: 16px;
          border: 2px solid rgba(255,255,255,0.3);
          border-top-color: #fff;
          border-radius: 50%;
          animation: loginSpin 0.65s linear infinite;
          flex-shrink: 0;
        }
        @keyframes loginSpin { to { transform: rotate(360deg); } }

        .login-footer {
          text-align: center;
          margin-top: 1.5rem;
          font-size: 13px; color: #8888AA;
        }
        .login-footer a { color: #6C63FF; font-weight: 700; text-decoration: none; }
        .login-footer a:hover { opacity: 0.8; }

        @media (max-width: 860px) {
          .login-page { grid-template-columns: 1fr; }
          .login-left  { display: none; }
          .login-right { padding: 2rem 1.5rem; }
        }
      `}</style>

      <div className="login-page">

        {/* ── LEFT ── */}
        <div className="login-left">
          <div className="login-left-inner">
            <div className="login-logo">💬</div>
            <h1 className="login-headline">
              Chat without<br /><span>limits.</span>
            </h1>
            <p className="login-desc">
              Connect with friends and teams in real-time.<br />
              Fast, secure, and beautiful.
            </p>
            <div className="login-features">
              {[
                { icon: '⚡', title: 'Real-time messaging', desc: 'Instant delivery via WebSockets' },
                { icon: '🔒', title: 'Secure & private',    desc: 'JWT authentication on every request' },
                { icon: '👥', title: 'Group chats',         desc: 'Create rooms for your team' },
              ].map(f => (
                <div className="login-feature" key={f.title}>
                  <div className="login-feature-icon">{f.icon}</div>
                  <div>
                    <div className="login-feature-title">{f.title}</div>
                    <div className="login-feature-desc">{f.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── RIGHT ── */}
        <div className="login-right">
          <div className="login-form-box">

            <div className="login-form-title">Sign in 👋</div>
            <div className="login-form-subtitle">Welcome back — we missed you</div>

            {error && (
              <div className="login-error">⚠️ {error}</div>
            )}

            <form onSubmit={handleSubmit}>
              {/* Email */}
              <div className="login-field">
                <label className="login-label">Email</label>
                <div className="login-input-wrap">
                  <span className="login-input-icon">✉️</span>
                  <input
                    className="login-input"
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    autoComplete="email"
                  />
                </div>
              </div>

              {/* Password */}
              <div className="login-field">
                <label className="login-label">Password</label>
                <div className="login-input-wrap">
                  <span className="login-input-icon">🔒</span>
                  <input
                    className="login-input"
                    type={showPw ? 'text' : 'password'}
                    placeholder="Your password"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    autoComplete="current-password"
                    style={{ paddingRight: 44 }}
                  />
                  <button type="button" className="login-pw-toggle" onClick={() => setShowPw(p => !p)}>
                    {showPw ? '🙈' : '👁️'}
                  </button>
                </div>
              </div>

              {/* Options */}
              <div className="login-options">
                <label className="login-remember">
                  <input type="checkbox" checked={remember} onChange={e => setRemember(e.target.checked)} />
                  Remember me
                </label>
                <Link to="/forgot" className="login-forgot">Forgot password?</Link>
              </div>

              {/* Submit */}
              <button type="submit" className="login-btn" disabled={loading}>
                <div className="login-btn-inner">
                  {loading
                    ? <><span className="login-spinner" /> Signing in...</>
                    : 'Sign In →'
                  }
                </div>
              </button>
            </form>

            <div className="login-footer">
              Don't have an account? <Link to="/register">Create one free</Link>
            </div>

          </div>
        </div>

      </div>
    </>
  )
}

export default Login