/* Ben's price calculator, carried over from his page. */
(()=>{
const $=s=>document.querySelector(s);
const FINISHES = {
  oak:{name:"Oak",c:"#CDA971",note:"Yellowish"},
  walnut:{name:"Walnut",c:"#5D3E2A",note:"Brownish"},
  teak:{name:"Teak",c:"#A0502F",note:"Reddish"},
  blackteak:{name:"Black teak",c:"#2C2623",note:"Near black"},
  flat:{name:"Flat colour",c:"#D9D4C9",note:"Solid colour, matte"},
  metal:{name:"Metal",c:"linear-gradient(135deg,#E4DFD5,#A39D90 55%,#D6D1C6)",note:"Brushed metal look",fc:"#B7B1A5",tag:"Higher cost"},
  afp:{name:"Flat, anti-fingerprint",c:"#5F656B",note:"Solid colour, resists fingerprints",tag:"Higher cost"}
};
const PRODUCTS = [
  {id:"telok",name:"Telok dining table",room:"Dining",type:"table",W:2400,D:1000,H:750,price:4800,fin:["walnut"],img:"shop/telok.jpg",sheet:"shop/telok-sheet.jpg",
   desc:"A 2.4 m walnut top with softly rounded corners, on a sculpted tiered base and two slim black steel legs. Seats up to eight."},
  {id:"pasir",name:"Pasir dining table",room:"Dining",type:"table",W:2000,D:900,H:750,price:3900,fin:["walnut"],img:"shop/pasir.jpg",sheet:"shop/pasir-sheet.jpg",
   desc:"A 2.0 m walnut top with rounded corners, resting on two pebble-shaped solid legs. Seats six."},
  {id:"zh-tv",name:"ZH26-01 TV console",room:"Living",type:"console",W:1800,D:400,H:400,price:2600,fin:["walnut"],img:"shop/zh-tv.jpg",sheet:"shop/zh-tv-sheet.jpg",
   desc:"Three rounded walnut volumes resting on a natural stone plinth. A low, sculptural console for the living room."},
  {id:"zh-cabinet",name:"ZH26-01 Decorative cabinet",room:"Living",type:"cabinet",W:800,D:320,H:1200,price:2200,fin:["walnut"],img:"shop/zh-cabinet.jpg",sheet:"shop/zh-cabinet-sheet.jpg",
   desc:"Two rounded walnut doors standing on a stone base. Made to sit against a feature wall as a display piece."},
  {id:"marina",name:"Marina coffee set",room:"Living",type:"coffee",W:1200,D:800,H:340,price:3600,fin:["walnut"],img:"shop/marina.jpg",sheet:"shop/marina-sheet.jpg",
   dimNote:"Coffee table W 1200 × D 800 × H 340 mm · Side table Ø 500 × H 440 mm",
   desc:"An oval coffee table and a round side table, rimmed in walnut with natural stone tops and a dark band between the layers."},
  {id:"sentosa",name:"Sentosa coffee set",room:"Living",type:"coffee",W:1200,D:800,H:340,price:3200,fin:["walnut"],img:"shop/sentosa.jpg",sheet:"shop/sentosa-sheet.jpg",
   dimNote:"Coffee table W 1200 × D 800 × H 340 mm · Side table Ø 500 × H 440 mm",
   desc:"An oval coffee table with a top half walnut, half pale stone, paired with a walnut side table that has a bronze-tone collar."},
  {id:"tekong",name:"Tekong coffee set",room:"Living",type:"coffee",W:950,D:950,H:340,price:1900,fin:["walnut"],img:"shop/tekong.jpg",sheet:"shop/tekong-sheet.jpg",
   dimNote:"Coffee table Ø 950 × H 340 mm · Side table Ø 550 × H 460 mm",
   desc:"A round walnut coffee table on three sculpted legs, with a matching tray-top side table."},
];
const ROOMS = ["All","Living","Dining"];
const money = n => "$" + n.toLocaleString("en-SG");
const RED = "#B3422D", INK = "#231F20";
/* ================= PRICE ESTIMATOR =================
   Internal rates (SGD, before GST). Customers never see these; they only see the final range.
   Based on Singapore market rates, Nov 2026 (laminate on plywood, standard hardware).
   unit "ftrun": foot run (width) x rate x height factor | "sqft": width x height
   Option effects: add = $ per ft run, mult = multiplier, fixed = one-off $, each = $ per unit (counters)
   noMat: true = not affected by the material multiplier (e.g. countertops)
   ==================================================== */
const PRICING = {
  minJob: 600, spread: 0.10,
  materials:[["Laminate",1],["Wood veneer",1.3]],
  colours:["oak","walnut","teak","blackteak","flat","metal","afp"], colourAdd:{metal:100,afp:100},
  items:{
    wardrobe:{label:"Wardrobe", type:"wardrobe", unit:"ftrun", rate:300, stdH:2440, sheetMax:2440, sheetUp:0.2, topUp:0.12, half:0.6, W:2400, H:2400, D:600, presets:[4,6,8,10],
      opts:[
        {id:"door",label:"Doors",type:"choice",choices:[{l:"Swing"},{l:"Sliding",add:60,v:{sliding:1}},{l:"Glass swing",add:90,v:{glass:1}},{l:"Glass sliding",add:130,v:{sliding:1,glass:1}}]},
        {id:"drw",label:"Drawers",type:"count",each:70,eachExt:110,max:8},
        {id:"dty",label:"Drawer style",type:"choice",choices:[{l:"Internal, behind the doors",v:{drwExt:0}},{l:"External, fronts on the face",v:{drwExt:1}}]},
        {id:"acc",label:"Extras",type:"multi",choices:[{l:"LED strip lighting",add:25,v:{led:1}},{l:"Mirror door panel",fixed:250,v:{mirror:1}},{l:"Pull-out trouser rack",fixed:180},{l:"Jewellery drawer insert",fixed:150}]}
      ]},
    kitchen:{label:"Kitchen cabinets", type:"kitchen", unit:"ftrun", rate:300, fixedH:true, W:3000, H:2300, D:600, stdNote:"Standard heights: 870 mm base with countertop, 700 mm wall cabinets. Blum hardware choices don't change this estimate. We price them in your exact quote.", presets:[8,10,12,14],
      opts:[
        {id:"cfg",label:"Layout",type:"choice",choices:[{l:"Top and bottom"},{l:"Bottom only",mult:0.55,v:{top:false}},{l:"Top only",mult:0.45,v:{bottom:false}}]},
        {id:"ct",label:"Countertop",type:"choice",choices:[{l:"Not needed"},{l:"Compact laminate",add:30,noMat:1,v:{counterCol:"#D9D2C5"}},{l:"Quartz",add:110,noMat:1,v:{counterCol:"#EDEBE6"}},{l:"Sintered stone",add:160,noMat:1,v:{counterCol:"#4A4644"}}]},
        {id:"pd",label:"Drawer stacks",type:"count",each:220,max:4,v:{drawers:1}},
        {id:"kLift",label:"Wall cabinet lift-ups (Blum AVENTOS)",type:"multi",pk:"Lift-up",note:"pick any, priced in your quote",choices:[{l:"HK-XS small stay lift"},{l:"HK-S stay lift"},{l:"HK top stay lift"},{l:"HKi integrated stay lift"},{l:"HF bi-fold lift"},{l:"HS up-and-over lift"},{l:"HL parallel lift"}]},
        {id:"kStd",label:"Standard drawers (Blum TANDEMBOX)",type:"multi",pk:"Standard drawer",note:"pick any, priced in your quote",choices:[{l:"S1 low drawer"},{l:"S2 high drawer, single rail"},{l:"S3 high drawer, double rail"},{l:"S4 high drawer, box cap"}]},
        {id:"kInner",label:"Inner drawers (Blum TANDEMBOX)",type:"multi",pk:"Inner drawer",note:"behind the door, pick any",choices:[{l:"i3 low inner drawer"},{l:"i4 high inner drawer, single rail"},{l:"i5 high inner drawer, double rail"},{l:"i6 high inner drawer, box cap"}]},
        {id:"kSpace",label:"Storage pull-outs (Blum SPACE)",type:"multi",pk:"Storage pull-out",note:"pick any, priced in your quote",choices:[{l:"Space drawer for condiments"},{l:"SPACE TOWER larder pull-out"},{l:"SPACE CORNER"},{l:"SPACE STEP plinth drawer"},{l:"SPACE TWIN"},{l:"Sink cabinet pull-out"}]},
        {id:"kOrg",label:"Organisers and opening",type:"multi",pk:"Hardware",note:"pick any, priced in your quote",choices:[{l:"ORGA-LINE drawer dividers"},{l:"AMBIA-LINE drawer dividers"},{l:"TIP-ON push to open"},{l:"SERVO-DRIVE electric opening"},{l:"BLUMOTION soft-close hinges"},{l:"CABLOXX pull-out power socket"},{l:"LEGRABOX slim drawers"},{l:"MERIVOBOX drawers"}]},
        {id:"kx",label:"Extras",type:"multi",choices:[{l:"Tall appliance unit",fixed:1200,v:{tall:1}},{l:"Glass wall-cabinet doors",add:40,v:{glassTop:1}},{l:"Under-cabinet LED",add:25,v:{led:1}},{l:"Pull-out dish rack",fixed:280}]}
      ]},
    tv:{label:"TV console", type:"console", unit:"ftrun", rate:250, stdH:600, topUp:0.12, half:0.85, W:2100, H:450, D:400, presets:[6,7,8,10],
      opts:[
        {id:"mnt",label:"Mounting",type:"choice",choices:[{l:"Floor standing"},{l:"Floating",add:30,v:{floating:1}}]},
        {id:"bk",label:"Wall panel behind TV",type:"choice",choices:[{l:"None"},{l:"Flat panel",add:90,v:{panel:"flat"}},{l:"Fluted panel",add:140,v:{panel:"fluted"}}]},
        {id:"td",label:"Drawers",type:"count",each:70,max:6},
        {id:"tx",label:"Extras",type:"multi",choices:[{l:"LED strip lighting",add:25,v:{led:1}},{l:"Cable management channel",fixed:120}]}
      ]},
    feature:{label:"Feature wall", type:"feature", unit:"sqft", rate:30, W:3000, H:2700, D:40, presets:[8,10,12],
      opts:[
        {id:"st",label:"Style",type:"choice",choices:[{l:"Flat panels",v:{style:"flat"}},{l:"Fluted",mult:1.25,v:{style:"fluted"}},{l:"Timber slats",mult:1.45,v:{style:"slats"}},{l:"Tinted mirror inlay",mult:1.35,v:{style:"mirror"}}]},
        {id:"fx",label:"Extras",type:"multi",choices:[{l:"Hidden door",fixed:1100,v:{door:1}},{l:"Floating ledge",fixed:350,v:{ledge:1}},{l:"LED cove lighting",addW:25,v:{led:1}}]}
      ]},
    shoe:{label:"Shoe cabinet", type:"shoe", unit:"ftrun", rate:260, stdH:2440, sheetMax:2440, sheetUp:0.2, topUp:0.12, half:0.6, W:900, H:2400, D:350, presets:[3,4,5,6],
      opts:[
        {id:"sx",label:"Extras",type:"multi",choices:[{l:"Bench seat with cushion",fixed:250,v:{bench:1}},{l:"Mirror door",fixed:200,v:{mirror:1}},{l:"Open display niche",fixed:120,v:{niche:1}},{l:"Niche LED lighting",fixed:120,v:{niche:1,nicheLed:1}}]}
      ]},
    bookshelf:{label:"Bookshelf", type:"bookshelf", unit:"ftrun", rate:280, stdH:2440, sheetMax:2440, sheetUp:0.2, topUp:0.12, half:0.6, W:1800, H:2400, D:350, presets:[4,6,8,10],
      opts:[
        {id:"bd",label:"Doors",type:"choice",choices:[{l:"Open shelves"},{l:"Glass doors",add:80,v:{glass:1}},{l:"Closed lower cabinets",add:40,v:{lower:1}}]},
        {id:"bx",label:"Extras",type:"multi",choices:[{l:"LED shelf lighting",add:30,v:{led:1}},{l:"Library ladder and rail",fixed:450,v:{ladder:1}}]}
      ]},
    study:{label:"Study table", type:"desk", unit:"ftrun", rate:180, fixedH:true, W:1500, H:750, D:600, stdNote:"Standard desk height of 750 mm.", presets:[4,5,6,8],
      opts:[
        {id:"sp",label:"Storage under the desk",type:"choice",choices:[{l:"3-drawer pedestal"},{l:"Open legs only",add:-40,v:{pedestal:false}}]},
        {id:"so",label:"Above the desk",type:"choice",choices:[{l:"Nothing"},{l:"Open shelf",add:90,v:{shelf:"open"}},{l:"Overhead cabinet",add:140,v:{shelf:"cabinet"}}]},
        {id:"sx",label:"Extras",type:"multi",choices:[{l:"Cable tray and grommets",fixed:80,v:{cable:1}},{l:"Pegboard back panel",add:40,v:{peg:1}}]}
      ]},
    bay:{label:"Bay window platform", type:"bay", unit:"ftrun", rate:220, fixedH:true, W:2000, H:450, D:600, viewH:2000, stdNote:"Standard platform height of 450 mm.", presets:[5,6,7,8],
      opts:[
        {id:"bs",label:"Storage",type:"choice",choices:[{l:"Drawers"},{l:"Lift-up top",add:-30,v:{liftup:1}}]},
        {id:"bx",label:"Extras",type:"multi",choices:[{l:"Seat cushion",add:45,noMat:1,v:{cushion:1}},{l:"Full-height side cabinets",fixed:900,v:{side:1}}]}
      ]}
  }
};
const MM_PER_FT=304.8;
let est={item:"wardrobe", mat:0, col:"oak", opt:{}};
const toMM=(v,u=$("#eU").value)=>{const n=parseFloat(String(v).replace(/,/g,"")); if(!isFinite(n))return NaN; return u==="mm"?n:u==="cm"?n*10:n*MM_PER_FT;};
const fromMM=(mm,u=$("#eU").value)=>u==="mm"?Math.round(mm):u==="cm"?Math.round(mm/10):+(mm/MM_PER_FT).toFixed(1);
const round50=n=>Math.round(n/50)*50;
const fmtSize=mm=>$("#eU").value==="ft"?`${(mm/MM_PER_FT).toFixed(1)} ft`:`${Math.round(mm).toLocaleString("en-SG")} mm`;

const TILE_NOTE={wardrobe:"Swing or sliding doors",kitchen:"Top and bottom cabinets",tv:"Console and panel",feature:"Fluted, slatted, mirror",shoe:"Entryway storage",bookshelf:"Floor to ceiling",study:"Desk, shelf, storage",bay:"Seating with storage"};
function estItems(){
  $("#estItems").innerHTML=Object.entries(PRICING.items).map(([k,it])=>
    `<button type="button" class="tile" data-item="${k}" aria-pressed="${k===est.item}"><strong>${it.label}</strong><small>${TILE_NOTE[k]||""}</small></button>`).join("");
}
function optDefaults(){ const it=PRICING.items[est.item]; est.opt={}; it.opts.forEach(o=>{est.opt[o.id]= o.type==="choice"?0 : o.type==="count"?0 : []}); }
function estOpts(){
  const it=PRICING.items[est.item];
  const rend=o=>{
    if(o.type==="choice") return `<div class="og"><div class="og-l">${o.label}</div><div class="chipset">${o.choices.map((c,i)=>`<label><input type="radio" name="o_${o.id}" data-opt="${o.id}" value="${i}"${est.opt[o.id]===i?" checked":""}>${c.l}</label>`).join("")}</div></div>`;
    if(o.type==="multi") return `<div class="og"><div class="og-l">${o.label} <em>(${o.note||"pick any"})</em></div><div class="chipset">${o.choices.map((c,i)=>`<label><input type="checkbox" data-opt="${o.id}" value="${i}"${est.opt[o.id].includes(i)?" checked":""}><span class="tick" aria-hidden="true"></span>${c.l}</label>`).join("")}</div></div>`;
    if(o.type==="count") return `<div class="og"><div class="og-l">${o.label}</div><div class="counter"><button type="button" data-cnt="${o.id}" data-d="-1" aria-label="Fewer ${o.label.toLowerCase()}">−</button><output id="cnt_${o.id}">${est.opt[o.id]}</output><button type="button" data-cnt="${o.id}" data-d="1" aria-label="More ${o.label.toLowerCase()}">+</button></div></div>`;
  };
  let htm="",hw="",hwN=0;
  it.opts.forEach(o=>{ if(o.pk && o.pk!=="Extra"){ hw+=rend(o); hwN+=(est.opt[o.id]||[]).length; } else { if(hw){ htm+=`<details class="hw"${hwN?" open":""}><summary>Blum hardware options <em>(optional${hwN?", "+hwN+" selected":""})</em></summary>${hw}</details>`; hw=""; } htm+=rend(o); } });
  if(hw) htm+=`<details class="hw"${hwN?" open":""}><summary>Blum hardware options <em>(optional${hwN?", "+hwN+" selected":""})</em></summary>${hw}</details>`;
  $("#estOpts").innerHTML=htm;
  $("#eHField").style.display=it.fixedH?"none":"";
  $("#eStd").textContent=it.stdNote||"";
  $("#eSizeHint").textContent= it.unit==="sqft" ? "Measure the wall area to cover" : "Measure the wall length it runs along";
  $("#ePresets").innerHTML = `<span>Quick widths:</span>`+it.presets.map(f=>`<button type="button" data-pre="${f}">${f} ft</button>`).join("");
}
/* One colour as a swatch card: the colour with its code in the corner, then its name and a short note. */
function swatch(c,on){
  const f=FINISHES[c], hex=(f.fc||f.c).toUpperCase(), n=parseInt(hex.slice(1),16);
  const dark=((n>>16)*299+(n>>8&255)*587+(n&255)*114)/1000<140; // dark colours get a white code
  return `<button type="button" class="sw${dark?" sw--dark":""}" data-col="${c}" aria-pressed="${!!on}"><span class="sw-c" style="background:${f.c}"><span class="sw-hex">${hex}</span></span><span class="sw-m"><b>${f.name}</b><small>${f.note}</small>${f.tag?`<em class="ctag">${f.tag}</em>`:""}</span></button>`;
}
function estFinish(){
  $("#eMat").innerHTML=PRICING.materials.map(([n],i)=>`<label><input type="radio" name="emat" value="${i}"${i===est.mat?" checked":""}>${n}</label>`).join("");
  $("#eCol").innerHTML=PRICING.colours.map(c=>swatch(c,c===est.col)).join("");
  $("#eColName").textContent=FINISHES[est.col].name+" · "+FINISHES[est.col].note;
}
let lastEst=null;
function estCalc(){
  const it=PRICING.items[est.item], W=toMM($("#eW").value), H=it.fixedH?it.H:toMM($("#eH").value);
  let err="";
  if(!(W>=300&&W<=12000)) err="Enter a width between 300 mm and 12,000 mm (about 1 to 39 ft).";
  else if(!it.fixedH && !(H>=300&&H<=3600)) err="Enter a height between 300 mm and 3,600 mm (about 1 to 12 ft).";
  $("#eErr").textContent=err;
  if(err){$("#ePrice").textContent="–";$("#eSub").textContent="Check the size to see a price";$("#eBreak").innerHTML="";$("#eQuote").disabled=true;lastEst=null;return;}
  $("#eQuote").disabled=false;
  $("#eStd").textContent=(it.sheetMax&&H>3050)?"Taller than 10 ft (3,050 mm): the biggest laminate sheet is 4′ × 10′, so panels are joined. We'll confirm the price after measuring.":(it.sheetMax&&H>it.sheetMax)?"Taller than 8 ft (2,440 mm): this needs 4′ × 10′ laminate and plywood sheets, so there is an extra charge. Prices up to 8 ft use standard 4′ × 8′ sheets.":(it.stdNote||"");
  $("#eStd").style.color=(it.sheetMax&&H>it.sheetMax)?"var(--red)":"";
  const ft=Math.ceil((W/MM_PER_FT)*2)/2, wFt=W/MM_PER_FT;
  let rate=it.rate, mult=1, fixed=0, noMatPerFt=0, v={}, picked=[];
  let qty = it.unit==="sqft" ? Math.ceil(wFt*(H/MM_PER_FT)) : ft;
  let hf=1, hNote="Standard height";
  if(it.unit==="ftrun" && !it.fixedH){
    if(H<=it.stdH*0.5){hf=it.half;hNote="Half height";}
    else if(H>it.stdH){
      if(it.sheetMax){ const over=H>3050?Math.ceil((H-3050)/MM_PER_FT*2)/2:0; hf=1+(it.sheetUp||0)+over*it.topUp; hNote=H>3050?"Over 10 ft, joined panels":"Over 8 ft, 4′ × 10′ sheets"; }
      else { const extra=Math.ceil((H-it.stdH)/MM_PER_FT*2)/2; hf=1+extra*it.topUp; hNote="Extra tall, with top cabinets"; } }
  }
  const apply=(c)=>{ if(c.add){ if(c.noMat) noMatPerFt+=c.add; else rate+=c.add; } if(c.addW) fixed+=c.addW*Math.ceil(wFt); if(c.mult) mult*=c.mult; if(c.fixed) fixed+=c.fixed; if(c.v) Object.assign(v,c.v); };
  it.opts.forEach(o=>{
    if(o.type==="choice"){const c=o.choices[est.opt[o.id]]; apply(c); if(est.opt[o.id]!==0 || o.choices.length) picked.push([o.label,c.l]);}
    if(o.type==="multi"){ est.opt[o.id].forEach(i=>{apply(o.choices[i]); picked.push([o.pk||"Extra",o.choices[i].l,"m"]);}); }
    if(o.type==="count" && est.opt[o.id]>0){ fixed+=((v.drwExt&&o.eachExt)?o.eachExt:o.each)*est.opt[o.id]; if(o.v) Object.assign(v,o.v); picked.push([o.label,String(est.opt[o.id])]); }
  });
  const matM=PRICING.materials[est.mat][1];
  const cm=(PRICING.colourAdd[est.col]||0);
  const carp = (it.unit==="sqft" ? qty*it.rate*mult*matM : qty*rate*hf*mult*matM) + cm*ft;
  let total = carp + fixed + noMatPerFt*ft;
  total=Math.max(PRICING.minJob,total);
  const lo=round50(total*(1-PRICING.spread)), hi=round50(total*(1+PRICING.spread));
  $("#ePrice").textContent=`${money(lo)} – ${money(hi)}`; $("#eBarPrice").textContent=$("#ePrice").textContent;
  const sizeTxt = it.fixedH ? `${fmtSize(W)} wide` : `${fmtSize(W)} × ${fmtSize(H)}`;
  $("#eSub").textContent = it.unit==="sqft" ? `${it.label}, ${qty} sq ft` : `${it.label}, ${ft} ft run`;
  // group extras into one line
  const rows=[["Size",sizeTxt + (it.unit==="ftrun"&&!it.fixedH&&hNote!=="Standard height"?` · ${hNote.toLowerCase()}`:"")]];
  const extras=picked.filter(r=>r[0]==="Extra").map(r=>r[1]);
  picked.filter(r=>r[2]!=="m").forEach(r=>rows.push(r));
  const grpd={}; picked.filter(r=>r[2]==="m"&&r[0]!=="Extra").forEach(r=>{(grpd[r[0]]=grpd[r[0]]||[]).push(r[1]);});
  Object.entries(grpd).forEach(([k,v])=>rows.push([k,v.join(", ")]));
  if(extras.length) rows.push(["Extras",extras.join(", ")]);
  rows.push(["Finish",`${PRICING.materials[est.mat][0]}, ${FINISHES[est.col].name}${cm?" (higher-cost finish)":""}`]);
  $("#eBreak").innerHTML=rows.map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join("");
  lastEst={it,W,H,lo,hi,rows}; renderQEst();
  $("#eWa").href="https://wa.me/6598221113?text="+encodeURIComponent(`Hi M2D, I'd like a quote.\nOnline estimate: ${it.label}, ${money(lo)} – ${money(hi)} (before GST).\n`+rows.map(r=>`${r[0]}: ${r[1]}`).join("\n"));
}
function estSetItem(k){
  est.item=k; optDefaults(); const it=PRICING.items[k];
  $("#eW").value=fromMM(it.W); $("#eH").value=fromMM(it.H);
  [...document.querySelectorAll("#estItems .tile")].forEach(t=>t.setAttribute("aria-pressed",t.dataset.item===k));
  estOpts(); estCalc();
}
/* ── For the small calculator on Home: the same sum as estCalc() with every option left at its first choice. ── */
function quickPrice(key, W, H, col, mat=0){
  const it=PRICING.items[key]; if(!it) return null; if(it.fixedH) H=it.H;
  const ft=Math.ceil((W/MM_PER_FT)*2)/2, wFt=W/MM_PER_FT;
  let rate=it.rate, mult=1, fixed=0, noMatPerFt=0, v={};
  const qty = it.unit==="sqft" ? Math.ceil(wFt*(H/MM_PER_FT)) : ft;
  let hf=1;
  if(it.unit==="ftrun" && !it.fixedH){
    if(H<=it.stdH*0.5) hf=it.half;
    else if(H>it.stdH){
      if(it.sheetMax){ const over=H>3050?Math.ceil((H-3050)/MM_PER_FT*2)/2:0; hf=1+(it.sheetUp||0)+over*it.topUp; }
      else { const extra=Math.ceil((H-it.stdH)/MM_PER_FT*2)/2; hf=1+extra*it.topUp; } }
  }
  it.opts.forEach(o=>{ if(o.type!=="choice") return; const c=o.choices[0];
    if(c.add){ if(c.noMat) noMatPerFt+=c.add; else rate+=c.add; } if(c.mult) mult*=c.mult; if(c.fixed) fixed+=c.fixed; if(c.v) Object.assign(v,c.v); });
  const matM=PRICING.materials[mat][1], cm=(PRICING.colourAdd[col]||0);
  const carp = (it.unit==="sqft" ? qty*it.rate*mult*matM : qty*rate*hf*mult*matM) + cm*ft;
  const total=Math.max(PRICING.minJob, carp + fixed + noMatPerFt*ft);
  return {lo:round50(total*(1-PRICING.spread)), hi:round50(total*(1+PRICING.spread)), ft, qty, v, H};
}
window.M2DPrice={ PRICING, FIN:FINISHES, swatch, quick:quickPrice };
if(!$("#estItems")) return; // not the Carpentry page: only the price sum above is needed

$("#estItems").addEventListener("click",e=>{const b=e.target.closest("[data-item]");if(b)estSetItem(b.dataset.item)});
$("#estOpts").addEventListener("change",e=>{
  const t=e.target, id=t.dataset.opt; if(!id) return;
  if(t.type==="radio") { est.opt[id]=+t.value; if(id==="dty" && est.opt.drw===0 && est.opt.dty===1){ est.opt.drw=2; const o=$("#cnt_drw"); if(o) o.textContent=2; } }
  else { const i=+t.value, arr=est.opt[id]; if(t.checked){ if(!arr.includes(i)) arr.push(i);} else est.opt[id]=arr.filter(x=>x!==i); }
  estCalc();
});
$("#estOpts").addEventListener("click",e=>{const b=e.target.closest("[data-cnt]"); if(!b)return; const o=PRICING.items[est.item].opts.find(x=>x.id===b.dataset.cnt);
  est.opt[o.id]=Math.max(0,Math.min(o.max,est.opt[o.id]+(+b.dataset.d))); $("#cnt_"+o.id).textContent=est.opt[o.id]; estCalc();});
$("#ePresets").addEventListener("click",e=>{const b=e.target.closest("[data-pre]"); if(!b)return; $("#eW").value=fromMM(+b.dataset.pre*MM_PER_FT); estCalc();});
$("#eMat").addEventListener("change",e=>{est.mat=+e.target.value; estCalc();});
$("#eCol").addEventListener("click",e=>{const b=e.target.closest("[data-col]"); if(!b)return; est.col=b.dataset.col; estFinish(); estCalc();});
["#eW","#eH"].forEach(id=>$(id).addEventListener("input",estCalc));
let prevU="mm";
$("#eU").addEventListener("change",()=>{
  const nu=$("#eU").value; const conv=v=>{const mm=toMM(v,prevU); return isFinite(mm)?fromMM(mm,nu):v;};
  $("#eW").value=conv($("#eW").value); $("#eH").value=conv($("#eH").value); prevU=nu; estCalc();
});

/* ── Hooks for this site (his page tied these to its own quote form) ── */
function renderQEst(){}
// "Get an exact quote for this" carries the estimate into the quote form, as on his page.
$("#eQuote").onclick=()=>{ if(!lastEst) return;
  if(window.M2DQuote) M2DQuote({item:est.item,label:lastEst.it.label,lo:lastEst.lo,hi:lastEst.hi,rows:lastEst.rows,W:lastEst.W,H:lastEst.it.fixedH?0:lastEst.H});
  else window.open($("#eWa").href,"_blank","noopener"); };
optDefaults(); estItems(); estOpts(); estFinish();
$("#eW").value=fromMM(PRICING.items[est.item].W); $("#eH").value=fromMM(PRICING.items[est.item].H); estCalc();
window.M2DCalc={ setItem:(k)=>{ if(PRICING.items[k]) estSetItem(k); }, recalc:estCalc, items:Object.keys(PRICING.items) };
})();
