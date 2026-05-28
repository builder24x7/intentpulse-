import { useState, useEffect, useRef } from "react";

const INDUSTRIES = ["Hotels","Motels","Gas Stations","Convenience Stores","Smoke Shops","Liquor Stores","Automotive Stores","Student Housing","Senior Housing","Multifamily Apartments"];
const PRODUCTS = ["LVT Flooring","LED Lighting","PTAC Units","LED Mirrors","Metal Bed Frames","Commercial Appliances","Renovation Materials"];
const SIGNAL_TYPES = ["Renovation Permit","HVAC Permit","Electrical Permit","Interior Remodel Permit","Certificate of Occupancy","New Business Registration","LLC Filing","Ownership Change","Commercial Property Sale","Franchise Conversion","Hotel Acquisition","SBA Loan","Hiring Activity","Negative Review","Management Change","Health Inspection Violation","Fire Inspection Report","Construction Bid","Procurement Portal","Grand Opening"];
const STATES = ["AL","AK","AZ","AR","CA","CO","CT","DE","FL","GA","HI","ID","IL","IN","IA","KS","KY","LA","ME","MD","MA","MI","MN","MS","MO","MT","NE","NV","NH","NJ","NM","NY","NC","ND","OH","OK","OR","PA","RI","SC","SD","TN","TX","UT","VT","VA","WA","WV","WI","WY"];
const SIGNAL_SCORES = {"Renovation Permit":40,"HVAC Permit":25,"Electrical Permit":20,"Interior Remodel Permit":35,"Certificate of Occupancy":30,"New Business Registration":15,"LLC Filing":15,"Ownership Change":35,"Commercial Property Sale":30,"Franchise Conversion":50,"Hotel Acquisition":45,"SBA Loan":30,"Hiring Activity":10,"Negative Review":20,"Management Change":25,"Health Inspection Violation":15,"Fire Inspection Report":20,"Construction Bid":40,"Procurement Portal":45,"Grand Opening":35};
const SIGNAL_ICONS = {"Renovation Permit":"🏗️","HVAC Permit":"❄️","Electrical Permit":"⚡","Interior Remodel Permit":"🔨","Certificate of Occupancy":"📋","New Business Registration":"📝","LLC Filing":"🏢","Ownership Change":"🔑","Commercial Property Sale":"🏠","Franchise Conversion":"🔄","Hotel Acquisition":"🏨","SBA Loan":"💰","Hiring Activity":"👥","Negative Review":"⭐","Management Change":"👔","Health Inspection Violation":"⚠️","Fire Inspection Report":"🔥","Construction Bid":"📊","Procurement Portal":"🛒","Grand Opening":"🎉"};
const BIZ = ["Sunrise Inn & Suites","Marathon Gas & Convenience","Quality Lodge Downtown","Harbor View Motel","Green Valley Apartments","Comfort Stay Extended","Lucky Dragon Smoke Shop","Main St Liquor & More","AutoZone Commercial Hub","Senior Living at Pinebrook","University Heights Housing","Best Value Inn","Crossroads C-Store","Canyon Ridge Apartments","Pacific Motor Inn","Parkway Fuel & Food","Blue Ridge Senior Village","TravelStar Motel","Metro Auto Parts","Lakeview Multifamily","Hillside Convenience","Riverside Inn","Valley Smoke & Vape","Budget Lodge","Campus Commons Housing","Frontier Gas Station","Premier Liquor Outlet","Oakwood Senior Residence","Westside Apartments","Roadway Express Motel"];
const CITIES = [{city:"Houston",state:"TX",lat:29.76,lng:-95.37},{city:"Phoenix",state:"AZ",lat:33.45,lng:-112.07},{city:"Chicago",state:"IL",lat:41.88,lng:-87.63},{city:"Las Vegas",state:"NV",lat:36.17,lng:-115.14},{city:"Atlanta",state:"GA",lat:33.75,lng:-84.39},{city:"Dallas",state:"TX",lat:32.78,lng:-96.80},{city:"Denver",state:"CO",lat:39.74,lng:-104.98},{city:"Orlando",state:"FL",lat:28.54,lng:-81.38},{city:"Nashville",state:"TN",lat:36.17,lng:-86.78},{city:"Charlotte",state:"NC",lat:35.23,lng:-80.84},{city:"Miami",state:"FL",lat:25.77,lng:-80.19},{city:"Seattle",state:"WA",lat:47.61,lng:-122.33},{city:"Portland",state:"OR",lat:45.52,lng:-122.68},{city:"Columbus",state:"OH",lat:39.96,lng:-82.99},{city:"Indianapolis",state:"IN",lat:39.77,lng:-86.16}];
const OWNERS = ["John Martinez","Sarah Chen","Mike Thompson","Patel Family Group","Lisa Rodriguez","David Kim","Angela Foster","Robert Walsh"];
const SOURCES = ["County Records","Google Reviews","LinkedIn","State Portal","BidNet","SBA.gov","Secretary of State"];
const SIZES = ["$10K–$50K","$50K–$150K","$150K–$500K","$500K+"];
const STAGES = ["Active Procurement","Evaluating Vendors","Research Phase","Early Intent"];
const URGENCY_COLORS = { HIGH:"#ef4444", MEDIUM:"#f59e0b", LOW:"#22c55e" };
const STAGE_COLORS = { "Active Procurement":"#a78bfa","Evaluating Vendors":"#60a5fa","Research Phase":"#22d3ee","Early Intent":"#94a3b8" };

function rng(seed){ let s=seed; return ()=>{ s=(s*1664525+1013904223)&0xffffffff; return (s>>>0)/0xffffffff; }; }

