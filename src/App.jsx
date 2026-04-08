import { useState, useCallback, useRef, useEffect, useMemo } from "react";

const C = {
  bg:"#ffffff",surface:"#f5f5f7",border:"#e2e2e8",borderLight:"#ececf0",
  navBg:"#111111",navIcon:"#ffffff",navActive:"#7c6ff7",filterBg:"#eeeef2",filterBorder:"#dddde2",
  accent:"#5b50d6",internal:"#4a90e2",external:"#e8943a",text:"#1a1a2e",textDim:"#7a7a8e",
  success:"#22a66e",danger:"#e04545",warning:"#e8943a",topBar:"#0a0a0a",
};
const font="'Segoe UI',system-ui,sans-serif";
const SEGMENTS=["All","Hospitals","Corporate Services","Universities","Government"];
const BRANDS=["All","Chick-fil-A","Subway","McDonald's","Panera Bread","Chipotle","Wendy's","Taco Bell","Panda Express","Five Guys"];
const CATEGORIES=["All","CPG","Cold Beverage","Snacks","Hot Entree","Dessert","Breakfast","Sides"];

const FISCAL_DATA={"2026":["Jan","Feb","Mar","Apr","May","Jun"],"2025":["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"]};

// Realistic continental US outline
const US="M 108 175 L 103 180 L 100 190 L 97 205 L 95 220 L 94 235 L 97 248 L 102 258 L 108 268 L 118 278 L 122 285 L 120 295 L 125 308 L 135 318 L 148 330 L 160 340 L 172 348 L 182 352 L 195 358 L 210 365 L 230 372 L 252 378 L 275 383 L 300 387 L 325 390 L 342 392 L 350 395 L 355 400 L 362 405 L 375 402 L 390 398 L 400 392 L 405 388 L 412 382 L 420 378 L 430 372 L 445 368 L 458 362 L 468 358 L 478 355 L 490 350 L 500 345 L 508 338 L 515 330 L 520 322 L 528 315 L 535 308 L 542 300 L 550 292 L 560 285 L 568 278 L 576 272 L 582 268 L 590 262 L 600 255 L 610 248 L 618 242 L 625 238 L 630 235 L 632 232 L 635 228 L 638 222 L 642 218 L 648 215 L 655 210 L 660 205 L 662 198 L 665 192 L 668 188 L 670 185 L 672 182 L 668 178 L 662 175 L 655 172 L 648 170 L 640 168 L 632 167 L 625 168 L 618 170 L 615 168 L 618 162 L 622 158 L 625 155 L 622 152 L 618 150 L 612 150 L 605 152 L 598 155 L 590 158 L 580 160 L 568 162 L 555 163 L 542 164 L 528 165 L 512 166 L 498 167 L 482 168 L 468 168 L 452 168 L 435 168 L 418 169 L 400 170 L 382 171 L 365 172 L 348 173 L 330 174 L 312 174 L 295 174 L 278 173 L 262 172 L 248 172 L 235 172 L 222 172 L 210 172 L 200 173 L 190 174 L 178 175 L 165 176 L 155 176 L 145 176 L 135 176 L 125 175 L 118 175 Z";

// Item templates for internal restaurants (20 items each)
function mkInternalItems(seed, salesMatchPct) {
  const allItems = [
    {name:"Grilled Chicken Wrap",cat:"Hot Entree",price:8.99+seed*0.2,sales:1240000+seed*50000},
    {name:"Caesar Salad",cat:"CPG",price:7.49+seed*0.15,sales:820000+seed*30000},
    {name:"Iced Coffee",cat:"Cold Beverage",price:3.49+seed*0.1,sales:1890000+seed*40000},
    {name:"Chocolate Chip Cookie",cat:"Dessert",price:2.29+seed*0.05,sales:670000+seed*20000},
    {name:"Turkey Club Sandwich",cat:"Hot Entree",price:10.49+seed*0.3,sales:1560000+seed*60000},
    {name:"Sparkling Water",cat:"Cold Beverage",price:2.99+seed*0.08,sales:2210000+seed*35000},
    {name:"Trail Mix",cat:"Snacks",price:3.29+seed*0.12,sales:430000+seed*15000},
    {name:"BBQ Burger",cat:"Hot Entree",price:9.99+seed*0.25,sales:1980000+seed*70000},
    {name:"Lemonade",cat:"Cold Beverage",price:2.79+seed*0.07,sales:1120000+seed*25000},
    {name:"Brownie",cat:"Dessert",price:3.49+seed*0.1,sales:510000+seed*18000},
    {name:"Veggie Bowl",cat:"Hot Entree",price:8.49+seed*0.18,sales:940000+seed*32000},
    {name:"Chips & Dip",cat:"Snacks",price:2.19+seed*0.06,sales:1420000+seed*28000},
    {name:"Fish Tacos",cat:"Hot Entree",price:9.29+seed*0.22,sales:780000+seed*22000},
    {name:"Smoothie",cat:"Cold Beverage",price:4.99+seed*0.15,sales:1350000+seed*38000},
    {name:"Granola Bar",cat:"Snacks",price:3.19+seed*0.09,sales:610000+seed*16000},
    {name:"Pancake Stack",cat:"Breakfast",price:6.99+seed*0.2,sales:890000+seed*24000},
    {name:"Breakfast Burrito",cat:"Breakfast",price:7.49+seed*0.18,sales:1150000+seed*42000},
    {name:"French Fries",cat:"Sides",price:3.49+seed*0.08,sales:1780000+seed*55000},
    {name:"Coleslaw",cat:"Sides",price:2.49+seed*0.05,sales:320000+seed*10000},
    {name:"Energy Drink",cat:"Cold Beverage",price:3.99+seed*0.12,sales:920000+seed*27000},
  ];
  // ~20% underpriced (price < matchPrice), rest overpriced
  const brands=["Chick-fil-A","Subway","McDonald's","Panera Bread","Chipotle","Wendy's","Taco Bell"];
  return allItems.map((it,i)=>{
    const matched = i < 14; // 14 out of 20 matched
    const underpriced = i === 10 || i === 12 || i === 15; // 3 underpriced ~21%
    const mb = brands[i % brands.length];
    const mp = underpriced ? +(it.price + 0.5 + seed*0.1).toFixed(2) : +(it.price - 0.8 - seed*0.05).toFixed(2);
    return {
      ...it,
      price: +it.price.toFixed(2),
      sales: Math.round(it.sales),
      match: matched,
      matchBrand: matched ? mb : undefined,
      matchPrice: matched ? Math.max(1.49, mp) : undefined,
      matchCount: matched ? 1 + (i % 4) : 0,
    };
  });
}

// Coordinates well inside USA outline
const INTERNAL=[
  {id:"i1",name:"Boston Medical Center",lat:192,lng:618,segment:"Hospitals",salesMatchPct:72,items:mkInternalItems(0,72)},
  {id:"i2",name:"NYC Corporate Tower",lat:205,lng:608,segment:"Corporate Services",salesMatchPct:68,items:mkInternalItems(1,68)},
  {id:"i3",name:"Chicago HQ Plaza",lat:218,lng:458,segment:"Corporate Services",salesMatchPct:75,items:mkInternalItems(2,75)},
  {id:"i4",name:"Houston Medical Park",lat:348,lng:382,segment:"Hospitals",salesMatchPct:63,items:mkInternalItems(3,63)},
  {id:"i5",name:"LA University Campus",lat:282,lng:140,segment:"Universities",salesMatchPct:71,items:mkInternalItems(4,71)},
  {id:"i6",name:"Denver Government Bldg",lat:248,lng:290,segment:"Government",salesMatchPct:66,items:mkInternalItems(5,66)},
  {id:"i7",name:"Atlanta Health Campus",lat:305,lng:508,segment:"Hospitals",salesMatchPct:78,items:mkInternalItems(6,78)},
  {id:"i8",name:"Seattle Tech Center",lat:182,lng:160,segment:"Corporate Services",salesMatchPct:74,items:mkInternalItems(7,74)},
];

function mkExtItems(seed) {
  const base=[
    {name:"Classic Burger",cat:"Hot Entree",price:7.49+seed*0.3},
    {name:"Chicken Sandwich",cat:"Hot Entree",price:9.49+seed*0.2},
    {name:"Spicy Wrap",cat:"Hot Entree",price:8.29+seed*0.15},
    {name:"Grilled Chicken Salad",cat:"CPG",price:8.99+seed*0.1},
    {name:"Garden Salad",cat:"CPG",price:6.49+seed*0.12},
    {name:"Waffle Fries",cat:"Sides",price:3.29+seed*0.08},
    {name:"Onion Rings",cat:"Sides",price:3.99+seed*0.1},
    {name:"Sweet Potato Fries",cat:"Sides",price:4.29+seed*0.05},
    {name:"Cola",cat:"Cold Beverage",price:1.99+seed*0.05},
    {name:"Lemonade",cat:"Cold Beverage",price:2.59+seed*0.08},
    {name:"Iced Tea",cat:"Cold Beverage",price:2.29+seed*0.06},
    {name:"Milkshake",cat:"Cold Beverage",price:4.99+seed*0.15},
    {name:"Cookie",cat:"Dessert",price:1.99+seed*0.04},
    {name:"Brownie",cat:"Dessert",price:2.99+seed*0.07},
    {name:"Ice Cream Cup",cat:"Dessert",price:3.49+seed*0.1},
    {name:"Chips",cat:"Snacks",price:1.79+seed*0.03},
    {name:"Nachos",cat:"Snacks",price:4.49+seed*0.12},
    {name:"Pretzel Bites",cat:"Snacks",price:3.49+seed*0.09},
    {name:"Breakfast Sandwich",cat:"Breakfast",price:5.99+seed*0.18},
    {name:"Hash Browns",cat:"Breakfast",price:2.49+seed*0.05},
  ];
  return base.map(i=>({...i,price:+i.price.toFixed(2)}));
}

const mk=(id,n,lat,lng,b,seed,hasMatch=true)=>({id,name:n,lat,lng,brand:b,items:mkExtItems(seed),hasMatch});
const EXT=[
  // Boston area (near i1: 192,618)
  mk("e1","Chick-fil-A - Cambridge",182,628,"Chick-fil-A",0.1),
  mk("e2","Subway - Back Bay",202,625,"Subway",0.2),
  mk("e3","Panera - Fenway",185,608,"Panera Bread",0.3),
  mk("e4","McDonald's - Dorchester",200,622,"McDonald's",0.15),
  mk("e5","Wendy's - Brookline",188,630,"Wendy's",0.25),
  mk("e51","Panda Express - Allston",196,632,"Panda Express",0.4,false),
  mk("e52","Five Guys - Somerville",184,612,"Five Guys",0.35,false),
  // NYC area (near i2: 205,608)
  mk("e6","Subway - Manhattan",215,618,"Subway",0.5),
  mk("e7","Chipotle - Midtown",198,598,"Chipotle",0.6),
  mk("e8","Panera - Brooklyn",218,602,"Panera Bread",0.45),
  mk("e9","Taco Bell - Queens",198,620,"Taco Bell",0.55),
  mk("e10","Chick-fil-A - Jersey City",218,596,"Chick-fil-A",0.65),
  mk("e53","Five Guys - SoHo",210,612,"Five Guys",0.7,false),
  mk("e54","Panda Express - Flushing",195,618,"Panda Express",0.5,false),
  // Chicago area (near i3: 218,458)
  mk("e11","McDonald's - Loop",208,468,"McDonald's",0.3),
  mk("e12","Chick-fil-A - Wicker Park",228,448,"Chick-fil-A",0.4),
  mk("e13","Wendy's - Lincoln Park",208,448,"Wendy's",0.35),
  mk("e14","Subway - Lakeview",230,465,"Subway",0.45),
  mk("e15","Taco Bell - South Loop",230,472,"Taco Bell",0.5),
  mk("e55","Panda Express - Chinatown",222,460,"Panda Express",0.55,false),
  mk("e56","Five Guys - River North",212,452,"Five Guys",0.6,false),
  // Houston area (near i4: 348,382)
  mk("e16","Chipotle - Houston",358,392,"Chipotle",0.2),
  mk("e17","Subway - Galleria",340,372,"Subway",0.3),
  mk("e18","Wendy's - Katy",355,370,"Wendy's",0.35),
  mk("e19","McDonald's - Montrose",340,390,"McDonald's",0.25),
  mk("e20","Taco Bell - Sugar Land",360,378,"Taco Bell",0.4),
  mk("e57","Panda Express - Katy",345,375,"Panda Express",0.45,false),
  mk("e58","Five Guys - Midtown HOU",352,395,"Five Guys",0.5,false),
  // LA area (near i5: 282,140)
  mk("e21","Chipotle - Santa Monica",292,132,"Chipotle",0.15),
  mk("e22","McDonald's - Hollywood",272,150,"McDonald's",0.25),
  mk("e23","Panera - Westwood",295,148,"Panera Bread",0.3),
  mk("e24","Subway - Venice",275,132,"Subway",0.2),
  mk("e25","Taco Bell - Culver City",298,138,"Taco Bell",0.35),
  mk("e59","Five Guys - Westfield",285,148,"Five Guys",0.4,false),
  // Denver area (near i6: 248,290)
  mk("e26","McDonald's - Denver DT",258,280,"McDonald's",0.3),
  mk("e27","Chipotle - LoDo",238,298,"Chipotle",0.4),
  mk("e28","Subway - Capitol Hill",255,300,"Subway",0.35),
  mk("e29","Wendy's - Aurora",238,278,"Wendy's",0.45),
  mk("e30","Chick-fil-A - Highlands Ranch",260,295,"Chick-fil-A",0.5),
  mk("e60","Panda Express - Lakewood",245,282,"Panda Express",0.55,false),
  mk("e61","Five Guys - Cherry Creek",252,292,"Five Guys",0.6,false),
  // Atlanta area (near i7: 305,508)
  mk("e31","Chick-fil-A - Buckhead",295,518,"Chick-fil-A",0.2),
  mk("e32","McDonald's - Midtown ATL",315,500,"McDonald's",0.3),
  mk("e33","Subway - Decatur",298,520,"Subway",0.35),
  mk("e34","Wendy's - Marietta",318,498,"Wendy's",0.4),
  mk("e35","Panera - Sandy Springs",315,518,"Panera Bread",0.45),
  mk("e62","Panda Express - Decatur",308,515,"Panda Express",0.5,false),
  mk("e63","Five Guys - Midtown ATL",312,502,"Five Guys",0.55,false),
  // Seattle area (near i8: 182,160)
  mk("e36","Chipotle - Capitol Hill SEA",175,170,"Chipotle",0.25),
  mk("e37","Subway - Pioneer Sq",192,152,"Subway",0.3),
  mk("e38","Panera - Bellevue",178,172,"Panera Bread",0.35),
  mk("e39","Taco Bell - Renton",195,165,"Taco Bell",0.4),
  mk("e40","Wendy's - Redmond",176,150,"Wendy's",0.45),
  mk("e64","Panda Express - U-District",188,162,"Panda Express",0.5,false),
  mk("e65","Five Guys - Bellevue",180,175,"Five Guys",0.55,false),
];

function Badge({children,color=C.accent}){return <span style={{display:"inline-block",padding:"1px 6px",borderRadius:3,background:color+"15",color,fontSize:10,fontWeight:600}}>{children}</span>;}
function Sel({label,value,onChange,options}){return(<div><div style={{fontSize:9,fontWeight:700,color:C.textDim,textTransform:"uppercase",letterSpacing:0.8,marginBottom:3}}>{label}</div><select value={value} onChange={e=>onChange(e.target.value)} style={{width:"100%",padding:"5px 6px",borderRadius:4,border:"1px solid "+C.filterBorder,background:"#fff",color:C.text,fontSize:11,outline:"none",cursor:"pointer"}}>{options.map(o=><option key={o}>{o}</option>)}</select></div>);}
function dist(a,b){return Math.sqrt((a.lat-b.lat)**2+(a.lng-b.lng)**2);}
const NEARBY=60;
const BRAND_URLS={"Chick-fil-A":"https://www.chick-fil-a.com","Subway":"https://www.subway.com","McDonald's":"https://www.mcdonalds.com","Panera Bread":"https://www.panerabread.com","Chipotle":"https://www.chipotle.com","Wendy's":"https://www.wendys.com","Taco Bell":"https://www.tacobell.com","Panda Express":"https://www.pandaexpress.com","Five Guys":"https://www.fiveguys.com"};

