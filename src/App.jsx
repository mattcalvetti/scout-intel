import { useState } from "react";

const TIERS = {
  "Premier League": { level:1, color:"#3D195B", clubs:["Arsenal","Aston Villa","Bournemouth","Brentford","Brighton","Chelsea","Crystal Palace","Everton","Fulham","Ipswich Town","Leicester City","Liverpool","Manchester City","Manchester United","Newcastle United","Nottingham Forest","Southampton","Tottenham Hotspur","West Ham United","Wolverhampton Wanderers"] },
  "Championship": { level:2, color:"#1C4A2A", clubs:["Blackburn Rovers","Bristol City","Burnley","Cardiff City","Coventry City","Derby County","Hull City","Leeds United","Luton Town","Middlesbrough","Millwall","Norwich City","Oxford United","Plymouth Argyle","Portsmouth","Preston North End","QPR","Sheffield United","Sheffield Wednesday","Stoke City","Sunderland","Swansea City","Watford","West Bromwich Albion"] },
  "League One": { level:3, color:"#C41E3A", clubs:["Barnsley","Birmingham City","Blackpool","Bolton Wanderers","Bristol Rovers","Burton Albion","Cambridge United","Charlton Athletic","Crawley Town","Exeter City","Huddersfield Town","Leyton Orient","Lincoln City","Mansfield Town","Northampton Town","Peterborough United","Reading","Rotherham United","Shrewsbury Town","Stevenage","Stockport County","Wigan Athletic","Wrexham","Wycombe Wanderers"] },
  "League Two": { level:4, color:"#1B365D", clubs:["AFC Wimbledon","Accrington Stanley","Barrow","Bradford City","Bromley","Carlisle United","Cheltenham Town","Chesterfield","Colchester United","Crewe Alexandra","Doncaster Rovers","Fleetwood Town","Gillingham","Grimsby Town","Harrogate Town","MK Dons","Morecambe","Newport County","Notts County","Port Vale","Salford City","Swindon Town","Tranmere Rovers","Walsall"] },
};
const POSITIONS = ["GK","RB","CB","LB","RW","CM","CDM","CAM","LW","ST"];
const CONTRACT_STATUS = ["Expiring (< 6mo)","Final Year","2+ Years","Unknown"];
const AGE_BANDS = ["U21","21-25","26-29","30+"];
const WINDOWS = ["Summer 2025","Jan 2025","Summer 2024","Jan 2024","Summer 2023","Jan 2023"];
const CONTRACT_OPTS = ["< 6 months","6-12 months","12-18 months","18-24 months","2+ years"];

const s = {
  page:{minHeight:"100vh",background:"#FAFAFA",fontFamily:"'Georgia', serif",color:"#1a1a1a"},
  nav:{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"20px 32px",borderBottom:"1px solid #e5e5e5",background:"#fff"},
  logo:{fontSize:14,letterSpacing:3,fontFamily:"monospace",fontWeight:600,cursor:"pointer",border:"none",background:"none",color:"#1a1a1a"},
  tag:{fontSize:11,letterSpacing:1.5,textTransform:"uppercase",color:"#999",fontFamily:"monospace"},
  h1:{fontSize:48,fontWeight:400,lineHeight:1.15,margin:0,letterSpacing:"-1px"},
  sub:{fontSize:17,color:"#666",marginTop:16,lineHeight:1.6},
  btn:{background:"#1a1a1a",color:"#fff",border:"none",padding:"12px 24px",borderRadius:6,fontSize:14,fontFamily:"Georgia, serif",cursor:"pointer",letterSpacing:0.5},
  back:{fontSize:13,color:"#999",cursor:"pointer",fontFamily:"monospace",border:"none",background:"none",padding:0,letterSpacing:1},
  label:{fontSize:11,letterSpacing:1.5,textTransform:"uppercase",color:"#999",fontFamily:"monospace",marginBottom:8,display:"block"},
  input:{width:"100%",padding:"10px 12px",border:"1px solid #ddd",borderRadius:6,fontSize:14,fontFamily:"Georgia, serif",boxSizing:"border-box"},
  select:{padding:"10px 12px",border:"1px solid #ddd",borderRadius:6,fontSize:14,fontFamily:"Georgia, serif",background:"#fff",cursor:"pointer"},
  badge:(bg,fg)=>({display:"inline-block",padding:"3px 10px",borderRadius:20,fontSize:11,fontWeight:600,background:bg,color:fg,fontFamily:"monospace",letterSpacing:0.5}),
  stat:{textAlign:"center",padding:20},
  statNum:{fontSize:32,fontWeight:400,margin:0,lineHeight:1},
  statLabel:{fontSize:11,color:"#999",marginTop:6,fontFamily:"monospace",letterSpacing:1,textTransform:"uppercase"},
  table:{width:"100%",borderCollapse:"collapse",fontSize:13},
  th:{textAlign:"left",padding:"10px 12px",borderBottom:"2px solid #1a1a1a",fontSize:11,fontFamily:"monospace",letterSpacing:1,textTransform:"uppercase",color:"#666"},
  td:{padding:"10px 12px",borderBottom:"1px solid #eee"},
  briefBox:{background:"#fff",border:"1px solid #e5e5e5",borderRadius:8,padding:32,whiteSpace:"pre-wrap",lineHeight:1.7,fontSize:14},
  card:(border="#e5e5e5")=>({background:"#fff",border:`1px solid ${border}`,borderRadius:8,padding:28,cursor:"pointer",transition:"all 0.2s"}),
};