function makeLeads(){
  const r=rng(42), leads=[];
  for(let i=0;i<60;i++){
    const loc=CITIES[Math.floor(r()*CITIES.length)];
    const ns=Math.floor(r()*4)+1;
    const sigs=[], used=new Set();
    for(let j=0;j<ns;j++){
      let t; do{ t=SIGNAL_TYPES[Math.floor(r()*SIGNAL_TYPES.length)]; }while(used.has(t));
      used.add(t);
      const d=new Date(); d.setDate(d.getDate()-Math.floor(r()*45)-1);
      sigs.push({type:t,score:SIGNAL_SCORES[t],date:d.toISOString().split("T")[0],source:SOURCES[Math.floor(r()*SOURCES.length)]});
    }
    const score=Math.min(sigs.reduce((a,s)=>a+s.score,0),100);
    const prods=PRODUCTS.filter(()=>r()>0.6); if(!prods.length) prods.push(PRODUCTS[Math.floor(r()*PRODUCTS.length)]);
    const dtc=Math.floor(r()*150)+30;
    leads.push({
      id:i+1,
      name:i>15?`${BIZ[Math.floor(r()*BIZ.length)]} #${i-15}`:BIZ[Math.floor(r()*BIZ.length)],
      industry:INDUSTRIES[Math.floor(r()*INDUSTRIES.length)],
      state:loc.state, city:loc.city,
      lat:loc.lat+(r()-0.5)*0.3, lng:loc.lng+(r()-0.5)*0.3,
      score, signals:sigs, products:prods,
      procStage:score>=80?STAGES[0]:score>=60?STAGES[1]:score>=40?STAGES[2]:STAGES[3],
      daysToClose:dtc, projectSize:SIZES[Math.floor(r()*4)],
      phone:`(${Math.floor(r()*900)+100}) ${Math.floor(r()*900)+100}-${Math.floor(r()*9000)+1000}`,
      email:`info@biz${i}renovate.com`,
      website:`www.biz${i}.com`,
      owner:OWNERS[Math.floor(r()*OWNERS.length)],
      urgency:score>=75?"HIGH":score>=50?"MEDIUM":"LOW"
    });
  }
  return leads.sort((a,b)=>b.score-a.score);
}

const ALL_LEADS = makeLeads();

