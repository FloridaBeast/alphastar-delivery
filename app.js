/* AlphaStar Vapes Delivery — installable web app (PWA). No backend, no payments.
   Customer data and staff data stay in this device's browser storage (localStorage).
   Built from src/*.js by tools/build_app.sh — edit the src files, not app/app.js. */
(function(){
"use strict";
var C=window.CATALOG,Z=window.ZONE;
var SHOP={name:"AlphaStar Vapes",addr:"45 N Main St #2, Brighton, CO 80601",phone:"(303) 434-5676",tel:"tel:+13034345676",sms:"+13034345676",email:"astarvapes@gmail.com",
  site:"https://www.astarvapes.com",form:"https://www.astarvapes.com/delivery-service",terms:"https://www.astarvapes.com/terms-of-use",reserve:"https://www.astarvapes.com/reserve",
  maps:"https://www.google.com/maps/search/?api=1&query=AlphaStar+Vapes+45+N+Main+St+%232+Brighton+CO+80601"};
var FEE=3,MIN=30,RADIUS=6,TZ="America/Denver";
/* 0=Sun..6=Sat, [open,close] in 24h Colorado time */
var HOURS={0:[11,17],1:[10,19],2:[10,19],3:[10,19],4:[10,19],5:[9,20],6:[9,20]};
var DAYS=["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
var PAY=["Card at the door","Cash at the door","Pay in store"];
var WINDOWS=["As soon as you can","Today, earlier in the day","Today, later in the day","Tomorrow","I\u2019ll confirm when you call"];
var CMP={
 nic:"WARNING: This product contains nicotine. Nicotine is an addictive chemical. 21+ only, valid photo ID required. We don\u2019t ship or mail vape products.",
 device:"21+ only, valid photo ID required. We don\u2019t ship or mail vape products.",
 glass:"21+ only, valid photo ID required. For legal use only.",
 cbd:"CBD is in-store pickup only, for adults 21+ with valid photo ID. No delivery or shipping. Hemp-derived CBD. These products are not evaluated by the FDA and are not intended to diagnose, treat, cure, or prevent any disease. Ask our team for the lab report (certificate of analysis).",
 kratom:"Kratom is in-store pickup only, for adults 21+ with valid photo ID. No delivery or shipping. These products are not evaluated by the FDA and are not intended to diagnose, treat, cure, or prevent any disease. Kratom may be habit-forming and may interact with medications. Read the full label, and talk with a health-care professional before use. Not for use if pregnant or breastfeeding.",
 supp:"These statements have not been evaluated by the Food and Drug Administration. These products are not intended to diagnose, treat, cure, or prevent any disease.",
 phorm:"1st Phorm products are available for in-store pickup or local delivery only. We never ship 1st Phorm by mail or carrier. These statements have not been evaluated by the Food and Drug Administration. These products are not intended to diagnose, treat, cure, or prevent any disease.",
 supp19:"Sold by 19AD5 Labs on 19AD5labs.com, a separate business from AlphaStar Vapes. Not part of AlphaStar delivery. These statements have not been evaluated by the Food and Drug Administration. This product is not intended to diagnose, treat, cure, or prevent any disease."
};
var ID_TYPES=["Colorado driver license","Colorado ID card","Out-of-state driver license","Out-of-state ID card","U.S. passport or passport card","U.S. military ID","Other government photo ID"];
var REFUSE=["No valid government photo ID","Under 21","Recipient appears intoxicated","ID does not match the customer","No one 21+ to receive the order","Address outside the 6-mile zone","Customer cancelled at the door","Other (see notes)"];
var ST={"new":"New",confirmed:"Confirmed",out:"Out for delivery",delivered:"Delivered",refused:"Refused"};

var $=function(s,el){return(el||document).querySelector(s)},$$=function(s,el){return Array.prototype.slice.call((el||document).querySelectorAll(s))};
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[c]})}
function money(n){return "$"+(Math.round(n*100)/100).toFixed(2)}
function load(k,d){try{var v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}}
function save(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){toast("Couldn\u2019t save on this device (storage full or blocked).");return false}}
function toast(m){var t=$("#toast");t.textContent=m;t.classList.add("on");clearTimeout(toast.t);toast.t=setTimeout(function(){t.classList.remove("on")},2600)}
function setErr(id,msg,root){var w=$("#f-"+id,root||document);if(!w)return;w.classList.toggle("err",!!msg);var m=$(".em",w);if(m){m.hidden=!msg;m.textContent=msg||""}}
function liveClear(form,check){function run(all){var errs=check(),first=null,ok=true;Object.keys(errs).forEach(function(id){var w=$("#f-"+id,form);if(!w)return;if(all||w.classList.contains("err"))setErr(id,errs[id],form);if(errs[id]){ok=false;if(!first)first=w}});return{ok:ok,first:first,errs:errs}}form.addEventListener("input",function(){run(false)});form.addEventListener("change",function(){run(false)});return run}
function telLink(p){var d=String(p||"").replace(/[^\d+]/g,"");if(d&&d[0]!=="+"){d=d.replace(/^1?(\d{10})$/,"+1$1")}return "tel:"+d}
function smsLink(to,body){return "sms:"+to+"?&body="+encodeURIComponent(body)}
function fmtDT(ts,withTz){if(!ts)return"";var p=new Intl.DateTimeFormat("en-US",{timeZone:TZ,year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hour12:false}).formatToParts(new Date(ts));var o={};p.forEach(function(x){o[x.type]=x.value});return o.year+"-"+o.month+"-"+o.day+" "+(o.hour==="24"?"00":o.hour)+":"+o.minute+(withTz?" MT":"")}
function fmtNice(ts){return new Intl.DateTimeFormat("en-US",{timeZone:TZ,weekday:"short",month:"short",day:"numeric",hour:"numeric",minute:"2-digit"}).format(new Date(ts))+" MT"}
function hr12(h){var s=h>=12?"PM":"AM";var x=h%12||12;return x+" "+s}
function pid(id){for(var i=0;i<C.products.length;i++)if(C.products[i].id===id)return C.products[i];return null}
function cat(id){for(var i=0;i<C.cats.length;i++)if(C.cats[i].id===id)return C.cats[i];return null}
function isBRX(p){return p.cat==="beastrx"}
function priceLabel(p){return p.price?p.price:(p.note&&!p.groups.length?"Out of stock at last count":"Ask for today\u2019s price")}
function img(p){return p.img?'<img src="'+esc(p.img)+'" alt="'+esc(fullName(p))+'" loading="lazy" decoding="async">':'<div class="ph">Photo coming soon</div>'}
function dist(a,b,c,d){var R=3958.8,r=Math.PI/180,dp=(c-a)*r,dl=(d-b)*r,h=Math.sin(dp/2)*Math.sin(dp/2)+Math.cos(a*r)*Math.cos(c*r)*Math.sin(dl/2)*Math.sin(dl/2);return 2*R*Math.asin(Math.sqrt(h))}
function copy(t){if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(function(){toast("Copied")},fallback);else fallback();
 function fallback(){var a=document.createElement("textarea");a.value=t;document.body.appendChild(a);a.select();try{document.execCommand("copy");toast("Copied")}catch(e){toast("Copy failed \u2014 select the text and copy")}a.remove()}}

/* store hours (Colorado time) */
function shopClock(now){var p=new Intl.DateTimeFormat("en-US",{timeZone:TZ,weekday:"short",hour:"numeric",minute:"numeric",hour12:false}).formatToParts(now||new Date());var o={};p.forEach(function(x){o[x.type]=x.value});
  return{wd:["Sun","Mon","Tue","Wed","Thu","Fri","Sat"].indexOf(o.weekday),mins:(+o.hour%24)*60+(+o.minute)}}
function openState(now){var c=shopClock(now),hrs=HOURS[c.wd],open=c.mins>=hrs[0]*60&&c.mins<hrs[1]*60;
  if(open)return{open:true,text:"Open now \u00b7 delivery until "+hr12(hrs[1])};
  if(c.mins<hrs[0]*60)return{open:false,text:"Closed \u00b7 opens today at "+hr12(hrs[0])};
  var nd=(c.wd+1)%7;return{open:false,text:"Closed \u00b7 opens tomorrow at "+hr12(HOURS[nd][0])}}
function paintOpen(){var s=openState(),el=$("#open-pill");el.textContent=s.open?"Open now":"Closed";el.className="open-pill"+(s.open?" on":"");el.title=s.text}
function hoursTable(){var t=shopClock().wd,rows=[[1,"Mon\u2013Thu",[1,2,3,4]],[5,"Fri\u2013Sat",[5,6]],[0,"Sunday",[0]]];
  return '<table class="hours">'+rows.map(function(r){var h=HOURS[r[0]],on=r[2].indexOf(t)>-1;return '<tr'+(on?' class="today"':'')+'><td>'+r[1]+(on?' (today)':'')+'</td><td>'+hr12(h[0])+'\u2013'+hr12(h[1])+'</td></tr>'}).join("")+'</table><p class="fine">Colorado (Mountain) time. Delivery runs during these posted store hours.</p>'}

/* age gate */
function ageOk(){var a=load("asv_age",null);return !!(a&&a.ok&&(Date.now()-a.at)<1000*60*60*24*30)}
function gate(){var g=$("#agegate");if(ageOk()){g.hidden=true;return}g.hidden=false;$("#gate-yes").focus();
  $("#gate-yes").onclick=function(){save("asv_age",{ok:true,at:Date.now()});g.hidden=true;route()};
  $("#gate-no").onclick=function(){$("#gate-no-msg").hidden=false;$(".gate-btns").hidden=true}}

/* cart */
function cart(){return load("asv_cart",[])}
function setCart(c){save("asv_cart",c);paintBadge()}
function paintBadge(){var n=cart().reduce(function(a,i){return a+i.qty},0),b=$("#cart-n");b.textContent=n;b.hidden=!n}
function totals(c){var sub=0,unknown=0;c.forEach(function(i){if(typeof i.price==="number")sub+=i.price*i.qty;else unknown+=i.qty});sub=Math.round(sub*100)/100;
  return{sub:sub,unknown:unknown,fee:c.length?FEE:0,total:c.length?Math.round((sub+FEE)*100)/100:0,meets:sub>=MIN,need:Math.max(0,Math.round((MIN-sub)*100)/100)}}
function lineName(i){var p=pid(i.pid)||{brand:"",name:i.pid};var v=[];if(i.grp&&i.grp!==p.name)v.push(i.grp);if(i.item)v.push(i.item);if(i.str)v.push(i.str);
  return{title:fullName(p),variant:v.join(" \u00b7 ")}}
