import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import '../styles/auth.css'

const AVATARS = ['😊','🧑','👩','🧔','👱','🧕','👨‍💻','👩‍💻']

function pwStrength(pw) {
  if (!pw) return { pct:0, label:'', color:'' }
  let s = 0
  if (pw.length >= 8) s++
  if (/[A-Z]/.test(pw)) s++
  if (/[0-9]/.test(pw)) s++
  if (/[^A-Za-z0-9]/.test(pw)) s++
  if (s <= 1) return { pct:25,  label:'Weak',   color:'#EF4444' }
  if (s === 2) return { pct:50, label:'Fair',   color:'#F59E0B' }
  if (s === 3) return { pct:75, label:'Good',   color:'#3B82F6' }
  return              { pct:100, label:'Strong', color:'#22C55E' }
}

const inputStyle = {
  width:'100%', background:'#1E1E30',
  border:'1.5px solid rgba(255,255,255,0.07)',
  borderRadius:10, padding:'13px 16px 13px 46px',
  fontSize:14, color:'#EEEEFF',
  outline:'none', boxSizing:'border-box', fontFamily:'inherit',
}
const labelStyle = {
  display:'block', fontSize:11, fontWeight:700, color:'#8888AA',
  textTransform:'uppercase', letterSpacing:'0.8px', marginBottom:7,
}
const focusIn  = e => { e.target.style.borderColor='rgba(108,99,255,0.5)'; e.target.style.boxShadow='0 0 0 3px rgba(108,99,255,0.15)' }
const focusOut = e => { e.target.style.borderColor='rgba(255,255,255,0.07)'; e.target.style.boxShadow='none' }

