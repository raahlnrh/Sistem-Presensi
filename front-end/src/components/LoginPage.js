import React, {
  useState
} from 'react';

const API_BASE = 'http://localhost:8080/api';

export default function LoginPage({
  onBack,
  onSuccess
}) {
  const [form, setForm] = useState({
    username: '',
    password: ''
  });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = e => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.username || !form.password) {
      setError('Username dan password wajib diisi');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`${API_BASE}/auth/login-web`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          username: form.username,
          password: form.password
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Login gagal');
      }
      // Simpan data auth ke localStorage
      localStorage.setItem('authData', JSON.stringify(data));
      if (onSuccess) onSuccess();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = {
    width: '100%',
    padding: '13px 16px 13px 46px',
    borderRadius: 12,
    border: '1.5px solid #dbeafe',
    outline: 'none',
    fontSize: 14,
    color: '#1e3a8a',
    background: '#f8faff',
    fontFamily: 'inherit',
    transition: 'border-color 0.2s, box-shadow 0.2s',
    boxSizing: 'border-box',
  };

  return ( <
    div style = {
      {
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #0f172a 0%, #1e3a8a 40%, #1d4ed8 70%, #0369a1 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px 16px',
        position: 'relative',
        overflow: 'hidden',
      }
    } >
    {
      /* Background dots */ } <
    div style = {
      {
        position: 'absolute',
        inset: 0,
        backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.08) 1px, transparent 1px)',
        backgroundSize: '28px 28px',
        pointerEvents: 'none',
      }
    }
    /> {
      /* Glow blob 1 */ } <
    div style = {
      {
        position: 'absolute',
        top: '5%',
        right: '10%',
        width: 320,
        height: 320,
        background: 'radial-gradient(circle, rgba(96,165,250,0.18) 0%, transparent 70%)',
        pointerEvents: 'none',
      }
    }
    /> {
      /* Glow blob 2 */ } <
    div style = {
      {
        position: 'absolute',
        bottom: '5%',
        left: '5%',
        width: 260,
        height: 260,
        background: 'radial-gradient(circle, rgba(14,165,233,0.14) 0%, transparent 70%)',
        pointerEvents: 'none',
      }
    }
    />

    {
      /* Back button */ } <
    button onClick = {
      onBack
    }
    style = {
      {
        position: 'absolute',
        top: 20,
        left: 20,
        display: 'flex',
        alignItems: 'center',
        gap: 8,
        padding: '8px 16px',
        borderRadius: 10,
        background: 'rgba(255,255,255,0.12)',
        border: '1px solid rgba(255,255,255,0.25)',
        color: '#ffffff',
        fontSize: 13,
        fontWeight: 600,
        cursor: 'pointer',
        zIndex: 10,
        backdropFilter: 'blur(8px)',
        transition: 'background 0.2s',
      }
    }
    onMouseEnter = {
      e => e.currentTarget.style.background = 'rgba(255,255,255,0.2)'
    }
    onMouseLeave = {
      e => e.currentTarget.style.background = 'rgba(255,255,255,0.12)'
    } >
    <
    svg width = "16"
    height = "16"
    fill = "none"
    stroke = "currentColor"
    viewBox = "0 0 24 24" >
    <
    path strokeLinecap = "round"
    strokeLinejoin = "round"
    strokeWidth = {
      2
    }
    d = "M15 19l-7-7 7-7" / >
    <
    /svg>
    Kembali <
    /button>

    {
      /* Card */ } <
    div style = {
      {
        width: '100%',
        maxWidth: 420,
        background: 'rgba(255,255,255,0.97)',
        backdropFilter: 'blur(24px)',
        WebkitBackdropFilter: 'blur(24px)',
        borderRadius: 28,
        boxShadow: '0 32px 80px rgba(0,0,0,0.35)',
        overflow: 'hidden',
        position: 'relative',
        zIndex: 1,
      }
    } > {
      /* Card top accent */ } <
    div style = {
      {
        height: 5,
        background: 'linear-gradient(90deg, #1e40af, #0ea5e9, #1d4ed8)'
      }
    }
    />

    <
    div style = {
      {
        padding: '36px 36px 40px'
      }
    } > {
      /* Logo */ } <
    div style = {
      {
        textAlign: 'center',
        marginBottom: 28
      }
    } >
    <
    div style = {
      {
        width: 68,
        height: 68,
        background: 'linear-gradient(135deg, #1e40af, #0ea5e9)',
        borderRadius: 18,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        margin: '0 auto 14px',
        boxShadow: '0 8px 24px rgba(29,78,216,0.4)',
      }
    } >
    <
    div style = {
      {
        color: '#ffffff',
        fontWeight: 900,
        fontSize: 10,
        lineHeight: 1
      }
    } > SMAN < /div> <
    div style = {
      {
        color: '#bae6fd',
        fontWeight: 900,
        fontSize: 16,
        lineHeight: 1.2
      }
    } > 1 < /div> <
    /div> <
    h1 style = {
      {
        fontWeight: 900,
        fontSize: 22,
        color: '#1e3a8a',
        marginBottom: 4
      }
    } >
    Selamat Datang <
    /h1> <
    p style = {
      {
        fontSize: 13,
        color: '#64748b',
        margin: 0
      }
    } >
    SMA Negeri 1 Payangan - Jember, Jawa Timur <
    /p> <
    /div>

    {
      /* Tab selector (Demo) */ } <
    div style = {
      {
        display: 'flex',
        background: '#f0f7ff',
        borderRadius: 12,
        padding: 4,
        marginBottom: 24,
        border: '1px solid #dbeafe',
      }
    } > {
      ['Guru / Admin'].map((tab, i) => ( <
        button key = {
          tab
        }
        style = {
          {
            flex: 1,
            padding: '9px 0',
            borderRadius: 9,
            border: 'none',
            cursor: 'pointer',
            fontSize: 13,
            fontWeight: 600,
            background: i === 0 ? '#1d4ed8' : 'transparent',
            color: i === 0 ? '#ffffff' : '#64748b',
            transition: 'all 0.2s',
          }
        } > {
          tab
        } <
        /button>
      ))
    } <
    /div>

    {
      /* Error */ } {
      error && ( <
        div style = {
          {
            marginBottom: 16,
            padding: '10px 14px',
            background: '#fef2f2',
            border: '1px solid #fecaca',
            borderRadius: 10,
            color: '#dc2626',
            fontSize: 13,
            display: 'flex',
            alignItems: 'center',
            gap: 8,
          }
        } > {
          error
        } <
        /div>
      )
    }

    {
      /* Form */ } <
    form onSubmit = {
      handleSubmit
    }
    style = {
      {
        display: 'flex',
        flexDirection: 'column',
        gap: 16
      }
    } > {
      /* Username */ } <
    div >
    <
    label style = {
      {
        display: 'block',
        fontSize: 13,
        fontWeight: 600,
        color: '#1e3a8a',
        marginBottom: 6
      }
    } >
    Username / NIS / NUPTK <
    /label> <
    div style = {
      {
        position: 'relative'
      }
    } >
    <
    svg style = {
      {
        position: 'absolute',
        left: 14,
        top: '50%',
        transform: 'translateY(-50%)',
        width: 18,
        height: 18
      }
    }
    fill = "none"
    stroke = "#93c5fd"
    viewBox = "0 0 24 24" >
    <
    path strokeLinecap = "round"
    strokeLinejoin = "round"
    strokeWidth = {
      2
    }
    d = "M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" / >
    <
    /svg> <
    input name = "username"
    value = {
      form.username
    }
    onChange = {
      handleChange
    }
    placeholder = "Masukkan username Anda"
    style = {
      inputStyle
    }
    onFocus = {
      e => {
        e.target.style.borderColor = '#1d4ed8';
        e.target.style.boxShadow = '0 0 0 3px rgba(29,78,216,0.1)';
        e.target.style.background = '#ffffff';
      }
    }
    onBlur = {
      e => {
        e.target.style.borderColor = '#dbeafe';
        e.target.style.boxShadow = 'none';
        e.target.style.background = '#f8faff';
      }
    }
    /> <
    /div> <
    /div>

    {
      /* Password */ } <
    div >
    <
    label style = {
      {
        display: 'block',
        fontSize: 13,
        fontWeight: 600,
        color: '#1e3a8a',
        marginBottom: 6
      }
    } >
    Password <
    /label> <
    div style = {
      {
        position: 'relative'
      }
    } >
    <
    svg style = {
      {
        position: 'absolute',
        left: 14,
        top: '50%',
        transform: 'translateY(-50%)',
        width: 18,
        height: 18
      }
    }
    fill = "none"
    stroke = "#93c5fd"
    viewBox = "0 0 24 24" >
    <
    path strokeLinecap = "round"
    strokeLinejoin = "round"
    strokeWidth = {
      2
    }
    d = "M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" / >
    <
    /svg> <
    input name = "password"
    type = {
      showPass ? 'text' : 'password'
    }
    value = {
      form.password
    }
    onChange = {
      handleChange
    }
    placeholder = "Masukkan password Anda"
    style = {
      {
        ...inputStyle,
        paddingRight: 46
      }
    }
    onFocus = {
      e => {
        e.target.style.borderColor = '#1d4ed8';
        e.target.style.boxShadow = '0 0 0 3px rgba(29,78,216,0.1)';
        e.target.style.background = '#ffffff';
      }
    }
    onBlur = {
      e => {
        e.target.style.borderColor = '#dbeafe';
        e.target.style.boxShadow = 'none';
        e.target.style.background = '#f8faff';
      }
    }
    /> <
    button type = "button"
    onClick = {
      () => setShowPass(p => !p)
    }
    style = {
      {
        position: 'absolute',
        right: 14,
        top: '50%',
        transform: 'translateY(-50%)',
        background: 'none',
        border: 'none',
        cursor: 'pointer',
        padding: 0,
        color: '#93c5fd',
        display: 'flex',
        alignItems: 'center',
      }
    } > {
      showPass ? ( <
        svg width = "18"
        height = "18"
        fill = "none"
        stroke = "currentColor"
        viewBox = "0 0 24 24" >
        <
        path strokeLinecap = "round"
        strokeLinejoin = "round"
        strokeWidth = {
          2
        }
        d = "M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" / >
        <
        /svg>
      ) : ( <
        svg width = "18"
        height = "18"
        fill = "none"
        stroke = "currentColor"
        viewBox = "0 0 24 24" >
        <
        path strokeLinecap = "round"
        strokeLinejoin = "round"
        strokeWidth = {
          2
        }
        d = "M15 12a3 3 0 11-6 0 3 3 0 016 0z" / >
        <
        path strokeLinecap = "round"
        strokeLinejoin = "round"
        strokeWidth = {
          2
        }
        d = "M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" / >
        <
        /svg>
      )
    } <
    /button> <
    /div> <
    /div>

    {
      /* Remember & Forgot */ } <
    div style = {
      {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: -4
      }
    } >
    <
    label style = {
      {
        display: 'flex',
        alignItems: 'center',
        gap: 8,
        fontSize: 13,
        color: '#475569',
        cursor: 'pointer'
      }
    } >
    <
    input type = "checkbox"
    style = {
      {
        accentColor: '#1d4ed8',
        width: 15,
        height: 15
      }
    }
    />
    Ingat saya <
    /label> <
    button type = "button"
    style = {
      {
        background: 'none',
        border: 'none',
        fontSize: 13,
        color: '#1d4ed8',
        fontWeight: 600,
        cursor: 'pointer',
        padding: 0,
      }
    } >
    Lupa Password ?
    <
    /button> <
    /div>

    {
      /* Submit */ } <
    button type = "submit"
    disabled = {
      loading
    }
    style = {
      {
        width: '100%',
        padding: '13px 0',
        background: loading ? '#93c5fd' : 'linear-gradient(135deg, #1d4ed8, #0ea5e9)',
        color: '#ffffff',
        fontWeight: 700,
        fontSize: 15,
        border: 'none',
        borderRadius: 12,
        cursor: loading ? 'not-allowed' : 'pointer',
        boxShadow: '0 8px 24px rgba(29,78,216,0.35)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 10,
        transition: 'opacity 0.2s, transform 0.1s',
        marginTop: 4,
      }
    }
    onMouseEnter = {
      e => {
        if (!loading) e.currentTarget.style.opacity = '0.92';
      }
    }
    onMouseLeave = {
      e => {
        e.currentTarget.style.opacity = '1';
      }
    } >
    {
      loading ? ( <
        >
        <
        svg style = {
          {
            animation: 'spin 1s linear infinite'
          }
        }
        width = "18"
        height = "18"
        fill = "none"
        viewBox = "0 0 24 24" >
        <
        circle cx = "12"
        cy = "12"
        r = "10"
        stroke = "rgba(255,255,255,0.3)"
        strokeWidth = "4" / >
        <
        path d = "M4 12a8 8 0 018-8"
        stroke = "#ffffff"
        strokeWidth = "4"
        strokeLinecap = "round" / >
        <
        /svg>
        Sedang masuk...
        <
        />
      ) : ( <
        >
        Masuk <
        svg width = "18"
        height = "18"
        fill = "none"
        stroke = "currentColor"
        viewBox = "0 0 24 24" >
        <
        path strokeLinecap = "round"
        strokeLinejoin = "round"
        strokeWidth = {
          2
        }
        d = "M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" / >
        <
        /svg> <
        />
      )
    } <
    /button> <
    /form>

    {
      /* Divider */ } <
    div style = {
      {
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        margin: '20px 0 0'
      }
    } >
    <
    div style = {
      {
        flex: 1,
        height: 1,
        background: '#e2e8f0'
      }
    }
    /> <
    span style = {
      {
        fontSize: 12,
        color: '#94a3b8'
      }
    } > Bantuan < /span> <
    div style = {
      {
        flex: 1,
        height: 1,
        background: '#e2e8f0'
      }
    }
    /> <
    /div>

    <
    p style = {
      {
        textAlign: 'center',
        fontSize: 12,
        color: '#94a3b8',
        marginTop: 14,
        lineHeight: 1.6
      }
    } >
    Hubungi operator sekolah jika mengalami < br / >
    kesulitan login : < span style = {
      {
        color: '#1d4ed8',
        fontWeight: 600
      }
    } > (0331) 897 - 1234 < /span> <
    /p> <
    /div> <
    /div>

    <
    style > {
      `
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      `
    } < /style> <
    /div>
  );
}