function fullName(p){return p.brand&&p.name.toLowerCase().indexOf(p.brand.toLowerCase())!==0?p.brand+" "+p.name:p.name}
function fmtPhone(p){var d=String(p||"").replace(/\D/g,"").replace(/^1(?=\d{10}$)/,"");return d.length===10?"("+d.slice(0,3)+") "+d.slice(3,6)+"-"+d.slice(6):String(p||"")}
function addToCart(o){var c=cart(),key=[o.pid,o.grp,o.item,o.str].join("|"),f=null;c.forEach(function(i){if(i.key===key)f=i});
  if(f)f.qty=Math.min(20,f.qty+o.qty);else c.push({key:key,pid:o.pid,grp:o.grp,item:o.item,str:o.str||"",price:o.price,qty:o.qty});setCart(c)}

/* router */
var view=$("#view");
function route(){if(!ageOk()){gate();return}
  var h=location.hash.replace(/^#/,"")||"/",parts=h.split("?"),path=parts[0],q=new URLSearchParams(parts[1]||""),seg=path.split("/").filter(Boolean);
  var tab=seg[0]||"home";if(tab==="p")tab="menu";if(tab==="checkout"||tab==="sent")tab="cart";if(tab==="zone")tab="home";
  $$(".tabs a").forEach(function(a){a.classList.toggle("on",a.getAttribute("data-tab")===tab)});
  var r={home:home,menu:function(){menu(seg[1]||"all",q.get("q")||"")},p:function(){detail(decodeURIComponent(seg[1]||""))},cart:cartView,checkout:checkout,
    sent:function(){sent(seg[1])},orders:orders,zone:zoneView,more:install,staff:function(){staff(seg[1]||"board")}}[seg[0]||"home"]||home;
  r();window.scrollTo(0,0);paintBadge();paintOpen();maybeShowInstall()}
window.addEventListener("hashchange",route);
function foot(){return '<div class="foot">'+esc(SHOP.name)+' \u00b7 <a href="'+SHOP.maps+'" target="_blank" rel="noopener">'+esc(SHOP.addr)+'</a> \u00b7 <a class="phone" href="'+SHOP.tel+'">'+SHOP.phone+'</a><br>21+ only. Valid government photo ID checked at the door. We don\u2019t ship or mail vape products.<br><a href="'+SHOP.terms+'" target="_blank" rel="noopener">Terms of Use</a> \u00b7 <a href="'+SHOP.site+'" target="_blank" rel="noopener">AStarVapes.com</a> \u00b7 Menu from '+esc(C.stockAsOf)+'<br><br><a class="staff-link" href="#/staff">Staff</a></div>'}
/* home */
function home(){var s=openState(),c=cart(),t=totals(c);
 var feat=["switchpro30k","pulsex250k","vue50k","nerafullview70k","coastalcloudssalts","level1"].map(pid).filter(Boolean);
 view.innerHTML=
 '<section class="hero"><img class="logo" src="icons/logo-600.png" alt=""><span class="eyebrow">Brighton, CO \u00b7 21+</span>'+
 '<h1>AlphaStar delivered to your door.</h1><p>Local delivery within 6 miles of our Brighton shop, during store hours. A 21+ AlphaStar employee brings it and checks your ID at the door.</p>'+
 '<div class="facts"><div class="fact"><b>6 mi</b><span>from 45 N Main St #2</span></div><div class="fact"><b>$3</b><span>delivery fee</span></div><div class="fact"><b>$30</b><span>minimum order (before fee)</span></div><div class="fact"><b>'+(s.open?"Open":"Closed")+'</b><span>'+esc(s.text)+'</span></div></div>'+
 '<div class="row"><a class="btn btn-red" href="#/menu">Start a delivery request</a><a class="btn btn-ghost" style="color:#fff" href="'+SHOP.tel+'">Call '+SHOP.phone+'</a></div></section>'+
 (c.length?'<a class="card" style="display:block;text-decoration:none;color:inherit" href="#/cart"><b>Your cart:</b> '+c.reduce(function(a,i){return a+i.qty},0)+' item(s), '+money(t.sub)+(t.meets?' \u2014 ready to request':' \u2014 add '+money(t.need)+' more to reach the $30 minimum')+' \u203a</a>':'')+
 '<section class="card"><h2>How delivery works</h2><ol class="steps">'+
 '<li><b>Send a request</b>Pick items in the app and send your request by text or email. No card is charged online.</li>'+
 '<li><b>We call or text to confirm</b>The shop confirms items, stock, your total, and a delivery window, then rings it up in our register.</li>'+
 '<li><b>A 21+ employee delivers</b>Only our own 21+ staff deliver. No third-party couriers.</li>'+
 '<li><b>ID check at the door</b>Valid government photo ID, 21+, matching the customer. With no valid ID, or if the person receiving the order appears intoxicated, we can\u2019t leave the order.</li>'+
 '<li><b>Pay at the door or in store</b>Card or cash at the door, or pay in the shop. No online payment.</li></ol></section>'+
 '<section class="card"><h2>Store &amp; delivery hours</h2>'+hoursTable()+'<div class="row" style="margin-top:10px"><a class="btn btn-dark btn-sm" href="'+SHOP.tel+'">Call '+SHOP.phone+'</a><a class="btn btn-light btn-sm" href="'+SHOP.maps+'" target="_blank" rel="noopener">Directions</a><a class="btn btn-light btn-sm" href="#/zone">Am I in the zone?</a></div></section>'+
 '<div class="secthead"><h2>Popular for delivery</h2><a href="#/menu">Full menu \u203a</a></div><div class="grid">'+feat.map(pcard).join("")+'</div>'+
 '<section class="card" style="margin-top:14px"><h2>Good to know</h2><ul class="dt">'+
 '<li>Kratom and CBD are <b>in-store pickup only</b> \u2014 no delivery.</li><li>In-store deals are <b>in store only</b> and can\u2019t be combined with any other offer.</li>'+
 '<li><a href="#/menu/beastrx">BeastRx</a> items from our Brighton counter can ride along. 1st Phorm is pickup or local delivery only, never shipped.</li>'+
 '<li>Police, veterans, military, and firefighters: 15% off in store with valid ID (not combined with deals).</li></ul></section>'+
 '<a class="card" style="display:flex;gap:12px;align-items:center;text-decoration:none;color:inherit" href="#/more"><img src="icons/icon-192.png" width="52" height="52" style="border-radius:12px" alt=""><span><b>Get the app on your phone</b><br><span class="muted">Add AlphaStar Delivery to your home screen \u2014 no app store needed.</span></span></a>'+foot()}
function pcard(p){var tag=p.mode==="pickup"?'<span class="tag pick">Pickup only</span>':p.mode==="external"?'<span class="tag">19AD5labs.com</span>':(p.badge?'<span class="tag">'+esc(p.badge)+'</span>':"");
 return '<a class="pc" href="#/p/'+encodeURIComponent(p.id)+'">'+tag+'<div class="im">'+img(p)+'</div><div class="tx"><span class="br">'+esc(p.brand)+'</span><h3>'+esc(p.name)+'</h3>'+(p.meta?'<span class="muted" style="font-size:.82rem">'+esc(p.meta)+'</span>':'')+'<span class="pr">'+esc(priceLabel(p))+'</span></div></a>'}

/* menu */
function menu(cid,q){
 var chips='<button class="chip'+(cid==="all"?" on":"")+'" data-c="all">All</button>'+C.cats.map(function(c){return '<button class="chip'+(c.id==="beastrx"?" brx":c.id==="19ad5"?" n19":"")+(cid===c.id?" on":"")+'" data-c="'+c.id+'">'+esc(c.label)+'</button>'}).join("")+'<button class="chip'+(cid==="deals"?" on":"")+'" data-c="deals">In-store deals</button>';
 view.innerHTML='<h1>Menu</h1><p class="muted" style="margin-top:-4px">What we carry in Brighton. Flavors and prices are from our '+esc(C.stockAsOf)+'; stock changes, and we confirm when we call.</p>'+
 '<div class="search"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 2a8 8 0 0 1 6.3 12.9l5.4 5.4-1.4 1.4-5.4-5.4A8 8 0 1 1 10 2zm0 2a6 6 0 1 0 0 12 6 6 0 0 0 0-12z"/></svg><label class="sr" for="q">Search the menu</label><input id="q" type="search" placeholder="Search brands, flavors, products" value="'+esc(q)+'" autocomplete="off"></div>'+
 '<div class="chips">'+chips+'</div><div id="mres"></div>'+foot();
 $$(".chip",view).forEach(function(b){b.onclick=function(){location.hash="#/menu/"+b.getAttribute("data-c")}});
 var inp=$("#q");inp.oninput=function(){paintMenu(cid,inp.value)};paintMenu(cid,q);
 var on=$(".chip.on",view);if(on&&on.scrollIntoView)on.scrollIntoView({inline:"center",block:"nearest"})}
function match(p,q){if(!q)return true;q=q.toLowerCase();var hay=[p.brand,p.name,p.meta,p.desc].join(" ").toLowerCase();if(hay.indexOf(q)>-1)return true;
 return p.groups.some(function(g){return g.label.toLowerCase().indexOf(q)>-1||g.items.some(function(i){return i.n.toLowerCase().indexOf(q)>-1})})}
function sectionWrap(c,inner){var hint=c.mode==="pickup"?'<p class="fine">In-store pickup only \u2014 not available for delivery.</p>':c.id==="beastrx"?'<p class="fine">From the BeastRx counter inside AlphaStar. Pickup or local delivery. 1st Phorm is never shipped by mail or carrier.</p>':c.id==="19ad5"?'<p class="fine">A separate business. Order on <a href="https://www.19ad5labs.com/" target="_blank" rel="noopener">19AD5labs.com</a> \u2014 not part of AlphaStar delivery.</p>':'<p class="fine">Pickup or local delivery.</p>';
 var h='<div class="secthead"><h2>'+esc(c.label)+'</h2></div>'+hint+'<div class="grid">'+inner+'</div>';
 return c.id==="beastrx"?'<section class="sect-brx">'+h+'</section>':c.id==="19ad5"?'<section class="sect-n19">'+h+'</section>':'<section>'+h+'</section>'}
function paintMenu(cid,q){var out="",n=0,qq=(q||"").trim();
 if(cid==="deals"){out=dealsHTML();n=1}
 else C.cats.forEach(function(c){if(cid!=="all"&&cid!==c.id)return;var ps=C.products.filter(function(p){return p.cat===c.id&&match(p,qq)});n+=ps.length;if(ps.length)out+=sectionWrap(c,ps.map(pcard).join(""))});
 if(cid==="all"&&!qq)out+=dealsHTML();
 $("#mres").innerHTML=n?out:'<div class="card"><b>No matches for \u201c'+esc(qq)+'\u201d.</b><p class="muted">We may still have it. Call <a href="'+SHOP.tel+'">'+SHOP.phone+'</a> or add it in the notes when you send your request.</p></div>'}
function dealsHTML(){return '<section><div class="secthead"><h2>In-store deals</h2></div><div class="warnbox"><b>In store only.</b> Deal prices are for purchases in our Brighton shop and aren\u2019t applied to delivery requests. Deals can\u2019t be combined with any other discount or offer (including the 15% police/veteran/military/firefighter discount), but you can buy more than one package deal. 21+ with valid photo ID.</div><div class="grid">'+
 C.deals.map(function(d){return '<div class="pc"><span class="tag">'+esc(d.badge||"Deal")+'</span><div class="im">'+(d.img?'<img src="'+esc(d.img)+'" alt="'+esc(d.name)+'" loading="lazy">':'<div class="ph">In-store deal</div>')+'</div><div class="tx"><span class="br">'+esc(d.cat)+'</span><h3>'+esc(d.name)+'</h3><span class="muted" style="font-size:.8rem">'+esc(d.desc)+'</span>'+(d.was?'<span class="fine"><s>'+esc(d.was)+'</s></span>':'')+'<span class="pr">'+esc(d.price)+'</span><span class="fine">'+esc(d.ends)+'</span></div></div>'}).join("")+'</div></section>'}

/* product detail */
function pickWord(p){return p.cat==="accessories"||p.cat==="devices"||p.cat==="mushroom-products"?"an item":"a flavor"}
function detail(id){var p=pid(id);if(!p){view.innerHTML='<div class="card">Product not found. <a href="#/menu">Back to menu</a></div>';return}
 var c=cat(p.cat),theme=p.cat==="beastrx"?" sect-brx":p.cat==="19ad5"?" sect-n19":"",sel={g:0,i:-1,s:""},qty=1,justAdded=false;
 function render(){var g=p.groups[sel.g],it=g&&sel.i>-1?g.items[sel.i]:null;
  var h='<a class="back" href="#/menu/'+p.cat+'">\u2039 '+esc(c?c.label:"Menu")+'</a><div class="pd'+theme+'"'+(theme?' style="padding:14px"':'')+'><div class="im">'+img(p)+'</div><div>';
  h+='<span style="font:800 .78rem var(--hf);letter-spacing:.06em;text-transform:uppercase;color:'+(p.cat==="beastrx"?"var(--brx)":p.cat==="19ad5"?"var(--n19p)":"var(--red)")+'">'+esc(p.brand)+'</span>';
  h+='<h1 style="margin-top:4px">'+esc(p.name)+'</h1>'+(p.meta?'<div class="muted">'+esc(p.meta)+'</div>':'');
  if(p.desc)h+='<p>'+esc(p.desc)+'</p>';
  if(p.details&&p.details.length)h+='<ul class="dt">'+p.details.map(function(d){return '<li>'+esc(d)+'</li>'}).join("")+'</ul>';
  var shown=it&&typeof it.p==="number"?money(it.p):(g&&g.price&&!/^from/i.test(g.price)?g.price:priceLabel(p));
  h+='<div class="pricebig" id="pprice">'+esc(shown)+'</div>';
  if(p.note)h+='<div class="warnbox">'+esc(p.note).replace(SHOP.phone,'<a href="'+SHOP.tel+'">'+SHOP.phone+'</a>')+'</div>';
  if(p.mode==="external"){h+='<div class="row"><a class="btn" style="background:var(--n19);color:#120C22" href="'+esc(p.link||"https://www.19ad5labs.com/")+'" target="_blank" rel="noopener">Shop on 19AD5labs.com</a></div><p class="fine">19AD5 Labs is a separate business. Not part of AlphaStar delivery.</p>'}
  else if(p.groups.length){
   if(p.groups.length>1)h+='<span class="opt-l">Type</span><div class="opts">'+p.groups.map(function(gr,ix){return '<button type="button" class="opt'+(ix===sel.g?" on":"")+'" data-g="'+ix+'">'+esc(gr.label)+'<small>'+esc(gr.price||"")+'</small></button>'}).join("")+'</div>';
   var per=/^from/i.test(g.price)||!g.price;
   h+='<span class="opt-l">'+(pickWord(p)==="an item"?"Choose an item":p.cat==="beastrx"?"Flavor / size":"Flavor")+' <span class="muted" style="font-weight:400">('+g.items.length+' option'+(g.items.length===1?'':'s')+' at our last stock count)</span></span><div class="opts" id="vopts" style="max-height:300px;overflow:auto;padding:2px">'+
     g.items.map(function(x,ix){return '<button type="button" class="opt'+(ix===sel.i?" on":"")+'" data-i="'+ix+'">'+esc(x.n)+(per?'<small>'+(typeof x.p==="number"?money(x.p):"Ask for today\u2019s price")+'</small>':(x.s?'<small>'+esc(x.s.join(" \u00b7 "))+'</small>':''))+'</button>'}).join("")+'</div>';
   if(it&&it.s&&it.s.length)h+='<span class="opt-l">Nicotine strength</span><div class="opts">'+it.s.map(function(s){return '<button type="button" class="opt'+(sel.s===s?" on":"")+'" data-s="'+esc(s)+'">'+esc(s)+'</button>'}).join("")+'</div>';
   if(p.mode==="both")h+='<div class="row" style="align-items:center;margin-top:16px"><div class="qty"><button type="button" data-q="-1" aria-label="Fewer">\u2212</button><span id="qn">'+qty+'</span><button type="button" data-q="1" aria-label="More">+</button></div>'+
     '<button type="button" class="btn btn-red" id="add" style="flex:1">Add to delivery cart</button></div><p class="fine" id="addhint">'+(justAdded?'Added. <a href="#/cart">View cart \u203a</a>':(it?"":"Choose "+pickWord(p)+" first."))+'</p>';
  }
  if(p.mode==="pickup")h+='<div class="okbox"><b>In-store pickup only.</b> '+(p.comp==="kratom"?"Kratom":"CBD")+' isn\u2019t available for delivery. Hold it for pickup and pay in the shop.</div><div class="row"><a class="btn btn-dark" href="'+SHOP.reserve+'" target="_blank" rel="noopener">Hold for pickup</a><a class="btn btn-light" href="'+SHOP.tel+'">Call '+SHOP.phone+'</a></div>';
  else if(p.mode==="both"&&!p.groups.length)h+='<div class="row"><a class="btn btn-dark" href="'+SHOP.tel+'">Call '+SHOP.phone+'</a></div>';
  if(p.mode==="both")h+='<p class="fine">Local delivery within 6 miles of 45 N Main St #2, Brighton \u00b7 $30 minimum \u00b7 $3 delivery fee \u00b7 21+ ID checked at the door. Prices and stock change; we confirm when we call.</p>';
  h+='<div class="comp'+(p.comp==="nic"?" nic":"")+'">'+(p.comp==="nic"?'<b>WARNING</b>'+esc(CMP.nic.replace("WARNING: ","")):esc(CMP[p.comp]||CMP.device))+'</div></div></div>'+foot();
  var y=window.scrollY,vs=$("#vopts")?$("#vopts").scrollTop:0;view.innerHTML=h;window.scrollTo(0,y);if($("#vopts"))$("#vopts").scrollTop=vs;
  $$("[data-g]",view).forEach(function(b){b.onclick=function(){sel={g:+b.getAttribute("data-g"),i:-1,s:""};justAdded=false;render()}});
  $$("[data-i]",view).forEach(function(b){b.onclick=function(){sel.i=+b.getAttribute("data-i");var x=p.groups[sel.g].items[sel.i];sel.s=x.s&&x.s.length===1?x.s[0]:"";justAdded=false;render()}});
  $$("[data-s]",view).forEach(function(b){b.onclick=function(){sel.s=b.getAttribute("data-s");render()}});
  $$("[data-q]",view).forEach(function(b){b.onclick=function(){qty=Math.max(1,Math.min(20,qty+ +b.getAttribute("data-q")));$("#qn").textContent=qty}});
  var add=$("#add");if(add)add.onclick=function(){var g=p.groups[sel.g],it=sel.i>-1?g.items[sel.i]:null,hint=$("#addhint");
   if(!it){hint.textContent="Choose "+pickWord(p)+" first.";hint.style.color="var(--red)";return}
   if(it.s&&it.s.length>1&&!sel.s){hint.textContent="Choose a nicotine strength.";hint.style.color="var(--red)";return}
   addToCart({pid:p.id,grp:g.label,item:it.n,str:sel.s,price:typeof it.p==="number"?it.p:null,qty:qty});
   toast("Added "+qty+" \u00d7 "+it.n);qty=1;justAdded=true;render()}}
 render()}
/* cart */
function cartView(){var c=cart(),t=totals(c);
 if(!c.length){view.innerHTML='<h1>Cart</h1><div class="card"><p>Your delivery cart is empty.</p><a class="btn btn-red" href="#/menu">Browse the menu</a></div>'+foot();return}
 var pct=Math.min(100,Math.round(t.sub/MIN*100));
 var h='<h1>Cart</h1><div class="card">'+c.map(function(i,ix){var p=pid(i.pid)||{},n=lineName(i);return '<div class="ci">'+(p.img?'<img src="'+esc(p.img)+'" alt="">':'<div class="ph"></div>')+'<div><h3>'+esc(n.title)+(isBRX(p)?' <span class="st" style="background:#111;color:var(--brx)">BeastRx</span>':'')+'</h3><div class="v">'+esc(n.variant)+'</div><div class="v">'+(typeof i.price==="number"?money(i.price)+" each":"Ask for today\u2019s price")+'</div>'+
  '<div class="row" style="align-items:center;gap:6px;margin-top:4px"><div class="qty" style="transform:scale(.85);transform-origin:left"><button type="button" data-d="'+ix+'" aria-label="Fewer">\u2212</button><span>'+i.qty+'</span><button type="button" data-u="'+ix+'" aria-label="More">+</button></div><button type="button" class="rm" data-r="'+ix+'">Remove</button></div></div><div class="lt">'+(typeof i.price==="number"?money(i.price*i.qty):"TBD")+'</div></div>'}).join("")+
  '<table class="tot"><tr><td>Subtotal'+(t.unknown?' (known prices)':'')+'</td><td id="t-sub">'+money(t.sub)+'</td></tr><tr><td>Delivery fee</td><td>'+money(FEE)+'</td></tr><tr class="grand"><td>Estimated total</td><td id="t-total">'+money(t.total)+'</td></tr></table><p class="fine">Before any sales tax. The shop confirms the final total when we call. No card is charged in this app.</p></div>';
 h+='<div class="card" id="minbox"><b>'+(t.meets?"You\u2019ve reached the $30 minimum.":"Add "+money(t.need)+" more to reach the $30 delivery minimum.")+'</b><div class="prog'+(t.meets?" done":"")+'" role="progressbar" aria-label="Progress to $30 minimum" aria-valuemin="0" aria-valuemax="30" aria-valuenow="'+Math.min(30,t.sub)+'"><i style="width:'+pct+'%"></i></div><p class="fine">The minimum is $30 in items, before the $3 delivery fee.'+(t.unknown?' Items marked \u201cAsk for today\u2019s price\u201d don\u2019t count until we confirm the price.':'')+'</p></div>';
 h+='<div class="warnbox"><b>Deals:</b> in-store deal prices aren\u2019t applied to delivery requests, and deals can\u2019t be combined with any other offer. Ask about them when we call, or shop them in store.</div>';
 h+=t.meets?'<a class="btn btn-red btn-block" href="#/checkout" id="go">Continue to delivery request</a>':'<button class="btn btn-block is-off" id="go" disabled aria-disabled="true">Add '+money(t.need)+' more to request delivery</button><p class="fine" style="text-align:center">Under $30? Visit the shop or <a href="'+SHOP.tel+'">call '+SHOP.phone+'</a>.</p>';
 h+='<div class="row" style="margin-top:12px"><a class="btn btn-light btn-sm" href="#/menu">Keep shopping</a><button class="btn btn-light btn-sm" id="clr">Empty cart</button></div>'+foot();
 view.innerHTML=h;
 $$("[data-d]",view).forEach(function(b){b.onclick=function(){var c=cart(),i=+b.getAttribute("data-d");c[i].qty--;if(c[i].qty<1)c.splice(i,1);setCart(c);cartView()}});
 $$("[data-u]",view).forEach(function(b){b.onclick=function(){var c=cart(),i=+b.getAttribute("data-u");c[i].qty=Math.min(20,c[i].qty+1);setCart(c);cartView()}});
 $$("[data-r]",view).forEach(function(b){b.onclick=function(){var c=cart();c.splice(+b.getAttribute("data-r"),1);setCart(c);cartView()}});
 $("#clr").onclick=function(){if(confirm("Empty your cart?")){setCart([]);cartView()}}}

/* checkout = delivery request */
function field(id,label,type,o){o=o||{};var v=esc(o.value||"");return '<div class="f" id="f-'+id+'"><label class="l" for="'+id+'">'+label+'</label>'+
 (type==="textarea"?'<textarea id="'+id+'" name="'+id+'" placeholder="'+esc(o.ph||"")+'">'+v+'</textarea>':'<input id="'+id+'" name="'+id+'" type="'+type+'" placeholder="'+esc(o.ph||"")+'" value="'+v+'"'+(o.ac?' autocomplete="'+o.ac+'"':'')+(type==="tel"?' inputmode="tel"':'')+'>')+(o.help?'<div class="help">'+o.help+'</div>':'')+'<div class="em" hidden></div></div>'}
function checkout(){var c=cart(),t=totals(c);if(!c.length||!t.meets){location.hash="#/cart";return}
 var pf=load("asv_profile",{}),s=openState();
 view.innerHTML='<a class="back" href="#/cart">\u2039 Cart</a><h1>Delivery request</h1><p class="muted">This is a request, not a paid checkout. We\u2019ll call or text to confirm the items, total, and a delivery window.</p>'+
 (s.open?'':'<div class="warnbox"><b>We\u2019re closed right now</b> ('+esc(s.text)+'). You can still send your request; we\u2019ll confirm when we open.</div>')+
 '<form id="co" class="card" novalidate>'+
 field("name","Full name","text",{ph:"First and last name",ac:"name",value:pf.name})+
 field("phone","Phone","tel",{ph:"(303) 555-1234",ac:"tel",value:pf.phone,help:"We\u2019ll call or text this number to confirm your request."})+
 field("email","Email","email",{ph:"you@email.com",ac:"email",value:pf.email,help:"We\u2019ll send a copy of your request here."})+
 field("address","Delivery address","textarea",{ph:"Street, apt or unit, city, ZIP",value:pf.address,help:"Street, apartment or unit, city, and ZIP. Within 6 miles of our Brighton shop only. <a href=\"#/zone\">Check your address</a>."})+
 '<div class="f"><span style="display:block;font:700 .92rem var(--hf);margin-bottom:5px">Items requested</span><div class="okbox" style="margin:0;font-size:.9rem">'+c.map(function(i){var n=lineName(i);return i.qty+' \u00d7 '+esc(n.title)+(n.variant?' \u2014 '+esc(n.variant):'')}).join("<br>")+'<br><b>Estimated total '+money(t.total)+'</b> (includes $3 fee, before tax)</div></div>'+
 field("notes","Anything else? (optional)","textarea",{ph:"Other items, flavors, gate code, or questions",help:"List anything not in the menu. We\u2019ll confirm what\u2019s in stock when we call."})+
 '<fieldset class="f" id="f-pay" style="border:0;padding:0;margin:0 0 14px"><legend style="font:700 .92rem var(--hf);margin-bottom:5px">Preferred payment</legend>'+PAY.map(function(p){return '<label class="radio"><input type="radio" name="pay" value="'+esc(p)+'"'+(pf.pay===p?' checked':'')+'><span>'+esc(p)+'</span></label>'}).join("")+'<div class="help">Payment is at the door or in the store. This app does not charge your card.</div><div class="em" hidden></div></fieldset>'+
 '<div class="f" id="f-win"><label class="l" for="win">Preferred time window</label><select id="win" name="win"><option value="">Choose one</option>'+WINDOWS.map(function(w){return '<option>'+esc(w)+'</option>'}).join("")+'</select><div class="help">During store hours. We\u2019ll confirm a window when we call.</div><div class="em" hidden></div></div>'+
 '<div class="f" id="f-id"><label class="check"><input type="checkbox" id="id21" name="id21"><span><b>I am 21 or older and will show valid government photo ID</b><br><span class="fine">A shop employee will check ID at the door. No valid ID, or if the person receiving the order appears intoxicated, we will not leave the order.</span></span></label><div class="em" hidden></div></div>'+
 '<div class="f" id="f-terms"><label class="check"><input type="checkbox" id="terms" name="terms"><span>I agree to the <a href="'+SHOP.terms+'" target="_blank" rel="noopener">Terms of Use</a> and understand this is a delivery request, not a paid online order.</span></label><div class="em" hidden></div></div>'+
 '<label class="check" style="border-style:dashed"><input type="checkbox" id="remember"'+(pf.name?' checked':'')+'><span>Remember my name, phone, email, and address on this device</span></label>'+
 '<button class="btn btn-red btn-block" type="submit" style="margin-top:8px">Send delivery request</button><p class="fine" style="text-align:center">Next, you\u2019ll choose how to send it: text, email, or the website form.</p></form>'+foot();
 var validate=liveClear($("#co"),function(){var f=$("#co");return{name:f.name.value.trim().length<2?"Enter your first and last name.":"",phone:f.phone.value.replace(/\D/g,"").length<10?"Enter a 10-digit phone number.":"",email:/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email.value.trim())?"":"Enter a valid email.",address:f.address.value.trim().length<8?"Enter your street address, city, and ZIP.":"",pay:(f.querySelector("input[name=pay]:checked")||{}).value?"":"Choose a payment option.",win:f.win.value?"":"Choose a time window.",id:f.id21.checked?"":"You must be 21 or older and show valid government photo ID.",terms:f.terms.checked?"":"Please agree to the Terms of Use."}});
 $("#co").onsubmit=function(e){e.preventDefault();var r=validate(true);if(!r.ok){r.first.scrollIntoView({block:"center"});var fi=r.first.querySelector("input,select,textarea");if(fi)fi.focus({preventScroll:true});return}
  var f=this,v={name:f.name.value.trim(),phone:f.phone.value.trim(),email:f.email.value.trim(),address:f.address.value.trim(),notes:f.notes.value.trim(),pay:(f.querySelector("input[name=pay]:checked")||{}).value||"",win:f.win.value};
  if($("#remember").checked)save("asv_profile",{name:v.name,phone:v.phone,email:v.email,address:v.address,pay:v.pay});else localStorage.removeItem("asv_profile");
  var now=Date.now(),ref="AV-"+fmtDT(now).slice(2,10).replace(/-/g,"")+"-"+String(Math.floor(1000+Math.random()*9000));
  var items=cart(),o={ref:ref,at:now,form:v,items:items,totals:totals(items)};var os=load("asv_orders",[]);os.unshift(o);save("asv_orders",os.slice(0,50));setCart([]);location.hash="#/sent/"+ref}}