// Fixed CSV export using data: URI (works in sandboxed iframes)
function exportCSV(leads, filename="intent_leads.csv"){
  const hdr = "Name,Industry,State,City,Score,Urgency,Procurement Stage,Project Size,Days to Close,Products,Phone,Email,Owner\n";
  const rows = leads.map(l=>[
    `"${l.name}"`,`"${l.industry}"`,l.state,l.city,l.score,l.urgency,
    `"${l.procStage}"`,`"${l.projectSize}"`,l.daysToClose,
    `"${l.products.join(";")}"`,`"${l.phone}"`,`"${l.email}"`,`"${l.owner}"`
  ].join(",")).join("\n");
  const encoded = "data:text/csv;charset=utf-8," + encodeURIComponent(hdr + rows);
  const a = document.createElement("a");
  a.setAttribute("href", encoded);
  a.setAttribute("download", filename);
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

async function callClaude(prompt, onChunk, onDone){
  try{
    const res = await fetch("https://api.anthropic.com/v1/messages",{
      method:"POST",
      headers:{"Content-Type":"application/json"},
      body:JSON.stringify({
        model:"claude-sonnet-4-20250514",max_tokens:800,stream:true,
        system:"You are a B2B sales intelligence analyst for commercial renovation supply. Be specific and actionable.",
        messages:[{role:"user",content:prompt}]
      })
    });
    const reader=res.body.getReader(), dec=new TextDecoder(); let buf="";
    while(true){
      const {done,value}=await reader.read(); if(done) break;
      buf+=dec.decode(value,{stream:true});
      const lines=buf.split("\n"); buf=lines.pop();
      for(const ln of lines){
        if(!ln.startsWith("data:")) continue;
        const d=ln.slice(5).trim(); if(d==="[DONE]"){onDone&&onDone();return;}
        try{const p=JSON.parse(d); if(p.type==="content_block_delta"&&p.delta?.text) onChunk(p.delta.text);}catch{}
      }
    }
    onDone&&onDone();
  }catch(e){ onChunk("\n[Connection error — please try again]"); onDone&&onDone(); }
}

function ScoreBadge({score}){
  const c=score>=75?"#a78bfa":score>=50?"#60a5fa":score>=30?"#22d3ee":"#64748b";
  return <div style={{width:44,height:44,borderRadius:"50%",border:`2.5px solid ${c}`,display:"flex",alignItems:"center",justifyContent:"center",fontWeight:700,fontSize:13,color:c,flexShrink:0}}>{score}</div>;
}

function LeadCard({lead,onSelect,selected}){
  return(
    <div onClick={()=>onSelect(lead)} style={{padding:"11px 13px",borderRadius:9,border:`1.5px solid ${selected?"#6366f1":"rgba(255,255,255,0.07)"}`,background:selected?"rgba(99,102,241,0.07)":"rgba(255,255,255,0.02)",cursor:"pointer",display:"flex",gap:11,alignItems:"flex-start",marginBottom:5,transition:"border-color 0.15s"}}>
      <ScoreBadge score={lead.score}/>
      <div style={{flex:1,minWidth:0}}>
        <div style={{display:"flex",alignItems:"center",gap:6,flexWrap:"wrap",marginBottom:3}}>
          <span style={{fontWeight:600,fontSize:13,color:"#f1f5f9"}}>{lead.name}</span>
          <span style={{fontSize:10,padding:"2px 5px",borderRadius:4,background:URGENCY_COLORS[lead.urgency]+"25",color:URGENCY_COLORS[lead.urgency],fontWeight:700}}>{lead.urgency}</span>
        </div>
        <div style={{fontSize:11,color:"#64748b",marginBottom:5}}>{lead.industry} · {lead.city}, {lead.state} · {lead.projectSize}</div>
        <div style={{display:"flex",gap:4,flexWrap:"wrap"}}>
          {lead.signals.slice(0,2).map((s,i)=>(
            <span key={i} style={{fontSize:10,padding:"2px 7px",borderRadius:10,background:"rgba(99,102,241,0.12)",border:"1px solid rgba(99,102,241,0.2)",color:"#a5b4fc"}}>{SIGNAL_ICONS[s.type]} {s.type} <b>+{s.score}</b></span>
          ))}
          {lead.signals.length>2&&<span style={{fontSize:10,color:"#475569",padding:"2px 5px"}}>+{lead.signals.length-2} more</span>}
        </div>
      </div>
      <div style={{textAlign:"right",flexShrink:0}}>
        <div style={{fontSize:10,padding:"3px 7px",borderRadius:5,background:STAGE_COLORS[lead.procStage]+"20",color:STAGE_COLORS[lead.procStage],border:`1px solid ${STAGE_COLORS[lead.procStage]}30`,whiteSpace:"nowrap",marginBottom:4}}>{lead.procStage}</div>
        <div style={{fontSize:10,color:"#475569"}}>{lead.daysToClose}d est.</div>
      </div>
    </div>
  );
}

function DetailPanel({lead,onClose}){
  const [tab,setTab]=useState("summary");
  const [summary,setSummary]=useState(""); const [sumLoad,setSumLoad]=useState(false);
  const [outreach,setOutreach]=useState(""); const [outLoad,setOutLoad]=useState(false);

  useEffect(()=>{
    setSummary(""); setOutreach(""); setTab("summary"); setSumLoad(true);
    callClaude(
      `Analyze this B2B renovation lead in 3 sentences:\nBusiness: ${lead.name}\nIndustry: ${lead.industry}\nLocation: ${lead.city}, ${lead.state}\nScore: ${lead.score}/100\nSignals: ${lead.signals.map(s=>s.type+" +"+s.score).join(", ")}\nProducts: ${lead.products.join(", ")}\nStage: ${lead.procStage}, Urgency: ${lead.urgency}, Project: ${lead.projectSize}\n\nCover: (1) what signals suggest, (2) top products needed, (3) recommended action & timing.`,
      c=>setSummary(p=>p+c), ()=>setSumLoad(false)
    );
  },[lead.id]);

  const genOut=()=>{
    setOutreach(""); setOutLoad(true); setTab("outreach");
    callClaude(
      `Write a cold outreach email (subject + 4 sentences, under 100 words) from a renovation supply company to ${lead.name} (${lead.industry}, ${lead.city} ${lead.state}).\nDetected signals: ${lead.signals.map(s=>s.type).join(", ")}.\nTop products: ${lead.products.slice(0,2).join(", ")}. Project size: ${lead.projectSize}.\nRules: reference signal naturally, pitch products with value, clear CTA, human tone.\nFormat:\nSubject: [line]\n\n[body]`,
      c=>setOutreach(p=>p+c), ()=>setOutLoad(false)
    );
  };

  const exportOne=()=>{
    exportCSV([lead], `${lead.name.replace(/[^a-z0-9]/gi,"_")}.csv`);
  };

  return(
    <div style={{position:"fixed",right:0,top:0,height:"100vh",width:390,background:"#0d1526",borderLeft:"1px solid rgba(255,255,255,0.09)",zIndex:200,display:"flex",flexDirection:"column",overflow:"hidden"}}>
      <div style={{padding:"13px 17px",borderBottom:"1px solid rgba(255,255,255,0.07)",display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
        <div>
          <div style={{fontWeight:700,fontSize:14,color:"#f1f5f9",marginBottom:2}}>{lead.name}</div>
          <div style={{fontSize:11,color:"#475569"}}>{lead.city}, {lead.state} · Score: <b style={{color:"#a5b4fc"}}>{lead.score}</b></div>
        </div>
        <button onClick={onClose} style={{background:"none",border:"none",color:"#475569",fontSize:22,lineHeight:1,padding:"0 4px",cursor:"pointer"}}>×</button>
      </div>
      <div style={{display:"flex",borderBottom:"1px solid rgba(255,255,255,0.07)"}}>
        {["summary","contact","signals","outreach"].map(t=>(
          <button key={t} onClick={()=>{setTab(t);if(t==="outreach"&&!outreach)genOut();}} style={{flex:1,padding:"9px 4px",background:"none",border:"none",borderBottom:tab===t?"2px solid #6366f1":"2px solid transparent",color:tab===t?"#a5b4fc":"#475569",fontSize:11,fontWeight:600,textTransform:"capitalize",cursor:"pointer"}}>{t}</button>
        ))}
      </div>
      <div style={{flex:1,overflowY:"auto",padding:"14px 17px"}}>
        {tab==="summary"&&(
          <div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:8,marginBottom:13}}>
              {[["SCORE",lead.score,"#a78bfa"],["URGENCY",lead.urgency,URGENCY_COLORS[lead.urgency]],["SIZE",lead.projectSize,"#34d399"]].map(([l,v,c])=>(
                <div key={l} style={{background:"rgba(255,255,255,0.03)",borderRadius:8,padding:"8px 10px",border:"1px solid rgba(255,255,255,0.06)"}}>
                  <div style={{fontSize:9,color:"#475569",marginBottom:3,fontWeight:700}}>{l}</div>
                  <div style={{fontSize:14,fontWeight:700,color:c}}>{v}</div>
                </div>
              ))}
            </div>
            <div style={{marginBottom:11}}>
              <div style={{fontSize:10,color:"#475569",fontWeight:700,marginBottom:5}}>PRODUCTS OF INTEREST</div>
              <div style={{display:"flex",flexWrap:"wrap",gap:4}}>{lead.products.map(p=><span key={p} style={{fontSize:11,padding:"3px 8px",borderRadius:12,background:"rgba(251,191,36,0.1)",border:"1px solid rgba(251,191,36,0.2)",color:"#fbbf24"}}>{p}</span>)}</div>
            </div>
            <div style={{marginBottom:11}}>
              <div style={{fontSize:10,color:"#475569",fontWeight:700,marginBottom:5}}>PROCUREMENT STAGE</div>
              <span style={{fontSize:12,padding:"4px 10px",borderRadius:6,background:STAGE_COLORS[lead.procStage]+"18",color:STAGE_COLORS[lead.procStage]}}>{lead.procStage} · {lead.daysToClose}d est.</span>
            </div>
            <div>
              <div style={{fontSize:10,color:"#475569",fontWeight:700,marginBottom:5}}>AI INTELLIGENCE BRIEF</div>
              <div style={{fontSize:12,lineHeight:1.75,color:"#cbd5e1",background:"rgba(255,255,255,0.03)",borderRadius:8,padding:"12px",border:"1px solid rgba(255,255,255,0.06)",minHeight:70}}>
                {sumLoad&&!summary&&<span style={{color:"#6366f1"}}>Analyzing signals...</span>}
                {summary}{sumLoad&&summary&&<span style={{color:"#6366f1"}}>▊</span>}
              </div>
            </div>
            <button onClick={genOut} style={{marginTop:10,width:"100%",padding:"8px",borderRadius:8,background:"rgba(99,102,241,0.15)",border:"1px solid rgba(99,102,241,0.3)",color:"#a5b4fc",fontSize:12,fontWeight:600,cursor:"pointer"}}>✉ Generate Outreach Email</button>
          </div>
        )}
        {tab==="contact"&&(
          <div>
            {[["👤","Owner",lead.owner],["📞","Phone",lead.phone],["📧","Email",lead.email],["🌐","Website",lead.website],["🏢","Industry",lead.industry],["📍","Location",`${lead.city}, ${lead.state}`],["💼","LinkedIn",`linkedin.com/company/${lead.name.toLowerCase().replace(/[^a-z]/g,"").slice(0,15)}`]].map(([ic,k,v])=>(
              <div key={k} style={{display:"flex",gap:10,padding:"10px 0",borderBottom:"1px solid rgba(255,255,255,0.05)"}}>
                <span style={{fontSize:16,width:22,flexShrink:0}}>{ic}</span>
                <div><div style={{fontSize:10,color:"#475569",fontWeight:700,marginBottom:2}}>{k}</div><div style={{fontSize:12,color:"#e2e8f0",wordBreak:"break-all"}}>{v}</div></div>
              </div>
            ))}
            <div style={{marginTop:12,display:"flex",gap:8}}>
              <button onClick={()=>alert("Connect your CRM API (HubSpot, Salesforce, etc.)")} style={{flex:1,padding:"8px",borderRadius:8,background:"rgba(99,102,241,0.15)",border:"1px solid rgba(99,102,241,0.3)",color:"#a5b4fc",fontSize:12,fontWeight:600,cursor:"pointer"}}>+ Add to CRM</button>
              <button onClick={exportOne} style={{flex:1,padding:"8px",borderRadius:8,background:"rgba(16,185,129,0.1)",border:"1px solid rgba(16,185,129,0.2)",color:"#34d399",fontSize:12,fontWeight:600,cursor:"pointer"}}>⬇ Export CSV</button>
            </div>
          </div>
        )}
        {tab==="signals"&&(
          <div>
            {lead.signals.map((s,i)=>(
              <div key={i} style={{padding:"11px",borderRadius:8,background:"rgba(255,255,255,0.03)",border:"1px solid rgba(255,255,255,0.07)",marginBottom:8}}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:4}}>
                  <span style={{fontSize:13}}>{SIGNAL_ICONS[s.type]} <span style={{color:"#e2e8f0",fontWeight:600}}>{s.type}</span></span>
                  <span style={{fontSize:12,fontWeight:700,color:"#a5b4fc"}}>+{s.score} pts</span>
                </div>
                <div style={{fontSize:11,color:"#475569",marginBottom:8}}>Source: {s.source} · {s.date}</div>
                <div style={{height:4,borderRadius:4,background:"rgba(255,255,255,0.08)"}}><div style={{height:"100%",width:`${Math.min((s.score/50)*100,100)}%`,background:"#6366f1",borderRadius:4}}/></div>
              </div>
            ))}
          </div>
        )}
        {tab==="outreach"&&(
          <div>
            <div style={{fontSize:11,color:"#475569",marginBottom:10}}>AI outreach based on detected signals</div>
            <div style={{fontSize:12,lineHeight:1.85,color:"#cbd5e1",background:"rgba(255,255,255,0.03)",borderRadius:8,padding:"13px",border:"1px solid rgba(255,255,255,0.06)",minHeight:100,whiteSpace:"pre-wrap"}}>
              {outLoad&&!outreach&&<span style={{color:"#6366f1"}}>Crafting personalized email...</span>}
              {outreach}{outLoad&&outreach&&<span style={{color:"#6366f1"}}>▊</span>}
            </div>
            {outreach&&!outLoad&&<>
              <button onClick={()=>{try{navigator.clipboard.writeText(outreach);}catch(e){}}} style={{marginTop:8,width:"100%",padding:"8px",borderRadius:8,background:"rgba(99,102,241,0.15)",border:"1px solid rgba(99,102,241,0.3)",color:"#a5b4fc",fontSize:12,fontWeight:600,cursor:"pointer"}}>Copy to Clipboard</button>
              <button onClick={genOut} style={{marginTop:6,width:"100%",padding:"8px",borderRadius:8,background:"transparent",border:"1px solid rgba(255,255,255,0.08)",color:"#475569",fontSize:12,cursor:"pointer"}}>↺ Regenerate</button>
            </>}
          </div>
        )}
      </div>
    </div>
  );
}