const generateComps = (p) => {
  const {pos,age,tier,contract} = p;
  const seed = (pos+tier+age).split("").reduce((a,c)=>a+c.charCodeAt(0),0);
  const r = (i) => ((seed*(i+1)*13+i*7)%1000)/1000;
  const tm = tier==="Premier League"?8:tier==="Championship"?2.5:tier==="League One"?0.6:0.2;
  const am = age<21?1.3:age<=24?1.5:age<=27?1.2:age<=29?0.8:0.4;
  const cm = contract==="< 6 months"?0.3:contract==="6-12 months"?0.5:contract==="12-18 months"?0.7:contract==="18-24 months"?0.85:1.0;
  const pm = pos==="ST"?1.4:pos==="CAM"?1.2:pos==="CB"?1.1:pos==="GK"?0.7:1.0;
  const base = tm*am*cm*pm;
  const clubs = {
    "Premier League":["Brighton","Brentford","Fulham","Bournemouth","Wolves","Crystal Palace","Everton","Southampton","Leicester","Ipswich"],
    "Championship":["Leeds","Burnley","Sheffield Utd","Sunderland","Norwich","Coventry","Middlesbrough","West Brom","Watford","Stoke","Hull","Bristol City","Swansea","Millwall","QPR","Preston"],
    "League One":["Birmingham","Wrexham","Huddersfield","Bolton","Barnsley","Charlton","Peterborough","Reading","Stockport","Wigan"],
    "League Two":["Bradford","MK Dons","Doncaster","Notts County","Grimsby","Chesterfield","Barrow","Salford","Crewe","Newport"],
  };
  const from = clubs[tier]||clubs["Championship"];
  const adj = tier==="Premier League"?"Championship":tier==="Championship"?"League One":tier==="League One"?"League Two":"League Two";
  const to = clubs[adj]||[];
  const ctx = ["Relegated club, motivated seller","Bidding war between 3 clubs","Player forced move via transfer request","Sell-on clause (15%) to former club","Homegrown premium applied","Club in financial difficulty","Release clause triggered","Free agent — signing bonus + agent fee only","Loan with obligation to buy","Part-exchange deal","End of window panic buy","Club promoted, reinvesting","Player chose lower fee for terms","Academy graduate — pure profit","International duty raised profile"];
  return Array.from({length:12},(_,i)=>{
    const fee = Math.max(0.05,base*(0.4+r(i)*1.4));
    return {player:`Comp ${i+1}`,age:Math.max(17,Math.min(35,age+Math.floor((r(i+50)-0.5)*6))),pos,from:from[Math.floor(r(i+10)*from.length)]||"Unknown",to:(i%3===0?to:from)[Math.floor(r(i+15)*(i%3===0?to:from).length)]||"Unknown",fee,feeDisplay:fee>=1?`£${fee.toFixed(1)}M`:`£${(fee*1000).toFixed(0)}K`,window:WINDOWS[Math.floor(r(i+20)*WINDOWS.length)],contractAtSale:CONTRACT_OPTS[Math.floor(r(i+40)*CONTRACT_OPTS.length)],context:ctx[Math.floor(r(i+30)*ctx.length)]};
  }).sort((a,b)=>b.fee-a.fee);
};

const demoSquad = (club) => {
  const seed = club.split("").reduce((a,c)=>a+c.charCodeAt(0),0);
  const r = (i) => ((seed*(i+1)*7)%100);
  return POSITIONS.flatMap((pos,pi)=>{
    const count = pos==="GK"?2:pos==="CB"?4:pos==="ST"?3:2;
    return Array.from({length:count},(_,j)=>{
      const age = 18+(r(pi*10+j)%18);
      const cy = r(pi*10+j+50)%4;
      return {pos,age,band:age<21?"U21":age<=25?"21-25":age<=29?"26-29":"30+",contract:cy===0?"Expiring (< 6mo)":cy===1?"Final Year":"2+ Years",value:pos==="GK"?"£0.5-2M":age<23?"£0.5-3M":age<27?"£2-8M":"£1-4M",name:`Player ${pi*4+j+1}`};
    });
  });
};