function orderText(o){var L=["AlphaStar Delivery Request "+o.ref,"Sent: "+fmtNice(o.at),"Name: "+o.form.name,"Phone: "+o.form.phone,"Email: "+o.form.email,"Address: "+o.form.address.replace(/\s*\n\s*/g,", "),"Items:"];
 o.items.forEach(function(i){var n=lineName(i),p=pid(i.pid)||{};L.push("- "+i.qty+" x "+n.title+(n.variant?" ("+n.variant+")":"")+(isBRX(p)?" [BeastRx]":"")+" "+(typeof i.price==="number"?money(i.price)+" ea":"price: ask"))});
 if(o.form.notes)L.push("Notes: "+o.form.notes.replace(/\s*\n\s*/g," / "));
 L.push("Subtotal: "+money(o.totals.sub)+(o.totals.unknown?" (+ items to price)":""),"Delivery fee: "+money(FEE),"Estimated total: "+money(o.totals.total)+" before tax (shop confirms)","Payment: "+o.form.pay,"Time window: "+o.form.win,
  "21+ ID: Yes - I am 21 or older and will show valid government photo ID","Terms: Agreed - delivery request, not a paid order");
 return L.join("\n")}
function sent(ref){var o=load("asv_orders",[]).filter(function(x){return x.ref===ref})[0];if(!o){location.hash="#/orders";return}
 var txt=orderText(o),subj="Delivery request "+o.ref+" - "+o.form.name;
 view.innerHTML='<div class="card" style="border-top:5px solid var(--ok)"><h1>Almost done \u2014 send it to the shop</h1><p>Your request <b>'+esc(o.ref)+'</b> is ready and saved under <a href="#/orders">My orders</a>. Choose one way to send it. Your phone opens the message with everything filled in; you tap <b>Send</b>.</p>'+
 '<div class="ho"><a class="btn btn-red" id="ho-sms" href="'+esc(smsLink(SHOP.sms,txt))+'">Text it to '+SHOP.phone+'</a><a class="btn btn-dark" id="ho-mail" href="mailto:'+SHOP.email+'?subject='+encodeURIComponent(subj)+'&body='+encodeURIComponent(txt)+'">Email it to '+SHOP.email+'</a>'+
 '<a class="btn btn-light" id="ho-form" href="'+SHOP.form+'" target="_blank" rel="noopener">Use the request form on AStarVapes.com</a><button class="btn btn-light" id="ho-copy" type="button">Copy request text</button><a class="btn btn-light" href="'+SHOP.tel+'">Or call '+SHOP.phone+'</a></div>'+
 '<p class="fine">Using the website form? Tap \u201cCopy request text\u201d first and paste it into the form\u2019s Items box.</p>'+
 '<div class="okbox">Thanks \u2014 once you send it, we\u2019ll call or text you to confirm the items, the total, and a delivery window. This is not a paid checkout. Payment is at the door or in the store. If you don\u2019t hear from us, call <a href="'+SHOP.tel+'">'+SHOP.phone+'</a>.</div>'+
 '<details><summary>See the request</summary><pre class="order" id="otext">'+esc(txt)+'</pre></details></div>'+foot();
 $("#ho-copy").onclick=function(){copy(txt)}}