function MapView({leads}){
  const [tip,setTip]=useState(null);
  const W=640,H=320;
  const tx=lng=>((lng-(-124))/((-67)-(-124)))*(W-40)+20;
  const ty=lat=>((49-lat)/(49-25))*(H-40)+20;
  return(
    <div style={{background:"rgba(255,255,255,0.02)",borderRadius:10,border:"1px solid rgba(255,255,255,0.07)",overflow:"hidden"}}>
      <div style={{padding:"9px 14px",borderBottom:"1px solid rgba(255,255,255,0.06)",fontSize:11,color:"#64748b",fontWeight:700}}>GEOGRAPHIC DISTRIBUTION · {leads.length} leads</div>
      <div style={{position:"relative"}}>
        <svg width="100%" viewBox={`0 0 ${W} ${H}`} style={{display:"block"}}>
          <rect width={W} height={H} fill="rgba(15,23,42,0.5)"/>
          {leads.map(l=>{
            const x=tx(l.lng),y=ty(l.lat);
            const r=l.score>=75?9:l.score>=50?6:4;
            const c=l.score>=75?"#ef4444":l.score>=50?"#f59e0b":"#3b82f6";
            return(<g key={l.id} onMouseEnter={()=>setTip({l,x,y})} onMouseLeave={()=>setTip(null)}>
              <circle cx={x} cy={y} r={r*2.2} fill={c} fillOpacity={0.1}/>
              <circle cx={x} cy={y} r={r*0.55} fill={c} fillOpacity={0.9}/>
            </g>);
          })}
        </svg>
        {tip&&<div style={{position:"absolute",left:Math.min(tip.x+10,W-180),top:Math.max(tip.y-55,5),background:"#1e293b",border:"1px solid rgba(255,255,255,0.15)",borderRadius:8,padding:"8px 10px",fontSize:11,pointerEvents:"none",zIndex:10}}>
          <div style={{fontWeight:700,color:"#f1f5f9",marginBottom:2}}>{tip.l.name}</div>
          <div style={{color:"#94a3b8",marginBottom:2}}>{tip.l.industry}</div>
          <div style={{color:"#a5b4fc",fontWeight:700}}>Score: {tip.l.score} · {tip.l.urgency}</div>
        </div>}
      </div>
      <div style={{padding:"7px 14px",borderTop:"1px solid rgba(255,255,255,0.06)",display:"flex",gap:16,fontSize:11}}>
        <span style={{color:"#ef4444"}}>● High (75+)</span>
        <span style={{color:"#f59e0b"}}>● Medium (50–74)</span>
        <span style={{color:"#3b82f6"}}>● Early (&lt;50)</span>
      </div>
    </div>
  );
}