const PULSE_ITEMS = [
  {time:"2h ago",type:"transfer",tier:"Championship",headline:"Leeds United closing on £4.2M deal for League One midfielder",detail:"Sources confirm advanced negotiations. Player has 8 months on current deal. Comparable deals for this profile: £3.1-5.8M range. This sits at the 45th percentile.",clubs:["Leeds United"],impact:"Fee benchmark for Championship CM acquisitions from L1 trending 12% above summer 2024 window",source:"Tier 1 — Local beat reporter"},
  {time:"4h ago",type:"contract",tier:"Premier League",headline:"Brighton CB entering final 6 months — no renewal talks scheduled",detail:"26-year-old centre-back with 82 appearances. Club sources indicate he's free to negotiate with foreign clubs from January. Agents with Championship CBs on their books should note the knock-on effect on the market.",clubs:["Brighton"],impact:"Potential free agent CB creates buying opportunity for Championship clubs — reduces fee pressure on CB market",source:"Club announcement"},
  {time:"6h ago",type:"rumour",tier:"Championship",headline:"3 Championship clubs monitoring Wrexham striker after 12-goal run",detail:"Burnley, Sunderland, and Middlesbrough all sent scouts to last 3 matches. Player valued at £1.8M by Wrexham. Contract expires summer 2026.",clubs:["Burnley","Sunderland","Middlesbrough","Wrexham"],impact:"Multi-club interest will drive price above £1.8M valuation. Expect £2.5-3.2M based on bidding war comps",source:"Tier 2 — National journalist"},
  {time:"8h ago",type:"financial",tier:"League One",headline:"Reading FC under transfer embargo — must sell before buying",detail:"EFL imposed embargo due to late financial filing. Club likely to accept below-market fees for assets. 3 first-team players have 12+ months on contracts — motivated seller scenario.",clubs:["Reading"],impact:"Distressed seller creates value for agents representing buying clubs. Target: Reading's 23yo RB and 25yo CM",source:"EFL official statement"},
  {time:"12h ago",type:"transfer",tier:"Championship",headline:"Sheffield United complete £6.8M striker signing from Eredivisie",detail:"24-year-old, 14 goals in 18 apps. 3-year deal with option. Fee represents 2.1x his Transfermarkt valuation. Agent fee understood to be 8% of transfer.",clubs:["Sheffield United"],impact:"Sets new comp benchmark for Eredivisie→Championship striker moves. Previous median was £4.2M — market is repricing",source:"Official club announcement"},
  {time:"1d ago",type:"loan",tier:"Premier League",headline:"Chelsea willing to loan 3 academy players to Championship clubs",detail:"Two midfielders (20, 21) and one defender (19). Loan fee: £250K each + 100% wages covered. Development clause included.",clubs:["Chelsea"],impact:"Championship clubs can acquire PL-quality depth at minimal cost. Agents should pitch their clubs as destinations",source:"Tier 1 — Chelsea correspondent"},
  {time:"1d ago",type:"contract",tier:"League Two",headline:"Bradford City's top scorer rejects new contract offer",detail:"22-year-old with 15 goals. Current deal expires June 2026. Seeking League One move. Club want £800K but comparable sales suggest £500-650K given contract length.",clubs:["Bradford City"],impact:"Pre-contract conversations with L1 clubs possible from January. Agent opportunity to facilitate upward move",source:"Player's camp"},
  {time:"2d ago",type:"financial",tier:"Championship",headline:"Coventry City receive £15M parachute payment — expected to reinvest",detail:"Final year of parachute payments after Premier League relegation. Club historically spends 60-70% of parachute on recruitment.",clubs:["Coventry City"],impact:"Expect Coventry to be active buyers in January. Budget estimated £9-10M. Likely targeting CB and ST",source:"Financial analysis"},
];

const typeColor = (t) => t==="transfer"?{bg:"#DBEAFE",fg:"#1E40AF",label:"TRANSFER"}:t==="contract"?{bg:"#FEF3C7",fg:"#92400E",label:"CONTRACT"}:t==="rumour"?{bg:"#F3E8FF",fg:"#6B21A8",label:"RUMOUR"}:t==="financial"?{bg:"#FEE2E2",fg:"#991B1B",label:"FINANCIAL"}:t==="loan"?{bg:"#D1FAE5",fg:"#065F46",label:"LOAN"}:{bg:"#f0f0f0",fg:"#333",label:t.toUpperCase()};