/* my orders */
function currentPrice(i){var p=pid(i.pid);if(!p)return i.price;var g=p.groups.filter(function(g){return g.label===i.grp})[0];if(!g)return null;var it=g.items.filter(function(x){return x.n===i.item})[0];return it&&typeof it.p==="number"?it.p:null}
function orders(){var os=load("asv_orders",[]);
 view.innerHTML='<h1>My orders</h1><p class="muted">Requests you\u2019ve made in this app, saved only on this device.</p>'+(os.length?os.map(function(o,ix){var n=o.items.reduce(function(a,i){return a+i.qty},0);
  return '<div class="card"><div class="oi"><div><b>'+esc(o.ref)+'</b><div class="muted" style="font-size:.85rem">'+esc(fmtNice(o.at))+' \u00b7 '+n+' item(s) \u00b7 '+money(o.totals.total)+' est.</div></div><span class="st">Request</span></div>'+
  '<div style="font-size:.88rem;margin:8px 0">'+o.items.map(function(i){var l=lineName(i);return i.qty+' \u00d7 '+esc(l.title)+(l.variant?' \u2014 '+esc(l.variant):'')}).join("<br>")+'</div>'+
  '<div class="row"><button class="btn btn-red btn-sm" data-re="'+ix+'">Reorder</button><a class="btn btn-light btn-sm" href="#/sent/'+esc(o.ref)+'">Send again</a><button class="btn btn-light btn-sm" data-del="'+ix+'">Delete</button></div></div>'}).join("")+'<p class="fine">To check on a request, call <a href="'+SHOP.tel+'">'+SHOP.phone+'</a>. Status updates come from the shop by phone or text.</p>':'<div class="card"><p>No requests yet.</p><a class="btn btn-red" href="#/menu">Start a delivery request</a></div>')+foot();
 $$("[data-re]",view).forEach(function(b){b.onclick=function(){var o=load("asv_orders",[])[+b.getAttribute("data-re")],skipped=0;o.items.forEach(function(i){var p=pid(i.pid);if(p&&p.mode==="both"&&currentPrice(i)!==undefined)addToCart({pid:i.pid,grp:i.grp,item:i.item,str:i.str,price:currentPrice(i),qty:i.qty});else skipped++});
  toast(skipped?"Added to cart ("+skipped+" item(s) no longer on the menu)":"Added to cart \u2014 prices updated to today\u2019s menu");location.hash="#/cart"}});
 $$("[data-del]",view).forEach(function(b){b.onclick=function(){if(!confirm("Delete this saved request from this device?"))return;var os=load("asv_orders",[]);os.splice(+b.getAttribute("data-del"),1);save("asv_orders",os);orders()}})}
