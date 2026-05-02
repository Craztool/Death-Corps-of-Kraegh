const { useState, useEffect, useRef, useMemo } = React;

/* ---------- typewriter hook ---------- */
function useTypewriter(text, speed = 28, startDelay = 200){
  const [out, setOut] = useState('');
  const [done, setDone] = useState(false);
  useEffect(()=>{
    setOut(''); setDone(false);
    let i = 0;
    const start = setTimeout(function step(){
      if(i <= text.length){
        setOut(text.slice(0,i));
        i++;
        setTimeout(step, speed + (Math.random()*40 - 10));
      } else { setDone(true); }
    }, startDelay);
    return ()=>clearTimeout(start);
  },[text, speed, startDelay]);
  return [out, done];
}

/* ---------- sigil (original, not copyrighted) ---------- */
const Sigil = () => (
  <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <radialGradient id="rg" cx=".5" cy=".5" r=".6">
        <stop offset="0%" stopColor="#1c1c1c"/>
        <stop offset="100%" stopColor="#000"/>
      </radialGradient>
    </defs>
    <circle cx="60" cy="60" r="58" fill="url(#rg)" stroke="#b3261e" strokeWidth="1.5"/>
    <circle cx="60" cy="60" r="50" fill="none" stroke="#b3261e" strokeOpacity=".4" strokeDasharray="2 4"/>
    {/* crossed bayonets */}
    <g stroke="#e9e4d8" strokeWidth="2.4" strokeLinecap="square">
      <line x1="22" y1="22" x2="98" y2="98"/>
      <line x1="98" y1="22" x2="22" y2="98"/>
    </g>
    {/* bayonet tips */}
    <g fill="#b3261e">
      <polygon points="98,98 104,92 100,108"/>
      <polygon points="22,98 16,92 20,108"/>
    </g>
    {/* central skull (geometric, original) */}
    <g transform="translate(60 60)">
      <rect x="-14" y="-18" width="28" height="22" fill="#1a1a1a" stroke="#e9e4d8" strokeWidth="1.5"/>
      <rect x="-10" y="4" width="20" height="10" fill="#1a1a1a" stroke="#e9e4d8" strokeWidth="1.5"/>
      <rect x="-9" y="-12" width="6" height="6" fill="#b3261e"/>
      <rect x="3"  y="-12" width="6" height="6" fill="#b3261e"/>
      <rect x="-2" y="-4" width="4" height="6" fill="#0a0a0a"/>
      <line x1="-6" y1="6" x2="-6" y2="14" stroke="#0a0a0a" strokeWidth="1.5"/>
      <line x1="0"  y1="6" x2="0"  y2="14" stroke="#0a0a0a" strokeWidth="1.5"/>
      <line x1="6"  y1="6" x2="6"  y2="14" stroke="#0a0a0a" strokeWidth="1.5"/>
    </g>
    {/* roman numeral */}
    <text x="60" y="112" textAnchor="middle" fill="#b3261e" fontFamily="Black Ops One" fontSize="9" letterSpacing="2">LXXXVIII</text>
  </svg>
);