export default function ScoutIntel() {
  const [view,setView] = useState("landing");
  const [tier,setTier] = useState(null);
  const [club,setClub] = useState(null);
  const [squad,setSquad] = useState([]);
  const [brief,setBrief] = useState(null);
  const [briefLoad,setBriefLoad] = useState(false);
  const [filters,setFilters] = useState({pos:"All",contract:"All",age:"All"});
  const [hov,setHov] = useState(null);
  const [feeP,setFeeP] = useState({pos:"CB",age:"24",tier:"Championship",contract:"12-18 months"});
  const [comps,setComps] = useState(null);
  const [feeLoad,setFeeLoad] = useState(false);
  const [feeBrief,setFeeBrief] = useState(null);
  const [pulseFilter,setPulseFilter] = useState("All");
  const [expandedPulse,setExpandedPulse] = useState(null);

  const goHome = () => {setView("landing");setTier(null);setClub(null);setComps(null);setFeeBrief(null);setBrief(null);};
  const selectClub = (c,t) => {setClub(c);setTier(t);setSquad(demoSquad(c));setBrief(null);setFilters({pos:"All",contract:"All",age:"All"});setView("club");};
  const runFee = () => {setComps(generateComps({...feeP,age:parseInt(feeP.age)||24}));setFeeBrief(null);};
  const filtered = squad.filter(p=>(filters.pos==="All"||p.pos===filters.pos)&&(filters.contract==="All"||p.contract===filters.contract)&&(filters.age==="All"||p.band===filters.age));
  const cc = (c) => c==="Expiring (< 6mo)"?s.badge("#FEE2E2","#991B1B"):c==="Final Year"?s.badge("#FEF3C7","#92400E"):s.badge("#D1FAE5","#065F46");
  const fmtFee = (f) => f>=1?`£${f.toFixed(1)}M`:`£${(f*1000).toFixed(0)}K`;

  const genBrief = async (type) => {
    const setLoad = type==="squad"?setBriefLoad:setFeeLoad;
    const setResult = type==="squad"?setBrief:setFeeBrief;
    setLoad(true);
    let prompt = "";
    if (type==="squad") {
      const exp=squad.filter(p=>p.contract==="Expiring (< 6mo)").length,fy=squad.filter(p=>p.contract==="Final Year").length,u=squad.filter(p=>p.band==="U21").length,ag=squad.filter(p=>p.band==="30+").length;
      const pc={};POSITIONS.forEach(p=>{pc[p]=squad.filter(x=>x.pos===p).length;});
      const thin=POSITIONS.filter(p=>pc[p]<=2);
      prompt=`You are an elite football intelligence analyst writing a confidential recruitment brief for a licensed football agent. Be specific, opinionated, actionable.\n\nCLUB: ${club}\nLEAGUE: ${tier} (Level ${TIERS[tier]?.level})\nSQUAD: ${squad.length} players\nExpiring: ${exp}, Final year: ${fy}, U21: ${u}, 30+: ${ag}\nThin positions: ${thin.join(", ")||"None"}\nDepth: ${POSITIONS.map(p=>`${p}: ${pc[p]}`).join(", ")}\n\nCover: SQUAD HEALTH (2-3 sentences), PRIORITY RECRUITMENT WINDOWS, AGENT OPPORTUNITIES, TIMING INTELLIGENCE, RISK FLAGS. CAPS labels. Under 400 words. End with BOTTOM LINE.`;
    } else {
      const fees=comps.map(c=>c.fee),sorted=[...fees].sort((a,b)=>a-b),med=sorted[Math.floor(sorted.length/2)],avg=fees.reduce((a,b)=>a+b,0)/fees.length;
      prompt=`You are an elite football transfer fee analyst writing a confidential negotiation briefing for a licensed football agent.\n\nPLAYER: ${feeP.pos}, age ${feeP.age}, ${feeP.tier}, ${feeP.contract} remaining\nCOMPS: ${comps.length} deals, range ${fmtFee(Math.min(...fees))}-${fmtFee(Math.max(...fees))}, median ${fmtFee(med)}, avg ${fmtFee(avg)}\nContexts: ${comps.slice(0,6).map(c=>`${c.feeDisplay}: ${c.context}`).join("; ")}\n\nCover: FAIR VALUE RANGE, LEVERAGE FACTORS, NEGOTIATION STRATEGY, CONTEXTUAL FLAGS. Under 350 words. End with ANCHOR LINE.`;
    }
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({model:"claude-sonnet-4-20250514",max_tokens:1000,messages:[{role:"user",content:prompt}]})});
      const d = await res.json();
      setResult(d.content?.map(b=>b.text||"").join("\n")||"Failed.");
    } catch(e) {setResult("Unable to generate. Connect API.");}
    setLoad(false);
  };

  const Nav = ({right}) => (
    <nav style={s.nav}>
      <button style={s.logo} onClick={goHome}>SCOUT INTEL</button>
      {right||<span style={s.tag}>Transfer Intelligence Platform</span>}
    </nav>
  );

  const Wrap = ({children,max=1200}) => <div style={{maxWidth:max,margin:"0 auto",padding:"0 32px"}}>{children}</div>;

  // ═══════ LANDING ═══════
  if (view==="landing") return (
    <div style={s.page}>
      <Nav/>
      <div style={{textAlign:"center",padding:"64px 32px 48px",maxWidth:720,margin:"0 auto"}}>
        <h1 style={s.h1}>Know what clubs need<br/><em>before they do.</em></h1>
        <p style={s.sub}>Squad intelligence, fee benchmarking, and market pulse<br/>across the English football pyramid. Built for football agents.</p>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:16,padding:"0 32px 24px",maxWidth:1000,margin:"0 auto"}}>
        {[
          {label:"Layer 1",title:"Squad Intelligence",desc:"Club-level squad analysis. Contract risk, depth gaps, recruitment windows. AI briefs for 92 clubs.",cta:"92 CLUBS →",color:"#1a1a1a",v:"pyramid"},
          {label:"Layer 2",title:"Fee Intelligence",desc:"Comparable deal benchmarking. Input a player profile, get the comp set and AI negotiation brief.",cta:"RUN COMPS →",color:"#D97706",v:"fee-intel"},
          {label:"Layer 3",title:"Market Pulse",desc:"Live transfer intelligence feed. Rumours, contract alerts, financial signals — with AI impact analysis.",cta:"VIEW FEED →",color:"#2563EB",v:"pulse"},
        ].map(c => (
          <div key={c.v} style={{...s.card(),borderTop:`3px solid ${c.color}`}} onClick={()=>setView(c.v)}
            onMouseEnter={e=>{e.currentTarget.style.transform="translateY(-2px)";e.currentTarget.style.boxShadow="0 4px 12px rgba(0,0,0,0.08)";}}
            onMouseLeave={e=>{e.currentTarget.style.transform="none";e.currentTarget.style.boxShadow="none";}}>
            <div style={{...s.tag,color:c.color,marginBottom:12}}>{c.label}</div>
            <div style={{fontSize:22,fontWeight:400,marginBottom:8}}>{c.title}</div>
            <p style={{fontSize:14,color:"#666",lineHeight:1.6,margin:0}}>{c.desc}</p>
            <div style={{marginTop:20,fontSize:13,fontFamily:"monospace",color:c.color}}>{c.cta}</div>
          </div>
        ))}
      </div>
      {/* Coming soon */}
      <div style={{padding:"0 32px 48px",maxWidth:1000,margin:"0 auto"}}>
        <div style={{background:"#fff",border:"1px dashed #ddd",borderRadius:8,padding:"20px 28px",display:"flex",alignItems:"center",justifyContent:"space-between"}}>
          <div>
            <div style={{...s.tag,color:"#10B981",marginBottom:6}}>Coming Soon</div>
            <div style={{fontSize:18,fontWeight:400}}>Player Deep Dive</div>
            <p style={{fontSize:13,color:"#999",margin:"4px 0 0"}}>FotMob-powered performance analytics. Dribbles, passes, defensive actions, progressive carries. Quality-adjusted comp matching.</p>
          </div>
          <span style={{...s.badge("#D1FAE5","#065F46")}}>FOTMOB + FBREF</span>
        </div>
      </div>
      <div style={{textAlign:"center",padding:"0 32px 48px",fontSize:12,color:"#ccc",fontFamily:"monospace"}}>Your data stays local. Briefs generated on demand.</div>
    </div>
  );

  // ═══════ MARKET PULSE ═══════
  if (view==="pulse") {
    const types = ["All","transfer","contract","rumour","financial","loan"];
    const items = pulseFilter==="All"?PULSE_ITEMS:PULSE_ITEMS.filter(i=>i.type===pulseFilter);
    return (
      <div style={s.page}>
        <Nav right={<button style={s.back} onClick={goHome}>← HOME</button>}/>
        <Wrap max={900}>
          <div style={{padding:"40px 0 0"}}>
            <div style={{...s.tag,color:"#2563EB",marginBottom:8}}>Market Pulse</div>
            <h2 style={{fontSize:36,fontWeight:400,margin:"0 0 8px"}}>Live Transfer Intelligence</h2>
            <p style={{color:"#666",fontSize:15,margin:"0 0 24px"}}>AI-enriched feed. Every signal tagged with fee impact and agent opportunity.</p>
            <div style={{display:"flex",gap:8,marginBottom:24,flexWrap:"wrap"}}>
              {types.map(t => {
                const tc = t==="All"?{bg:"#1a1a1a",fg:"#fff",label:"ALL"}:typeColor(t);
                const active = pulseFilter===t;
                return <button key={t} onClick={()=>setPulseFilter(t)} style={{padding:"6px 14px",borderRadius:20,fontSize:11,fontFamily:"monospace",letterSpacing:1,border:active?"2px solid #1a1a1a":"1px solid #ddd",background:active?tc.bg||"#1a1a1a":"#fff",color:active?tc.fg||"#fff":"#666",cursor:"pointer",fontWeight:600}}>{tc?.label||"ALL"}</button>;
              })}
            </div>
          </div>
          <div style={{display:"flex",flexDirection:"column",gap:12,paddingBottom:60}}>
            {items.map((item,i) => {
              const tc = typeColor(item.type);
              const expanded = expandedPulse===i;
              return (
                <div key={i} style={{background:"#fff",border:"1px solid #e5e5e5",borderRadius:8,borderLeft:`3px solid ${tc.fg}`,overflow:"hidden",cursor:"pointer",transition:"all 0.15s"}} onClick={()=>setExpandedPulse(expanded?null:i)}>
                  <div style={{padding:"16px 20px"}}>
                    <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:8}}>
                      <span style={s.badge(tc.bg,tc.fg)}>{tc.label}</span>
                      <span style={{fontSize:11,color:"#999",fontFamily:"monospace"}}>{item.time}</span>
                      <span style={{fontSize:11,color:"#bbb",fontFamily:"monospace"}}>· {item.tier}</span>
                    </div>
                    <div style={{fontSize:16,fontWeight:500,lineHeight:1.4}}>{item.headline}</div>
                    {expanded && (
                      <div style={{marginTop:16}}>
                        <p style={{fontSize:14,color:"#555",lineHeight:1.6,margin:"0 0 16px"}}>{item.detail}</p>
                        <div style={{background:"#F0F9FF",border:"1px solid #BAE6FD",borderRadius:6,padding:"12px 16px",marginBottom:12}}>
                          <div style={{...s.tag,color:"#2563EB",marginBottom:4}}>Fee / Market Impact</div>
                          <p style={{fontSize:13,color:"#1E40AF",margin:0,lineHeight:1.5}}>{item.impact}</p>
                        </div>
                        <div style={{display:"flex",gap:16,alignItems:"center"}}>
                          <span style={{fontSize:12,color:"#999",fontFamily:"monospace"}}>{item.source}</span>
                          <div style={{display:"flex",gap:6}}>
                            {item.clubs.map(c => <span key={c} style={{fontSize:11,background:"#f5f5f5",padding:"2px 8px",borderRadius:4,color:"#666"}}>{c}</span>)}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
          <div style={{textAlign:"center",padding:"0 0 48px",fontSize:12,color:"#ccc",fontFamily:"monospace"}}>Demo feed · Connect journalist feeds + club announcements for live intelligence</div>
        </Wrap>
      </div>
    );
  }

  // ═══════ PYRAMID ═══════
  if (view==="pyramid") return (
    <div style={s.page}>
      <Nav right={<button style={s.back} onClick={goHome}>← HOME</button>}/>
      <Wrap><div style={{padding:"48px 0 32px",textAlign:"center"}}>
        <span style={s.tag}>Squad Intelligence</span>
        <h2 style={{fontSize:36,fontWeight:400,margin:"12px 0 8px"}}>92 clubs. 4 tiers.</h2>
        <p style={{color:"#666",fontSize:15}}>Select a division to explore squad composition</p>
      </div></Wrap>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(280px,1fr))",gap:16,padding:"0 32px 60px",maxWidth:1200,margin:"0 auto"}}>
        {Object.entries(TIERS).map(([name,t])=>(
          <div key={name} style={{...s.card(),borderTop:`3px solid ${t.color}`}} onClick={()=>{setTier(name);setView("tier");}}
            onMouseEnter={e=>{e.currentTarget.style.transform="translateY(-2px)";e.currentTarget.style.boxShadow="0 4px 12px rgba(0,0,0,0.08)";}}
            onMouseLeave={e=>{e.currentTarget.style.transform="none";e.currentTarget.style.boxShadow="none";}}>
            <div style={{...s.tag,color:t.color,marginBottom:12}}>Level {t.level}</div>
            <div style={{fontSize:22,fontWeight:400,marginBottom:8}}>{name}</div>
            <div style={{fontSize:13,color:"#999"}}>{t.clubs.length} clubs</div>
          </div>
        ))}
      </div>
    </div>
  );

  // ═══════ TIER ═══════
  if (view==="tier"&&tier) {
    const t=TIERS[tier];
    return (
      <div style={s.page}>
        <Nav right={<button style={s.back} onClick={()=>setView("pyramid")}>← PYRAMID</button>}/>
        <Wrap><div style={{padding:"40px 0 24px"}}>
          <div style={{...s.tag,color:t.color,marginBottom:8}}>Level {t.level}</div>
          <h2 style={{fontSize:36,fontWeight:400,margin:0}}>{tier}</h2>
          <p style={{color:"#666",fontSize:15,marginTop:8}}>{t.clubs.length} clubs</p>
        </div></Wrap>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(200px,1fr))",gap:12,padding:"0 32px 40px",maxWidth:1200,margin:"0 auto"}}>
          {t.clubs.map(c=>(
            <div key={c} style={{background:hov===c?"#f9f9f9":"#fff",border:`1px solid ${hov===c?t.color:"#e5e5e5"}`,borderRadius:6,padding:"14px 16px",cursor:"pointer",fontSize:14,transition:"all 0.15s"}}
              onMouseEnter={()=>setHov(c)} onMouseLeave={()=>setHov(null)} onClick={()=>selectClub(c,tier)}>
              <div style={{fontWeight:500}}>{c}</div>
              <div style={{fontSize:11,color:"#999",marginTop:4,fontFamily:"monospace"}}>VIEW SQUAD →</div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // ═══════ FEE INTELLIGENCE ═══════
  if (view==="fee-intel") {
    const fees=comps?comps.map(c=>c.fee):[];const sorted=[...fees].sort((a,b)=>a-b);
    const med=sorted.length?sorted[Math.floor(sorted.length/2)]:0;const avg=fees.length?fees.reduce((a,b)=>a+b,0)/fees.length:0;
    const lo=fees.length?Math.min(...fees):0;const hi=fees.length?Math.max(...fees):0;
    return (
      <div style={s.page}>
        <Nav right={<button style={s.back} onClick={()=>{setView("landing");setComps(null);setFeeBrief(null);}}>← HOME</button>}/>
        <Wrap max={1000}><div style={{padding:"40px 0 0"}}>
          <div style={{...s.tag,color:"#D97706",marginBottom:8}}>Fee Intelligence</div>
          <h2 style={{fontSize:36,fontWeight:400,margin:"0 0 8px"}}>Comparable Deal Benchmarking</h2>
          <p style={{color:"#666",fontSize:15,margin:0}}>Input a player profile. Get the comp set. Anchor your negotiation.</p>
        </div></Wrap>
        <Wrap max={1000}><div style={{padding:"24px 0 0"}}>
          <div style={{background:"#fff",border:"1px solid #e5e5e5",borderRadius:8,padding:28}}>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr 1fr",gap:20}}>
              <div><label style={s.label}>Position</label><select style={{...s.select,width:"100%"}} value={feeP.pos} onChange={e=>setFeeP(f=>({...f,pos:e.target.value}))}>{POSITIONS.map(p=><option key={p} value={p}>{p}</option>)}</select></div>
              <div><label style={s.label}>Age</label><input style={s.input} type="number" min="16" max="40" value={feeP.age} onChange={e=>setFeeP(f=>({...f,age:e.target.value}))}/></div>
              <div><label style={s.label}>League</label><select style={{...s.select,width:"100%"}} value={feeP.tier} onChange={e=>setFeeP(f=>({...f,tier:e.target.value}))}>{Object.keys(TIERS).map(t=><option key={t} value={t}>{t}</option>)}</select></div>
              <div><label style={s.label}>Contract</label><select style={{...s.select,width:"100%"}} value={feeP.contract} onChange={e=>setFeeP(f=>({...f,contract:e.target.value}))}>{CONTRACT_OPTS.map(c=><option key={c} value={c}>{c}</option>)}</select></div>
            </div>
            <div style={{marginTop:24}}><button style={s.btn} onClick={runFee}>Run Comparables →</button></div>
          </div>
        </div></Wrap>
        {comps && (<>
          <Wrap max={1000}><div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:1,background:"#e5e5e5",margin:"24px 0 0",borderRadius:8,overflow:"hidden"}}>
            {[[fmtFee(med),"Median Fee","#D97706"],[fmtFee(avg),"Average"],[fmtFee(lo),"Floor"],[fmtFee(hi),"Ceiling"]].map(([n,l,c])=>(
              <div key={l} style={{...s.stat,background:"#fff"}}><p style={{...s.statNum,fontSize:28,color:c||"#1a1a1a"}}>{n}</p><p style={s.statLabel}>{l}</p></div>
            ))}
          </div></Wrap>
          <Wrap max={1000}><div style={{padding:"16px 0"}}>
            <div style={{background:"#fff",border:"1px solid #e5e5e5",borderRadius:8,padding:"16px 20px"}}>
              <span style={{...s.label,marginBottom:8}}>Fee Distribution</span>
              <div style={{position:"relative",height:36,background:"#f5f5f5",borderRadius:6,overflow:"hidden",marginTop:8}}>
                {comps.map((c,i)=>{const pct=hi>lo?((c.fee-lo)/(hi-lo))*100:50;return <div key={i} style={{position:"absolute",left:`${pct}%`,top:6,width:3,height:24,background:"#D97706",borderRadius:2,opacity:0.5}}/>;} )}
                <div style={{position:"absolute",left:`${hi>lo?((med-lo)/(hi-lo))*100:50}%`,top:2,width:3,height:32,background:"#1a1a1a",borderRadius:2}}/>
              </div>
              <div style={{display:"flex",justifyContent:"space-between",marginTop:6,fontSize:11,fontFamily:"monospace",color:"#999"}}><span>{fmtFee(lo)}</span><span>MEDIAN: {fmtFee(med)}</span><span>{fmtFee(hi)}</span></div>
            </div>
          </div></Wrap>
          <Wrap max={1000}><div style={{background:"#fff",border:"1px solid #e5e5e5",borderRadius:8,overflow:"hidden"}}>
            <table style={s.table}><thead><tr style={{background:"#fafafa"}}>{["Fee","Age","From","To","Window","Contract","Context"].map(h=><th key={h} style={s.th}>{h}</th>)}</tr></thead>
            <tbody>{comps.map((c,i)=>(
              <tr key={i} style={{background:i%2===0?"#fff":"#fafafa"}}>
                <td style={{...s.td,fontWeight:600,color:"#D97706"}}>{c.feeDisplay}</td><td style={s.td}>{c.age}</td><td style={s.td}>{c.from}</td><td style={s.td}>{c.to}</td>
                <td style={s.td}><span style={{fontSize:11,color:"#666"}}>{c.window}</span></td><td style={s.td}><span style={{fontSize:11,color:"#999"}}>{c.contractAtSale}</span></td><td style={{...s.td,fontSize:12,color:"#666",maxWidth:180}}>{c.context}</td>
              </tr>
            ))}</tbody></table>
          </div></Wrap>
          <Wrap max={1000}><div style={{padding:"24px 0"}}>
            <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:16}}>
              <div><span style={s.label}>AI Negotiation Brief</span><p style={{fontSize:14,color:"#666",margin:0}}>Tactical anchoring based on comp set</p></div>
              <button style={{...s.btn,background:"#D97706",opacity:feeLoad?0.6:1}} onClick={()=>genBrief("fee")} disabled={feeLoad}>{feeLoad?"Analysing...":feeBrief?"Regenerate":"Generate Brief →"}</button>
            </div>
            {feeBrief&&<div style={s.briefBox}><div style={{...s.tag,marginBottom:16,color:"#D97706"}}>CONFIDENTIAL — FEE INTELLIGENCE BRIEF</div>{feeBrief}</div>}
          </div></Wrap>
          <div style={{textAlign:"center",padding:"0 32px 48px",fontSize:12,color:"#ccc",fontFamily:"monospace"}}>Demo comparables · Connect Transfermarkt for real benchmarking</div>
        </>)}
        {!comps&&<div style={{textAlign:"center",padding:"60px 32px",color:"#ccc"}}><p style={{fontSize:15}}>Configure a player profile and run comparables</p></div>}
      </div>
    );
  }

  // ═══════ CLUB ═══════
  if (view==="club"&&club) {
    const t=TIERS[tier];
    const exp=squad.filter(p=>p.contract==="Expiring (< 6mo)").length;const fy=squad.filter(p=>p.contract==="Final Year").length;
    const u21=squad.filter(p=>p.band==="U21").length;const avg=(squad.reduce((a,p)=>a+p.age,0)/squad.length).toFixed(1);
    const thin=POSITIONS.filter(p=>squad.filter(x=>x.pos===p).length<=2);
    return (
      <div style={s.page}>
        <Nav right={<button style={s.back} onClick={()=>{setView("tier");setBrief(null);}}>← {tier.toUpperCase()}</button>}/>
        <Wrap><div style={{padding:"40px 0 0"}}>
          <div style={{...s.tag,color:t?.color,marginBottom:8}}>Level {t?.level} · {tier}</div>
          <h2 style={{fontSize:36,fontWeight:400,margin:"0 0 8px"}}>{club}</h2>
          <p style={{color:"#666",fontSize:14,margin:0}}>{squad.length} registered players</p>
        </div></Wrap>
        <Wrap><div style={{display:"grid",gridTemplateColumns:"repeat(5,1fr)",gap:1,background:"#e5e5e5",margin:"24px 0 0",borderRadius:8,overflow:"hidden"}}>
          {[[squad.length,"Squad"],[avg,"Avg Age"],[exp,"Expiring",exp>3?"#DC2626":null],[fy,"Final Year"],[u21,"U21"]].map(([n,l,c])=>(
            <div key={l} style={{...s.stat,background:"#fff"}}><p style={{...s.statNum,color:c||"#1a1a1a"}}>{n}</p><p style={s.statLabel}>{l}</p></div>
          ))}
        </div></Wrap>
        {thin.length>0&&<Wrap><div style={{margin:"16px 0 0",padding:"12px 16px",background:"#FEF3C7",borderRadius:6,fontSize:13,borderLeft:"3px solid #F59E0B"}}><strong>Thin depth:</strong> {thin.join(", ")}</div></Wrap>}
        <Wrap><div style={{display:"flex",gap:12,padding:"20px 0",alignItems:"center",flexWrap:"wrap"}}>
          <span style={{...s.label,marginBottom:0}}>Filter:</span>
          <select style={s.select} value={filters.pos} onChange={e=>setFilters(f=>({...f,pos:e.target.value}))}><option value="All">All Positions</option>{POSITIONS.map(p=><option key={p} value={p}>{p}</option>)}</select>
          <select style={s.select} value={filters.contract} onChange={e=>setFilters(f=>({...f,contract:e.target.value}))}><option value="All">All Contracts</option>{CONTRACT_STATUS.map(c=><option key={c} value={c}>{c}</option>)}</select>
          <select style={s.select} value={filters.age} onChange={e=>setFilters(f=>({...f,age:e.target.value}))}><option value="All">All Ages</option>{AGE_BANDS.map(a=><option key={a} value={a}>{a}</option>)}</select>
          <span style={{fontSize:12,color:"#999",fontFamily:"monospace"}}>{filtered.length} players</span>
        </div></Wrap>
        <Wrap><div style={{background:"#fff",border:"1px solid #e5e5e5",borderRadius:8,overflow:"hidden"}}>
          <table style={s.table}><thead><tr style={{background:"#fafafa"}}>{["Player","Pos","Age","Band","Contract","Est. Value"].map(h=><th key={h} style={s.th}>{h}</th>)}</tr></thead>
          <tbody>{filtered.map((p,i)=>(
            <tr key={i} style={{background:i%2===0?"#fff":"#fafafa"}}>
              <td style={{...s.td,fontWeight:500}}>{p.name}</td><td style={s.td}><span style={s.badge("#f0f0f0","#333")}>{p.pos}</span></td>
              <td style={s.td}>{p.age}</td><td style={s.td}><span style={{fontSize:12,color:"#666"}}>{p.band}</span></td>
              <td style={s.td}><span style={cc(p.contract)}>{p.contract}</span></td><td style={{...s.td,color:"#666",fontSize:12}}>{p.value}</td>
            </tr>
          ))}</tbody></table>
        </div></Wrap>
        <Wrap><div style={{padding:"24px 0"}}>
          <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:16}}>
            <div><span style={s.label}>AI Intelligence Brief</span><p style={{fontSize:14,color:"#666",margin:0}}>Recruitment analysis powered by Claude</p></div>
            <button style={{...s.btn,opacity:briefLoad?0.6:1}} onClick={()=>genBrief("squad")} disabled={briefLoad}>{briefLoad?"Analysing...":brief?"Regenerate":"Generate Brief →"}</button>
          </div>
          {brief&&<div style={s.briefBox}><div style={{...s.tag,marginBottom:16,color:t?.color}}>CONFIDENTIAL — {club.toUpperCase()} RECRUITMENT BRIEF</div>{brief}</div>}
        </div></Wrap>
        <div style={{textAlign:"center",padding:"0 32px 48px",fontSize:12,color:"#ccc",fontFamily:"monospace"}}>Demo data · Connect live feed for real squad intelligence</div>
      </div>
    );
  }
  return null;
}