/* delivery zone (straight-line estimate) */
function zoneVerdict(mi,how){var m=Math.round(mi*10)/10;
 if(mi<=RADIUS-0.4)return '<div class="okbox"><b>Looks like you\u2019re in our delivery zone.</b> About '+m+' miles straight-line from the shop ('+how+'). The shop confirms every address when we call.</div>';
 if(mi<=RADIUS+0.4)return '<div class="warnbox"><b>Right at the edge.</b> About '+m+' miles straight-line ('+how+'). Call <a href="'+SHOP.tel+'">'+SHOP.phone+'</a> and we\u2019ll tell you if we can deliver.</div>';
 return '<div class="warnbox"><b>Looks outside our 6-mile zone.</b> About '+m+' miles straight-line ('+how+'). You\u2019re welcome to <a href="'+SHOP.maps+'" target="_blank" rel="noopener">visit the shop</a> or call <a href="'+SHOP.tel+'">'+SHOP.phone+'</a>.</div>'}
function zipVerdict(z){var e=Z.zips[z];
 if(!/^\d{5}$/.test(z))return '<div class="warnbox">Enter a 5-digit ZIP.</div>';
 if(!e)return '<div class="warnbox"><b>'+esc(z)+' looks outside our zone</b> (its center is more than about 16 miles away, or it isn\u2019t a nearby Colorado ZIP). Questions? Call <a href="'+SHOP.tel+'">'+SHOP.phone+'</a>.</div>';
 var m=Math.round(dist(Z.shop.lat,Z.shop.lon,e[0],e[1])*10)/10;
 return m<=RADIUS?'<div class="okbox"><b>Much of '+esc(z)+' may be in range.</b> The center of this ZIP is about '+m+' miles from the shop, but the ZIP covers about '+e[2]+' sq mi, so some addresses may be farther than 6 miles. Check your exact address above.</div>':
  '<div class="warnbox"><b>Most of '+esc(z)+' is likely outside the zone.</b> Its center is about '+m+' miles from the shop. Edges of the ZIP may be closer \u2014 check your exact address above or call.</div>'}
function zoneView(){
 view.innerHTML='<a class="back" href="#/">\u2039 Home</a><h1>Am I in the delivery zone?</h1><p>We deliver within <b>6 miles</b> of 45 N Main St #2, Brighton. These checks give a straight-line estimate; the shop confirms every address.</p>'+
 '<div class="card"><h2>Check my address</h2><div class="f"><label class="l" for="za">Street address, city, ZIP</label><input id="za" type="text" placeholder="123 Main St, Brighton, CO 80601" autocomplete="street-address"><div class="help">Your address is looked up with the U.S. Census Bureau\u2019s free public geocoder to find its location. Nothing is saved.</div></div><button class="btn btn-red" id="zab">Check address</button><div id="zar" aria-live="polite"></div></div>'+
 '<div class="card"><h2>Use my location</h2><p class="muted">Uses your phone\u2019s location once. Nothing is saved or sent anywhere.</p><button class="btn btn-dark" id="zgb">Use my current location</button><div id="zgr" aria-live="polite"></div></div>'+
 '<div class="card"><h2>Quick ZIP check</h2><div class="f"><label class="l" for="zz">ZIP code</label><input id="zz" type="text" inputmode="numeric" maxlength="5" placeholder="80601"></div><button class="btn btn-light" id="zzb">Check ZIP</button><div id="zzr" aria-live="polite"></div><p class="fine">ZIP areas are large, so this is only a rough guide. ZIP center points: U.S. Census 2024 Gazetteer. Shop location: U.S. Census Geocoder.</p></div>'+foot();
 $("#zzb").onclick=function(){$("#zzr").innerHTML=zipVerdict($("#zz").value.trim())};
 $("#zgb").onclick=function(){var r=$("#zgr");if(!navigator.geolocation){r.innerHTML='<div class="warnbox">Location isn\u2019t available in this browser.</div>';return}r.innerHTML='<p class="muted">Finding you\u2026</p>';
  navigator.geolocation.getCurrentPosition(function(p){r.innerHTML=zoneVerdict(dist(Z.shop.lat,Z.shop.lon,p.coords.latitude,p.coords.longitude),"from your phone\u2019s location")},function(){r.innerHTML='<div class="warnbox">We couldn\u2019t get your location. Try the address check instead.</div>'},{enableHighAccuracy:true,timeout:12000,maximumAge:60000})};
 $("#zab").onclick=function(){var a=$("#za").value.trim(),r=$("#zar");if(a.length<8){r.innerHTML='<div class="warnbox">Enter a street address with city or ZIP.</div>';return}
  if(!/\b(co|colorado)\b|\b80\d{3}\b/i.test(a))a+=", CO";r.innerHTML='<p class="muted">Looking up\u2026</p>';
  geocode(a,function(err,m){if(err||!m){r.innerHTML='<div class="warnbox">We couldn\u2019t find that address'+(err?' (lookup unavailable right now)':'')+'. Check the spelling, try the ZIP check, or call <a href="'+SHOP.tel+'">'+SHOP.phone+'</a>.</div>';return}
   r.innerHTML='<p class="fine">Matched: '+esc(m.matchedAddress)+'</p>'+zoneVerdict(dist(Z.shop.lat,Z.shop.lon,m.coordinates.y,m.coordinates.x),"address lookup")})}}
function geocode(addr,cb){var name="asvgeo"+Date.now(),s=document.createElement("script"),done=false,t=setTimeout(function(){fin("timeout")},12000);
 function fin(e,m){if(done)return;done=true;clearTimeout(t);window[name]=function(){};s.remove();cb(e,m)}
 window[name]=function(d){var m=d&&d.result&&d.result.addressMatches&&d.result.addressMatches[0];fin(null,m||null)};
 s.onerror=function(){fin("network")};s.src="https://geocoding.geo.census.gov/geocoder/locations/onelineaddress?benchmark=Public_AR_Current&format=jsonp&callback="+name+"&address="+encodeURIComponent(addr);document.head.appendChild(s)}