/* ---------- animated counter ---------- */
function useCountUp(target, duration = 1400){
  const [v, setV] = useState(0);
  useEffect(()=>{
    let raf, t0;
    const step = (t) => {
      if(!t0) t0 = t;
      const p = Math.min(1, (t - t0)/duration);
      const eased = 1 - Math.pow(1-p, 3);
      setV(Math.floor(target * eased));
      if(p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return ()=>cancelAnimationFrame(raf);
  },[target, duration]);
  return v;
}

const fmt = (n) => n.toLocaleString('en-US');

/* ---------- casualty ticker ---------- */
function CasualtyTicker(){
  // simulated growing counter — increments unevenly, like a wartime feed
  const [count, setCount] = useState(2418773);
  const [last, setLast] = useState({delta: 0, when: 'NOW'});
  useEffect(()=>{
    const id = setInterval(()=>{
      const d = 1 + Math.floor(Math.random()*4);
      setCount(c => c + d);
      setLast({delta: d, when: 'NOW'});
    }, 1800 + Math.random()*1400);
    return ()=>clearInterval(id);
  },[]);
  return (
    <div className="ticker">
      <span className="pill">LIVE</span>
      <span>CONFIRMED CASUALTIES, 13TH FRONT</span>
      <span className="count">{fmt(count)}</span>
      <span style={{marginLeft:'auto'}}>+{last.delta} / {last.when}</span>
    </div>
  );
}

/* ---------- stat card ---------- */
const Stat = ({label, value, sub, red}) => {
  const v = useCountUp(value, 1500);
  return (
    <div className="stat">
      <div className="label">{label}</div>
      <div className={"num" + (red ? ' red' : '')}>{fmt(v)}</div>
      <div className="delta">{sub}</div>
      <div className="barline"/>
    </div>
  );
};

/* ---------- thumbprint pad ---------- */
function ThumbPad({done, setDone}){
  const [holding, setHolding] = useState(false);
  const [progress, setProgress] = useState(0);
  const raf = useRef(null);
  const t0 = useRef(0);
  const HOLD_MS = 1400;

  useEffect(()=>{
    if(holding && !done){
      t0.current = performance.now();
      const step = (t)=>{
        const p = Math.min(1, (t - t0.current)/HOLD_MS);
        setProgress(p*100);
        if(p >= 1){ setDone(true); setHolding(false); return; }
        raf.current = requestAnimationFrame(step);
      };
      raf.current = requestAnimationFrame(step);
    } else if(!holding && !done){
      cancelAnimationFrame(raf.current);
      // decay
      const d = setInterval(()=>{
        setProgress(p => {
          if(p <= 0){ clearInterval(d); return 0; }
          return p - 4;
        });
      }, 16);
      return ()=>clearInterval(d);
    }
    return ()=>cancelAnimationFrame(raf.current);
  },[holding, done, setDone]);

  const cls = "thumb-pad" + (holding ? ' holding':'') + (done ? ' done':'');
  return (
    <div className={cls}
      onMouseDown={()=>!done && setHolding(true)}
      onMouseUp={()=>setHolding(false)}
      onMouseLeave={()=>setHolding(false)}
      onTouchStart={()=>!done && setHolding(true)}
      onTouchEnd={()=>setHolding(false)}>
      <svg viewBox="0 0 64 64">
        <g fill="none" stroke={done ? '#b3261e' : '#e9e4d8'} strokeWidth="1.6" strokeLinecap="round">
          <path d="M32 8 C20 8, 12 18, 12 32 C12 38, 14 44, 16 48"/>
          <path d="M32 14 C22 14, 18 22, 18 32 C18 40, 20 46, 22 52"/>
          <path d="M32 20 C25 20, 24 26, 24 32 C24 40, 26 48, 28 54"/>
          <path d="M32 26 C29 26, 30 30, 30 34 C30 42, 32 50, 34 56"/>
          <path d="M38 14 C46 18, 50 26, 50 34 C50 42, 48 48, 46 52"/>
          <path d="M40 22 C44 26, 46 32, 46 38 C46 44, 44 48, 42 52"/>
          <path d="M40 30 C42 34, 42 40, 40 46"/>
        </g>
      </svg>
      <div className="hint">
        {done ? '◉ THUMBPRINT SEALED' : holding ? 'HOLD…' : 'PRESS & HOLD TO MARK'}
      </div>
      <div className="progress" style={{width: progress + '%'}}/>
    </div>
  );
}

/* ---------- main app ---------- */
function App(){
  const oath = "By soil and ash, by trench and oath, I bind myself to the line. I will dig where I am told. I will hold where I am told. I will fall where I am told.";
  const [typed, typedDone] = useTypewriter(oath, 22, 600);
  const [name, setName] = useState('');
  const [thumb, setThumb] = useState(false);
  const desigRef = useRef(null);
  const desig = useMemo(()=>{
    const n = Math.floor(10000 + Math.random()*89999);
    return `88-K-${n}`;
  },[]);

  const canSubmit = name.trim().length >= 2 && thumb;

  const onSubmit = (e) => {
    e.preventDefault();
    if(!canSubmit) return;
    document.getElementById('d-name').textContent = name.toUpperCase();
    document.getElementById('d-desig').textContent = desig;
    const trenches = ['North Line, Sector 4','Eastern Cut, Sector 11','Salient 7-Delta','Mudgate, Sector 2','Sallow Reach, Sector 9'];
    document.getElementById('d-trench').textContent = trenches[Math.floor(Math.random()*trenches.length)];
    const overlay = document.getElementById('confirm');
    const stamp = document.getElementById('stamp');
    overlay.classList.add('on');
    stamp.classList.remove('hit');
    void stamp.offsetWidth; // force reflow
    setTimeout(()=>stamp.classList.add('hit'), 350);
  };

  useEffect(()=>{
    document.getElementById('doss-close').addEventListener('click', ()=>{
      document.getElementById('confirm').classList.remove('on');
    });
  },[]);

  return (
    <>
      {/* LEFT: hero + stats */}
      <section className="left-col">
        <div className="stamp-row">EYES-ONLY · CLEARANCE THETA · 88TH DEATH CORPS</div>
        <h1 className="titanic">
          <span className="glitch" data-text="DIG.">DIG.</span><br/>
          <span className="glitch red" data-text="HOLD." style={{color:'var(--accent)'}}>HOLD.</span><br/>
          <span className="glitch" data-text="DIE WELL.">DIE WELL.</span>
        </h1>
        <p className="subtitle">
          The 88th Death Corps of Kraegh is recruiting. We do not march for medals. We march for the trench, the dawn, and the silence after. <b style={{color:'var(--accent)'}}>The line holds because we hold it.</b>
        </p>
        <div className="typewriter">
          <span style={{color:'var(--accent)'}}>{'>> '}</span>
          {typed}
          {!typedDone && <span className="cursor"/>}
        </div>

        {/* stats strip — horizontal, doesn't cover the cannon */}
        <div className="stats-strip">
          <Stat label="ACTIVE TROOPERS" value={184372} sub="-2,140 last cycle"/>
          <Stat label="REGIMENTS" value={47} red sub="14 active fronts"/>
          <Stat label="TRENCHES HELD" value={1208} sub="68% under fire"/>
          <Stat label="RECRUITS / DAY" value={3401} sub="quota: 4,000"/>
        </div>
        <div className="ticker-wide"><CasualtyTicker/></div>

        <div className="sigil-wrap">
          <div className="sigil"><Sigil/></div>
          <div className="sigil-meta">
            <div>REGIMENT · <b>088-K</b></div>
            <div>FOUNDED · 781.M40</div>
            <div>BATTLE HONOURS · <b>43</b></div>
            <div>MOTTO · <b>"FINISH THE WORK"</b></div>
          </div>
        </div>
      </section>

      {/* RIGHT: slim form panel */}
      <section className="panel">
        <span className="panel-label">// FORM 7-A</span>
        <span className="panel-tag">REV. 0451</span>

        <form onSubmit={onSubmit}>
          <div className="row">
            <label>RECRUIT NAME (LAST, FIRST)</label>
            <input type="text" placeholder="VYREN, KAEL"
              value={name}
              onChange={e=>setName(e.target.value)}
              maxLength={32}
              autoComplete="off"/>
            <div className="desig">DESIGNATION ASSIGNED · <b>{desig}</b></div>
          </div>

          <div className="row">
            <label>THUMBPRINT — RIGHT HAND</label>
            <div className="thumb-row">
              <ThumbPad done={thumb} setDone={setThumb}/>
              <div className="thumb-side">
                BIOMETRIC SEAL<br/>
                <span style={{color:'var(--ink-dim)'}}>HOLD UNTIL MARK BURNS IN.</span><br/><br/>
                STATUS · {thumb ? <span className="ok">SEALED</span> : <span>UNSEALED</span>}
              </div>
            </div>
          </div>

          <button type="submit" className="submit" disabled={!canSubmit}>
            <span className="arr">▸</span> SIGN MY NAME TO THE LINE <span className="arr">◂</span>
          </button>
          <div className="legalese">
            // BY SUBMITTING, RECRUIT ACCEPTS PERMANENT TRANSFER TO 88TH KGH. NO DISCHARGE. NO REASSIGNMENT. NO RETURN. SERVICE IS FOR LIFE — WHICHEVER IS SHORTER.
          </div>
        </form>
      </section>

      {/* tweaks */}
      <Tweaks/>
    </>
  );
}

/* ---------- tweaks panel ---------- */
function Tweaks(){
  const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
    "accentHue": 4,
    "vignette": 0.95,
    "grain": 0.12,
    "videoOpacity": 1.0,
    "scanlines": true
  }/*EDITMODE-END*/;
  const [tweaks, setTweak] = useTweaks(TWEAK_DEFAULTS);

  useEffect(()=>{
    // accent: shift hue
    const hue = tweaks.accentHue;
    const accent = `oklch(0.52 0.18 ${hue})`;
    const accentHot = `oklch(0.62 0.22 ${hue})`;
    document.documentElement.style.setProperty('--accent', accent);
    document.documentElement.style.setProperty('--accent-hot', accentHot);

    document.querySelector('.vignette').style.opacity = tweaks.vignette;
    document.querySelector('.grain').style.opacity = tweaks.grain;
    document.getElementById('bgv').style.opacity = tweaks.videoOpacity;
    document.querySelector('.crt-overlay').style.display = tweaks.scanlines ? 'block' : 'none';
  },[tweaks]);

  return (
    <TweaksPanel title="Tweaks">
      <TweakSection title="Accent">
        <TweakSlider label="Hue" value={tweaks.accentHue} min={0} max={360} step={1} onChange={v=>setTweak('accentHue', v)}/>
      </TweakSection>
      <TweakSection title="Atmosphere">
        <TweakSlider label="Vignette" value={tweaks.vignette} min={0} max={1.2} step={0.05} onChange={v=>setTweak('vignette', v)}/>
        <TweakSlider label="Grain" value={tweaks.grain} min={0} max={0.4} step={0.01} onChange={v=>setTweak('grain', v)}/>
        <TweakSlider label="Video opacity" value={tweaks.videoOpacity} min={0.2} max={1} step={0.05} onChange={v=>setTweak('videoOpacity', v)}/>
        <TweakToggle label="CRT scanlines" value={tweaks.scanlines} onChange={v=>setTweak('scanlines', v)}/>
      </TweakSection>
    </TweaksPanel>
  );
}

ReactDOM.createRoot(document.getElementById('app')).render(<App/>);