function Register() {
  const navigate = useNavigate()
  const [name,     setName]     = useState('')
  const [email,    setEmail]    = useState('')
  const [password, setPassword] = useState('')
  const [confirm,  setConfirm]  = useState('')
  const [showPw,   setShowPw]   = useState(false)
  const [showCf,   setShowCf]   = useState(false)
  const [avatar,   setAvatar]   = useState('😊')
  const [terms,    setTerms]    = useState(false)
  const [loading,  setLoading]  = useState(false)
  const [error,    setError]    = useState('')

  const pw = pwStrength(password)

  const handleSubmit = (e) => {
    e.preventDefault()
    setError('')
    if (!name || !email || !password || !confirm) return setError('Please fill in all fields.')
    if (!email.includes('@'))  return setError('Enter a valid email address.')
    if (password.length < 6)   return setError('Password must be at least 6 characters.')
    if (password !== confirm)  return setError('Passwords do not match.')
    if (!terms)                return setError('Please accept the Terms & Privacy Policy.')
    setLoading(true)
    setTimeout(() => { setLoading(false); navigate('/chat') }, 1200)
  }

  return (
    <div style={{
      minHeight:'100vh', display:'grid',
      gridTemplateColumns:'1fr 500px',
      background:'#0D0D14', overflow:'hidden',
    }}>

      {/* ── LEFT PANEL ── */}
      <div style={{
        display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center',
        padding:'4rem', position:'relative', overflow:'hidden',
        background:'linear-gradient(135deg,#0D0D14 0%,#13131F 55%,#1A1A2E 100%)',
      }}>
        <div style={{ position:'absolute', top:'5%', left:'10%', width:500, height:500, borderRadius:'50%', background:'radial-gradient(circle,rgba(108,99,255,0.2) 0%,transparent 70%)', pointerEvents:'none' }} />
        <div style={{ position:'absolute', bottom:'5%', right:'5%', width:350, height:350, borderRadius:'50%', background:'radial-gradient(circle,rgba(255,101,132,0.15) 0%,transparent 70%)', pointerEvents:'none' }} />

        <div style={{ position:'relative', zIndex:1, textAlign:'center', maxWidth:460, width:'100%' }}>
          <div style={{ width:84, height:84, margin:'0 auto 2.5rem', background:'linear-gradient(135deg,#6C63FF,#FF6584)', borderRadius:22, display:'flex', alignItems:'center', justifyContent:'center', fontSize:40, boxShadow:'0 8px 32px rgba(108,99,255,0.4)' }}>✨</div>

          <h1 style={{ fontSize:48, fontWeight:800, letterSpacing:-2, lineHeight:1.05, marginBottom:'1.25rem', color:'#EEEEFF' }}>
            Join the<br />
            <span style={{ background:'linear-gradient(135deg,#6C63FF,#FF6584)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent' }}>conversation.</span>
          </h1>

          <p style={{ fontSize:16, color:'#8888AA', lineHeight:1.8, marginBottom:'2.5rem' }}>
            Create your free account in seconds.<br />No credit card required.
          </p>

          <div style={{ display:'flex', flexDirection:'column', gap:12, textAlign:'left' }}>
            {[
              { icon:'🚀', title:'Instant setup',      desc:'Be chatting in under a minute' },
              { icon:'📎', title:'File sharing',        desc:'Share images, PDFs and more'   },
              { icon:'🔔', title:'Smart notifications', desc:'Never miss a message'          },
            ].map(f => (
              <div key={f.title} style={{ display:'flex', alignItems:'center', gap:14, padding:'14px 18px', background:'rgba(255,255,255,0.04)', border:'1px solid rgba(255,255,255,0.07)', borderRadius:14 }}>
                <div style={{ width:40, height:40, background:'rgba(108,99,255,0.12)', borderRadius:10, display:'flex', alignItems:'center', justifyContent:'center', fontSize:18, flexShrink:0 }}>{f.icon}</div>
                <div>
                  <div style={{ color:'#EEEEFF', fontWeight:600, fontSize:14, marginBottom:2 }}>{f.title}</div>
                  <div style={{ color:'#8888AA', fontSize:13 }}>{f.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── RIGHT FORM PANEL ── */}
      <div style={{
        background:'#13131F', borderLeft:'1px solid rgba(255,255,255,0.07)',
        display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'flex-start',
        padding:'2.5rem', overflowY:'auto', minHeight:'100vh',
      }}>
        <div style={{ width:'100%', maxWidth:360, paddingTop:'1rem', paddingBottom:'2rem' }}>

          <div style={{ marginBottom:'1.75rem' }}>
            <h2 style={{ fontSize:30, fontWeight:800, letterSpacing:-1, color:'#EEEEFF', marginBottom:6 }}>Create account ✨</h2>
            <p style={{ fontSize:14, color:'#8888AA' }}>Join thousands of people chatting now</p>
          </div>

          {error && (
            <div style={{ display:'flex', alignItems:'center', gap:10, padding:'11px 15px', background:'rgba(239,68,68,0.10)', border:'1px solid rgba(239,68,68,0.28)', borderRadius:10, fontSize:13, color:'#FCA5A5', marginBottom:'1.25rem' }}>
              ⚠️ {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>

            {/* Avatar */}
            <div style={{ marginBottom:18 }}>
              <div style={{ fontSize:11, fontWeight:700, color:'#8888AA', textTransform:'uppercase', letterSpacing:'0.8px', marginBottom:10 }}>Choose your avatar</div>
              <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
                {AVATARS.map(av => (
                  <button key={av} type="button" onClick={() => setAvatar(av)} style={{
                    width:44, height:44, borderRadius:'50%', fontSize:20,
                    border: av === avatar ? '2px solid #6C63FF' : '2px solid rgba(255,255,255,0.07)',
                    background: av === avatar ? 'rgba(108,99,255,0.15)' : '#1E1E30',
                    cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center',
                    transform: av === avatar ? 'scale(1.12)' : 'scale(1)',
                    boxShadow: av === avatar ? '0 0 0 3px rgba(108,99,255,0.25)' : 'none',
                    transition:'all 0.15s ease',
                  }}>{av}</button>
                ))}
              </div>
            </div>

            {/* Name */}
            <div style={{ marginBottom:18 }}>
              <label style={labelStyle}>Full Name</label>
              <div style={{ position:'relative' }}>
                <span style={{ position:'absolute', left:14, top:'50%', transform:'translateY(-50%)', fontSize:16, pointerEvents:'none' }}>👤</span>
                <input type="text" placeholder="John Doe" value={name} onChange={e=>setName(e.target.value)} autoComplete="name" style={inputStyle} onFocus={focusIn} onBlur={focusOut} />
              </div>
            </div>

            {/* Email */}
            <div style={{ marginBottom:18 }}>
              <label style={labelStyle}>Email</label>
              <div style={{ position:'relative' }}>
                <span style={{ position:'absolute', left:14, top:'50%', transform:'translateY(-50%)', fontSize:16, pointerEvents:'none' }}>✉️</span>
                <input type="email" placeholder="you@example.com" value={email} onChange={e=>setEmail(e.target.value)} autoComplete="email" style={inputStyle} onFocus={focusIn} onBlur={focusOut} />
              </div>
            </div>

            {/* Password */}
            <div style={{ marginBottom:18 }}>
              <label style={labelStyle}>Password</label>
              <div style={{ position:'relative' }}>
                <span style={{ position:'absolute', left:14, top:'50%', transform:'translateY(-50%)', fontSize:16, pointerEvents:'none' }}>🔒</span>
                <input type={showPw?'text':'password'} placeholder="Min. 6 characters" value={password} onChange={e=>setPassword(e.target.value)} autoComplete="new-password"
                  style={{...inputStyle, paddingRight:46}} onFocus={focusIn} onBlur={focusOut} />
                <button type="button" onClick={()=>setShowPw(p=>!p)} style={{ position:'absolute', right:12, top:'50%', transform:'translateY(-50%)', background:'none', border:'none', cursor:'pointer', fontSize:16, color:'#4A4A6A' }}>{showPw?'🙈':'👁️'}</button>
              </div>
              {password && (
                <div style={{ marginTop:8 }}>
                  <div style={{ height:4, background:'#1A1A2E', borderRadius:99, overflow:'hidden', marginBottom:5 }}>
                    <div style={{ height:'100%', width:pw.pct+'%', background:pw.color, borderRadius:99, transition:'all 0.35s ease' }} />
                  </div>
                  <span style={{ fontSize:11, fontWeight:700, color:pw.color }}>{pw.label} password</span>
                </div>
              )}
            </div>

            {/* Confirm Password */}
            <div style={{ marginBottom:18 }}>
              <label style={labelStyle}>Confirm Password</label>
              <div style={{ position:'relative' }}>
                <span style={{ position:'absolute', left:14, top:'50%', transform:'translateY(-50%)', fontSize:16, pointerEvents:'none' }}>🔐</span>
                <input type={showCf?'text':'password'} placeholder="Repeat your password" value={confirm} onChange={e=>setConfirm(e.target.value)} autoComplete="new-password"
                  style={{...inputStyle, paddingRight:46}} onFocus={focusIn} onBlur={focusOut} />
                <button type="button" onClick={()=>setShowCf(p=>!p)} style={{ position:'absolute', right:12, top:'50%', transform:'translateY(-50%)', background:'none', border:'none', cursor:'pointer', fontSize:16, color:'#4A4A6A' }}>{showCf?'🙈':'👁️'}</button>
              </div>
              {confirm && (
                <span style={{ fontSize:12, fontWeight:600, marginTop:5, display:'block', color: password===confirm?'#22C55E':'#EF4444' }}>
                  {password===confirm ? '✓ Passwords match' : '✗ Passwords do not match'}
                </span>
              )}
            </div>

            {/* Terms */}
            <div style={{ display:'flex', alignItems:'flex-start', gap:10, marginBottom:20 }}>
              <input type="checkbox" id="terms" checked={terms} onChange={e=>setTerms(e.target.checked)} style={{ width:15, height:15, accentColor:'#6C63FF', marginTop:2, flexShrink:0, cursor:'pointer' }} />
              <label htmlFor="terms" style={{ fontSize:13, color:'#8888AA', lineHeight:1.6, cursor:'pointer' }}>
                I agree to the <Link to="/terms" style={{ color:'#6C63FF', fontWeight:600 }}>Terms of Service</Link> and <Link to="/privacy" style={{ color:'#6C63FF', fontWeight:600 }}>Privacy Policy</Link>
              </label>
            </div>

            {/* Submit */}
            <button type="submit" disabled={loading} style={{
              width:'100%', background:'linear-gradient(135deg,#6C63FF,#5A52E0)',
              color:'#fff', padding:14, borderRadius:10, fontSize:15, fontWeight:700,
              border:'none', cursor: loading?'not-allowed':'pointer',
              opacity: loading ? 0.7 : 1, fontFamily:'inherit',
            }}>
              {loading
                ? <span style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:10 }}>
                    <span style={{ width:16, height:16, border:'2px solid rgba(255,255,255,0.3)', borderTopColor:'#fff', borderRadius:'50%', display:'inline-block', animation:'spin 0.65s linear infinite' }} />
                    Creating account...
                  </span>
                : 'Create Account →'
              }
            </button>
          </form>

          <div style={{ textAlign:'center', marginTop:'1.75rem', fontSize:13, color:'#8888AA' }}>
            Already have an account?{' '}
            <Link to="/login" style={{ color:'#6C63FF', fontWeight:700, textDecoration:'none' }}>Sign in</Link>
          </div>

        </div>
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } } * { box-sizing: border-box; }`}</style>
    </div>
  )
}

export default Register