/* install / download */
var deferred=null,instAutoOpened=false;
window.addEventListener("beforeinstallprompt",function(e){e.preventDefault();deferred=e;var b=$("#inst-btn");if(b){b.hidden=false;var w=$("#inst-wait");if(w)w.hidden=true}var sb=$("#inst-sheet-btn");if(sb){sb.hidden=false;var sw=$("#inst-wait-sheet");if(sw)sw.hidden=true}});
window.addEventListener("appinstalled",function(){deferred=null;toast("AlphaStar Delivery installed");hideInstBanner();closeInstSheet();if(/more/.test(location.hash))install()});
function standalone(){return(window.matchMedia&&matchMedia("(display-mode: standalone)").matches)||navigator.standalone===true}
function isIOS(){return/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1)}
function isInAppBrowser(){var ua=navigator.userAgent||"";if(!isIOS())return false;return /CriOS|FxiOS|EdgiOS|OPiOS|DuckDuckGo|FBAN|FBAV|FB_IAB|Instagram|Line\/|Twitter|TikTok|Snapchat|LinkedInApp|GSA\//i.test(ua)}
function inAppName(){var ua=navigator.userAgent||"";if(/Instagram/i.test(ua))return"Instagram";if(/FBAN|FBAV|FB_IAB/i.test(ua))return"Facebook";if(/CriOS/i.test(ua))return"Chrome";if(/FxiOS/i.test(ua))return"Firefox";if(/EdgiOS/i.test(ua))return"Edge";return"this browser"}
function wantInstall(){try{return new URLSearchParams(location.search).get("install")==="1"}catch(e){return false}}
function instDismissed(){return !!load("asv_inst_dismiss",null)}
function appInstallUrl(){var u=location.origin+(location.pathname||"/");if(u.slice(-1)!=="/")u+="/";return u+"?install=1"}
function shareSvg(){return '<svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true"><path fill="currentColor" d="M12 2l4.2 4.2-1.4 1.4L13 5.8V15h-2V5.8L9.2 7.6 7.8 6.2 12 2zM5 9h3v2H6v10h12V11h-2V9h3a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V10a1 1 0 0 1 1-1z"/></svg>'}
function plusSvg(){return '<svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="4" fill="none" stroke="currentColor" stroke-width="1.8"/><path fill="currentColor" d="M11 7h2v5h5v2h-5v5h-2v-5H6v-2h5z"/></svg>'}
function hideInstBanner(){var b=$("#inst-banner");if(b)b.hidden=true;document.body.classList.remove("has-inst-banner")}
function showInstBanner(){var b=$("#inst-banner");if(!b)return;b.hidden=false;document.body.classList.add("has-inst-banner")}
function closeInstSheet(){var el=$("#inst-sheet");if(el)el.hidden=true}
function maybeShowInstall(){
  if(!ageOk()||standalone()){hideInstBanner();closeInstSheet();return}
  if(wantInstall()&&!instAutoOpened){instAutoOpened=true;openInstSheet();return}
  if(instDismissed()){hideInstBanner();return}
  if($("#inst-sheet")&&!$("#inst-sheet").hidden)return;
  showInstBanner()}
function dismissInstBanner(){save("asv_inst_dismiss",{at:Date.now()});hideInstBanner();closeInstSheet()}
function promptInstall(){
  if(!deferred){openInstSheet();return}
  deferred.prompt();
  deferred.userChoice.then(function(c){toast(c.outcome==="accepted"?"Installing\u2026":"Install dismissed");deferred=null;
    var b=$("#inst-btn");if(b){b.hidden=true;var w=$("#inst-wait");if(w)w.hidden=false}
    var sb=$("#inst-sheet-btn");if(sb){sb.hidden=true;var sw=$("#inst-wait-sheet");if(sw)sw.hidden=false}
    if(c.outcome==="accepted"){hideInstBanner();closeInstSheet()}})}
function openInstSheet(){
  hideInstBanner();
  var el=$("#inst-sheet"),body=$("#inst-sheet-body");if(!el||!body)return;
  body.innerHTML=instSheetHtml();
  el.hidden=false;
  var p=$("#inst-sheet-btn");if(p)p.onclick=promptInstall;
  var c=$("#inst-copy");if(c)c.onclick=function(){copy(appInstallUrl())};
  function close(){closeInstSheet();maybeShowInstall()}
  var x=$("#inst-sheet-x"),g=$("#inst-sheet-done");if(x)x.onclick=close;if(g)g.onclick=close;
  el.onclick=function(e){if(e.target===el)close()}}
function iosStepsHtml(id){
  return '<ol class="ios-visual"'+(id?' id="'+id+'"':'')+'>'+
    '<li><span class="ios-ic" aria-hidden="true">'+shareSvg()+'</span><div><b>Tap Share</b><span>The square with the arrow pointing up \u2014 at the bottom of the Safari toolbar on iPhone, or at the top right on iPad.</span></div></li>'+
    '<li><span class="ios-ic" aria-hidden="true">'+plusSvg()+'</span><div><b>Tap Add to Home Screen</b><span>Scroll down the share list if you don\u2019t see it right away.</span></div></li>'+
    '<li><span class="ios-ic ios-ic-add" aria-hidden="true">Add</span><div><b>Tap Add</b><span>Keep the name <b>AlphaStar</b>, then open the app from your Home Screen.</span></div></li>'+
    '</ol>'}
function inAppHtml(){
  var n=inAppName();
  return '<div class="warnbox" id="inst-iap"><b>Open this link in Safari to install.</b> On iPhone, '+esc(n)+' can\u2019t add this app to your Home Screen. Copy the link, then paste it in Safari.</div>'+
    '<ol class="ios-visual">'+
    '<li><span class="ios-ic" aria-hidden="true">1</span><div><b>Copy the link</b><span>Use the button below.</span></div></li>'+
    '<li><span class="ios-ic" aria-hidden="true">2</span><div><b>Open Safari</b><span>Safari is the compass icon on your Home Screen or in the Dock. Don\u2019t stay in '+esc(n)+'.</span></div></li>'+
    '<li><span class="ios-ic" aria-hidden="true">3</span><div><b>Paste and go</b><span>Paste the link in Safari\u2019s address bar, then use Share \u2192 Add to Home Screen.</span></div></li>'+
    '</ol>'+
    '<button type="button" class="btn btn-red btn-block" id="inst-copy">Copy link</button>'+
    '<p class="fine" id="inst-copy-url">'+esc(appInstallUrl())+'</p>'}
function instSheetHtml(){
  var ios=isIOS(),iab=isInAppBrowser(),inst=standalone();
  var head='<button type="button" class="inst-x inst-sheet-x" id="inst-sheet-x" aria-label="Close">\u00d7</button>'+
    '<div class="inst-hero"><img src="icons/icon-192.png" alt="AlphaStar Delivery app icon"><div><h2 id="inst-sheet-t" style="margin:0">Get the AlphaStar Delivery app</h2><div class="muted">Free \u00b7 No app store \u00b7 Menu works offline</div></div></div>';
  if(inst)return head+'<div class="okbox" style="margin-top:14px"><b>You\u2019re using the installed app.</b> Find it on your Home Screen any time.</div>';
  if(iab)return head+inAppHtml();
  if(ios)return head+iosStepsHtml("inst-ios-steps")+'<button type="button" class="btn btn-dark btn-block" id="inst-sheet-done">Got it</button>';
  var can=!!deferred;
  return head+(can?'<button type="button" class="btn btn-red btn-block" id="inst-sheet-btn">Install app</button>':'')+
    '<p class="muted" id="inst-wait-sheet"'+(can?" hidden":"")+'>Open your browser menu <span class="kbd">\u22ee</span> and tap <b>Install app</b> or <b>Add to Home screen</b>.</p>'+
    '<button type="button" class="btn btn-light btn-block" id="inst-sheet-done">Got it</button>'}
function install(){var ios=isIOS(),inst=standalone(),iab=isInAppBrowser();
 var android='<div class="card" id="android"><h2>Android (Chrome, Samsung Internet, Edge)</h2><button class="btn btn-red btn-block" id="inst-btn"'+(deferred?"":" hidden")+'>Install AlphaStar Delivery</button><p class="muted" id="inst-wait"'+(deferred?" hidden":"")+'>If you don\u2019t see an Install button, open your browser menu <span class="kbd">\u22ee</span> and tap <b>Install app</b> or <b>Add to Home screen</b>.</p></div>';
 var iphone='<div class="card" id="iphone"><h2>iPhone &amp; iPad (Safari)</h2>'+iosStepsHtml()+(iab?"":"<p class=\"fine\">Use Safari for the most reliable install. Chrome, Facebook, and Instagram on iPhone can\u2019t add the app \u2014 open the link in Safari instead.</p>")+'</div>';
 view.innerHTML='<h1>Get the app</h1><div class="card"><div class="inst-hero"><img src="icons/icon-192.png" alt="AlphaStar Delivery app icon"><div><h2 style="margin:0">AlphaStar Vapes Delivery</h2><div class="muted">Free \u00b7 No app store \u00b7 Menu works offline</div></div></div>'+
 (inst?'<div class="okbox" style="margin-top:14px"><b>You\u2019re using the installed app.</b> Find it on your Home Screen any time.</div>':'')+'</div>'+
 (iab?'<div class="card">'+inAppHtml()+"</div>":"")+
 (inst?"":(ios?iphone+android:android+iphone))+
 '<div class="card"><h2>Why isn\u2019t it in the App Store or Google Play?</h2><p class="muted">Apple and Google don\u2019t allow apps that sell nicotine or vape products, so AlphaStar Delivery installs straight from our website instead. It\u2019s the same idea: an icon on your Home Screen that opens full screen.</p><button class="btn btn-light btn-sm" id="shr">Share the app link</button></div>'+foot();
 var b=$("#inst-btn");if(b)b.onclick=function(){if(!deferred)return;deferred.prompt();deferred.userChoice.then(function(c){toast(c.outcome==="accepted"?"Installing\u2026":"Install dismissed");deferred=null;b.hidden=true;$("#inst-wait").hidden=false})};
 var c=$("#inst-copy");if(c)c.onclick=function(){copy(appInstallUrl())};
 $("#shr").onclick=function(){var u=appInstallUrl();if(navigator.share)navigator.share({title:"AlphaStar Vapes Delivery",text:"Request local delivery from AlphaStar Vapes in Brighton (21+).",url:u}).catch(function(){});else copy(u)}}
(function bindInstChrome(){
  var btn=$("#inst-banner-btn");if(btn)btn.onclick=function(){if(deferred)promptInstall();else openInstSheet()};
  var x=$("#inst-banner-x");if(x)x.onclick=dismissInstBanner;
})();
/* staff: order board, driver view, Colorado delivery log */
function sOrders(){return load("asv_staff_orders",[])}function setSO(a){save("asv_staff_orders",a)}
function sLog(){return load("asv_staff_log",[])}function setLog(a){save("asv_staff_log",a)}
function uid(){return Date.now().toString(36)+Math.random().toString(36).slice(2,6)}
function localInput(ts){var d=new Date(ts||Date.now());d.setMinutes(d.getMinutes()-d.getTimezoneOffset());return d.toISOString().slice(0,16)}
function parseRequest(t){var o={},inItems=false,items=[],KEYS={name:"name",phone:"phone",email:"email",address:"address",payment:"pay","preferred payment":"pay","time window":"win","preferred time window":"win",notes:"notes","estimated total":"total","delivery address":"address","full name":"name"};
 t=String(t||"");var ref=t.match(/AV-\d{6}-\d{4}/);if(ref)o.ref=ref[0];
 t.split(/\r?\n/).forEach(function(l){if(/^\s*Items( requested)?\s*:/i.test(l)){inItems=true;var rest=l.replace(/^\s*Items( requested)?\s*:\s*/i,"");if(rest)items.push(rest);return}
  var m=l.match(/^\s*([A-Za-z ]+?)\s*:\s*(.*)$/),k=m&&KEYS[m[1].toLowerCase()];
  if(k){inItems=false;o[k]=m[2].trim();return}
  if(/^\s*(Subtotal|Delivery fee|21\+|Terms|Sent)\b/i.test(l)){inItems=false;return}
  if(inItems&&l.trim())items.push(l.trim().replace(/^-\s*/,""))});
 o.items=items.join("\n");return o}
function staffShell(sub,body){return '<div class="staff-bar">STAFF ONLY \u00b7 AlphaStar employees \u00b7 Data stays on this device</div><div class="stabs"><a class="chip'+(sub==="board"?" on":"")+'" href="#/staff">Order board</a><a class="chip'+(sub==="driver"?" on":"")+'" href="#/staff/driver">Driver view</a><a class="chip'+(sub==="log"?" on":"")+'" href="#/staff/log">Delivery log</a><a class="chip'+(sub==="data"?" on":"")+'" href="#/staff/data">Backup &amp; about</a></div>'+body}
function staff(sub){
 if(!load("asv_staff_ok",false)){view.innerHTML='<div class="staff-bar">STAFF ONLY</div><div class="card"><h1>AlphaStar staff area</h1><p>This section is for AlphaStar Vapes employees handling delivery requests: the order board, driver view, and the Colorado delivery log.</p><p class="muted">Orders and the log are saved only in this device\u2019s browser. Use the shop\u2019s delivery phone or tablet so everything stays in one place.</p><div class="row"><button class="btn btn-dark" id="sok">I\u2019m AlphaStar staff \u2014 continue</button><a class="btn btn-light" href="#/">Back to the app</a></div></div>';
  $("#sok").onclick=function(){save("asv_staff_ok",true);staff(sub)};return}
 ({board:staffBoard,driver:staffDriver,log:staffLog,data:staffData}[sub]||staffBoard)()}
function soCard(o,driver){var s=o.status,next={"new":["confirmed","Mark confirmed"],confirmed:["out","Out for delivery"]}[s];
 var first=(o.name||"").split(" ")[0];
 return '<div class="so s-'+s+'" data-id="'+o.id+'"><div class="oi"><div><h3>'+esc(o.name||"(no name)")+'</h3><div class="meta">'+(o.ref?esc(o.ref)+' \u00b7 ':'')+'Received '+esc(fmtNice(o.receivedAt))+(o.ticket?' \u00b7 Ticket #'+esc(o.ticket):'')+'</div></div><span class="st s-'+s+'">'+ST[s]+'</span></div>'+
 '<div style="margin:8px 0;font-size:'+(driver?'1.08rem':'.95rem')+'"><b>'+esc(o.address||"(no address)")+'</b></div>'+
 (o.items?'<div style="font-size:.88rem;white-space:pre-line">'+esc(o.items)+'</div>':'')+
 '<div class="meta" style="margin-top:6px">'+[o.total?("Total "+esc(o.total)):"",esc(o.pay||""),esc(o.win||""),o.driver?("Driver: "+esc(o.driver)):""].filter(Boolean).join(" \u00b7 ")+'</div>'+(o.notes?'<div class="meta">Notes: '+esc(o.notes)+'</div>':'')+
 '<div class="acts">'+(o.phone?'<a class="btn btn-dark btn-sm" href="'+esc(telLink(o.phone))+'">Call '+esc(fmtPhone(o.phone))+'</a><a class="btn btn-light btn-sm" href="'+esc(smsLink(o.phone.replace(/[^\d+]/g,""),"Hi "+first+", this is AlphaStar Vapes about your delivery request"+(o.ref?" "+o.ref:"")+". "))+'">Text</a>':'')+
 (o.address?'<a class="btn btn-light btn-sm" href="https://www.google.com/maps/dir/?api=1&origin='+encodeURIComponent(SHOP.addr)+'&destination='+encodeURIComponent(o.address)+'" target="_blank" rel="noopener">Google Maps</a><a class="btn btn-light btn-sm" href="https://maps.apple.com/?saddr='+encodeURIComponent(SHOP.addr)+'&daddr='+encodeURIComponent(o.address)+'" target="_blank" rel="noopener">Apple Maps</a>':'')+'</div>'+
 (s==="delivered"||s==="refused"?'<div class="meta" style="margin-top:8px">'+(s==="delivered"?'Delivered '+esc(fmtNice(o.doneAt))+' \u00b7 ID checked: '+esc(o.idType):'Refused '+esc(fmtNice(o.doneAt))+' \u00b7 '+esc(o.refusedReason))+'</div>':
 '<div class="acts">'+(next?'<button class="btn btn-red btn-sm" data-act="'+next[0]+'">'+next[1]+'</button>':'')+(s==="out"||s==="confirmed"?'<button class="btn btn-sm" style="background:var(--ok);color:#fff" data-act="deliver">Delivered \u2014 ID checked</button>':'')+'<button class="btn btn-light btn-sm" data-act="refuse">Refused</button>'+(driver?'':'<button class="btn btn-light btn-sm" data-act="edit">Edit</button>')+'</div>')+'</div>'}
function bindSO(rerender){$$(".so [data-act]",view).forEach(function(b){b.onclick=function(){var id=b.closest(".so").getAttribute("data-id"),a=b.getAttribute("data-act"),os=sOrders(),o=os.filter(function(x){return x.id===id})[0];if(!o)return;
 if(a==="confirmed"||a==="out"){if(a==="confirmed"&&!o.ticket){var tk=prompt("Kwick ticket / invoice number (you can add it later):","");if(tk)o.ticket=tk.trim()}o.status=a;o.hist.push({s:a,at:Date.now()});setSO(os);rerender();return}
 if(a==="edit"){orderForm(o,rerender);return}
 finishForm(o,a==="deliver"?"delivered":"refused",rerender)}})}
var OF=[["name","Customer name","text"],["phone","Phone","tel"],["address","Delivery address","text"],["items","Items","textarea"],["total","Estimated total","text"],["pay","Payment","text"],["win","Time window","text"],["notes","Notes","text"],["ticket","Kwick ticket / invoice #","text"],["ref","App ref (if any)","text"],["driver","Driver","text"]];
function orderForm(o,rerender){var isNew=!o;o=o||{id:uid(),status:"new",receivedAt:Date.now(),hist:[{s:"new",at:Date.now()}],driver:"Steven King"};
 var m=document.createElement("div");m.className="modal";m.innerHTML='<div class="sheet" role="dialog" aria-modal="true" aria-labelledby="of-t"><h2 id="of-t">'+(isNew?"Add delivery request":"Edit request")+'</h2>'+
 (isNew?'<div class="f"><label class="l" for="of-paste">Paste a request (text message, email, or website form)</label><textarea id="of-paste" placeholder="Paste the request here"></textarea><button class="btn btn-light btn-sm" type="button" id="of-parse" style="margin-top:6px">Fill in from pasted text</button></div>':'')+
 '<form id="of">'+OF.map(function(f){return field("of-"+f[0],f[1],f[2],{value:o[f[0]]||""})}).join("")+field("of-received","Time received","datetime-local",{value:localInput(o.receivedAt)})+
 '<div class="row"><button class="btn btn-red" type="submit">Save</button><button class="btn btn-light" type="button" id="of-x">Cancel</button>'+(isNew?'':'<button class="btn btn-light" type="button" id="of-del">Delete</button>')+'</div></form></div>';
 document.body.appendChild(m);($("#of-paste",m)||$("#of-name",m)).focus();
 function close(){m.remove()}$("#of-x",m).onclick=close;m.onclick=function(e){if(e.target===m)close()};
 var pb=$("#of-parse",m);if(pb)pb.onclick=function(){var p=parseRequest($("#of-paste",m).value);["name","phone","address","items","total","pay","win","notes","ref"].forEach(function(k){if(p[k])$("#of-"+k,m).value=p[k]});toast(p.name||p.phone?"Filled in \u2014 check the details":"Couldn\u2019t find fields; type them in")};
 var del=$("#of-del",m);if(del)del.onclick=function(){if(!confirm("Delete this request from the board? Delivery log entries are kept."))return;setSO(sOrders().filter(function(x){return x.id!==o.id}));close();rerender()};
 $("#of",m).onsubmit=function(e){e.preventDefault();OF.forEach(function(f){o[f[0]]=$("#of-"+f[0],m).value.trim()});var rv=$("#of-received",m).value;if(rv)o.receivedAt=new Date(rv).getTime();
  if(!o.name&&!o.phone){toast("Add at least a name or phone");return}var os=sOrders();if(isNew)os.unshift(o);else os=os.map(function(x){return x.id===o.id?o:x});setSO(os);close();rerender();toast("Saved")}}
function finishForm(o,outcome,rerender,onCancel){var m=document.createElement("div");m.className="modal";
 m.innerHTML='<div class="sheet" role="dialog" aria-modal="true"><h2>'+(outcome==="delivered"?"Delivered \u2014 record the ID check":"Refused delivery")+'</h2><p class="muted">'+esc(o.name||"")+' \u00b7 '+esc(o.address||"")+'</p><form id="ff">'+
 field("ff-ticket","Kwick ticket / invoice #","text",{value:o.ticket||"",help:"Required for the Colorado delivery log."})+
 field("ff-when",outcome==="delivered"?"Delivery date & time":"Attempt date & time","datetime-local",{value:localInput(Date.now())})+
 '<div class="f" id="f-ff-id"><label class="l" for="ff-id">Type of ID checked'+(outcome==="refused"?' (if any)':'')+'</label><select id="ff-id"><option value="">'+(outcome==="refused"?"No ID shown / not checked":"Choose ID type")+'</option>'+ID_TYPES.map(function(t){return '<option>'+esc(t)+'</option>'}).join("")+'</select><div class="help">Record the ID <b>type</b> only. Do not photograph, scan, or store ID images or ID numbers.</div><div class="em" hidden></div></div>'+
 (outcome==="refused"?'<div class="f" id="f-ff-why"><label class="l" for="ff-why">Reason refused</label><select id="ff-why"><option value="">Choose a reason</option>'+REFUSE.map(function(t){return '<option>'+esc(t)+'</option>'}).join("")+'</select><div class="em" hidden></div></div>':
 '<div class="f" id="f-ff-ok"><label class="check"><input type="checkbox" id="ff-ok"><span>I checked a valid government photo ID: the customer is 21+, the ID matches them, and they did not appear intoxicated.</span></label><div class="em" hidden></div></div>')+
 field("ff-notes","Notes (optional)","text",{})+
 '<div class="row"><button class="btn btn-red" type="submit">Save to delivery log</button><button class="btn btn-light" type="button" id="ff-x">Cancel</button></div></form></div>';
 document.body.appendChild(m);$("#ff-x",m).onclick=function(){m.remove();if(onCancel)onCancel()};
 var validate=liveClear($("#ff",m),function(){var errs={};errs["ff-ticket"]=$("#ff-ticket",m).value.trim()?"":"Enter the ticket or invoice number.";if(outcome==="delivered"){errs["ff-id"]=$("#ff-id",m).value?"":"Choose the ID type you checked.";errs["ff-ok"]=$("#ff-ok",m).checked?"":"Confirm the ID check."}else errs["ff-why"]=$("#ff-why",m).value?"":"Choose a reason.";return errs});
 $("#ff",m).onsubmit=function(e){e.preventDefault();if(!validate(true).ok)return;
  var tk=$("#ff-ticket",m).value.trim(),id=$("#ff-id",m).value,why=$("#ff-why",m)?$("#ff-why",m).value:"",when=new Date($("#ff-when",m).value||Date.now()).getTime(),notes=$("#ff-notes",m).value.trim();
  var os=sOrders(),found=false;os.forEach(function(x){if(x.id===o.id){found=true;x.status=outcome;x.ticket=tk;x.idType=id;x.refusedReason=why;x.doneAt=when;x.hist=(x.hist||[]).concat([{s:outcome,at:Date.now()}])}});if(found)setSO(os);
  var lg=sLog();lg.unshift({id:uid(),orderId:o.id,ref:o.ref||"",receivedAt:o.receivedAt,ticket:tk,deliveredAt:when,idType:id||(outcome==="refused"?"None shown":""),address:o.address||"",outcome:outcome==="delivered"?"Delivered":"Refused",refusedReason:why,driver:o.driver||"",notes:notes,loggedAt:Date.now()});setLog(lg);
  m.remove();rerender();toast("Saved to the delivery log")}}
function staffBoard(){var os=sOrders(),f=load("asv_staff_filter","open");
 var list=os.filter(function(o){return f==="all"?true:f==="open"?(o.status!=="delivered"&&o.status!=="refused"):o.status===f});
 var counts={};os.forEach(function(o){counts[o.status]=(counts[o.status]||0)+1});
 view.innerHTML=staffShell("board",'<div class="oi"><h1>Order board</h1><button class="btn btn-red btn-sm" id="addo">+ Add request</button></div>'+
 '<div class="chips">'+[["open","Open"],["new","New"],["confirmed","Confirmed"],["out","Out for delivery"],["delivered","Delivered"],["refused","Refused"],["all","All"]].map(function(x){return '<button class="chip'+(f===x[0]?" on":"")+'" data-f="'+x[0]+'">'+x[1]+(counts[x[0]]?' ('+counts[x[0]]+')':'')+'</button>'}).join("")+'</div>'+
 (list.length?list.map(function(o){return soCard(o,false)}).join(""):'<div class="card"><p><b>No '+(f==="open"?"open ":"")+'requests.</b></p><p class="muted">When a request comes in by text, email, or the website form, tap <b>+ Add request</b> and paste it. Flow: New \u2192 Confirmed (rung in Kwick) \u2192 Out for delivery \u2192 Delivered (ID checked) or Refused.</p></div>')+foot());
 $("#addo").onclick=function(){orderForm(null,staffBoard)};
 $$("[data-f]",view).forEach(function(b){b.onclick=function(){save("asv_staff_filter",b.getAttribute("data-f"));staffBoard()}});bindSO(staffBoard)}
function staffDriver(){var os=sOrders().filter(function(o){return o.status==="out"||o.status==="confirmed"}).sort(function(a,b){return(a.status==="out"?0:1)-(b.status==="out"?0:1)||a.receivedAt-b.receivedAt});
 view.innerHTML=staffShell("driver",'<h1>Driver view</h1><div class="notice">Deliveries are made only by a 21+ AlphaStar employee. At the door: check valid government photo ID, confirm the customer is 21+, the ID matches them, and they don\u2019t appear intoxicated. Otherwise refuse and bring the order back.</div>'+
 (os.length?os.map(function(o){return soCard(o,true)}).join(""):'<div class="card">No confirmed or out-for-delivery orders right now.</div>')+foot());bindSO(staffDriver)}
var LOGCOLS=[["receivedAt","Time order received"],["ticket","Ticket / invoice #"],["deliveredAt","Delivery date & time"],["idType","Type of ID checked"],["address","Delivery address"],["outcome","Outcome"],["refusedReason","Refused reason"],["driver","Driver"],["ref","App ref"],["notes","Notes"]];
function logVal(e,k){return k==="receivedAt"||k==="deliveredAt"?fmtDT(e[k],true):(e[k]||"")}
function csv(rows){return rows.map(function(r){return r.map(function(v){v=String(v==null?"":v);if(/^[=+\-@]/.test(v))v="'"+v;return /[",\r\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v}).join(",")}).join("\r\n")}
function logCSV(){return csv([LOGCOLS.map(function(c){return c[1]})].concat(sLog().map(function(e){return LOGCOLS.map(function(c){return logVal(e,c[0])})})))}
function download(name,text,type){var blob=new Blob([text],{type:type}),u=URL.createObjectURL(blob),a=document.createElement("a");a.href=u;a.download=name;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(u);a.remove()},1500)}
function logList(lg){
 var cards='<div class="log-cards">'+lg.map(function(e){return '<article class="log-card"><dl>'+LOGCOLS.map(function(c){var v=logVal(e,c[0]);return '<div class="log-row"><dt>'+esc(c[1])+'</dt><dd>'+esc(v||"—")+'</dd></div>'}).join("")+'</dl></article>'}).join("")+'</div>';
 var table='<div class="tbl-wrap log-table"><table class="log"><thead><tr>'+LOGCOLS.map(function(c){return '<th>'+esc(c[1])+'</th>'}).join("")+'</tr></thead><tbody>'+lg.map(function(e){return '<tr>'+LOGCOLS.map(function(c){return '<td>'+esc(logVal(e,c[0]))+'</td>'}).join("")+'</tr>'}).join("")+'</tbody></table></div>';
 return cards+table}
function staffLog(){var lg=sLog(),yr=Date.now()-365*864e5,old=lg.filter(function(e){return e.deliveredAt<yr}).length;
 view.innerHTML=staffShell("log",'<div class="oi"><h1>Colorado delivery log</h1><button class="btn btn-light btn-sm" id="addl">+ Manual entry</button></div>'+
 '<div class="notice">Colorado Tobacco Rule 7-1200: keep a record of each delivery for <b>one year</b> \u2014 time the order was received, ticket or invoice number, delivery date and time, <b>type of ID</b> checked, and delivery address. Record the ID type only; never photograph or store ID images.</div>'+
 '<div class="row" style="margin:10px 0"><button class="btn btn-red btn-sm" id="csv">Export CSV</button><button class="btn btn-light btn-sm" id="csvcopy">Copy CSV</button>'+(navigator.share?'<button class="btn btn-light btn-sm" id="csvshare">Share CSV</button>':'')+'</div>'+
 '<p class="fine">'+lg.length+' entr'+(lg.length===1?'y':'ies')+' on this device. Times are Colorado (Mountain) time.'+(old?' '+old+' entr'+(old===1?'y is':'ies are')+' older than one year (kept until you decide).':'')+' Export regularly and keep a copy off this device.</p>'+
 (lg.length?logList(lg):'<div class="card">No deliveries logged yet. Entries are added when an order is marked Delivered or Refused.</div>')+foot());
 var name="alphastar_delivery_log_"+fmtDT(Date.now()).slice(0,10)+".csv";
 $("#csv").onclick=function(){download(name,"\ufeff"+logCSV(),"text/csv;charset=utf-8");toast("CSV downloaded")};
 $("#csvcopy").onclick=function(){copy(logCSV())};
 var sh=$("#csvshare");if(sh)sh.onclick=function(){try{var f=new File(["\ufeff"+logCSV()],name,{type:"text/csv"});if(navigator.canShare&&navigator.canShare({files:[f]}))navigator.share({files:[f],title:"AlphaStar delivery log"}).catch(function(){});else navigator.share({title:"AlphaStar delivery log",text:logCSV()}).catch(function(){})}catch(e){copy(logCSV())}};
 $("#addl").onclick=function(){var o={id:uid(),receivedAt:Date.now(),driver:"Steven King",name:"(manual entry)",address:""};
  var m=document.createElement("div");m.className="modal";m.innerHTML='<div class="sheet"><h2>Manual log entry</h2><form id="ml">'+field("ml-addr","Delivery address","text",{})+field("ml-rec","Time order received","datetime-local",{value:localInput(Date.now())})+field("ml-drv","Driver","text",{value:"Steven King"})+
  '<div class="row"><button class="btn btn-red" type="submit" data-o="delivered">Delivered</button><button class="btn btn-dark" type="submit" data-o="refused">Refused</button><button class="btn btn-light" type="button" id="ml-x">Cancel</button></div></form></div>';
  document.body.appendChild(m);$("#ml-x",m).onclick=function(){m.remove()};var which="delivered";$$("[data-o]",m).forEach(function(b){b.onclick=function(){which=b.getAttribute("data-o")}});
  $("#ml",m).onsubmit=function(e){e.preventDefault();o.address=$("#ml-addr",m).value.trim();if(!o.address){toast("Enter the address");return}o.receivedAt=new Date($("#ml-rec",m).value||Date.now()).getTime();o.driver=$("#ml-drv",m).value.trim();m.remove();finishForm(o,which,staffLog)}}}
function staffData(){
 view.innerHTML=staffShell("data",'<h1>Backup &amp; about</h1><div class="card"><h2>Where staff data lives</h2><p>The order board and the delivery log are saved <b>only in this browser on this device</b>. They do not sync to other phones, the website, or Kwick. If this phone is lost or reset, or the browser\u2019s site data is cleared, the data is gone unless you exported it.</p><ul class="dt"><li>Use one shop phone or tablet for deliveries.</li><li>Export the delivery log CSV at least weekly and save it off the device.</li><li>Use the full backup below to move data to a new device.</li></ul></div>'+
 '<div class="card"><h2>Full backup</h2><div class="row"><button class="btn btn-dark btn-sm" id="bk">Download backup (.json)</button><label class="btn btn-light btn-sm" for="rs">Restore from backup</label><input type="file" id="rs" accept="application/json,.json" hidden></div><p class="fine">Restoring adds entries from the file to this device. Nothing is deleted.</p></div>'+
 '<div class="card"><h2>Leave staff mode</h2><button class="btn btn-light btn-sm" id="lv">Hide staff area on this device</button><p class="fine">Data stays saved; you\u2019ll see the staff notice again next time.</p></div>'+foot());
 $("#bk").onclick=function(){download("alphastar_delivery_backup_"+fmtDT(Date.now()).slice(0,10)+".json",JSON.stringify({app:"alphastar-delivery",v:1,at:Date.now(),orders:sOrders(),log:sLog()},null,1),"application/json");toast("Backup downloaded")};
 $("#rs").onchange=function(){var f=this.files[0];if(!f)return;var r=new FileReader();r.onload=function(){try{var d=JSON.parse(r.result);if(d.app!=="alphastar-delivery")throw 0;var os=sOrders(),lg=sLog(),oi={},li={};os.forEach(function(x){oi[x.id]=1});lg.forEach(function(x){li[x.id]=1});
  var no=(d.orders||[]).filter(function(x){return!oi[x.id]}),nl=(d.log||[]).filter(function(x){return!li[x.id]});setSO(no.concat(os));setLog(nl.concat(lg).sort(function(a,b){return b.deliveredAt-a.deliveredAt}));toast("Restored "+no.length+" orders, "+nl.length+" log entries")}catch(e){toast("That file isn\u2019t an AlphaStar backup")}};r.readAsText(f)};
 $("#lv").onclick=function(){localStorage.removeItem("asv_staff_ok");location.hash="#/"}}

/* boot */
if("serviceWorker" in navigator&&location.protocol!=="file:")window.addEventListener("load",function(){navigator.serviceWorker.register("sw.js",{scope:"./"}).catch(function(){})});
window.ASV={orderText:orderText,parseRequest:parseRequest,totals:totals,openState:openState,logCSV:logCSV};
gate();route();setInterval(paintOpen,60000);
})();