export default function App(){
  const [view,setView]=useState("dashboard");
  const [sel,setSel]=useState(null);
  const [fState,setFState]=useState(""); const [fInd,setFInd]=useState("");
  const [fUrg,setFUrg]=useState(""); const [fProd,setFProd]=useState("");
  const [q,setQ]=useState(""); const [sort,setSort]=useState("score");
  const [report,setReport]=useState(""); const [repLoad,setRepLoad]=useState(false);
  const [alerts,setAlerts]=useState(""); const [altLoad,setAltLoad]=useState(false);
  const [csvMsg,setCsvMsg]=useState("");

  const filtered=ALL_LEADS.filter(l=>
    (!fState||l.state===fState)&&(!fInd||l.industry===fInd)&&
    (!fUrg||l.urgency===fUrg)&&(!fProd||l.products.includes(fProd))&&
    (!q||l.name.toLowerCase().includes(q.toLowerCase())||l.city.toLowerCase().includes(q.toLowerCase()))
  ).sort((a,b)=>sort==="score"?b.score-a.score:sort==="days"?a.daysToClose-b.daysToClose:a.name.localeCompare(b.name));

  const doExport=()=>{
    exportCSV(filtered);
    setCsvMsg(`✓ Exported ${filtered.length} leads`);
    setTimeout(()=>setCsvMsg(""),3000);
  };

  const genReport=()=>{
    setReport(""); setRepLoad(true); setView("report");
    const hot=ALL_LEADS.filter(l=>l.score>=75);
    callClaude(
      `Weekly B2B renovation supply intelligence report (250 words).\nData: ${ALL_LEADS.length} total leads, ${hot.length} hot (75+).\nTop states: TX:${ALL_LEADS.filter(l=>l.state==="TX").length}, FL:${ALL_LEADS.filter(l=>l.state==="FL").length}, GA:${ALL_LEADS.filter(l=>l.state==="GA").length}, AZ:${ALL_LEADS.filter(l=>l.state==="AZ").length}.\nTop leads: ${hot.slice(0,3).map(l=>`${l.name} (${l.state}, ${l.score}pts)`).join("; ")}.\nSections: 1) Week Overview 2) Top 3 Opportunities 3) Trending Signals 4) Product Demand 5) Next 7-Day Actions`,
      c=>setReport(p=>p+c), ()=>setRepLoad(false)
    );
  };

  const genAlerts=()=>{
    setAlerts(""); setAltLoad(true);
    callClaude(
      `Generate 5 urgent daily alert notifications for a renovation supply sales rep. Each 1-2 sentences.\nFormat: 🔴 [SIGNAL TYPE] BusinessName, City ST — [what detected + action]\nUse signals: Franchise Conversion, Renovation Permit, HVAC complaint review, Hotel Acquisition, Ownership Change.\nFocus: Hotels, Motels, Gas Stations. Products: PTAC Units, LVT Flooring, LED Lighting.`,
      c=>setAlerts(p=>p+c), ()=>setAltLoad(false)
    );
  };

  const NAV=[["dashboard","📊","Dashboard"],["leads","🎯","Leads"],["map","🗺️","Map"],["alerts","🔔","Alerts"],["report","📋","Report"]];

  return(
    <div style={{minHeight:"100vh",background:"#0a0f1e",color:"#e2e8f0",fontFamily:"system-ui,sans-serif",paddingRight:sel?390:0,transition:"padding-right 0.2s"}}>
      <style>{`*{box-sizing:border-box;margin:0;padding:0} ::-webkit-scrollbar{width:4px} ::-webkit-scrollbar-thumb{background:rgba(255,255,255,0.1);border-radius:4px} select,input[type=text]{background:#1e293b;border:1px solid rgba(255,255,255,0.12);color:#e2e8f0;border-radius:6px;padding:6px 10px;font-size:12px;outline:none;font-family:inherit} input[type=text]:focus{border-color:#6366f1} button{font-family:inherit}`}</style>

      <div style={{height:52,background:"rgba(10,15,30,0.97)",borderBottom:"1px solid rgba(255,255,255,0.08)",display:"flex",alignItems:"center",padding:"0 18px",gap:14,position:"sticky",top:0,zIndex:100}}>
        <div style={{display:"flex",alignItems:"center",gap:9,marginRight:6}}>
          <div style={{width:28,height:28,borderRadius:7,background:"#6366f1",display:"flex",alignItems:"center",justifyContent:"center",fontSize:14}}>⚡</div>
          <div>
            <div style={{fontWeight:700,fontSize:13,color:"#f1f5f9",lineHeight:1}}>IntentPulse</div>
            <div style={{fontSize:9,color:"#475569",lineHeight:1.3}}>Renovation Intelligence</div>
          </div>
        </div>
        <div style={{display:"flex",gap:2}}>
          {NAV.map(([id,ic,lb])=>(
            <button key={id} onClick={()=>setView(id)} style={{padding:"5px 10px",borderRadius:6,background:view===id?"rgba(99,102,241,0.18)":"transparent",border:view===id?"1px solid rgba(99,102,241,0.3)":"1px solid transparent",color:view===id?"#a5b4fc":"#64748b",fontSize:11,fontWeight:500,cursor:"pointer"}}>{ic} {lb}</button>
          ))}
        </div>
        <div style={{marginLeft:"auto",display:"flex",gap:8,alignItems:"center"}}>
          {csvMsg&&<span style={{fontSize:11,color:"#34d399",fontWeight:600}}>{csvMsg}</span>}
          <button onClick={doExport} style={{padding:"5px 12px",borderRadius:6,background:"rgba(16,185,129,0.12)",border:"1px solid rgba(16,185,129,0.25)",color:"#34d399",fontSize:11,fontWeight:600,cursor:"pointer"}}>⬇ Export CSV ({filtered.length})</button>
          <button onClick={genReport} style={{padding:"5px 12px",borderRadius:6,background:"rgba(99,102,241,0.15)",border:"1px solid rgba(99,102,241,0.3)",color:"#a5b4fc",fontSize:11,fontWeight:600,cursor:"pointer"}}>📋 Weekly Report</button>
        </div>
      </div>

      <div style={{padding:"16px 18px",maxWidth:1100}}>

        {view==="dashboard"&&(
          <div>
            <div style={{display:"grid",gridTemplateColumns:"repeat(6,1fr)",gap:9,marginBottom:16}}>
              {[["🎯","Total Leads",ALL_LEADS.length,"#a78bfa"],["🔥","Hot Leads",ALL_LEADS.filter(l=>l.score>=75).length,"#ef4444"],["💼","Active Procure",ALL_LEADS.filter(l=>l.procStage===STAGES[0]).length,"#a78bfa"],["📈","Avg Score",Math.round(ALL_LEADS.reduce((a,l)=>a+l.score,0)/ALL_LEADS.length),"#f59e0b"],["🗺️","States",new Set(ALL_LEADS.map(l=>l.state)).size,"#22d3ee"],["💰","Pipeline","$12M+","#34d399"]].map(([ic,lb,val,col])=>(
                <div key={lb} style={{background:"rgba(255,255,255,0.03)",borderRadius:9,padding:"11px 13px",border:"1px solid rgba(255,255,255,0.07)"}}>
                  <div style={{fontSize:17,marginBottom:4}}>{ic}</div>
                  <div style={{fontSize:19,fontWeight:700,color:col,marginBottom:2}}>{val}</div>
                  <div style={{fontSize:10,color:"#475569"}}>{lb}</div>
                </div>
              ))}
            </div>
            <div style={{marginBottom:16}}><MapView leads={ALL_LEADS}/></div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:13,marginBottom:16}}>
              <div style={{background:"rgba(255,255,255,0.02)",borderRadius:10,border:"1px solid rgba(255,255,255,0.07)"}}>
                <div style={{padding:"9px 13px",borderBottom:"1px solid rgba(255,255,255,0.06)",fontSize:11,fontWeight:700,color:"#64748b"}}>🔥 HOT LEADS — Score 75+</div>
                <div style={{padding:"7px",maxHeight:270,overflowY:"auto"}}>
                  {ALL_LEADS.filter(l=>l.score>=75).slice(0,8).map(lead=>(
                    <div key={lead.id} onClick={()=>setSel(lead)} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"7px 9px",borderRadius:7,cursor:"pointer",marginBottom:3,background:"rgba(255,255,255,0.02)",border:"1px solid rgba(255,255,255,0.05)"}}>
                      <div><div style={{fontSize:12,fontWeight:600,color:"#f1f5f9"}}>{lead.name}</div><div style={{fontSize:10,color:"#475569"}}>{lead.industry} · {lead.state}</div></div>
                      <div style={{display:"flex",alignItems:"center",gap:6}}>
                        <span style={{fontSize:9,padding:"2px 5px",borderRadius:3,background:"rgba(239,68,68,0.18)",color:"#ef4444",fontWeight:700}}>HOT</span>
                        <span style={{fontSize:15,fontWeight:700,color:"#a5b4fc"}}>{lead.score}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div style={{background:"rgba(255,255,255,0.02)",borderRadius:10,border:"1px solid rgba(255,255,255,0.07)"}}>
                <div style={{padding:"9px 13px",borderBottom:"1px solid rgba(255,255,255,0.06)",fontSize:11,fontWeight:700,color:"#64748b"}}>📡 SIGNAL ACTIVITY</div>
                <div style={{padding:"11px 13px"}}>
                  {SIGNAL_TYPES.slice(0,11).map(sig=>{
                    const cnt=ALL_LEADS.flatMap(l=>l.signals).filter(s=>s.type===sig).length;
                    return(<div key={sig} style={{display:"flex",alignItems:"center",gap:7,marginBottom:6}}>
                      <span style={{fontSize:12,width:18}}>{SIGNAL_ICONS[sig]}</span>
                      <div style={{fontSize:11,color:"#94a3b8",width:130,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{sig}</div>
                      <div style={{flex:1,height:4,background:"rgba(255,255,255,0.07)",borderRadius:3}}><div style={{height:"100%",width:`${(cnt/15)*100}%`,background:"#6366f1",borderRadius:3}}/></div>
                      <span style={{fontSize:10,color:"#64748b",width:18,textAlign:"right"}}>{cnt}</span>
                    </div>);
                  })}
                </div>
              </div>
            </div>
            <div style={{background:"rgba(255,255,255,0.02)",borderRadius:10,border:"1px solid rgba(255,255,255,0.07)",padding:"11px 13px"}}>
              <div style={{fontSize:11,fontWeight:700,color:"#64748b",marginBottom:9}}>📦 PRODUCT DEMAND BREAKDOWN</div>
              <div style={{display:"flex",gap:7,flexWrap:"wrap"}}>
                {PRODUCTS.map(prod=>{
                  const cnt=ALL_LEADS.filter(l=>l.products.includes(prod)).length;
                  return(<div key={prod} style={{background:"rgba(251,191,36,0.07)",border:"1px solid rgba(251,191,36,0.18)",borderRadius:8,padding:"9px 12px",textAlign:"center",flex:1,minWidth:90}}>
                    <div style={{fontSize:17,fontWeight:700,color:"#fbbf24"}}>{Math.round(cnt/ALL_LEADS.length*100)}%</div>
                    <div style={{fontSize:10,color:"#a16207",marginTop:2}}>{prod}</div>
                    <div style={{fontSize:10,color:"#64748b"}}>{cnt} leads</div>
                  </div>);
                })}
              </div>
            </div>
          </div>
        )}

        {view==="leads"&&(
          <div>
            <div style={{display:"flex",gap:7,marginBottom:11,flexWrap:"wrap",alignItems:"center"}}>
              <input type="text" placeholder="🔍 Search businesses, cities..." value={q} onChange={e=>setQ(e.target.value)} style={{flex:1,minWidth:150}}/>
              <select value={fState} onChange={e=>setFState(e.target.value)}><option value="">All States</option>{STATES.map(s=><option key={s}>{s}</option>)}</select>
              <select value={fInd} onChange={e=>setFInd(e.target.value)}><option value="">All Industries</option>{INDUSTRIES.map(i=><option key={i}>{i}</option>)}</select>
              <select value={fProd} onChange={e=>setFProd(e.target.value)}><option value="">All Products</option>{PRODUCTS.map(p=><option key={p}>{p}</option>)}</select>
              <select value={fUrg} onChange={e=>setFUrg(e.target.value)}><option value="">All Urgency</option>{["HIGH","MEDIUM","LOW"].map(u=><option key={u}>{u}</option>)}</select>
              <select value={sort} onChange={e=>setSort(e.target.value)}><option value="score">↓ Score</option><option value="days">↑ Days</option><option value="name">A–Z</option></select>
            </div>
            <div style={{display:"flex",gap:7,marginBottom:9,alignItems:"center"}}>
              {[["All",filtered.length,"#6366f1"],["🔥 Hot",filtered.filter(l=>l.score>=75).length,"#ef4444"],["🟡 Med",filtered.filter(l=>l.score>=50&&l.score<75).length,"#f59e0b"],["🔵 Early",filtered.filter(l=>l.score<50).length,"#3b82f6"]].map(([lb,c,col])=>(
                <span key={lb} style={{fontSize:11,padding:"3px 9px",borderRadius:5,background:col+"18",color:col,fontWeight:700}}>{lb}: {c}</span>
              ))}
              <button onClick={doExport} style={{marginLeft:"auto",padding:"4px 10px",borderRadius:6,background:"rgba(16,185,129,0.12)",border:"1px solid rgba(16,185,129,0.25)",color:"#34d399",fontSize:11,fontWeight:600,cursor:"pointer"}}>⬇ Export {filtered.length} leads</button>
            </div>
            <div style={{maxHeight:"62vh",overflowY:"auto",paddingRight:3}}>
              {filtered.map(lead=><LeadCard key={lead.id} lead={lead} onSelect={setSel} selected={sel?.id===lead.id}/>)}
            </div>
          </div>
        )}

        {view==="map"&&(
          <div>
            <MapView leads={filtered}/>
            <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(185px,1fr))",gap:7,marginTop:13}}>
              {filtered.filter(l=>l.score>=65).slice(0,12).map(lead=>(
                <div key={lead.id} onClick={()=>setSel(lead)} style={{padding:"9px 11px",borderRadius:8,background:"rgba(255,255,255,0.03)",border:"1px solid rgba(255,255,255,0.07)",cursor:"pointer"}}>
                  <div style={{fontSize:12,fontWeight:600,color:"#f1f5f9",marginBottom:3}}>{lead.name}</div>
                  <div style={{fontSize:10,color:"#475569",marginBottom:5}}>{lead.city}, {lead.state} · {lead.industry}</div>
                  <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                    <span style={{fontSize:10,color:URGENCY_COLORS[lead.urgency],fontWeight:700}}>{lead.urgency}</span>
                    <span style={{fontSize:14,fontWeight:700,color:"#a5b4fc"}}>{lead.score}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {view==="alerts"&&(
          <div>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:15}}>
              <div>
                <div style={{fontSize:17,fontWeight:700,color:"#f1f5f9"}}>🔔 Daily Signal Alerts</div>
                <div style={{fontSize:12,color:"#475569"}}>AI-generated from today's signal sweep</div>
              </div>
              <button onClick={genAlerts} style={{padding:"8px 15px",borderRadius:8,background:"rgba(99,102,241,0.15)",border:"1px solid rgba(99,102,241,0.3)",color:"#a5b4fc",fontSize:13,fontWeight:600,cursor:"pointer"}}>{altLoad?"Generating...":"⚡ Generate Alerts"}</button>
            </div>
            {alerts&&<div style={{background:"rgba(255,255,255,0.02)",borderRadius:10,border:"1px solid rgba(255,255,255,0.08)",padding:"15px 17px",marginBottom:17,fontSize:13,lineHeight:2.1,color:"#cbd5e1",whiteSpace:"pre-wrap"}}>{alerts}{altLoad&&<span style={{color:"#6366f1"}}>▊</span>}</div>}
            <div style={{fontSize:11,fontWeight:700,color:"#64748b",marginBottom:9}}>RECENT HIGH-INTENT SIGNALS</div>
            {ALL_LEADS.filter(l=>l.score>=60).slice(0,10).map(lead=>(
              <div key={lead.id} style={{display:"flex",alignItems:"center",gap:11,padding:"10px 13px",borderRadius:8,marginBottom:5,background:"rgba(255,255,255,0.02)",border:"1px solid rgba(255,255,255,0.06)"}}>
                <div style={{width:7,height:7,borderRadius:"50%",background:URGENCY_COLORS[lead.urgency],flexShrink:0}}/>
                <div style={{flex:1}}>
                  <span style={{fontWeight:600,fontSize:12,color:"#f1f5f9"}}>{lead.name}</span>
                  <span style={{color:"#475569",fontSize:12}}> — {lead.city}, {lead.state} — </span>
                  <span style={{color:"#94a3b8",fontSize:12}}>{SIGNAL_ICONS[lead.signals[0]?.type]} {lead.signals[0]?.type} ({lead.signals[0]?.date})</span>
                </div>
                <div style={{display:"flex",gap:6,alignItems:"center"}}>
                  <span style={{fontSize:10,padding:"2px 5px",borderRadius:4,background:URGENCY_COLORS[lead.urgency]+"20",color:URGENCY_COLORS[lead.urgency],fontWeight:700}}>{lead.urgency}</span>
                  <button onClick={()=>setSel(lead)} style={{padding:"4px 9px",borderRadius:6,background:"rgba(99,102,241,0.15)",border:"1px solid rgba(99,102,241,0.2)",color:"#a5b4fc",fontSize:11,cursor:"pointer"}}>View →</button>
                </div>
              </div>
            ))}
          </div>
        )}

        {view==="report"&&(
          <div>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:15}}>
              <div>
                <div style={{fontSize:17,fontWeight:700,color:"#f1f5f9"}}>📋 Weekly Intelligence Report</div>
                <div style={{fontSize:12,color:"#475569"}}>AI-generated market analysis and action plan</div>
              </div>
              <button onClick={genReport} style={{padding:"8px 15px",borderRadius:8,background:"rgba(99,102,241,0.15)",border:"1px solid rgba(99,102,241,0.3)",color:"#a5b4fc",fontSize:13,fontWeight:600,cursor:"pointer"}}>{repLoad?"Generating...":"↺ Regenerate"}</button>
            </div>
            {report
              ?<div style={{background:"rgba(255,255,255,0.02)",borderRadius:12,border:"1px solid rgba(255,255,255,0.08)",padding:"22px 24px",fontSize:13,lineHeight:1.9,color:"#cbd5e1",whiteSpace:"pre-wrap"}}>{report}{repLoad&&<span style={{color:"#6366f1"}}>▊</span>}</div>
              :<div style={{textAlign:"center",padding:"70px 20px",color:"#64748b"}}><div style={{fontSize:44,marginBottom:13}}>📋</div><div style={{fontSize:14}}>Click "Weekly Report" in the header or "Regenerate" above to get started</div></div>
            }
          </div>
        )}

      </div>
      {sel&&<DetailPanel lead={sel} onClose={()=>setSel(null)}/>}
    </div>
  );
}