function FiscalDropdown({selected,setSelected}){
  const [open,setOpen]=useState(false);
  const ref=useRef(null);
  useEffect(()=>{const h=e=>{if(ref.current&&!ref.current.contains(e.target))setOpen(false);};document.addEventListener("mousedown",h);return()=>document.removeEventListener("mousedown",h);},[]);
  const toggleYear=y=>{const months=FISCAL_DATA[y];const keys=months.map(m=>y+"-"+m);const allSel=keys.every(k=>selected.includes(k));if(allSel)setSelected(selected.filter(k=>!keys.includes(k)));else setSelected([...new Set([...selected,...keys])]);};
  const toggleMonth=(y,m)=>{const k=y+"-"+m;setSelected(selected.includes(k)?selected.filter(x=>x!==k):[...selected,k]);};
  const label=selected.length===0?"Select periods":selected.length+" period"+(selected.length>1?"s":"");
  return(
    <div ref={ref} style={{position:"relative"}}>
      <div style={{fontSize:9,fontWeight:700,color:C.textDim,textTransform:"uppercase",letterSpacing:0.8,marginBottom:3}}>Fiscal Period</div>
      <button onClick={()=>setOpen(!open)} style={{width:"100%",padding:"5px 6px",borderRadius:4,border:"1px solid "+C.filterBorder,background:"#fff",color:C.text,fontSize:11,cursor:"pointer",textAlign:"left",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
        <span>{label}</span><span style={{fontSize:8,color:C.textDim}}>{open?"▲":"▼"}</span>
      </button>
      {open&&<div style={{position:"absolute",top:"100%",left:0,right:0,zIndex:100,background:"#fff",border:"1px solid "+C.filterBorder,borderRadius:4,maxHeight:220,overflowY:"auto",boxShadow:"0 4px 12px rgba(0,0,0,0.1)",marginTop:2}}>
        {Object.entries(FISCAL_DATA).map(([year,months])=>{
          const keys=months.map(m=>year+"-"+m);const allSel=keys.every(k=>selected.includes(k));const someSel=keys.some(k=>selected.includes(k));
          return(<div key={year}>
            <label style={{display:"flex",alignItems:"center",gap:5,padding:"5px 8px",cursor:"pointer",fontSize:11,fontWeight:700,background:"#fafafc",borderBottom:"1px solid "+C.borderLight}}>
              <input type="checkbox" checked={allSel} ref={el=>{if(el)el.indeterminate=someSel&&!allSel;}} onChange={()=>toggleYear(year)} style={{width:12,height:12}}/>{year}
            </label>
            <div style={{display:"flex",flexWrap:"wrap",padding:"4px 8px 6px 22px",gap:2}}>
              {months.map(m=>{const k=year+"-"+m;const isSel=selected.includes(k);
                return <button key={k} onClick={()=>toggleMonth(year,m)} style={{padding:"2px 6px",borderRadius:3,border:"1px solid "+(isSel?C.accent:C.filterBorder),background:isSel?C.accent+"18":"#fff",color:isSel?C.accent:C.textDim,fontSize:9,fontWeight:600,cursor:"pointer"}}>{m}</button>;})}
            </div>
          </div>);
        })}
      </div>}
    </div>
  );
}

function InfoTooltip({text}){
  const [show,setShow]=useState(false);
  return(
    <span style={{position:"relative",display:"inline-block",marginLeft:4}}>
      <span onMouseEnter={()=>setShow(true)} onMouseLeave={()=>setShow(false)} style={{display:"inline-flex",alignItems:"center",justifyContent:"center",width:13,height:13,borderRadius:"50%",background:C.accent+"20",color:C.accent,fontSize:8,fontWeight:700,cursor:"help"}}>i</span>
      {show&&<div style={{position:"absolute",bottom:"100%",left:"50%",transform:"translateX(-50%)",marginBottom:4,background:C.text,color:"#fff",padding:"6px 10px",borderRadius:5,fontSize:10,width:180,lineHeight:1.4,zIndex:200,boxShadow:"0 2px 8px rgba(0,0,0,0.2)",pointerEvents:"none",textAlign:"left"}}>{text}<div style={{position:"absolute",top:"100%",left:"50%",transform:"translateX(-50%)",width:0,height:0,borderLeft:"5px solid transparent",borderRight:"5px solid transparent",borderTop:"5px solid "+C.text}}/></div>}
    </span>
  );
}

function ZoomMap({fI,fE,selected,setSelected,hov,setHov}){
  const ref=useRef(null);
  const [vb,setVb]=useState({x:70,y:140,w:640,h:290});
  const [pan,setPan]=useState(null);
  const hw=useCallback(e=>{e.preventDefault();const s=ref.current;if(!s)return;const r=s.getBoundingClientRect();const mx=(e.clientX-r.left)/r.width,my=(e.clientY-r.top)/r.height;const f=e.deltaY>0?1.12:0.89;setVb(v=>{const nw=Math.min(700,Math.max(60,v.w*f)),nh=Math.min(310,Math.max(30,v.h*f));return{x:v.x+(v.w-nw)*mx,y:v.y+(v.h-nh)*my,w:nw,h:nh};});},[]);
  useEffect(()=>{const s=ref.current;if(!s)return;s.addEventListener("wheel",hw,{passive:false});return()=>s.removeEventListener("wheel",hw);},[hw]);
  const onD=e=>{if(e.target.closest("[data-pin]"))return;setPan({sx:e.clientX,sy:e.clientY,vx:vb.x,vy:vb.y});};
  const onM=e=>{if(!pan)return;const s=ref.current;if(!s)return;const r=s.getBoundingClientRect();setVb(v=>({...v,x:pan.vx-(e.clientX-pan.sx)/r.width*v.w,y:pan.vy-(e.clientY-pan.sy)/r.height*v.h}));};
  const onU=()=>setPan(null);
  const pr=Math.max(2,vb.w/140),fs=Math.max(5.5,vb.w/95);
  const zoomed=vb.w<250;
  const labelFs=Math.max(3,vb.w/110);
  const vis=r=>r.lng>=vb.x-10&&r.lng<=vb.x+vb.w+10&&r.lat>=vb.y-10&&r.lat<=vb.y+vb.h+10;
  return(
    <svg ref={ref} viewBox={vb.x+" "+vb.y+" "+vb.w+" "+vb.h} style={{width:"100%",height:"100%",cursor:pan?"grabbing":"grab",touchAction:"none"}} preserveAspectRatio="xMidYMid meet" onPointerDown={onD} onPointerMove={onM} onPointerUp={onU} onPointerLeave={onU}>
      <rect x="0" y="0" width="800" height="500" fill="#f0f0f6"/>
      <path d={US} fill="#e6e4f0" stroke="#b8b4cc" strokeWidth={Math.max(0.4,vb.w/800)} strokeLinejoin="round"/>
      {fE.map(r=>{const s=selected===r.id,h=hov===r.id,v=vis(r);return(
        <g key={r.id} data-pin style={{cursor:"pointer"}} onClick={e=>{e.stopPropagation();setSelected(r.id);}} onMouseEnter={()=>setHov(r.id)} onMouseLeave={()=>setHov(null)}>
          <rect x={r.lng-pr*0.55} y={r.lat-pr*0.55} width={pr*1.1} height={pr*1.1} rx={0.4} fill={s?C.external:r.hasMatch===false?C.external+"44":C.external+"88"} stroke={s?"#333":C.external} strokeWidth={s?1:0.3} transform={"rotate(45,"+r.lng+","+r.lat+")"}/>
          {h&&<g><rect x={r.lng+pr+2} y={r.lat-fs*0.65} width={r.name.length*fs*0.46+6} height={fs*1.4} rx={2} fill="#fff" stroke="#ddd" strokeWidth={0.3}/><text x={r.lng+pr+5} y={r.lat+fs*0.28} fill={C.text} fontSize={fs} fontFamily={font}>{r.name}</text></g>}
          {zoomed&&!h&&v&&<text x={r.lng+pr+2} y={r.lat+labelFs*0.3} fill={C.external} fontSize={labelFs} fontFamily={font} opacity="0.8" style={{pointerEvents:"none"}}>{r.brand}</text>}
        </g>);})}
      {fI.map(r=>{const s=selected===r.id,h=hov===r.id,v=vis(r);return(
        <g key={r.id} data-pin style={{cursor:"pointer"}} onClick={e=>{e.stopPropagation();setSelected(r.id);}} onMouseEnter={()=>setHov(r.id)} onMouseLeave={()=>setHov(null)}>
          <circle cx={r.lng} cy={r.lat} r={s?pr*1.5:pr} fill={s?C.internal:C.internal+"cc"} stroke={s?"#333":"#fff"} strokeWidth={s?1:0.5}/>
          {h&&<g><rect x={r.lng+pr+2} y={r.lat-fs*0.65} width={r.name.length*fs*0.46+6} height={fs*1.4} rx={2} fill="#fff" stroke="#ddd" strokeWidth={0.3}/><text x={r.lng+pr+5} y={r.lat+fs*0.28} fill={C.text} fontSize={fs} fontFamily={font}>{r.name}</text></g>}
          {zoomed&&!h&&v&&<text x={r.lng+pr+2} y={r.lat-pr-1} fill={C.internal} fontSize={labelFs*1.15} fontWeight="700" fontFamily={font} style={{pointerEvents:"none"}}>{r.name}</text>}
        </g>);})}
    </svg>
  );
}

const NAV=[
  {id:"home",label:"Map Explorer",d:"M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7"},
  {id:"local",label:"Local Market Basket",d:"M17.657 16.657L13.414 20.9a2 2 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0zM15 11a3 3 0 11-6 0 3 3 0 016 0z"},
  {id:"brand",label:"Compare to a Brand",d:"M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"},
  {id:"item",label:"Compare Pricing Groups",d:"M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"},
  {id:"tiers",label:"Review Pricing Tiers",d:"M4 6h16M4 10h16M4 14h16M4 18h16"},
  {id:"alerts",label:"Pricing Alerts",d:"M12 9v2m0 4h.01M5.07 19H19a2 2 0 001.75-2.96l-6.93-12a2 2 0 00-3.5 0l-6.93 12A2 2 0 005.07 19z"},
];

function HierarchyTable({items,isInt}){
  const cats=useMemo(()=>{
    const map={};(items||[]).forEach(it=>{if(!map[it.cat])map[it.cat]=[];map[it.cat].push(it);});return Object.entries(map);
  },[items]);
  const [expanded,setExpanded]=useState({});
  useEffect(()=>{const obj={};cats.forEach(([c])=>{obj[c]=true;});setExpanded(obj);},[cats.length]);
  const toggle=c=>setExpanded(p=>({...p,[c]:!p[c]}));
  if(!items||items.length===0)return null;
  const sn=(v,d=0)=>typeof v==="number"&&!isNaN(v)?v:d;
  const th={padding:"7px 10px",textAlign:"left",color:C.textDim,fontWeight:700,fontSize:9,textTransform:"uppercase",letterSpacing:0.4,borderBottom:"2px solid "+C.border};
  const td={padding:"4px 10px",borderBottom:"1px solid "+C.borderLight,fontSize:11};
  const gapEl=v=>{if(v==null)return "—";return (v>0?"+":"")+v.toFixed(1)+"%";};
  const gapColor=v=>{if(v==null)return C.textDim;return v>0?C.danger:C.success;};

  if(!isInt){
    const rows=[];
    cats.forEach(([cat,ci])=>{
      rows.push({key:"c_"+cat,t:"cat",name:cat,count:ci.length});
      if(expanded[cat])ci.forEach((it,i)=>{rows.push({key:"i_"+cat+i,t:"item",name:it.name,price:it.price,cat:it.cat});});
    });
    return(
      <table style={{width:"100%",borderCollapse:"collapse"}}>
        <thead><tr><th style={th}>Category / Item</th><th style={{...th,textAlign:"right"}}>Price</th></tr></thead>
        <tbody>{rows.map(r=>
          r.t==="cat"
            ? <tr key={r.key} onClick={()=>toggle(r.name)} style={{cursor:"pointer",background:"#fafafc"}}><td style={{...td,fontWeight:600,fontSize:11}}><span style={{marginRight:6,fontSize:9,color:C.textDim}}>{expanded[r.name]?"▼":"▶"}</span>{r.name} <span style={{color:C.textDim,fontWeight:400,fontSize:10}}>({r.count})</span></td><td style={{...td,textAlign:"right",color:C.textDim}}>—</td></tr>
            : <tr key={r.key}><td style={{...td,paddingLeft:28}}>{r.name}</td><td style={{...td,textAlign:"right",fontWeight:600}}>${r.price.toFixed(2)}</td></tr>
        )}</tbody>
      </table>
    );
  }

  // Internal
  const totalSales=items.reduce((a,i)=>a+sn(i.sales),0);
  const totalMatches=items.reduce((a,i)=>a+sn(i.matchCount),0);
  const mfg=items.filter(i=>i.match&&i.matchPrice);
  const ms=mfg.reduce((a,i)=>a+sn(i.sales),0);
  const totalGap=ms>0?mfg.reduce((a,i)=>a+((i.price-i.matchPrice)/i.matchPrice*100)*sn(i.sales),0)/ms:null;

  const rows=[];
  rows.push({key:"__t",t:"total",sales:totalSales,matches:totalMatches,gap:totalGap});
  cats.forEach(([cat,ci])=>{
    const cs=ci.reduce((a,i)=>a+sn(i.sales),0);
    const cm=ci.reduce((a,i)=>a+sn(i.matchCount),0);
    const cmf=ci.filter(i=>i.match&&i.matchPrice);
    const cms=cmf.reduce((a,i)=>a+sn(i.sales),0);
    const cg=cms>0?cmf.reduce((a,i)=>a+((i.price-i.matchPrice)/i.matchPrice*100)*sn(i.sales),0)/cms:null;
    rows.push({key:"c_"+cat,t:"cat",name:cat,count:ci.length,sales:cs,matches:cm,gap:cg});
    if(expanded[cat])ci.forEach((it,i)=>{
      const ig=it.match&&it.matchPrice?(it.price-it.matchPrice)/it.matchPrice*100:null;
      rows.push({key:"i_"+cat+i,t:"item",name:it.name,sales:sn(it.sales),price:it.price,matches:sn(it.matchCount),gap:ig});
    });
  });

  return(
    <table style={{width:"100%",borderCollapse:"collapse"}}>
      <thead><tr><th style={th}>Category / Item</th><th style={{...th,textAlign:"right"}}>Sales</th><th style={{...th,textAlign:"right"}}>Price</th><th style={{...th,textAlign:"center"}}>Matches</th><th style={{...th,textAlign:"right"}}>Underpriced</th></tr></thead>
      <tbody>{rows.map(r=>{
        if(r.t==="total")return(<tr key={r.key} style={{background:"#f0eef8"}}><td style={{...td,fontWeight:700,fontSize:11,color:C.accent}}>TOTAL</td><td style={{...td,textAlign:"right",fontWeight:700,fontSize:11}}>${(r.sales/1e6).toFixed(1)}M</td><td style={{...td,textAlign:"right"}}>—</td><td style={{...td,textAlign:"center"}}><span style={{background:C.success+"18",color:C.success,padding:"1px 7px",borderRadius:10,fontSize:10,fontWeight:700}}>{r.matches}</span></td><td style={{...td,textAlign:"right",color:gapColor(r.gap),fontWeight:600,fontSize:11}}>{gapEl(r.gap)}</td></tr>);
        if(r.t==="cat")return(<tr key={r.key} onClick={()=>toggle(r.name)} style={{cursor:"pointer",background:"#fafafc"}}><td style={{...td,fontWeight:600,fontSize:11}}><span style={{marginRight:6,fontSize:9,color:C.textDim}}>{expanded[r.name]?"▼":"▶"}</span>{r.name} <span style={{color:C.textDim,fontWeight:400,fontSize:10}}>({r.count})</span></td><td style={{...td,textAlign:"right",fontWeight:600,fontSize:11}}>${(r.sales/1e6).toFixed(1)}M</td><td style={{...td,textAlign:"right",color:C.textDim}}>—</td><td style={{...td,textAlign:"center"}}><span style={{background:r.matches>0?C.success+"18":"transparent",color:r.matches>0?C.success:C.textDim,padding:"1px 7px",borderRadius:10,fontSize:10,fontWeight:700}}>{r.matches}</span></td><td style={{...td,textAlign:"right",color:gapColor(r.gap),fontWeight:600,fontSize:11}}>{gapEl(r.gap)}</td></tr>);
        return(<tr key={r.key}><td style={{...td,paddingLeft:28}}>{r.name}</td><td style={{...td,textAlign:"right",color:C.textDim,fontSize:10}}>${(r.sales/1e6).toFixed(2)}M</td><td style={{...td,textAlign:"right",fontWeight:600}}>${r.price.toFixed(2)}</td><td style={{...td,textAlign:"center"}}>{r.matches>0?<span style={{color:C.success,fontWeight:600,fontSize:10}}>{r.matches}</span>:<span style={{color:C.textDim,fontSize:10}}>0</span>}</td><td style={{...td,textAlign:"right",color:gapColor(r.gap),fontWeight:600,fontSize:11}}>{gapEl(r.gap)}</td></tr>);
      })}</tbody>
    </table>
  );
}

export default function App(){
  const [page,setPage]=useState("home");
  const [selected,setSelected]=useState(null);
  const [segment,setSegment]=useState("All");
  const [brand,setBrand]=useState("All");
  const [category,setCategory]=useState("All");
  const [profitCenter,setProfitCenter]=useState("All");
  const [fiscalSel,setFiscalSel]=useState(["2026-Jan","2026-Feb","2026-Mar"]);
  const [search,setSearch]=useState("");
  const [matchesOnly,setMatchesOnly]=useState(false);
  const [hov,setHov]=useState(null);
  const [selBench,setSelBench]=useState(null);
  const [selBrand,setSelBrand]=useState("Chick-fil-A");
  const [selItem,setSelItem]=useState("BBQ Burger");
  const [cpgBrands,setCpgBrands]=useState(["Subway","McDonald's","Chipotle"]);
  const [cpgZip,setCpgZip]=useState("All");
  const [cpgIntBrand,setCpgIntBrand]=useState("All");
  const [cpgTier,setCpgTier]=useState("All");
  const [cpgCat,setCpgCat]=useState("All");
  const [cpgSubCat,setCpgSubCat]=useState("All");
  const [cpgExpanded,setCpgExpanded]=useState({"Beverages":true,"Snacks":true,"Hot Food":true});
  const [cpgExpSub,setCpgExpSub]=useState({});
  const [cpgExpPG,setCpgExpPG]=useState({});
  const [cpgSelectedPG,setCpgSelectedPG]=useState(null);
  const [cpgFiscal,setCpgFiscal]=useState("FY2026 Q1");
  const [alertTab,setAlertTab]=useState(0);
  const [brandExp,setBrandExp]=useState({});
  const [localExp,setLocalExp]=useState({"Breakfast":true,"Lunch":true,"Drinks":true,"Snacks":true});

  const pcOpts=["All",...INTERNAL.map(r=>r.name)];
  const fI=INTERNAL.filter(r=>(segment==="All"||r.segment===segment)&&(profitCenter==="All"||r.name===profitCenter)&&(search===""||r.items.some(i=>i.name.toLowerCase().includes(search.toLowerCase()))));
  const fE=EXT.filter(r=>{
    if(brand!=="All"&&r.brand!==brand)return false;
    if(search!==""&&!r.items.some(i=>i.name.toLowerCase().includes(search.toLowerCase())))return false;
    if(matchesOnly&&r.hasMatch===false)return false;
    if(fI.length<INTERNAL.length){if(!fI.some(ir=>dist(ir,r)<=NEARBY))return false;}
    return true;
  });

  const selR=selected?[...INTERNAL,...EXT].find(r=>r.id===selected):null;
  const isInt=selected?.startsWith("i");
  const getItems=()=>{if(!selR)return[];let it=selR.items;if(category!=="All")it=it.filter(i=>i.cat===category);if(search)it=it.filter(i=>i.name.toLowerCase().includes(search.toLowerCase()));return it;};
  const allItems=[...new Set(INTERNAL.flatMap(r=>r.items.map(i=>i.name)))];

  const matchedItems=fI.flatMap(r=>r.items).filter(i=>i.match);
  const underpricedCount=matchedItems.filter(i=>i.matchPrice&&i.price<i.matchPrice).length;
  const underpricedPct=matchedItems.length>0?Math.round(underpricedCount/matchedItems.length*100):0;
  const comparedCount=matchedItems.length;
  const salesCompared=matchedItems.reduce((a,i)=>a+i.sales,0);

  const pageWrap={fontFamily:font,background:C.bg,color:C.text,minHeight:"100vh",padding:24};
  const backBtn=<button onClick={()=>setPage("home")} style={{background:"none",border:"none",color:C.accent,cursor:"pointer",fontSize:13,marginBottom:14,padding:0,fontWeight:600}}>{"← Back to Explorer"}</button>;
  const thS2={padding:"8px 10px",textAlign:"left",color:C.textDim,fontWeight:700,fontSize:9,textTransform:"uppercase",borderBottom:"2px solid "+C.border};
  const tdS2={padding:"7px 10px",borderBottom:"1px solid "+C.borderLight,fontSize:12};

  if(page==="local"){
    // Nearby chains per location
    const NEARBY_CHAINS={
      "i1":[{brand:"Panera Bread",dist:"0.8 km"},{brand:"Subway",dist:"1.2 km"},{brand:"Chick-fil-A",dist:"2.1 km"}],
      "i2":[{brand:"Chipotle",dist:"0.5 km"},{brand:"Panera Bread",dist:"1.5 km"},{brand:"Subway",dist:"2.0 km"}],
      "i3":[{brand:"McDonald's",dist:"0.6 km"},{brand:"Wendy's",dist:"1.1 km"},{brand:"Subway",dist:"1.8 km"}],
      "i4":[{brand:"Chick-fil-A",dist:"0.9 km"},{brand:"Chipotle",dist:"1.4 km"},{brand:"Subway",dist:"2.2 km"}],
      "i5":[{brand:"Chipotle",dist:"0.7 km"},{brand:"Panera Bread",dist:"1.6 km"},{brand:"McDonald's",dist:"2.5 km"}],
      "i6":[{brand:"McDonald's",dist:"0.4 km"},{brand:"Subway",dist:"1.0 km"},{brand:"Wendy's",dist:"1.9 km"}],
      "i7":[{brand:"Chick-fil-A",dist:"0.3 km"},{brand:"Panera Bread",dist:"1.3 km"},{brand:"McDonald's",dist:"2.0 km"}],
      "i8":[{brand:"Chipotle",dist:"0.6 km"},{brand:"Subway",dist:"1.1 km"},{brand:"Panera Bread",dist:"2.3 km"}],
    };
    const BASKET_DATA=[
      {cat:"Breakfast",raise:1.0,streetRaise:4.0,items:[
        {id:"SDX123",name:"Breakfast Sandwich - Made to Order",price:10.00,lastRaise:0,propRaise:1.0,streetAvg:17.79,streetRaiseItem:4.0,chains:{"Panera Bread":null,"Subway":null,"Chick-fil-A":17.79,"Chipotle":null,"McDonald's":null,"Wendy's":null}},
        {id:"SDX124",name:"Breakfast Sandwich - Bagel or Croissant",price:3.00,lastRaise:0,propRaise:1.0,streetAvg:6.89,streetRaiseItem:3.0,chains:{"Panera Bread":6.89,"Subway":null,"Chick-fil-A":null,"Chipotle":null,"McDonald's":null,"Wendy's":null}},
        {id:"SDX125",name:"Breakfast Sandwich - Muffin or Roll",price:4.00,lastRaise:0,propRaise:2.0,streetAvg:7.44,streetRaiseItem:5.0,chains:{"Panera Bread":6.89,"Subway":null,"Chick-fil-A":null,"Chipotle":null,"McDonald's":7.99,"Wendy's":null}},
        {id:"SDX126",name:"Breakfast Taco",price:8.00,lastRaise:0,propRaise:1.0,streetAvg:null,streetRaiseItem:3.0,chains:{"Panera Bread":null,"Subway":null,"Chick-fil-A":null,"Chipotle":null,"McDonald's":null,"Wendy's":null}},
        {id:"SDX127",name:"Bacon (2 slices)",price:1.00,lastRaise:0,propRaise:0.0,streetAvg:5.29,streetRaiseItem:4.0,chains:{"Panera Bread":null,"Subway":null,"Chick-fil-A":5.29,"Chipotle":null,"McDonald's":null,"Wendy's":null}},
        {id:"SDX129",name:"2 Eggs",price:2.00,lastRaise:0,propRaise:0.0,streetAvg:2.29,streetRaiseItem:4.0,chains:{"Panera Bread":null,"Subway":null,"Chick-fil-A":null,"Chipotle":null,"McDonald's":null,"Wendy's":2.29}},
        {id:"SDX131",name:"Build your Own Omelet",price:3.00,lastRaise:0,propRaise:0.0,streetAvg:14.54,streetRaiseItem:4.0,chains:{"Panera Bread":null,"Subway":18.49,"Chick-fil-A":null,"Chipotle":null,"McDonald's":null,"Wendy's":10.59}},
        {id:"SDX132",name:"Western Omelet",price:4.00,lastRaise:0,propRaise:0.0,streetAvg:16.34,streetRaiseItem:4.0,chains:{"Panera Bread":null,"Subway":16.69,"Chick-fil-A":null,"Chipotle":null,"McDonald's":null,"Wendy's":15.99}},
        {id:"SDX133",name:"Hash Brown or Home Fries",price:5.00,lastRaise:0,propRaise:0.0,streetAvg:4.44,streetRaiseItem:4.0,chains:{"Panera Bread":null,"Subway":4.79,"Chick-fil-A":null,"Chipotle":null,"McDonald's":null,"Wendy's":4.09}},
        {id:"SDX134",name:"Oatmeal or Hot Cereal",price:4.00,lastRaise:0,propRaise:0.0,streetAvg:6.29,streetRaiseItem:4.0,chains:{"Panera Bread":6.29,"Subway":null,"Chick-fil-A":null,"Chipotle":null,"McDonald's":null,"Wendy's":null}},
      ]},
      {cat:"Lunch",raise:2.0,streetRaise:2.0,items:[
        {id:"SDX201",name:"Salad with chicken",price:null,lastRaise:0,propRaise:null,streetAvg:11.79,streetRaiseItem:null,chains:{"Panera Bread":12.29,"Subway":11.29,"Chick-fil-A":null,"Chipotle":null,"McDonald's":null,"Wendy's":null}},
        {id:"SDX202",name:"Soup (cup or bowl)",price:null,lastRaise:0,propRaise:null,streetAvg:8.99,streetRaiseItem:null,chains:{"Panera Bread":8.99,"Subway":null,"Chick-fil-A":null,"Chipotle":null,"McDonald's":null,"Wendy's":null}},
        {id:"SDX203",name:"French Fries - Small",price:null,lastRaise:0,propRaise:null,streetAvg:4.64,streetRaiseItem:null,chains:{"Panera Bread":null,"Subway":null,"Chick-fil-A":null,"Chipotle":null,"McDonald's":null,"Wendy's":null}},
        {id:"SDX204",name:"Chicken Tenders (3 piece)",price:null,lastRaise:0,propRaise:null,streetAvg:null,streetRaiseItem:null,chains:{"Panera Bread":null,"Subway":null,"Chick-fil-A":null,"Chipotle":null,"McDonald's":null,"Wendy's":null}},
        {id:"SDX205",name:"Chicken Tender Basket with Fries",price:null,lastRaise:0,propRaise:null,streetAvg:9.99,streetRaiseItem:null,chains:{"Panera Bread":null,"Subway":null,"Chick-fil-A":null,"Chipotle":null,"McDonald's":null,"Wendy's":null}},
        {id:"SDX206",name:"Sub or Hoagie or Deli Sandwich",price:null,lastRaise:0,propRaise:null,streetAvg:11.12,streetRaiseItem:null,chains:{"Panera Bread":10.49,"Subway":null,"Chick-fil-A":null,"Chipotle":null,"McDonald's":null,"Wendy's":null}},
      ]},
      {cat:"Drinks",raise:4.0,streetRaise:4.0,items:[
        {id:"SDX301",name:"Coffee",price:null,lastRaise:0,propRaise:null,streetAvg:3.59,streetRaiseItem:null,chains:{"Panera Bread":2.99,"Subway":4.19,"Chick-fil-A":null,"Chipotle":null,"McDonald's":null,"Wendy's":null}},
        {id:"SDX302",name:"Bottled Soda 20 oz",price:null,lastRaise:0,propRaise:null,streetAvg:3.08,streetRaiseItem:null,chains:{"Panera Bread":2.19,"Subway":null,"Chick-fil-A":null,"Chipotle":null,"McDonald's":null,"Wendy's":null}},
        {id:"SDX303",name:"Bottled Water 1 Liter",price:null,lastRaise:0,propRaise:null,streetAvg:2.29,streetRaiseItem:null,chains:{"Panera Bread":null,"Subway":2.29,"Chick-fil-A":null,"Chipotle":null,"McDonald's":null,"Wendy's":null}},
        {id:"SDX304",name:"Water 20 oz or bottled water",price:null,lastRaise:0,propRaise:null,streetAvg:2.92,streetRaiseItem:null,chains:{"Panera Bread":2.89,"Subway":null,"Chick-fil-A":null,"Chipotle":null,"McDonald's":null,"Wendy's":null}},
        {id:"SDX305",name:"Fountain Drink Large",price:null,lastRaise:0,propRaise:null,streetAvg:3.56,streetRaiseItem:null,chains:{"Panera Bread":null,"Subway":null,"Chick-fil-A":null,"Chipotle":null,"McDonald's":null,"Wendy's":null}},
        {id:"SDX306",name:"Fountain Drink Medium",price:null,lastRaise:0,propRaise:null,streetAvg:3.09,streetRaiseItem:null,chains:{"Panera Bread":3.39,"Subway":null,"Chick-fil-A":null,"Chipotle":null,"McDonald's":null,"Wendy's":null}},
        {id:"SDX307",name:"Monster Energy Drink",price:null,lastRaise:0,propRaise:null,streetAvg:null,streetRaiseItem:null,chains:{"Panera Bread":null,"Subway":null,"Chick-fil-A":null,"Chipotle":null,"McDonald's":null,"Wendy's":null}},
      ]},
      {cat:"Snacks",raise:1.0,streetRaise:4.0,items:[
        {id:"SDX401",name:"Chips",price:null,lastRaise:0,propRaise:null,streetAvg:1.69,streetRaiseItem:null,chains:{"Panera Bread":1.39,"Subway":null,"Chick-fil-A":null,"Chipotle":null,"McDonald's":null,"Wendy's":null}},
        {id:"SDX402",name:"Fruit and Yogurt Parfait",price:null,lastRaise:0,propRaise:null,streetAvg:5.99,streetRaiseItem:null,chains:{"Panera Bread":5.99,"Subway":null,"Chick-fil-A":null,"Chipotle":null,"McDonald's":null,"Wendy's":null}},
        {id:"SDX403",name:"Cookie (small)",price:null,lastRaise:0,propRaise:null,streetAvg:null,streetRaiseItem:null,chains:{"Panera Bread":null,"Subway":null,"Chick-fil-A":null,"Chipotle":null,"McDonald's":null,"Wendy's":null}},
        {id:"SDX404",name:"Cookie (large)",price:null,lastRaise:0,propRaise:null,streetAvg:2.57,streetRaiseItem:null,chains:{"Panera Bread":3.19,"Subway":null,"Chick-fil-A":null,"Chipotle":null,"McDonald's":null,"Wendy's":null}},
      ]},
    ];
    const selLoc=selBench?INTERNAL.find(r=>r.id===selBench):null;
    const nearbyChains=selBench?(NEARBY_CHAINS[selBench]||[]):[];
    const chainNames=nearbyChains.map(c=>c.brand);
    const totalRaise=1.5;const totalStreetRaise=3.5;

    const downloadExcel=()=>{
      let csv="Category,ID,Menu Item,Price,Last Year Raise,Proposed Raise,Street Avg,Street Raise";
      chainNames.forEach(c=>{csv+=","+c;});csv+="\n";
      BASKET_DATA.forEach(cat=>{
        csv+=cat.cat+",,,,"+cat.raise+"%,,"+cat.streetRaise+"%";chainNames.forEach(()=>{csv+=",";});csv+="\n";
        cat.items.forEach(it=>{
          csv+=cat.cat+","+it.id+",\""+it.name+"\","+(it.price!=null?"$"+it.price.toFixed(2):"")+","+(it.lastRaise||"0%")+","+(it.propRaise!=null?it.propRaise+"%":"")+","+(it.streetAvg!=null?"$"+it.streetAvg.toFixed(2):"")+","+(it.streetRaiseItem!=null?it.streetRaiseItem+"%":"");
          chainNames.forEach(c=>{const v=it.chains[c];csv+=","+(v!=null?"$"+v.toFixed(2):"N/A");});csv+="\n";
        });
      });
      const blob=new Blob([csv],{type:"text/csv"});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="local_market_basket_"+((selLoc?.name||"export").replace(/\s+/g,"_"))+".csv";a.click();URL.revokeObjectURL(url);
    };

    const thL={padding:"4px 6px",fontSize:8,fontWeight:700,textTransform:"uppercase",letterSpacing:0.3,whiteSpace:"nowrap",borderBottom:"2px solid #345"};
    const tdL={padding:"3px 6px",fontSize:10,borderBottom:"1px solid "+C.borderLight};
    const hdrBg="#1b3a4b";const hdrBg2="#2a5a6b";const hdrClr="#fff";const catBg="#e8efc0";const totalBg="#c5d8a4";

    return(<div style={{fontFamily:font,background:C.bg,color:C.text,height:"100vh",display:"flex",flexDirection:"column",overflow:"hidden"}}>
      <div style={{background:C.topBar,padding:"10px 20px",flexShrink:0,display:"flex",alignItems:"center",gap:12}}>
        <button onClick={()=>setPage("home")} style={{background:"none",border:"none",color:C.accent,cursor:"pointer",fontSize:13,fontWeight:600}}>{"← Back"}</button>
        <span style={{color:"#fff",fontSize:17,fontWeight:700}}>Local Market Basket</span>
      </div>
      <div style={{display:"flex",flex:1,minHeight:0}}>
        {/* Filters */}
        <div style={{width:195,flexShrink:0,borderRight:"1px solid "+C.border,background:C.filterBg,padding:"10px 10px",display:"flex",flexDirection:"column",gap:8,overflowY:"auto"}}>
          <div style={{fontSize:11,fontWeight:700,color:C.text}}>Filters</div>
          <Sel label="Segment" value={segment} onChange={setSegment} options={SEGMENTS}/>
          <Sel label="Profit Center" value={profitCenter} onChange={v=>{setProfitCenter(v);const r=INTERNAL.find(x=>x.name===v);if(r)setSelBench(r.id);}} options={pcOpts}/>
          <Sel label="External Brand" value={brand} onChange={setBrand} options={BRANDS}/>
          <Sel label="Category" value={category} onChange={setCategory} options={CATEGORIES}/>
          <FiscalDropdown selected={fiscalSel} setSelected={setFiscalSel}/>
          <div>
            <div style={{fontSize:9,fontWeight:700,color:C.textDim,textTransform:"uppercase",letterSpacing:0.8,marginBottom:3}}>Search Product</div>
            <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="e.g. Burger..." style={{width:"100%",padding:"5px 7px",borderRadius:4,border:"1px solid "+C.filterBorder,background:"#fff",color:C.text,fontSize:11,boxSizing:"border-box",outline:"none"}}/>
          </div>
          <label style={{display:"flex",alignItems:"center",gap:6,fontSize:11,cursor:"pointer",marginTop:2}}>
            <input type="checkbox" checked={matchesOnly} onChange={e=>setMatchesOnly(e.target.checked)} style={{width:13,height:13}}/>
            <span>Matches only</span>
            <InfoTooltip text="Filters out external restaurants where no items are matched to our internal items."/>
          </label>
        </div>
        {/* Main */}
        <div style={{flex:1,display:"flex",flexDirection:"column",overflow:"hidden"}}>
          {!selBench?(<div style={{flex:1,display:"flex",alignItems:"center",justifyContent:"center",color:C.textDim,padding:40}}>
            <div style={{textAlign:"center"}}>
              <div style={{fontSize:15,fontWeight:600,marginBottom:8}}>Select a Profit Center</div>
              <div style={{fontSize:12,marginBottom:16}}>Use the Profit Center filter on the left to select a location.</div>
              <div style={{display:"flex",flexWrap:"wrap",gap:8,justifyContent:"center"}}>{INTERNAL.map(r=><button key={r.id} onClick={()=>{setSelBench(r.id);setProfitCenter(r.name);}} style={{padding:"8px 14px",borderRadius:6,border:"1px solid "+C.border,background:"#fff",color:C.text,cursor:"pointer",fontSize:12}}>{r.name}</button>)}</div>
            </div>
          </div>):(<div style={{flex:1,display:"flex",flexDirection:"column",overflow:"hidden"}}>
            {/* Header bar */}
            <div style={{padding:"10px 16px",borderBottom:"1px solid "+C.border,display:"flex",alignItems:"center",justifyContent:"space-between",background:"#fafafc",flexShrink:0}}>
              <div>
                <span style={{fontSize:14,fontWeight:700}}>{selLoc?.name}</span>
                <span style={{fontSize:11,color:C.textDim,marginLeft:10}}>Nearby chains: {nearbyChains.map(c=>c.brand+" ("+c.dist+")").join(" · ")}</span>
              </div>
              <button onClick={downloadExcel} style={{padding:"6px 14px",borderRadius:5,border:"1px solid "+C.success,background:C.success+"12",color:C.success,cursor:"pointer",fontSize:11,fontWeight:700,display:"flex",alignItems:"center",gap:5}}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={C.success} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3"/></svg>
                Export CSV
              </button>
            </div>
            {/* Table */}
            <div style={{flex:1,overflow:"auto"}}>
              <table style={{width:"100%",borderCollapse:"collapse",minWidth:800}}>
                <thead>
                  <tr>
                    <th style={{...thL,background:hdrBg,color:hdrClr,position:"sticky",top:0,zIndex:3}} rowSpan={2}>Category</th>
                    <th style={{...thL,background:hdrBg,color:hdrClr,position:"sticky",top:0,zIndex:3}} rowSpan={2}>ID</th>
                    <th style={{...thL,background:hdrBg,color:hdrClr,position:"sticky",top:0,zIndex:3,minWidth:180}} rowSpan={2}>Menu Item</th>
                    <th style={{...thL,background:hdrBg2,color:hdrClr,textAlign:"center",position:"sticky",top:0,zIndex:2}} colSpan={3}>Your Location</th>
                    <th style={{...thL,background:"#8fbc5a",color:"#fff",textAlign:"center",position:"sticky",top:0,zIndex:2}} colSpan={2}>Street Comparison</th>
                    {chainNames.map((cn,ci)=><th key={cn} style={{...thL,background:"#4a8fb5",color:"#fff",textAlign:"center",position:"sticky",top:0,zIndex:2}}>{cn+" ("+nearbyChains[ci].dist+")"}</th>)}
                  </tr>
                  <tr>
                    <th style={{...thL,background:hdrBg2,color:hdrClr,textAlign:"right",position:"sticky",top:22,zIndex:2}}>Price</th>
                    <th style={{...thL,background:hdrBg2,color:hdrClr,textAlign:"right",position:"sticky",top:22,zIndex:2}}>Last Yr Raise</th>
                    <th style={{...thL,background:hdrBg2,color:hdrClr,textAlign:"right",position:"sticky",top:22,zIndex:2}}>Proposed Raise</th>
                    <th style={{...thL,background:"#8fbc5a",color:"#fff",textAlign:"right",position:"sticky",top:22,zIndex:2}}>Current Price</th>
                    <th style={{...thL,background:"#8fbc5a",color:"#fff",textAlign:"right",position:"sticky",top:22,zIndex:2}}>Raise FY26</th>
                    {chainNames.map(cn=><th key={cn+"s"} style={{...thL,background:"#4a8fb5",color:"#fff",textAlign:"right",position:"sticky",top:22,zIndex:2}}>Price</th>)}
                  </tr>
                </thead>
                <tbody>
                  {/* Total row */}
                  <tr style={{background:totalBg}}>
                    <td colSpan={3} style={{...tdL,fontWeight:700,fontSize:11}}>Total</td>
                    <td style={{...tdL,textAlign:"right"}}></td>
                    <td style={{...tdL,textAlign:"right"}}></td>
                    <td style={{...tdL,textAlign:"right",fontWeight:700,background:"#d4e8a0"}}>{totalRaise.toFixed(1)}%</td>
                    <td style={{...tdL,textAlign:"right"}}></td>
                    <td style={{...tdL,textAlign:"right",fontWeight:700,background:"#f5e6a0"}}>{totalStreetRaise.toFixed(1)}%</td>
                    {chainNames.map(cn=><td key={cn} style={{...tdL,textAlign:"right"}}></td>)}
                  </tr>
                  {BASKET_DATA.map(cat=>{
                    const isExp=localExp[cat.cat]!==false;
                    const catRows=[];
                    catRows.push(
                      <tr key={"lc_"+cat.cat} onClick={()=>setLocalExp(p=>({...p,[cat.cat]:!isExp}))} style={{cursor:"pointer",background:catBg}}>
                        <td colSpan={3} style={{...tdL,fontWeight:700,fontSize:11}}><span style={{marginRight:5,fontSize:8}}>{isExp?"▼":"▶"}</span>{cat.cat}</td>
                        <td style={{...tdL,textAlign:"right"}}></td>
                        <td style={{...tdL,textAlign:"right"}}></td>
                        <td style={{...tdL,textAlign:"right",fontWeight:700,background:"#d4e8a0"}}>{cat.raise.toFixed(1)}%</td>
                        <td style={{...tdL,textAlign:"right"}}></td>
                        <td style={{...tdL,textAlign:"right",fontWeight:700,background:"#f5e6a0"}}>{cat.streetRaise.toFixed(1)}%</td>
                        {chainNames.map(cn=><td key={cn} style={{...tdL,textAlign:"right"}}></td>)}
                      </tr>
                    );
                    if(isExp) cat.items.forEach((it,ii)=>{
                      catRows.push(
                        <tr key={"li_"+cat.cat+ii} style={{background:ii%2===0?"#fff":"#f8f8fb"}}>
                          <td style={{...tdL,color:C.textDim}}>{cat.cat}</td>
                          <td style={{...tdL,color:C.textDim,fontSize:9}}>{it.id}</td>
                          <td style={{...tdL,fontWeight:500}}>{it.name}</td>
                          <td style={{...tdL,textAlign:"right",fontWeight:600}}>{it.price!=null?"$"+it.price.toFixed(2):""}</td>
                          <td style={{...tdL,textAlign:"right",color:C.textDim}}>{it.lastRaise!=null?it.lastRaise.toFixed(1)+"%":""}</td>
                          <td style={{...tdL,textAlign:"right",background:"#eef5dd"}}>{it.propRaise!=null?it.propRaise.toFixed(1)+"%":""}</td>
                          <td style={{...tdL,textAlign:"right",fontWeight:600}}>{it.streetAvg!=null?"$"+it.streetAvg.toFixed(2):""}</td>
                          <td style={{...tdL,textAlign:"right",background:"#fdf5dd"}}>{it.streetRaiseItem!=null?it.streetRaiseItem.toFixed(1)+"%":""}</td>
                          {chainNames.map(cn=>{const v=it.chains[cn];return <td key={cn} style={{...tdL,textAlign:"right",color:v!=null?C.text:C.textDim}}>{v!=null?"$"+v.toFixed(2):"N/A"}</td>;})}
                        </tr>
                      );
                    });
                    return catRows;
                  })}
                </tbody>
              </table>
            </div>
            {/* Legend */}
            <div style={{padding:"6px 16px",borderTop:"1px solid "+C.border,background:"#fafafc",fontSize:9,color:C.textDim,flexShrink:0}}>
              <span style={{fontWeight:700}}>Legend:</span> Chain Pickup Menu prices are national averages and may differ at this location.
            </div>
          </div>)}
        </div>
      </div>
    </div>);
  }
  if(page==="brand"){
    // Brand comparison data - mapped items by category
    const BRAND_DATA={
      "Chick-fil-A":{locations:142,matched:118,items:[
        {cat:"Hot Entree",mappings:[
          {intGroup:"Premium Sandwiches",intPrice:9.49,intSales:3200000,extItem:"Chick-fil-A Deluxe",extPrice:9.99,gap:5.3},
          {intGroup:"Premium Sandwiches",intPrice:9.99,intSales:2800000,extItem:"Spicy Deluxe",extPrice:10.29,gap:3.0},
          {intGroup:"Value Sandwiches",intPrice:6.99,intSales:1900000,extItem:"Original Chicken",extPrice:7.29,gap:4.3},
          {intGroup:"Grain Bowls",intPrice:10.49,intSales:2400000,extItem:"Cobb Salad",extPrice:10.99,gap:4.8},
        ]},
        {cat:"Cold Beverage",mappings:[
          {intGroup:"CSD 20oz",intPrice:2.49,intSales:2850000,extItem:"Coca-Cola 20oz",extPrice:2.59,gap:4.0},
          {intGroup:"CSD 12oz",intPrice:1.79,intSales:1680000,extItem:"Coca-Cola Medium",extPrice:1.89,gap:5.6},
          {intGroup:"Juice Bottle",intPrice:2.79,intSales:920000,extItem:"Lemonade Medium",extPrice:2.89,gap:3.6},
          {intGroup:"Water 20oz",intPrice:1.99,intSales:3200000,extItem:"Dasani",extPrice:1.99,gap:0.0},
        ]},
        {cat:"Snacks",mappings:[
          {intGroup:"Chips Regular",intPrice:1.79,intSales:1950000,extItem:"Waffle Fries Small",extPrice:1.89,gap:5.6},
          {intGroup:"Chips Large",intPrice:2.99,intSales:890000,extItem:"Waffle Fries Large",extPrice:3.09,gap:3.3},
        ]},
        {cat:"Dessert",mappings:[
          {intGroup:"Candy Bars",intPrice:1.99,intSales:1620000,extItem:"Chocolate Chunk Cookie",extPrice:2.09,gap:5.0},
          {intGroup:"Protein Bars",intPrice:2.99,intSales:1450000,extItem:"Icedream Cup",extPrice:3.39,gap:13.4},
        ]},
      ]},
      "Subway":{locations:312,matched:245,items:[
        {cat:"Hot Entree",mappings:[
          {intGroup:"Premium Sandwiches",intPrice:9.49,intSales:3200000,extItem:"Turkey Breast Footlong",extPrice:8.49,gap:-10.5},
          {intGroup:"Value Sandwiches",intPrice:6.99,intSales:1900000,extItem:"Ham 6-inch",extPrice:5.99,gap:-14.3},
          {intGroup:"Grain Bowls",intPrice:10.49,intSales:2400000,extItem:"Protein Bowl",extPrice:9.49,gap:-9.5},
        ]},
        {cat:"Cold Beverage",mappings:[
          {intGroup:"CSD 20oz",intPrice:2.49,intSales:2850000,extItem:"Fountain 21oz",extPrice:2.19,gap:-12.1},
          {intGroup:"Water 20oz",intPrice:1.99,intSales:3200000,extItem:"Dasani 20oz",extPrice:1.59,gap:-20.1},
        ]},
        {cat:"Snacks",mappings:[
          {intGroup:"Chips Regular",intPrice:1.79,intSales:1950000,extItem:"Lays 1oz",extPrice:1.39,gap:-22.3},
          {intGroup:"Protein Bars",intPrice:2.99,intSales:1450000,extItem:"Cookie",extPrice:1.59,gap:-46.8},
        ]},
      ]},
      "McDonald's":{locations:458,matched:320,items:[
        {cat:"Hot Entree",mappings:[
          {intGroup:"Premium Sandwiches",intPrice:9.49,intSales:3200000,extItem:"McChicken Deluxe",extPrice:6.99,gap:-26.3},
          {intGroup:"Value Sandwiches",intPrice:6.99,intSales:1900000,extItem:"McChicken",extPrice:4.49,gap:-35.8},
          {intGroup:"Grain Bowls",intPrice:10.49,intSales:2400000,extItem:"McWrap",extPrice:7.99,gap:-23.8},
        ]},
        {cat:"Cold Beverage",mappings:[
          {intGroup:"CSD 20oz",intPrice:2.49,intSales:2850000,extItem:"Medium Drink",extPrice:1.69,gap:-32.1},
          {intGroup:"CSD 12oz",intPrice:1.79,intSales:1680000,extItem:"Small Drink",extPrice:1.29,gap:-27.9},
          {intGroup:"Water 20oz",intPrice:1.99,intSales:3200000,extItem:"Dasani",extPrice:1.29,gap:-35.2},
          {intGroup:"Juice Bottle",intPrice:2.79,intSales:920000,extItem:"Minute Maid OJ",extPrice:1.99,gap:-28.7},
        ]},
        {cat:"Snacks",mappings:[
          {intGroup:"Chips Regular",intPrice:1.79,intSales:1950000,extItem:"Small Fries",extPrice:1.19,gap:-33.5},
        ]},
        {cat:"Dessert",mappings:[
          {intGroup:"Candy Bars",intPrice:1.99,intSales:1620000,extItem:"McFlurry Mini",extPrice:3.49,gap:75.4},
        ]},
      ]},
      "Panera Bread":{locations:98,matched:82,items:[
        {cat:"Hot Entree",mappings:[
          {intGroup:"Premium Sandwiches",intPrice:9.49,intSales:3200000,extItem:"Signature Sandwich",extPrice:11.99,gap:26.3},
          {intGroup:"Grain Bowls",intPrice:10.49,intSales:2400000,extItem:"Mediterranean Bowl",extPrice:12.99,gap:23.8},
        ]},
        {cat:"Cold Beverage",mappings:[
          {intGroup:"CSD 20oz",intPrice:2.49,intSales:2850000,extItem:"Pepsi 20oz",extPrice:2.89,gap:16.1},
          {intGroup:"Juice Bottle",intPrice:2.79,intSales:920000,extItem:"Organic OJ",extPrice:3.49,gap:25.1},
          {intGroup:"Water 1L",intPrice:2.99,intSales:1100000,extItem:"Acqua Panna",extPrice:3.49,gap:16.7},
        ]},
        {cat:"Snacks",mappings:[
          {intGroup:"Chips Regular",intPrice:1.79,intSales:1950000,extItem:"Kettle Chips",extPrice:2.09,gap:16.8},
          {intGroup:"Protein Bars",intPrice:2.99,intSales:1450000,extItem:"Bear Claw",extPrice:3.79,gap:26.8},
        ]},
      ]},
      "Chipotle":{locations:87,matched:65,items:[
        {cat:"Hot Entree",mappings:[
          {intGroup:"Premium Sandwiches",intPrice:9.49,intSales:3200000,extItem:"Chicken Burrito",extPrice:12.99,gap:36.9},
          {intGroup:"Grain Bowls",intPrice:10.49,intSales:2400000,extItem:"Burrito Bowl",extPrice:13.99,gap:33.4},
          {intGroup:"Value Sandwiches",intPrice:6.99,intSales:1900000,extItem:"Quesadilla",extPrice:9.49,gap:35.8},
        ]},
        {cat:"Cold Beverage",mappings:[
          {intGroup:"CSD 20oz",intPrice:2.49,intSales:2850000,extItem:"Fountain Drink",extPrice:3.29,gap:32.1},
          {intGroup:"Juice Bottle",intPrice:2.79,intSales:920000,extItem:"Organic Lemonade",extPrice:3.49,gap:25.1},
        ]},
        {cat:"Snacks",mappings:[
          {intGroup:"Chips Regular",intPrice:1.79,intSales:1950000,extItem:"Chips",extPrice:2.49,gap:39.1},
          {intGroup:"Chips Large",intPrice:2.99,intSales:890000,extItem:"Chips & Guac",extPrice:4.49,gap:50.2},
        ]},
      ]},
      "Wendy's":{locations:265,matched:190,items:[
        {cat:"Hot Entree",mappings:[
          {intGroup:"Premium Sandwiches",intPrice:9.49,intSales:3200000,extItem:"Dave's Single",extPrice:7.49,gap:-21.1},
          {intGroup:"Value Sandwiches",intPrice:6.99,intSales:1900000,extItem:"Jr Bacon Cheeseburger",extPrice:3.49,gap:-50.1},
        ]},
        {cat:"Cold Beverage",mappings:[
          {intGroup:"CSD 20oz",intPrice:2.49,intSales:2850000,extItem:"Medium Drink",extPrice:1.99,gap:-20.1},
          {intGroup:"CSD 12oz",intPrice:1.79,intSales:1680000,extItem:"Small Drink",extPrice:1.39,gap:-22.3},
        ]},
        {cat:"Snacks",mappings:[
          {intGroup:"Chips Regular",intPrice:1.79,intSales:1950000,extItem:"Small Fries",extPrice:1.49,gap:-16.8},
        ]},
        {cat:"Dessert",mappings:[
          {intGroup:"Candy Bars",intPrice:1.99,intSales:1620000,extItem:"Frosty Jr",extPrice:1.49,gap:-25.1},
        ]},
      ]},
    };
    const bd=BRAND_DATA[selBrand]||{locations:0,matched:0,items:[]};
    const allMappings=bd.items.flatMap(c=>c.mappings);
    const totalMatched=allMappings.length;
    const avgGap=allMappings.length?(allMappings.reduce((a,m)=>a+m.gap,0)/allMappings.length):0;
    const CC2=["#e04545","#FFC72C","#008C15","#A81612","#4B7B3F","#3B82F6"];
    const thB={padding:"6px 8px",textAlign:"left",color:C.textDim,fontWeight:700,fontSize:9,textTransform:"uppercase",letterSpacing:0.3,borderBottom:"2px solid "+C.border,whiteSpace:"nowrap"};
    const tdB={padding:"5px 8px",borderBottom:"1px solid "+C.borderLight,fontSize:11};

    return(<div style={{fontFamily:font,background:C.bg,color:C.text,height:"100vh",display:"flex",flexDirection:"column",overflow:"hidden"}}>
      <div style={{background:C.topBar,padding:"10px 20px",flexShrink:0,display:"flex",alignItems:"center",gap:12}}>
        <button onClick={()=>setPage("home")} style={{background:"none",border:"none",color:C.accent,cursor:"pointer",fontSize:13,fontWeight:600}}>{"← Back"}</button>
        <span style={{color:"#fff",fontSize:17,fontWeight:700}}>Compare to a Brand</span>
      </div>
      <div style={{display:"flex",flex:1,minHeight:0}}>
        {/* Same filters as Price Positioning */}
        <div style={{width:195,flexShrink:0,borderRight:"1px solid "+C.border,background:C.filterBg,padding:"10px 10px",display:"flex",flexDirection:"column",gap:8,overflowY:"auto"}}>
          <div style={{fontSize:11,fontWeight:700,color:C.text}}>Filters</div>
          <div>
            <div style={{fontSize:9,fontWeight:700,color:C.textDim,textTransform:"uppercase",letterSpacing:0.8,marginBottom:4}}>Select Brand</div>
            {BRANDS.slice(1).map(b=><button key={b} onClick={()=>setSelBrand(b)} style={{display:"block",width:"100%",padding:"5px 8px",marginBottom:2,borderRadius:4,border:"1px solid "+(selBrand===b?C.external:C.filterBorder),background:selBrand===b?C.external+"15":"#fff",color:selBrand===b?C.external:C.text,cursor:"pointer",fontSize:11,fontWeight:selBrand===b?700:400,textAlign:"left"}}>{b}</button>)}
          </div>
          <Sel label="Segment" value={segment} onChange={setSegment} options={SEGMENTS}/>
          <Sel label="Profit Center" value={profitCenter} onChange={setProfitCenter} options={pcOpts}/>
          <Sel label="Category" value={category} onChange={setCategory} options={CATEGORIES}/>
          <FiscalDropdown selected={fiscalSel} setSelected={setFiscalSel}/>
          <div>
            <div style={{fontSize:9,fontWeight:700,color:C.textDim,textTransform:"uppercase",letterSpacing:0.8,marginBottom:3}}>Search Product</div>
            <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="e.g. Burger..." style={{width:"100%",padding:"5px 7px",borderRadius:4,border:"1px solid "+C.filterBorder,background:"#fff",color:C.text,fontSize:11,boxSizing:"border-box",outline:"none"}}/>
          </div>
          <label style={{display:"flex",alignItems:"center",gap:6,fontSize:11,cursor:"pointer",marginTop:2}}>
            <input type="checkbox" checked={matchesOnly} onChange={e=>setMatchesOnly(e.target.checked)} style={{width:13,height:13}}/>
            <span>Matches only</span>
            <InfoTooltip text="Filters out external restaurants where no items are matched to our internal items."/>
          </label>
        </div>
        <div style={{flex:1,display:"flex",flexDirection:"column",overflow:"hidden"}}>
          {/* KPIs + Chart top */}
          <div style={{flex:"0 0 44%",display:"flex",borderBottom:"1px solid "+C.border,minHeight:0}}>
            {/* KPIs left */}
            <div style={{width:180,borderRight:"1px solid "+C.border,padding:10,display:"flex",flexDirection:"column",gap:8,overflowY:"auto"}}>
              <div style={{fontSize:14,fontWeight:700,color:C.external}}>{selBrand}</div>
              <div style={{background:"#fafafc",borderRadius:6,padding:8,border:"1px solid "+C.borderLight}}>
                <div style={{fontSize:22,fontWeight:700,color:C.text}}>{bd.locations}</div>
                <div style={{fontSize:8,color:C.textDim,fontWeight:600,textTransform:"uppercase"}}>Locations with Data</div>
              </div>
              <div style={{background:"#fafafc",borderRadius:6,padding:8,border:"1px solid "+C.borderLight}}>
                <div style={{fontSize:22,fontWeight:700,color:C.accent}}>{bd.matched}</div>
                <div style={{fontSize:8,color:C.textDim,fontWeight:600,textTransform:"uppercase"}}>Matched Locations</div>
              </div>
              <div style={{background:"#fafafc",borderRadius:6,padding:8,border:"1px solid "+C.borderLight}}>
                <div style={{fontSize:18,fontWeight:700,color:avgGap>0?C.danger:C.success}}>{avgGap>0?"+":""}{avgGap.toFixed(1)}%</div>
                <div style={{fontSize:8,color:C.textDim,fontWeight:600,textTransform:"uppercase"}}>Avg Gap ({totalMatched} items)</div>
              </div>
            </div>
            {/* Chart right: price comparison by category */}
            <div style={{flex:1,padding:12,overflow:"hidden",display:"flex",flexDirection:"column"}}>
              <div style={{fontSize:13,fontWeight:700,marginBottom:6}}>Price Comparison — Internal vs {selBrand}</div>
              <svg viewBox="0 0 500 220" style={{width:"100%",flex:1}} preserveAspectRatio="xMidYMid meet">
                {(()=>{
                  const cats=bd.items.map(c=>({cat:c.cat,intAvg:c.mappings.reduce((a,m)=>a+m.intPrice,0)/c.mappings.length,extAvg:c.mappings.reduce((a,m)=>a+m.extPrice,0)/c.mappings.length,intMin:Math.min(...c.mappings.map(m=>m.intPrice)),intMax:Math.max(...c.mappings.map(m=>m.intPrice)),extMin:Math.min(...c.mappings.map(m=>m.extPrice)),extMax:Math.max(...c.mappings.map(m=>m.extPrice))}));
                  if(!cats.length)return null;
                  const allV=cats.flatMap(c=>[c.intMin,c.intMax,c.extMin,c.extMax]);
                  const mx=Math.max(...allV)*1.15;const mn=Math.min(...allV)*0.80;const rng=mx-mn||1;
                  const yOf=v=>18+(mx-v)/rng*170;
                  const grids=[0,1,2,3,4].map(i=>mn+i*(rng/4));
                  return <g>
                    {grids.map((gv,i)=><g key={i}><line x1="55" y1={yOf(gv)} x2="470" y2={yOf(gv)} stroke="#eee" strokeWidth="0.5"/><text x="50" y={yOf(gv)+4} textAnchor="end" fill={C.textDim} fontSize="9" fontFamily={font}>${gv.toFixed(2)}</text></g>)}
                    {cats.map((c,idx)=>{
                      const bw=Math.max(40,380/cats.length);
                      const cx=80+idx*bw;
                      const ix=cx-8;const ex=cx+8;
                      return <g key={c.cat}>
                        {/* Internal range */}
                        <line x1={ix} y1={yOf(c.intMax)} x2={ix} y2={yOf(c.intMin)} stroke={C.internal} strokeWidth="3"/>
                        <line x1={ix-6} y1={yOf(c.intMax)} x2={ix+6} y2={yOf(c.intMax)} stroke={C.internal} strokeWidth="2"/>
                        <line x1={ix-6} y1={yOf(c.intMin)} x2={ix+6} y2={yOf(c.intMin)} stroke={C.internal} strokeWidth="2"/>
                        <circle cx={ix} cy={yOf(c.intAvg)} r="4" fill={C.internal} stroke="#fff" strokeWidth="1"/>
                        {/* External range */}
                        <line x1={ex} y1={yOf(c.extMax)} x2={ex} y2={yOf(c.extMin)} stroke={C.external} strokeWidth="3"/>
                        <line x1={ex-6} y1={yOf(c.extMax)} x2={ex+6} y2={yOf(c.extMax)} stroke={C.external} strokeWidth="2"/>
                        <line x1={ex-6} y1={yOf(c.extMin)} x2={ex+6} y2={yOf(c.extMin)} stroke={C.external} strokeWidth="2"/>
                        <circle cx={ex} cy={yOf(c.extAvg)} r="4" fill={C.external} stroke="#fff" strokeWidth="1"/>
                        <text x={cx} y={205} textAnchor="middle" fill={C.text} fontSize="9" fontWeight="600" fontFamily={font}>{c.cat}</text>
                      </g>;
                    })}
                    {/* Legend */}
                    <circle cx="380" cy="12" r="4" fill={C.internal}/><text x="388" y="15" fill={C.internal} fontSize="9" fontWeight="600" fontFamily={font}>Internal</text>
                    <circle cx="440" cy="12" r="4" fill={C.external}/><text x="448" y="15" fill={C.external} fontSize="9" fontWeight="600" fontFamily={font}>{selBrand}</text>
                  </g>;
                })()}
              </svg>
            </div>
          </div>
          {/* Mapped items table */}
          <div style={{flex:1,overflowY:"auto",padding:12}}>
            <div style={{fontSize:13,fontWeight:700,marginBottom:8}}>Matched Items — Internal Pricing Groups vs {selBrand}</div>
            <div style={{background:"#fff",borderRadius:6,border:"1px solid "+C.border,overflow:"hidden"}}>
              <table style={{width:"100%",borderCollapse:"collapse"}}>
                <thead><tr style={{background:"#fafafc"}}>
                  <th style={thB}>Internal Pricing Group</th>
                  <th style={{...thB,textAlign:"right",color:C.accent}}>Our Price</th>
                  <th style={{...thB,textAlign:"right"}}>Sales</th>
                  <th style={{...thB,borderLeft:"2px solid "+C.border,color:C.external}}>{selBrand} Item</th>
                  <th style={{...thB,textAlign:"right",color:C.external}}>{selBrand} Price</th>
                  <th style={{...thB,textAlign:"right"}}>Gap</th>
                </tr></thead>
                <tbody>
                  {bd.items.map(catGroup=>{
                    const catMappings=catGroup.mappings;
                    const catAvgGap=catMappings.reduce((a,m)=>a+m.gap,0)/catMappings.length;
                    const catSales=catMappings.reduce((a,m)=>a+m.intSales,0);
                    const isExp=brandExp[catGroup.cat]!==false;
                    const rows2=[];
                    rows2.push(
                      <tr key={"bc_"+catGroup.cat} onClick={()=>setBrandExp(p=>({...p,[catGroup.cat]:!isExp}))} style={{cursor:"pointer",background:"#f0eef8"}}>
                        <td style={{...tdB,fontWeight:700,fontSize:11,color:C.accent}}><span style={{marginRight:5,fontSize:8,color:C.textDim}}>{isExp?"▼":"▶"}</span>{catGroup.cat} <span style={{color:C.textDim,fontWeight:400,fontSize:10}}>({catMappings.length})</span></td>
                        <td style={{...tdB,textAlign:"right",fontWeight:600}}>—</td>
                        <td style={{...tdB,textAlign:"right",fontWeight:600}}>${(catSales/1e6).toFixed(1)}M</td>
                        <td style={{...tdB,borderLeft:"2px solid "+C.border}}>—</td>
                        <td style={{...tdB,textAlign:"right"}}>—</td>
                        <td style={{...tdB,textAlign:"right",fontWeight:700,color:catAvgGap>0?C.danger:C.success}}>{catAvgGap>0?"+":""}{catAvgGap.toFixed(1)}%</td>
                      </tr>
                    );
                    if(isExp) catMappings.forEach((m,mi)=>{
                      rows2.push(
                        <tr key={"bm_"+catGroup.cat+mi}>
                          <td style={{...tdB,paddingLeft:24,fontWeight:500}}>{m.intGroup}</td>
                          <td style={{...tdB,textAlign:"right",fontWeight:600}}>${m.intPrice.toFixed(2)}</td>
                          <td style={{...tdB,textAlign:"right",color:C.textDim}}>${(m.intSales/1e6).toFixed(2)}M</td>
                          <td style={{...tdB,borderLeft:"2px solid "+C.border,color:C.external,fontWeight:500}}>{m.extItem}</td>
                          <td style={{...tdB,textAlign:"right",fontWeight:600}}>${m.extPrice.toFixed(2)}</td>
                          <td style={{...tdB,textAlign:"right",fontWeight:600,color:m.gap>0?C.danger:C.success}}>{m.gap>0?"+":""}{m.gap.toFixed(1)}%</td>
                        </tr>
                      );
                    });
                    return rows2;
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>);
  }
  if(page==="item"){
    const CPG_BRANDS=["Chick-fil-A","Subway","McDonald's","Panera Bread","Chipotle","Wendy's"];
    const toggleCpgBrand=b=>setCpgBrands(p=>p.includes(b)?p.filter(x=>x!==b):[...p,b]);
    const FISCAL_OPTS=["FY2026 Q1","FY2026 Q2","FY2025 Q4","FY2025 Q3","FY2025 Q2","FY2025 Q1"];
    const cpgFiscalArr=Array.isArray(cpgFiscal)?cpgFiscal:[cpgFiscal];
    const TIER_OPTS=["All","Metro Premium","Metro High","Metro Mid","Metro Low","Rural Premium","Rural High","Rural Mid","Rural Low"];
    const MultiDrop=({label,sel,options,toggle:tgl})=>{
      const [op,setOp]=useState(false);const rf=useRef(null);
      useEffect(()=>{const h=e=>{if(rf.current&&!rf.current.contains(e.target))setOp(false);};document.addEventListener("mousedown",h);return()=>document.removeEventListener("mousedown",h);},[]);
      const lb=sel.length===0?"None":sel.length===options.length?"All ("+options.length+")":sel.length+" selected";
      return(<div ref={rf} style={{position:"relative"}}><div style={{fontSize:9,fontWeight:700,color:C.textDim,textTransform:"uppercase",letterSpacing:0.8,marginBottom:3}}>{label}</div>
        <button onClick={()=>setOp(!op)} style={{width:"100%",padding:"5px 6px",borderRadius:4,border:"1px solid "+C.filterBorder,background:"#fff",color:C.text,fontSize:11,cursor:"pointer",textAlign:"left",display:"flex",justifyContent:"space-between"}}><span>{lb}</span><span style={{fontSize:8,color:C.textDim}}>{op?"▲":"▼"}</span></button>
        {op&&<div style={{position:"absolute",top:"100%",left:0,right:0,zIndex:100,background:"#fff",border:"1px solid "+C.filterBorder,borderRadius:4,maxHeight:180,overflowY:"auto",boxShadow:"0 4px 12px rgba(0,0,0,0.1)",marginTop:2}}>
          {options.map(o=><label key={o} style={{display:"flex",alignItems:"center",gap:5,padding:"4px 8px",cursor:"pointer",fontSize:10,borderBottom:"1px solid "+C.borderLight}}>
            <input type="checkbox" checked={sel.includes(o)} onChange={()=>tgl(o)} style={{width:11,height:11}}/>{o}
          </label>)}
        </div>}
      </div>);
    };
    // All brands have $1+ range within each pricing group
    const HIER=[
      {cat:"Beverages",subs:[{sub:"CSD",pgs:[
        {pg:"CSD 20oz",items:[
          {stibo:"Coca-Cola 20oz",sales:2850000,qty:890000,optPrice:2.49,pctEvo:3.2,brands:{"Subway":2.59,"McDonald's":1.89,"Chipotle":3.49,"Chick-fil-A":2.89,"Panera Bread":3.19,"Wendy's":2.29}},
          {stibo:"Pepsi 20oz",sales:2120000,qty:720000,optPrice:2.39,pctEvo:2.8,brands:{"Subway":1.79,"McDonald's":1.49,"Chipotle":3.19,"Chick-fil-A":1.99,"Panera Bread":2.29,"Wendy's":1.49}},
          {stibo:"Sprite 20oz",sales:1450000,qty:510000,optPrice:2.39,pctEvo:3.5,brands:{"Subway":2.29,"McDonald's":2.49,"Chipotle":1.49,"Chick-fil-A":2.69,"Panera Bread":2.89,"Wendy's":2.59}},
          {stibo:"Dr Pepper 20oz",sales:980000,qty:340000,optPrice:2.49,pctEvo:2.1,brands:{"Subway":1.59,"McDonald's":1.29,"Chipotle":3.59,"Chick-fil-A":1.79,"Panera Bread":1.99,"Wendy's":1.39}},
        ]},
        {pg:"CSD 12oz",items:[
          {stibo:"Coca-Cola 12oz",sales:1680000,qty:1050000,optPrice:1.79,pctEvo:4.1,brands:{"Subway":1.89,"McDonald's":1.29,"Chipotle":2.49,"Chick-fil-A":2.09,"Panera Bread":2.29,"Wendy's":1.69}},
          {stibo:"Diet Coke 12oz",sales:1240000,qty:780000,optPrice:1.79,pctEvo:3.8,brands:{"Subway":0.99,"McDonald's":0.79,"Chipotle":1.39,"Chick-fil-A":1.09,"Panera Bread":1.19,"Wendy's":0.69}},
        ]},
      ]},{sub:"Water",pgs:[
        {pg:"Water 20oz",items:[
          {stibo:"Dasani 20oz",sales:3200000,qty:1600000,optPrice:1.99,pctEvo:5.2,brands:{"Subway":1.89,"McDonald's":1.49,"Chipotle":2.89,"Chick-fil-A":2.29,"Panera Bread":2.59,"Wendy's":1.79}},
          {stibo:"Aquafina 20oz",sales:1850000,qty:920000,optPrice:1.89,pctEvo:4.8,brands:{"Subway":0.99,"McDonald's":0.79,"Chipotle":1.79,"Chick-fil-A":1.19,"Panera Bread":1.49,"Wendy's":0.89}},
        ]},
        {pg:"Water 1L",items:[{stibo:"Dasani 1L",sales:1100000,qty:440000,optPrice:2.99,pctEvo:3.0,brands:{"Subway":2.49,"McDonald's":2.19,"Chipotle":3.89,"Chick-fil-A":3.09,"Panera Bread":3.49,"Wendy's":2.39}}]},
      ]},{sub:"Juice",pgs:[
        {pg:"Juice Bottle",items:[
          {stibo:"Minute Maid OJ 12oz",sales:920000,qty:380000,optPrice:2.79,pctEvo:6.1,brands:{"Subway":2.69,"McDonald's":2.19,"Chipotle":3.79,"Chick-fil-A":3.19,"Panera Bread":3.79,"Wendy's":2.49}},
          {stibo:"Apple Juice 12oz",sales:680000,qty:290000,optPrice:2.69,pctEvo:5.5,brands:{"Subway":1.69,"McDonald's":1.39,"Chipotle":2.69,"Chick-fil-A":2.09,"Panera Bread":2.59,"Wendy's":1.49}},
        ]},
      ]}]},
      {cat:"Snacks",subs:[{sub:"Chips",pgs:[
        {pg:"Chips Regular",items:[
          {stibo:"Lays Classic 1oz",sales:1950000,qty:1300000,optPrice:1.79,pctEvo:8.2,brands:{"Subway":1.79,"McDonald's":1.39,"Chipotle":2.69,"Chick-fil-A":2.19,"Panera Bread":2.39,"Wendy's":1.79}},
          {stibo:"Doritos Nacho 1oz",sales:1780000,qty:1180000,optPrice:1.79,pctEvo:7.5,brands:{"Subway":0.99,"McDonald's":0.79,"Chipotle":1.59,"Chick-fil-A":1.19,"Panera Bread":1.29,"Wendy's":0.89}},
          {stibo:"Cheetos 1oz",sales:1120000,qty:740000,optPrice:1.79,pctEvo:7.0,brands:{"Subway":1.39,"McDonald's":1.09,"Chipotle":2.29,"Chick-fil-A":1.69,"Panera Bread":1.89,"Wendy's":1.29}},
        ]},
        {pg:"Chips Large",items:[{stibo:"Lays 2.5oz",sales:890000,qty:420000,optPrice:2.99,pctEvo:5.5,brands:{"Subway":2.49,"McDonald's":2.19,"Chipotle":3.89,"Chick-fil-A":3.09,"Panera Bread":3.49,"Wendy's":2.29}}]},
      ]},{sub:"Bars",pgs:[
        {pg:"Protein Bars",items:[
          {stibo:"Kind Bar Almond",sales:1450000,qty:580000,optPrice:2.99,pctEvo:4.2,brands:{"Subway":2.89,"McDonald's":2.49,"Chipotle":3.99,"Chick-fil-A":3.39,"Panera Bread":4.09,"Wendy's":2.69}},
          {stibo:"Clif Bar Choc",sales:1080000,qty:430000,optPrice:2.99,pctEvo:3.8,brands:{"Subway":1.89,"McDonald's":1.59,"Chipotle":2.89,"Chick-fil-A":2.29,"Panera Bread":2.99,"Wendy's":1.69}},
        ]},
        {pg:"Candy Bars",items:[
          {stibo:"Snickers Regular",sales:1620000,qty:1080000,optPrice:1.99,pctEvo:9.2,brands:{"Subway":1.99,"McDonald's":1.59,"Chipotle":2.89,"Chick-fil-A":2.39,"Panera Bread":2.59,"Wendy's":1.79}},
          {stibo:"M&Ms Peanut",sales:1350000,qty:900000,optPrice:1.99,pctEvo:8.8,brands:{"Subway":1.09,"McDonald's":0.89,"Chipotle":1.79,"Chick-fil-A":1.29,"Panera Bread":1.49,"Wendy's":0.79}},
        ]},
      ]}]},
      {cat:"Hot Food",subs:[{sub:"Sandwiches",pgs:[
        {pg:"Premium Sandwiches",items:[
          {stibo:"Grilled Chicken Club",sales:3200000,qty:420000,optPrice:9.49,pctEvo:4.5,brands:{"Subway":8.49,"McDonald's":6.99,"Chipotle":13.49,"Chick-fil-A":10.49,"Panera Bread":12.49,"Wendy's":7.99}},
          {stibo:"Turkey Avocado",sales:2800000,qty:370000,optPrice:9.99,pctEvo:3.8,brands:{"Subway":7.49,"McDonald's":5.99,"Chipotle":12.49,"Chick-fil-A":9.29,"Panera Bread":11.29,"Wendy's":6.99}},
        ]},
        {pg:"Value Sandwiches",items:[{stibo:"Ham & Cheese",sales:1900000,qty:380000,optPrice:6.99,pctEvo:5.2,brands:{"Subway":5.99,"McDonald's":4.49,"Chipotle":9.49,"Chick-fil-A":7.29,"Panera Bread":8.99,"Wendy's":5.49}}]},
      ]},{sub:"Bowls",pgs:[
        {pg:"Grain Bowls",items:[
          {stibo:"Chicken Quinoa Bowl",sales:2400000,qty:280000,optPrice:10.49,pctEvo:2.9,brands:{"Subway":9.49,"McDonald's":7.99,"Chipotle":14.49,"Chick-fil-A":11.49,"Panera Bread":13.49,"Wendy's":8.99}},
          {stibo:"Veggie Power Bowl",sales:1600000,qty:190000,optPrice:9.99,pctEvo:3.2,brands:{"Subway":7.99,"McDonald's":6.49,"Chipotle":12.99,"Chick-fil-A":9.99,"Panera Bread":12.29,"Wendy's":7.49}},
        ]},
      ]}]},
    ];
    const getPGI=n=>{for(const c of HIER)for(const s of c.subs)for(const p of s.pgs)if(p.pg===n)return p.items;return[];};
    const allPGs=HIER.flatMap(c=>c.subs.flatMap(s=>s.pgs.map(p=>p.pg)));
    const pgI=cpgSelectedPG?getPGI(cpgSelectedPG):[];
    const pgOpt=pgI.length>0?(pgI.reduce((a,i)=>a+i.optPrice*i.sales,0)/pgI.reduce((a,i)=>a+i.sales,0)):0;
    const bInts=cpgBrands.map(b=>{const ps=pgI.map(i=>i.brands[b]).filter(Boolean);return ps.length?{brand:b,min:Math.min(...ps),max:Math.max(...ps),avg:ps.reduce((a,v)=>a+v,0)/ps.length}:{brand:b,min:0,max:0,avg:0};});
    const brandRaises={"Subway":3.1,"McDonald's":2.4,"Chipotle":5.8,"Chick-fil-A":4.2,"Panera Bread":4.9,"Wendy's":1.8};
    // Fiscal periods to timeline mapping
    const FP_MAP={"FY2025 Q1":{l:"Q1 25",i:0},"FY2025 Q2":{l:"Q2 25",i:1},"FY2025 Q3":{l:"Q3 25",i:2},"FY2025 Q4":{l:"Q4 25",i:3},"FY2026 Q1":{l:"Q1 26",i:4},"FY2026 Q2":{l:"Q2 26",i:5}};
    const ALL_TREND=[
      {l:"Q1 25",i:0},{l:"Q2 25",i:1},{l:"Q3 25",i:2},{l:"Q4 25",i:3},{l:"Q1 26",i:4},{l:"Q2 26",i:5}
    ];
    // Filter trend to selected fiscal periods
    const selIndices=cpgFiscalArr.map(f=>FP_MAP[f]?.i).filter(v=>v!=null).sort((a,b)=>a-b);
    const minI=selIndices.length?Math.min(...selIndices):0;
    const maxI=selIndices.length?Math.max(...selIndices):5;
    const visTrend=ALL_TREND.filter(t=>t.i>=minI&&t.i<=maxI);
    const tData=visTrend.map(p=>{
      const b=pgOpt||2.49;
      // Optimal: 1pt/year = only at even indices (Q2=i1, Q4=i3)
      const isOptPt=p.i===1||p.i===3||p.i===5;
      const optVal=+(b-0.10+Math.floor(p.i/2)*0.10).toFixed(2);
      const e={label:p.l,hasOpt:isOptPt,optimal:optVal,idx:p.i};
      cpgBrands.forEach(br=>{const ba=bInts.find(x=>x.brand===br)?.avg||b;
        let v;
        if(br==="McDonald's"){v=p.i<2?ba-0.08:p.i<4?ba-0.08:ba-0.08+0.12;} // flat, flat, then jump
        else if(br==="Wendy's"){v=p.i<4?ba-0.05:ba-0.05+0.09;} // flat most, late jump
        else if(br==="Chipotle"){v=ba-0.15+p.i*0.06;} // steady aggressive
        else if(br==="Panera Bread"){v=p.i<1?ba-0.06:p.i<3?ba-0.06+0.04:ba-0.06+0.04+(p.i-2)*0.03;}
        else if(br==="Chick-fil-A"){v=p.i<2?ba-0.10:ba-0.10+(p.i-1)*0.04;}
        else if(br==="Subway"){v=p.i<3?ba-0.12:ba-0.12+(p.i-2)*0.05;}
        else v=ba-0.10+p.i*0.03;
        e[br]=+v.toFixed(2);
      });return e;
    });
    const avgOR=pgI.length>0?(pgI.reduce((a,i)=>a+i.pctEvo,0)/pgI.length).toFixed(1):"-";
    const perBR=cpgBrands.map(b=>({brand:b,raise:+(brandRaises[b]||3).toFixed(1)}));
    const avgBR2=perBR.length?(perBR.reduce((a,v)=>a+v.raise,0)/perBR.length).toFixed(1):"-";
    const CATS=["All",...HIER.map(c=>c.cat)];
    const fHier=HIER.filter(c=>cpgCat==="All"||c.cat===cpgCat);
    const th={padding:"5px 7px",textAlign:"left",color:C.textDim,fontWeight:700,fontSize:8,textTransform:"uppercase",letterSpacing:0.3,borderBottom:"2px solid "+C.border,whiteSpace:"nowrap"};
    const td={padding:"4px 7px",borderBottom:"1px solid "+C.borderLight,fontSize:10};
    const CC=["#e04545","#FFC72C","#008C15","#A81612","#4B7B3F","#3B82F6"];
    const bdL={borderLeft:"3px solid "+C.border};
    const sumS=its=>its.reduce((a,i)=>a+i.sales,0);const sumQ=its=>its.reduce((a,i)=>a+i.qty,0);
    const wA=(its,k)=>{const t=sumS(its);return t?its.reduce((a,i)=>a+i[k]*i.sales,0)/t:0;};
    const wAB=(its,b)=>{const v=its.filter(i=>i.brands[b]);const t=v.reduce((a,i)=>a+i.sales,0);return t?v.reduce((a,i)=>a+i.brands[b]*i.sales,0)/t:null;};
    const avgBRa=(its,b)=>{const v=its.filter(i=>i.brands[b]);return v.length?(v.reduce((a,i)=>a+((i.brands[b]/i.optPrice-1)*18+3.5),0)/v.length):null;};
    const allBA=its=>{const vs=cpgBrands.map(b=>avgBRa(its,b)).filter(v=>v!=null);return vs.length?vs.reduce((a,v)=>a+v,0)/vs.length:null;};
    const mkRow=(key,lv,name,items,isSel)=>{
      const evo=wA(items,"pctEvo");const abr=allBA(items);const evoC=abr!=null&&evo<abr?C.danger:C.success;
      const bg=lv===0?"#f0eef8":lv===1?"#fafafc":isSel?C.accent+"08":"#fff";
      const pl=[0,20,36,52][lv]||0;const fw=lv<2?600:lv===2?600:400;const fs=lv===0?11:10;
      const clr=lv===0?C.accent:isSel?C.accent:lv===3?C.textDim:C.text;
      return <tr key={key} onClick={lv<3?()=>{if(lv===0)setCpgExpanded(p=>({...p,[name]:!p[name]}));else if(lv===1)setCpgExpSub(p=>({...p,[key]:!p[key]}));else{setCpgExpPG(p=>({...p,[key]:!p[key]}));setCpgSelectedPG(isSel?null:name);}}:undefined} style={{cursor:lv<3?"pointer":"default",background:bg}}>
        <td style={{...td,paddingLeft:pl,fontWeight:fw,fontSize:fs,color:clr,position:"sticky",left:0,background:bg,zIndex:1}}>
          {lv<3&&<span style={{marginRight:5,fontSize:8,color:C.textDim}}>{(lv===0?cpgExpanded[name]:lv===1?cpgExpSub[key]:cpgExpPG[key])?"▼":"▶"}</span>}{name}
        </td>
        <td style={{...td,textAlign:"right",fontWeight:lv<2?700:400,fontSize:fs}}>${(sumS(items)/1e6).toFixed(lv===3?2:1)}M</td>
        <td style={{...td,textAlign:"right",fontSize:fs}}>{(sumQ(items)/1e3).toFixed(0)}k</td>
        <td style={{...td,textAlign:"right",fontWeight:lv>1?600:700,fontSize:fs}}>${(lv===3?items[0].optPrice:wA(items,"optPrice")).toFixed(2)}</td>
        <td style={{...td,textAlign:"right",fontSize:fs,color:evoC,fontWeight:600}}>{evo.toFixed(1)}%</td>
        <td style={{...td,textAlign:"right",fontSize:fs,color:C.textDim}}>{abr!=null?abr.toFixed(1)+"%":"—"}</td>
        {cpgBrands.map((b,bi)=>{const avg=lv===3?(items[0]?.brands[b]||null):wAB(items,b);const br=avgBRa(items,b);return[
          <td key={b+"a"} style={{...td,...(bi===0?bdL:{}),textAlign:"right",fontSize:fs,background:CC[bi%6]+"06"}}>{avg?"$"+avg.toFixed(2):"—"}</td>,
          <td key={b+"r"} style={{...td,textAlign:"right",fontSize:fs,color:C.warning,background:CC[bi%6]+"06"}}>{br!=null?br.toFixed(1)+"%":"—"}</td>
        ];})}
      </tr>;
    };
    const rows=[];
    fHier.forEach(cat=>{const ci=cat.subs.flatMap(s=>s.pgs.flatMap(p=>p.items));
      rows.push(mkRow("c_"+cat.cat,0,cat.cat,ci,false));
      if(!cpgExpanded[cat.cat])return;
      cat.subs.forEach(sub=>{const si=sub.pgs.flatMap(p=>p.items);const sk=cat.cat+"_"+sub.sub;
        rows.push(mkRow(sk,1,sub.sub,si,false));
        if(!cpgExpSub[sk])return;
        sub.pgs.forEach(pg=>{const pk=sk+"_"+pg.pg;const isSel=cpgSelectedPG===pg.pg;
          rows.push(mkRow(pk,2,pg.pg,pg.items,isSel));
          if(!cpgExpPG[pk])return;
          pg.items.forEach((it,ii)=>rows.push(mkRow("i_"+pk+ii,3,it.stibo,[it],false)));
        });
      });
    });
    return(<div style={{fontFamily:font,background:C.bg,color:C.text,height:"100vh",display:"flex",flexDirection:"column",overflow:"hidden"}}>
      <div style={{background:C.topBar,padding:"10px 20px",flexShrink:0,display:"flex",alignItems:"center",gap:12}}>
        <button onClick={()=>setPage("home")} style={{background:"none",border:"none",color:C.accent,cursor:"pointer",fontSize:13,fontWeight:600}}>{"← Back"}</button>
        <span style={{color:"#fff",fontSize:17,fontWeight:700}}>Compare Pricing Groups</span>
      </div>
      <div style={{display:"flex",flex:1,minHeight:0}}>
        <div style={{width:190,flexShrink:0,borderRight:"1px solid "+C.border,background:C.filterBg,padding:"10px",display:"flex",flexDirection:"column",gap:7,overflowY:"auto"}}>
          <div style={{fontSize:11,fontWeight:700}}>Filters</div>
          <MultiDrop label="Fiscal Period" sel={cpgFiscalArr} options={FISCAL_OPTS} toggle={f=>{const a=cpgFiscalArr;setCpgFiscal(a.includes(f)?a.filter(x=>x!==f):[...a,f]);}}/>
          <Sel label="Zip Code" value={cpgZip} onChange={setCpgZip} options={["All","02101","10001","60601","77001","90001"]}/>
          <MultiDrop label="External Brands" sel={cpgBrands} options={CPG_BRANDS} toggle={toggleCpgBrand}/>
          <Sel label="Internal Brand" value={cpgIntBrand} onChange={setCpgIntBrand} options={["All","Core Menu","Premium","Value"]}/>
          <Sel label="Pricing Tier" value={cpgTier} onChange={setCpgTier} options={TIER_OPTS}/>
          <Sel label="Category" value={cpgCat} onChange={setCpgCat} options={CATS}/>
        </div>
        <div style={{flex:1,display:"flex",flexDirection:"column",overflow:"hidden"}}>
          <div style={{flex:"0 0 48%",display:"flex",borderBottom:"1px solid "+C.border,minHeight:0}}>
            {/* PRICE RANGE CHART */}
            <div style={{flex:1,borderRight:"1px solid "+C.border,padding:8,overflow:"hidden",display:"flex",flexDirection:"column"}}>
              {!cpgSelectedPG?(<div style={{display:"flex",alignItems:"center",justifyContent:"center",flex:1,color:C.textDim,textAlign:"center",padding:16}}>
                <div><div style={{fontSize:15,fontWeight:600,marginBottom:6}}>Price Range Comparison</div><div style={{fontSize:12}}>Select a pricing group in the table</div>
                  <div style={{marginTop:10,display:"flex",flexWrap:"wrap",gap:5,justifyContent:"center"}}>{allPGs.slice(0,6).map(pg=><button key={pg} onClick={()=>setCpgSelectedPG(pg)} style={{padding:"4px 10px",borderRadius:4,border:"1px solid "+C.border,background:"#fff",color:C.accent,fontSize:10,cursor:"pointer",fontWeight:600}}>{pg}</button>)}</div>
                </div>
              </div>):(<div style={{flex:1,display:"flex",flexDirection:"column"}}>
                <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:2}}>
                  <div style={{display:"flex",alignItems:"baseline",gap:8}}>
                    <span style={{fontSize:11,fontWeight:600,color:C.textDim,textTransform:"uppercase",letterSpacing:0.5}}>Price Range</span>
                    <span style={{fontSize:14,fontWeight:700}}>{cpgSelectedPG}</span>
                  </div>
                  <button onClick={()=>setCpgSelectedPG(null)} style={{fontSize:10,color:C.textDim,background:"none",border:"none",cursor:"pointer"}}>✕</button>
                </div>
                <svg viewBox="0 0 540 300" style={{width:"100%",flex:1}} preserveAspectRatio="xMidYMid meet">
                  {(()=>{const allP=[...bInts.flatMap(b=>[b.min,b.max]),pgOpt].filter(v=>v>0);const mxP=Math.max(...allP)*1.18;const mnP=Math.min(...allP)*0.80;const rng=mxP-mnP||1;const yOf=v=>22+(mxP-v)/rng*235;const grids=[0,1,2,3,4,5].map(i=>mnP+i*(rng/5));
                    return <g>
                      {grids.map((gv,i)=><g key={i}><line x1="62" y1={yOf(gv)} x2="480" y2={yOf(gv)} stroke="#eee" strokeWidth="0.5"/><text x="57" y={yOf(gv)+4} textAnchor="end" fill={C.textDim} fontSize="11" fontFamily={font}>${gv.toFixed(2)}</text></g>)}
                      <line x1="62" y1={yOf(pgOpt)} x2="480" y2={yOf(pgOpt)} stroke={C.accent} strokeWidth="2" strokeDasharray="6,4"/>
                      <text x="65" y={yOf(pgOpt)-8} fill={C.accent} fontSize="12" fontWeight="700" fontFamily={font}>{"Optimal $"+pgOpt.toFixed(2)}</text>
                      {bInts.map((bi,idx)=>{const x=100+idx*(380/(bInts.length||1));const clr=CC[idx%6];
                        return <g key={bi.brand}>
                          <line x1={x} y1={yOf(bi.max)} x2={x} y2={yOf(bi.min)} stroke={clr} strokeWidth="3.5"/>
                          <line x1={x-10} y1={yOf(bi.max)} x2={x+10} y2={yOf(bi.max)} stroke={clr} strokeWidth="2.5"/>
                          <line x1={x-10} y1={yOf(bi.min)} x2={x+10} y2={yOf(bi.min)} stroke={clr} strokeWidth="2.5"/>
                          <circle cx={x} cy={yOf(bi.avg)} r="5.5" fill={clr} stroke="#fff" strokeWidth="1.5"/>
                          <text x={x} y={yOf(bi.avg)-10} textAnchor="middle" fill={clr} fontSize="11" fontWeight="700" fontFamily={font}>${bi.avg.toFixed(2)}</text>
                          <text x={x} y={275} textAnchor="middle" fill={C.text} fontSize="10" fontWeight="600" fontFamily={font}>{bi.brand.length>12?bi.brand.slice(0,12)+"..":bi.brand}</text>
                        </g>;})}
                    </g>;})()}
                </svg>
              </div>)}
            </div>
            {/* TREND CHART */}
            <div style={{flex:1,padding:8,overflow:"hidden",display:"flex",flexDirection:"column"}}>
              {!cpgSelectedPG?(<div style={{display:"flex",alignItems:"center",justifyContent:"center",flex:1,color:C.textDim,textAlign:"center"}}>
                <div><div style={{fontSize:15,fontWeight:600,marginBottom:6}}>Historical Price Evolution</div><div style={{fontSize:12}}>Select a pricing group</div></div>
              </div>):(<div style={{flex:1,display:"flex",flexDirection:"column"}}>
                <div style={{fontSize:14,fontWeight:700,marginBottom:3}}>{cpgSelectedPG} — Trend</div>
                <svg viewBox="0 0 460 155" style={{width:"100%",flex:"1 1 auto",minHeight:0}} preserveAspectRatio="xMidYMid meet">
                  {(()=>{const allV=tData.flatMap(d=>[d.optimal,...cpgBrands.map(b=>d[b]||0)]).filter(v=>v>0);const mx=Math.max(...allV)*1.08;const mn=Math.min(...allV)*0.92;const rng=mx-mn||1;const yOf=v=>15+(mx-v)/rng*108;const cnt=tData.length||1;const xOf=i=>60+i*(365/(cnt-1||1));
                    return <g>
                      {[0,1,2,3].map(i=>{const v=mn+i*(rng/3);return <g key={i}><line x1="55" y1={yOf(v)} x2="435" y2={yOf(v)} stroke="#eee" strokeWidth="0.5"/><text x="52" y={yOf(v)+4} textAnchor="end" fill={C.textDim} fontSize="10" fontFamily={font}>${v.toFixed(2)}</text></g>;})}
                      {(()=>{const dp=tData.map((d,i)=>d.hasOpt?{x:xOf(i),y:yOf(d.optimal)}:null).filter(Boolean);const e=[];for(let j=1;j<dp.length;j++)e.push(<line key={"ol"+j} x1={dp[j-1].x} y1={dp[j-1].y} x2={dp[j].x} y2={dp[j].y} stroke={C.accent} strokeWidth="2.5"/>);dp.forEach((pt,j)=>e.push(<circle key={"od"+j} cx={pt.x} cy={pt.y} r="5" fill={C.accent} stroke="#fff" strokeWidth="1.5"/>));return e;})()}
                      {cpgBrands.map((b,bi)=><g key={b}>
                        {tData.map((d,i)=>i>0&&d[b]?<line key={"bl"+i} x1={xOf(i-1)} y1={yOf(tData[i-1][b]||0)} x2={xOf(i)} y2={yOf(d[b])} stroke={CC[bi%6]} strokeWidth="1.5" strokeDasharray="5,3"/>:null)}
                        {tData.map((d,i)=>d[b]?<circle key={"bd"+i} cx={xOf(i)} cy={yOf(d[b])} r="3.5" fill={CC[bi%6]} stroke="#fff" strokeWidth="1"/>:null)}
                      </g>)}
                      {tData.map((d,i)=><text key={"xl"+i} x={xOf(i)} y={140} textAnchor="middle" fill={C.textDim} fontSize="10" fontWeight="600" fontFamily={font}>{d.label}</text>)}
                    </g>;})()}
                </svg>
                <div style={{display:"flex",gap:8,flexWrap:"wrap",marginTop:2,marginBottom:3}}>
                  <span style={{display:"flex",alignItems:"center",gap:3,fontSize:9}}><span style={{width:14,height:3,background:C.accent,borderRadius:1,display:"inline-block"}}/> Optimal (yearly)</span>
                  {cpgBrands.map((b,i)=><span key={b} style={{display:"flex",alignItems:"center",gap:3,fontSize:9}}><span style={{width:14,height:0,borderTop:"2px dashed "+CC[i%6],display:"inline-block"}}/> {b}</span>)}
                </div>
                <div style={{background:"#fafafc",borderRadius:6,padding:8,border:"1px solid "+C.borderLight,display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
                  <div>
                    <div style={{fontSize:9,fontWeight:700,color:C.textDim,textTransform:"uppercase",marginBottom:3}}>Avg % Price Raise</div>
                    <div style={{display:"flex",gap:16}}>
                      <div><span style={{fontSize:15,fontWeight:700,color:C.accent}}>{avgOR}%</span><div style={{fontSize:8,color:C.textDim}}>Internal Optimal</div></div>
                      <div><span style={{fontSize:15,fontWeight:700,color:C.external}}>{avgBR2}%</span><div style={{fontSize:8,color:C.textDim}}>Avg External Brands</div></div>
                    </div>
                  </div>
                  <div style={{textAlign:"right"}}>
                    <div style={{fontSize:8,fontWeight:600,color:C.textDim,marginBottom:3}}>Per Brand</div>
                    {perBR.map((br,i)=><div key={br.brand} style={{fontSize:9,color:CC[i%6],fontWeight:600,lineHeight:1.5}}>{br.brand}: {br.raise}%</div>)}
                  </div>
                </div>
              </div>)}
            </div>
          </div>
          {/* TABLE */}
          <div style={{flex:1,overflowY:"auto",overflowX:"auto"}}>
            <table style={{width:"100%",borderCollapse:"collapse",minWidth:900}}>
              <thead><tr style={{position:"sticky",top:0,background:"#fff",zIndex:2}}>
                <th style={{...th,minWidth:220,position:"sticky",left:0,background:"#fff",zIndex:3}} rowSpan={2}>Hierarchy</th>
                <th style={{...th,textAlign:"right"}} rowSpan={2}>Gross Sales</th><th style={{...th,textAlign:"right"}} rowSpan={2}>Qty Sold</th>
                <th style={{...th,textAlign:"right",color:C.accent}} rowSpan={2}>Optimal Price</th><th style={{...th,textAlign:"right",color:C.accent}} rowSpan={2}>% Evo</th>
                <th style={{...th,textAlign:"right"}} rowSpan={2}>Avg Raise</th>
                {cpgBrands.map((b,i)=><th key={b} style={{...th,textAlign:"center",...(i===0?bdL:{}),background:CC[i%6]+"10"}} colSpan={2}>{b}</th>)}
              </tr><tr style={{position:"sticky",top:22,background:"#fafafc",zIndex:2}}>
                {cpgBrands.map((b,i)=>[
                  <th key={b+"a"} style={{...th,textAlign:"right",fontSize:7,...(i===0?bdL:{}),background:CC[i%6]+"08"}}>Avg Price</th>,
                  <th key={b+"r"} style={{...th,textAlign:"right",fontSize:7,background:CC[i%6]+"08"}}>% Raise</th>
                ])}
              </tr></thead>
              <tbody>{rows}</tbody>
            </table>
          </div>
        </div>
      </div>
    </div>);
  }
  if(page==="tiers"){
    const tiers=["Metro Premium","Metro High","Metro Mid","Metro Low","Rural Premium","Rural High","Rural Mid","Rural Low"];
    const gaps=[-14.2,-8.5,-11.8,-9.1,-16.3,-7.2,-12.9,-10.5];
    return(<div style={pageWrap}>{backBtn}<h2 style={{fontSize:18,fontWeight:700,margin:"0 0 6px"}}>Review Pricing Tiers</h2>
      <div style={{background:"#fff",borderRadius:6,border:"1px solid "+C.border,overflow:"hidden"}}><table style={{width:"100%",borderCollapse:"collapse",fontSize:12}}><thead><tr><th style={thS2}>Restaurant</th><th style={thS2}>Segment</th><th style={thS2}>Tier</th><th style={thS2}>Coef</th><th style={thS2}>Gap vs Nearby</th></tr></thead><tbody>
        {INTERNAL.map((r,idx)=>{const t=tiers[idx%tiers.length];const co=t.includes("Premium")?1.18:t.includes("High")?1.08:t.includes("Mid")?1.00:0.90;const gap=gaps[idx%gaps.length];return(<tr key={r.id}><td style={{...tdS2,fontWeight:500}}>{r.name}</td><td style={tdS2}><Badge>{r.segment}</Badge></td><td style={tdS2}><Badge color={t.includes("Premium")?C.success:t.includes("High")?C.accent:t.includes("Low")?C.warning:C.textDim}>{t}</Badge></td><td style={{...tdS2,fontWeight:600}}>{"×"+co.toFixed(2)}</td><td style={{...tdS2,fontWeight:600,color:gap<-12?C.danger:gap<-8?C.warning:C.success}}>{gap.toFixed(1)}%</td></tr>);})}</tbody></table></div></div>);
  }
  if(page==="alerts"){
    const ALERT_BRANDS=["Chick-fil-A","Subway","McDonald's","Panera Bread","Chipotle","Wendy's"];
    const thA={padding:"6px 8px",textAlign:"left",color:C.textDim,fontWeight:700,fontSize:8,textTransform:"uppercase",letterSpacing:0.3,borderBottom:"2px solid "+C.border,whiteSpace:"nowrap"};
    const tdA={padding:"5px 8px",borderBottom:"1px solid "+C.borderLight,fontSize:11};
    const CC=["#e04545","#FFC72C","#008C15","#A81612","#4B7B3F","#3B82F6"];
    const bdL2={borderLeft:"3px solid "+C.border};
    const tabs=["Cost Increase Alerts","Competition Price Moves","Market Basket Gaps"];
    // Section 1: pricing groups with margin erosion
    const costAlerts=[
      {pg:"CSD 20oz",cat:"Beverages",marginStart:42.1,marginNow:35.8,sales:7.42,qty:2460,oppLost:185000},
      {pg:"Chips Regular",cat:"Snacks",marginStart:55.2,marginNow:48.1,sales:4.85,qty:3220,oppLost:142000},
      {pg:"Premium Sandwiches",cat:"Hot Food",marginStart:38.5,marginNow:32.9,sales:6.00,qty:790,oppLost:228000},
      {pg:"Protein Bars",cat:"Snacks",marginStart:48.3,marginNow:43.2,sales:2.53,qty:1010,oppLost:89000},
      {pg:"Juice Bottle",cat:"Beverages",marginStart:44.8,marginNow:39.5,sales:1.60,qty:670,oppLost:67000},
      {pg:"Water 20oz",cat:"Beverages",marginStart:52.1,marginNow:47.8,sales:5.05,qty:2520,oppLost:112000},
      {pg:"Candy Bars",cat:"Snacks",marginStart:51.6,marginNow:44.2,sales:2.97,qty:1980,oppLost:156000},
      {pg:"Grain Bowls",cat:"Hot Food",marginStart:36.2,marginNow:31.8,sales:4.00,qty:470,oppLost:134000},
      {pg:"Value Sandwiches",cat:"Hot Food",marginStart:41.5,marginNow:38.1,sales:1.90,qty:380,oppLost:52000},
      {pg:"CSD 12oz",cat:"Beverages",marginStart:49.8,marginNow:45.3,sales:2.92,qty:1830,oppLost:78000},
    ].sort((a,b)=>b.oppLost-a.oppLost);
    // Section 2: items with big competitor price increases
    const compMoves=[
      {item:"Coca-Cola 20oz",cat:"CSD",internal:2.49,ourRaise:3.2,brands:{"Chick-fil-A":{price:2.89,pct:8.2},"Subway":{price:2.59,pct:6.5},"McDonald's":{price:1.89,pct:3.1},"Chipotle":{price:3.49,pct:12.4},"Panera Bread":{price:3.19,pct:9.8},"Wendy's":{price:2.29,pct:4.2}}},
      {item:"Grilled Chicken Club",cat:"Sandwiches",internal:9.49,ourRaise:4.5,brands:{"Chick-fil-A":{price:9.99,pct:7.5},"Subway":{price:8.49,pct:5.8},"McDonald's":{price:6.99,pct:2.4},"Chipotle":{price:13.49,pct:11.2},"Panera Bread":{price:12.49,pct:8.9},"Wendy's":{price:7.99,pct:3.8}}},
      {item:"Lays Classic 1oz",cat:"Chips",internal:1.79,ourRaise:8.2,brands:{"Chick-fil-A":{price:2.19,pct:9.1},"Subway":{price:1.79,pct:7.2},"McDonald's":{price:1.39,pct:2.9},"Chipotle":{price:2.69,pct:14.8},"Panera Bread":{price:2.39,pct:10.5},"Wendy's":{price:1.79,pct:5.1}}},
      {item:"Snickers Regular",cat:"Candy",internal:1.99,ourRaise:9.2,brands:{"Chick-fil-A":{price:2.39,pct:11.2},"Subway":{price:1.99,pct:8.8},"McDonald's":{price:1.59,pct:4.1},"Chipotle":{price:2.89,pct:15.2},"Panera Bread":{price:2.59,pct:12.1},"Wendy's":{price:1.79,pct:6.3}}},
      {item:"Dasani 20oz",cat:"Water",internal:1.99,ourRaise:5.2,brands:{"Chick-fil-A":{price:2.29,pct:6.8},"Subway":{price:1.89,pct:5.2},"McDonald's":{price:1.49,pct:2.1},"Chipotle":{price:2.89,pct:13.5},"Panera Bread":{price:2.59,pct:9.2},"Wendy's":{price:1.79,pct:3.9}}},
      {item:"Chicken Quinoa Bowl",cat:"Bowls",internal:10.49,ourRaise:2.9,brands:{"Chick-fil-A":{price:11.49,pct:5.9},"Subway":{price:9.49,pct:4.2},"McDonald's":{price:7.99,pct:1.8},"Chipotle":{price:14.49,pct:10.8},"Panera Bread":{price:13.49,pct:8.5},"Wendy's":{price:8.99,pct:3.2}}},
      {item:"Kind Bar Almond",cat:"Bars",internal:2.99,ourRaise:4.2,brands:{"Chick-fil-A":{price:3.39,pct:7.2},"Subway":{price:2.89,pct:5.5},"McDonald's":{price:2.49,pct:3.4},"Chipotle":{price:3.99,pct:11.8},"Panera Bread":{price:4.09,pct:9.9},"Wendy's":{price:2.69,pct:4.8}}},
      {item:"Turkey Avocado",cat:"Sandwiches",internal:9.99,ourRaise:3.8,brands:{"Chick-fil-A":{price:10.29,pct:6.1},"Subway":{price:8.49,pct:4.5},"McDonald's":{price:6.99,pct:1.9},"Chipotle":{price:13.49,pct:12.8},"Panera Bread":{price:12.49,pct:10.2},"Wendy's":{price:7.99,pct:3.5}}},
    ].sort((a,b)=>{const ma=Math.max(...Object.values(a.brands).map(v=>v.pct));const mb=Math.max(...Object.values(b.brands).map(v=>v.pct));return mb-ma;});
    // Section 3: restaurants with market basket gap below expected
    const basketGaps=[
      {rest:"Boston Medical Center",segment:"Hospitals",expectedGap:-12.5,actualGap:-19.8,diff:7.3,basketSize:18,sales:4.62},
      {rest:"Chicago HQ Plaza",segment:"Corporate Services",expectedGap:-10.8,actualGap:-18.5,diff:7.7,basketSize:22,sales:3.61},
      {rest:"Denver Government Bldg",segment:"Government",expectedGap:-11.2,actualGap:-15.6,diff:4.4,basketSize:15,sales:1.92},
      {rest:"Seattle Tech Center",segment:"Corporate Services",expectedGap:-9.5,actualGap:-14.8,diff:5.3,basketSize:20,sales:3.44},
      {rest:"Atlanta Health Campus",segment:"Hospitals",expectedGap:-13.1,actualGap:-17.7,diff:4.6,basketSize:16,sales:3.81},
      {rest:"Houston Medical Park",segment:"Hospitals",expectedGap:-12.8,actualGap:-16.5,diff:3.7,basketSize:14,sales:2.36},
      {rest:"LA University Campus",segment:"Universities",expectedGap:-8.5,actualGap:-14.7,diff:6.2,basketSize:19,sales:2.74},
      {rest:"NYC Corporate Tower",segment:"Corporate Services",expectedGap:-10.2,actualGap:-12.6,diff:2.4,basketSize:21,sales:4.20},
    ].sort((a,b)=>b.diff-a.diff);
    const selBrands=cpgBrands.filter(b=>ALERT_BRANDS.includes(b));
    return(<div style={{fontFamily:font,background:C.bg,color:C.text,height:"100vh",display:"flex",flexDirection:"column",overflow:"hidden"}}>
      <div style={{background:C.topBar,padding:"10px 20px",flexShrink:0,display:"flex",alignItems:"center",gap:12}}>
        <button onClick={()=>setPage("home")} style={{background:"none",border:"none",color:C.accent,cursor:"pointer",fontSize:13,fontWeight:600}}>{"← Back"}</button>
        <span style={{color:"#fff",fontSize:17,fontWeight:700}}>Pricing Alerts</span>
      </div>
      <div style={{display:"flex",flex:1,minHeight:0}}>
        {/* Same filters as Price Positioning */}
        <div style={{width:195,flexShrink:0,borderRight:"1px solid "+C.border,background:C.filterBg,padding:"10px 10px",display:"flex",flexDirection:"column",gap:8,overflowY:"auto"}}>
          <div style={{fontSize:11,fontWeight:700,color:C.text}}>Filters</div>
          <Sel label="Segment" value={segment} onChange={setSegment} options={SEGMENTS}/>
          <Sel label="Profit Center" value={profitCenter} onChange={setProfitCenter} options={pcOpts}/>
          <Sel label="External Brand" value={brand} onChange={setBrand} options={BRANDS}/>
          <Sel label="Category" value={category} onChange={setCategory} options={CATEGORIES}/>
          <FiscalDropdown selected={fiscalSel} setSelected={setFiscalSel}/>
          <div>
            <div style={{fontSize:9,fontWeight:700,color:C.textDim,textTransform:"uppercase",letterSpacing:0.8,marginBottom:3}}>Search Product</div>
            <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="e.g. Burger..." style={{width:"100%",padding:"5px 7px",borderRadius:4,border:"1px solid "+C.filterBorder,background:"#fff",color:C.text,fontSize:11,boxSizing:"border-box",outline:"none"}}/>
          </div>
          <label style={{display:"flex",alignItems:"center",gap:6,fontSize:11,cursor:"pointer",marginTop:2}}>
            <input type="checkbox" checked={matchesOnly} onChange={e=>setMatchesOnly(e.target.checked)} style={{width:13,height:13}}/>
            <span>Matches only</span>
            <InfoTooltip text="Filters out external restaurants where no items are matched to our internal items."/>
          </label>
        </div>
        {/* Main */}
        <div style={{flex:1,display:"flex",flexDirection:"column",overflow:"hidden"}}>
          {/* Tabs */}
          <div style={{display:"flex",gap:0,borderBottom:"2px solid "+C.border,flexShrink:0,background:"#fafafc"}}>
            {tabs.map((t,i)=>(
              <button key={i} onClick={()=>setAlertTab(i)} style={{padding:"10px 18px",border:"none",borderBottom:alertTab===i?"3px solid "+C.accent:"3px solid transparent",background:"transparent",color:alertTab===i?C.accent:C.textDim,fontSize:12,fontWeight:alertTab===i?700:500,cursor:"pointer"}}>{t}</button>
            ))}
          </div>
          <div style={{flex:1,overflowY:"auto",padding:16}}>
            {/* TAB 0: Cost Increase Alerts */}
            {alertTab===0&&(<div>
              <p style={{color:C.textDim,fontSize:12,marginBottom:12}}>Pricing groups where cost increases have eroded margins. Sorted by estimated annual opportunity lost.</p>
              <div style={{background:"#fff",borderRadius:6,border:"1px solid "+C.border,overflow:"hidden"}}>
                <table style={{width:"100%",borderCollapse:"collapse",fontSize:11}}>
                  <thead><tr style={{background:"#fafafc"}}>
                    <th style={thA}>#</th><th style={thA}>Pricing Group</th><th style={thA}>Category</th>
                    <th style={{...thA,textAlign:"right"}}>Margin (Start)</th><th style={{...thA,textAlign:"right"}}>Margin (Now)</th>
                    <th style={{...thA,textAlign:"right"}}>Change</th>
                    <th style={{...thA,textAlign:"right"}}>Sales ($M)</th><th style={{...thA,textAlign:"right"}}>Qty (k)</th>
                    <th style={{...thA,textAlign:"right",color:C.danger}}>Annual Opp. Lost</th>
                  </tr></thead>
                  <tbody>{costAlerts.map((a,i)=>{
                    const chg=a.marginNow-a.marginStart;
                    return <tr key={i} style={{background:i<3?"#fef2f2":"transparent"}}>
                      <td style={tdA}>{i<3?<span style={{color:C.danger,fontWeight:700}}>{i+1}</span>:<span style={{color:C.textDim}}>{i+1}</span>}</td>
                      <td style={{...tdA,fontWeight:600}}>{a.pg}</td>
                      <td style={tdA}><Badge color={C.textDim}>{a.cat}</Badge></td>
                      <td style={{...tdA,textAlign:"right"}}>{a.marginStart.toFixed(1)}%</td>
                      <td style={{...tdA,textAlign:"right",fontWeight:600}}>{a.marginNow.toFixed(1)}%</td>
                      <td style={{...tdA,textAlign:"right",color:C.danger,fontWeight:600}}>{chg.toFixed(1)}%</td>
                      <td style={{...tdA,textAlign:"right"}}>${a.sales.toFixed(2)}M</td>
                      <td style={{...tdA,textAlign:"right"}}>{a.qty.toLocaleString()}</td>
                      <td style={{...tdA,textAlign:"right",color:C.danger,fontWeight:700}}>${(a.oppLost/1000).toFixed(0)}k</td>
                    </tr>;})}
                  </tbody>
                </table>
              </div>
            </div>)}
            {/* TAB 1: Competition Price Moves */}
            {alertTab===1&&(<div>
              <p style={{color:C.textDim,fontSize:12,marginBottom:12}}>Items where competitor prices have increased significantly. Opportunity to adjust internal pricing.</p>
              <div style={{background:"#fff",borderRadius:6,border:"1px solid "+C.border,overflowX:"auto"}}>
                <table style={{width:"100%",borderCollapse:"collapse",fontSize:11,minWidth:800}}>
                  <thead>
                    <tr style={{background:"#fafafc"}}>
                      <th style={thA} rowSpan={2}>Item</th><th style={thA} rowSpan={2}>Category</th>
                      <th style={{...thA,textAlign:"right",color:C.accent}} rowSpan={2}>Our Price</th>
                      <th style={{...thA,textAlign:"right",color:C.accent}} rowSpan={2}>Our Raise</th>
                      <th style={{...thA,textAlign:"right"}} rowSpan={2}>Avg Ext. Price</th>
                      <th style={{...thA,textAlign:"right"}} rowSpan={2}>Ext Avg Raise</th>
                      {selBrands.map((b,i)=><th key={b} style={{...thA,textAlign:"center",...(i===0?bdL2:{}),background:CC[i%6]+"10"}} colSpan={2}>{b}</th>)}
                    </tr>
                    <tr style={{background:"#fafafc"}}>
                      {selBrands.map((b,i)=>[
                        <th key={b+"p"} style={{...thA,textAlign:"right",fontSize:7,...(i===0?bdL2:{}),background:CC[i%6]+"08"}}>Price</th>,
                        <th key={b+"r"} style={{...thA,textAlign:"right",fontSize:7,background:CC[i%6]+"08"}}>% Raise</th>
                      ])}
                    </tr>
                  </thead>
                  <tbody>{compMoves.map((m,i)=>{
                    const maxPct=Math.max(...selBrands.map(b=>m.brands[b]?.pct||0));
                    return <tr key={i} style={{background:maxPct>10?"#fef2f2":"transparent"}}>
                      <td style={{...tdA,fontWeight:600}}>{m.item}</td>
                      <td style={tdA}><Badge color={C.textDim}>{m.cat}</Badge></td>
                      <td style={{...tdA,textAlign:"right",fontWeight:600,color:C.accent}}>${m.internal.toFixed(2)}</td>
                      <td style={{...tdA,textAlign:"right",fontWeight:600,color:C.accent}}>+{m.ourRaise.toFixed(1)}%</td>
                      {(()=>{const vals=selBrands.map(b=>m.brands[b]).filter(Boolean);const ap=vals.length?vals.reduce((a,v)=>a+v.price,0)/vals.length:0;const ar=vals.length?vals.reduce((a,v)=>a+v.pct,0)/vals.length:0;return[
                        <td key="ap" style={{...tdA,textAlign:"right",fontWeight:600}}>{ap?"$"+ap.toFixed(2):"—"}</td>,
                        <td key="ar" style={{...tdA,textAlign:"right",fontWeight:600,color:ar>8?C.danger:ar>5?C.warning:C.success}}>{ar?"+"+ar.toFixed(1)+"%":"—"}</td>
                      ];})()}
                      {selBrands.map((b,bi)=>{const d=m.brands[b];return d?[
                        <td key={b+"p"} style={{...tdA,...(bi===0?bdL2:{}),textAlign:"right",background:CC[bi%6]+"06"}}>${d.price.toFixed(2)}</td>,
                        <td key={b+"r"} style={{...tdA,textAlign:"right",fontWeight:600,color:d.pct>8?C.danger:d.pct>5?C.warning:C.success,background:CC[bi%6]+"06"}}>+{d.pct.toFixed(1)}%</td>
                      ]:[
                        <td key={b+"p"} style={{...tdA,...(bi===0?bdL2:{}),textAlign:"right",color:C.textDim}}>—</td>,
                        <td key={b+"r"} style={{...tdA,textAlign:"right",color:C.textDim}}>—</td>
                      ];})}
                    </tr>;})}
                  </tbody>
                </table>
              </div>
            </div>)}
            {/* TAB 2: Market Basket Gap */}
            {alertTab===2&&(<div>
              <p style={{color:C.textDim,fontSize:12,marginBottom:12}}>Internal restaurants where our prices are further below competition than usual. A wider gap may indicate we are leaving revenue on the table.</p>
              <div style={{background:"#fff",borderRadius:6,border:"1px solid "+C.border,overflow:"hidden"}}>
                <table style={{width:"100%",borderCollapse:"collapse",fontSize:11}}>
                  <thead><tr style={{background:"#fafafc"}}>
                    <th style={thA}>#</th><th style={thA}>Restaurant</th><th style={thA}>Segment</th>
                    <th style={{...thA,textAlign:"right"}}>Expected Gap</th><th style={{...thA,textAlign:"right"}}>Actual Gap</th>
                    <th style={{...thA,textAlign:"right",color:C.danger}}>Difference</th>
                    <th style={{...thA,textAlign:"right"}}>Basket Items</th><th style={{...thA,textAlign:"right"}}>Sales ($M)</th>
                  </tr></thead>
                  <tbody>{basketGaps.map((g,i)=>(
                    <tr key={i} style={{background:i<3?"#fef2f2":"transparent"}}>
                      <td style={tdA}>{i<3?<span style={{color:C.danger,fontWeight:700}}>{i+1}</span>:<span style={{color:C.textDim}}>{i+1}</span>}</td>
                      <td style={{...tdA,fontWeight:600}}>{g.rest}</td>
                      <td style={tdA}><Badge>{g.segment}</Badge></td>
                      <td style={{...tdA,textAlign:"right",color:C.success}}>{g.expectedGap.toFixed(1)}%</td>
                      <td style={{...tdA,textAlign:"right",fontWeight:600,color:C.danger}}>{g.actualGap.toFixed(1)}%</td>
                      <td style={{...tdA,textAlign:"right",color:C.danger,fontWeight:700}}>{g.diff.toFixed(1)}pp wider</td>
                      <td style={{...tdA,textAlign:"right"}}>{g.basketSize}</td>
                      <td style={{...tdA,textAlign:"right"}}>${g.sales.toFixed(2)}M</td>
                    </tr>
                  ))}</tbody>
                </table>
              </div>
            </div>)}
          </div>
        </div>
      </div>
    </div>);
  }


  if(page==="matches"){
    const allMatches=INTERNAL.flatMap(r=>r.items.filter(i=>i.match&&i.matchPrice).map(i=>({rest:r.name,item:i.name,cat:i.cat,price:i.price,sales:i.sales,brand:i.matchBrand,extPrice:i.matchPrice,gap:((i.price-i.matchPrice)/i.matchPrice*100)})));
    return(<div style={pageWrap}>{backBtn}<h2 style={{fontSize:18,fontWeight:700,margin:"0 0 6px"}}>All Matched Items</h2>
      <p style={{color:C.textDim,fontSize:12,marginBottom:14}}>{allMatches.length} items matched across {INTERNAL.length} locations.</p>
      <div style={{background:"#fff",borderRadius:6,border:"1px solid "+C.border,overflow:"hidden",maxHeight:"70vh",overflowY:"auto"}}><table style={{width:"100%",borderCollapse:"collapse",fontSize:12}}><thead><tr style={{position:"sticky",top:0,background:"#fff"}}><th style={thS2}>Restaurant</th><th style={thS2}>Item</th><th style={thS2}>Category</th><th style={{...thS2,textAlign:"right"}}>Sales</th><th style={{...thS2,textAlign:"right"}}>Our Price</th><th style={thS2}>Matched Brand</th><th style={{...thS2,textAlign:"right"}}>Their Price</th><th style={{...thS2,textAlign:"right"}}>Gap</th></tr></thead><tbody>
        {allMatches.map((m,i)=><tr key={i}><td style={tdS2}>{m.rest}</td><td style={{...tdS2,fontWeight:500}}>{m.item}</td><td style={tdS2}><Badge color={C.textDim}>{m.cat}</Badge></td><td style={{...tdS2,textAlign:"right"}}>${(m.sales/1e6).toFixed(2)}M</td><td style={{...tdS2,textAlign:"right"}}>${m.price.toFixed(2)}</td><td style={tdS2}><Badge color={C.external}>{m.brand}</Badge></td><td style={{...tdS2,textAlign:"right"}}>${m.extPrice.toFixed(2)}</td><td style={{...tdS2,textAlign:"right",color:m.gap>0?C.danger:C.success,fontWeight:600}}>{(m.gap>0?"+":"")+m.gap.toFixed(1)}%</td></tr>)}</tbody></table></div></div>);
  }

  return(
    <div style={{fontFamily:font,background:C.bg,color:C.text,height:"100vh",display:"flex",flexDirection:"column",overflow:"hidden"}}>
      <div style={{background:C.topBar,padding:"12px 20px",flexShrink:0,textAlign:"center"}}>
        <span style={{color:"#fff",fontSize:20,fontWeight:700,letterSpacing:0.5}}>Price Positioning</span>
      </div>
      <div style={{display:"flex",flex:1,minHeight:0}}>
        <div style={{width:82,flexShrink:0,background:C.navBg,display:"flex",flexDirection:"column",alignItems:"center",paddingTop:12,gap:4}}>
          {NAV.map(n=>(
            <button key={n.id} onClick={()=>setPage(n.id)} title={n.label}
              style={{width:72,height:68,borderRadius:8,border:"none",background:page===n.id?C.navActive+"30":"transparent",cursor:"pointer",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:4}}>
              <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke={page===n.id?C.navActive:C.navIcon} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"><path d={n.d}/></svg>
              <span style={{fontSize:8,color:page===n.id?C.navActive:"#ccc",fontWeight:600,textAlign:"center",lineHeight:1.2,maxWidth:68}}>{n.label}</span>
            </button>
          ))}
        </div>

        <div style={{width:195,flexShrink:0,borderRight:"1px solid "+C.border,background:C.filterBg,padding:"10px 10px",display:"flex",flexDirection:"column",gap:8,overflowY:"auto"}}>
          <div style={{fontSize:11,fontWeight:700,color:C.text}}>Filters</div>
          <Sel label="Segment" value={segment} onChange={setSegment} options={SEGMENTS}/>
          <Sel label="Profit Center" value={profitCenter} onChange={setProfitCenter} options={pcOpts}/>
          <Sel label="External Brand" value={brand} onChange={setBrand} options={BRANDS}/>
          <Sel label="Category" value={category} onChange={setCategory} options={CATEGORIES}/>
          <FiscalDropdown selected={fiscalSel} setSelected={setFiscalSel}/>
          <div>
            <div style={{fontSize:9,fontWeight:700,color:C.textDim,textTransform:"uppercase",letterSpacing:0.8,marginBottom:3}}>Search Product</div>
            <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="e.g. Burger..." style={{width:"100%",padding:"5px 7px",borderRadius:4,border:"1px solid "+C.filterBorder,background:"#fff",color:C.text,fontSize:11,boxSizing:"border-box",outline:"none"}}/>
          </div>
          <label style={{display:"flex",alignItems:"center",gap:6,fontSize:11,cursor:"pointer",marginTop:2}}>
            <input type="checkbox" checked={matchesOnly} onChange={e=>setMatchesOnly(e.target.checked)} style={{width:13,height:13}}/>
            <span>Matches only</span>
            <InfoTooltip text="Filters out external restaurants where no items are matched to our internal items."/>
          </label>
        </div>

        <div style={{flex:1,display:"flex",flexDirection:"column",minWidth:0,overflow:"hidden",background:"#fff"}}>
          <div style={{display:"flex",gap:0,borderBottom:"1px solid "+C.border,flexShrink:0}}>
            {[
              {icon:"internal",val:fI.length,label:"Main Locations"},
              {icon:"external",val:fE.length,label:"External Locations"},
              {val:underpricedPct+"%",label:"Underpriced",color:underpricedPct>40?C.success:C.danger},
              {val:comparedCount,label:"Items Compared",link:true},
              {val:"$"+(salesCompared/1e6).toFixed(1)+"M",label:"Sales Compared"},
            ].map((k,i)=>(
              <div key={i} style={{flex:1,padding:"8px 14px",borderRight:i<4?"1px solid "+C.border:"none",display:"flex",alignItems:"center",gap:8}}>
                {k.icon==="internal"&&<div style={{width:10,height:10,borderRadius:"50%",background:C.internal}}/>}
                {k.icon==="external"&&<div style={{width:10,height:10,borderRadius:"50%",background:C.external}}/>}
                <div><div style={{fontSize:17,fontWeight:700,color:k.color||C.text}}>{k.val}</div><div style={{fontSize:8,color:C.textDim,fontWeight:600,textTransform:"uppercase",letterSpacing:0.4}}>{k.label}{k.link&&<span onClick={()=>setPage("matches")} style={{marginLeft:4,color:C.accent,cursor:"pointer",fontSize:9,fontWeight:600,textTransform:"none"}}>view all →</span>}</div></div>
              </div>
            ))}
          </div>

          <div style={{flex:"1 1 48%",minHeight:150,borderBottom:"1px solid "+C.border,background:"#f6f6fa",position:"relative"}}>
            <ZoomMap fI={fI} fE={fE} selected={selected} setSelected={setSelected} hov={hov} setHov={setHov}/>
            <div style={{position:"absolute",bottom:6,right:10,fontSize:9,color:C.textDim,opacity:0.5}}>Scroll to zoom · Drag to pan</div>
          </div>

          <div style={{flex:"1 1 38%",overflowY:"auto",padding:12,background:"#fff"}}>
            {!selected?(
              <div style={{textAlign:"center",padding:24,color:C.textDim}}>
                <div style={{fontSize:13,fontWeight:500}}>Click a pin on the map to see restaurant data</div>
                <div style={{fontSize:11,marginTop:6,display:"flex",alignItems:"center",justifyContent:"center",gap:14}}>
                  <span style={{display:"flex",alignItems:"center",gap:4}}><span style={{width:8,height:8,borderRadius:"50%",background:C.internal,display:"inline-block"}}/> Internal</span>
                  <span style={{display:"flex",alignItems:"center",gap:4}}><span style={{width:8,height:8,borderRadius:2,background:C.external,transform:"rotate(45deg)",display:"inline-block"}}/> External</span>
                </div>
              </div>
            ):(
              <div>
                <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:8,flexWrap:"wrap",gap:8}}>
                  <div style={{display:"flex",alignItems:"center",gap:8}}>
                    <span style={{fontSize:14,fontWeight:700}}>{selR.name}</span>
                    {!isInt&&<Badge color={C.external}>{selR.brand}</Badge>}
                    {!isInt&&<a href={BRAND_URLS[selR.brand]||"#"} target="_blank" rel="noopener noreferrer" style={{fontSize:11,color:C.accent,fontWeight:600,textDecoration:"none",display:"flex",alignItems:"center",gap:3}}>
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke={C.accent} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6M15 3h6v6M10 14L21 3"/></svg>
                      Visit website
                    </a>}
                    {isInt&&<span style={{fontSize:12,color:C.accent,fontWeight:700,background:C.accent+"12",padding:"2px 8px",borderRadius:4}}>{selR.salesMatchPct}% sales matched</span>}
                  </div>
                  {isInt&&<button onClick={()=>{setSelBench(selected);setPage("local");}} style={{padding:"5px 12px",borderRadius:5,border:"1px solid "+C.accent,background:C.accent+"10",color:C.accent,cursor:"pointer",fontSize:11,fontWeight:600}}>View Market Basket →</button>}
                </div>
                <div style={{background:"#fff",borderRadius:6,border:"1px solid "+C.border,overflow:"hidden"}}>
                  <HierarchyTable items={getItems()} isInt={isInt}/>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
