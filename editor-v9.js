/* =========================================================================
   TiendaOnline · editor-v9.js
   Cargar DESPUÉS de editor-v8.js y ANTES del <script> inline de Métricas.
   - Flecha para plegar el panel (vista limpia)
   - Edición sobre la página: productos y secciones (hover + botones)
   - Paneles simples: Estilo · Marca · Productos · Secciones · Contacto · Pagos · Publicar
   - 8 estilos (6 de diseñador, 2 simples) + grilla de colores prolija
   - Pagos: solo conectar/desconectar Mercado Pago + medios de pago on/off
   ========================================================================= */
(function(){
"use strict";
if(typeof renderPanel!=="function"||typeof S!=="function"||typeof buildSite!=="function"||typeof STYLES==="undefined"){console.error("editor-v9: cargalo despues de editor-v8.js");return;}
const $=id=>document.getElementById(id);

/* ---------- 1) Paletas y estilos nuevos ---------- */
Object.assign(PRESETS,{
 asfalto:{cat:"Vibrantes",bg:"#0d0d0d",tx:"#f5f5f0",ac:"#ff4d00",ac2:"#ffd400",card:"#181818"},
 pista:{cat:"Vibrantes",bg:"#08111f",tx:"#f2f7ff",ac:"#00e5ff",ac2:"#2d6bff",card:"#0e1b30"},
 ion:{cat:"Vibrantes",bg:"#070a14",tx:"#eaf0ff",ac:"#6c7bff",ac2:"#00e0b8",card:"#0f1424"},
 lino:{cat:"Naturales",bg:"#f3ede2",tx:"#2b241b",ac:"#7a5a2e",ac2:"#c9b48a",card:"#fbf8f2"},
 medit:{cat:"Naturales",bg:"#f7f3ea",tx:"#1d2a2e",ac:"#0f6e7a",ac2:"#e07a3f",card:"#ffffff"},
 cafe:{cat:"Alta gama",bg:"#1c1410",tx:"#f3e9dc",ac:"#d9a066",ac2:"#8f5b3a",card:"#271c16"},
 blanco:{cat:"Clásicos",bg:"#ffffff",tx:"#111418",ac:"#111418",ac2:"#6b7280",card:"#f6f7f9"},
 grafito:{cat:"Clásicos",bg:"#0f1115",tx:"#eef0f3",ac:"#4f8cff",ac2:"#7aa7ff",card:"#171a20"},
 durazno:{cat:"Románticos",bg:"#fff4ee",tx:"#3a2218",ac:"#c4552b",ac2:"#e8a07f",card:"#ffffff"}
});
const st=(k,n,d,cat,col,lay,skin,nav,prod,test,steps,mo,a,sec)=>{STYLES[k]={n,d,cat,colors:col,layout:lay,skin,nav,prod,test,steps,mo,sec,apply:{font:a[0],radius:a[1],spacing:a[2],cardStyle:a[3],upper:a[4],headScale:a[5],ls:a[6],grad:a[7],btnStyle:a[8],grain:a[9],titleGrad:a[10],fx:a[11],animate:true}}};
const E={prod:true,pts:true},B={prod:true};
st("drop","Drop Urbano","Streetwear: negro, naranja y mosaico","Diseñador","asfalto","catalogo","brutal","bar","mosaic","wall","ticker","epic",["urbana","recto","normal","border",true,128,2,false,"solid",false,false,"none"],E);
st("pista","Sport Pro","Deporte técnico: azul eléctrico y rejilla","Diseñador","pista","landing","neon","bar","grid","grid","line","soft",["arquitecta","recto","normal","border",true,118,1,true,"solid",false,false,"grid"],E);
st("lino","Lino y Seda","Boutique cálida con fotos grandes","Diseñador","lino","editorial","organic","center","lookbook","quote","line","soft",["editorial","suave","amplio","flat",false,115,0,false,"outline",true,false,"none"],E);
st("cafe","Café de Autor","Carta íntima en tonos tostados","Diseñador","cafe","carta","luxe","center","auto","quote","cards","soft",["romance","suave","amplio","border",false,115,1,false,"solid",true,false,"none"],B);
st("medit","Mediterránea","Azul profundo, terracota y aire","Diseñador","medit","landing","soft","pill","lookbook","wall","line","soft",["fraunces","redondo","amplio","shadow",false,112,0,false,"solid",false,false,"none"],E);
st("limpio","Limpio","Fondo claro, grilla ordenada, un acento","Simple","claro","catalogo","base","bar","grid","grid","cards","soft",["moderna","suave","normal","border",false,102,0,false,"solid",false,false,"none"],B);
st("puro","Blanco Puro","Blanco y negro, sin adornos","Simple","blanco","portfolio","swiss","center","grid","quote","line","off",["moderna","recto","normal","flat",false,100,0,false,"solid",false,false,"none"],B);
   const KEEP=["limpio","puro","drop","pista","lino","cafe","medit"];
Object.keys(STYLES).forEach(k=>{if(!KEEP.includes(k))delete STYLES[k];});
["marfil","ivory","italian","emerald","borgona","bordeaux","esmeralda","lilac","powder","peach","stone","olive","paper_rose","midnight","vino","violeta","sunset","coral","menta","verde","tienda","brutal","arcade","terracotta","bosque","titanio","tierra","rosegold"].forEach(k=>delete PRESETS[k]);

/* ---------- 2) Estado y helpers ---------- */
let v9="style",mp9={known:false,on:false,id:""},adm9=null;
const O=new Set();
const route=k=>({prod:"prod",about:"brand",brand:"brand",map:"contact"})[k]||"sec:"+k;
const IC={
 style:'<circle cx="12" cy="12" r="9"/><circle cx="8.5" cy="10" r="1.2"/><circle cx="12" cy="7.5" r="1.2"/><circle cx="15.5" cy="10" r="1.2"/>',
 brand:'<path d="M3 12V4h8l10 10-8 8L3 12z"/><circle cx="7.5" cy="8.5" r="1.3"/>',
 prod:'<path d="M3 7l9-4 9 4-9 4-9-4zM3 7v10l9 4 9-4V7M12 11v10"/>',
 sec:'<rect x="4" y="4" width="16" height="6" rx="1.5"/><rect x="4" y="14" width="16" height="6" rx="1.5"/>',
 contact:'<path d="M4 5h16v11H9l-5 4V5z"/>',
 pay:'<rect x="2.5" y="5" width="19" height="14" rx="2.5"/><path d="M2.5 10h19M6 15h4"/>',
 orders:'<path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"/><path d="M8 7h8"/><path d="M8 11h8"/><path d="M8 15h4"/>',
 pub:'<path d="M12 3c4 2 6 6 6 10l-3 3H9l-3-3c0-4 2-8 6-10zM9 16l-2 5 5-2M15 16l2 5-5-2"/><circle cx="12" cy="10" r="1.5"/>'
};
const svg=n=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+IC[n]+'</svg>';
const NAV=[["style","Estilo"],["brand","Marca"],["prod","Productos"],["sec","Secciones"],["contact","Contacto"],["pay","Pagos"],["orders","Pedidos"],["pub","Publicar"]];
const head=(t,d)=>'<div class="t9h">'+t+(d?'<small>'+d+'</small>':'')+'</div>';
const sg=(l,k,v,o)=>`<div class="f"><span>${l}</span><div class="t9seg">${Object.entries(o).map(([a,b])=>`<button data-set="${k}|${a}" class="${a===v?"on":""}">${b}</button>`).join("")}</div></div>`;
const FN=Object.fromEntries(Object.entries(FONTS).map(([k,v])=>[k,v.n.split(" (")[0]]));

/* ---------- 3) Paneles ---------- */
let pStyle; // se define en "ESTILO EN 3 PESTAÑAS"
function pBrand(s){
  return head("Marca","Tu identidad: portada, logo y textos.")
  +`<div class="t9hero${s.hero?" has":""}" ${s.hero?`style="background-image:url('${safeCssUrl(s.hero)}')"`:""}>${s.hero?"":`<div class="ph"><b>Portada</b><span>Ideal horizontal, 1600×600</span></div>`}<div class="bar"><button class="b" data-up="hero">${s.hero?"Cambiar portada":"Subir portada"}</button>${s.hero?`<button class="b dng" data-clr="hero">Quitar</button>`:""}</div></div>`
  +`<div class="t9lg"><div class="t9lgi">${s.logo?`<img src="${safeHref(s.logo)}" alt="">`:`<span>Logo</span>`}</div><div class="t9lgb"><b>Logo</b><small>Se muestra grande arriba en tu web.</small><div class="t9act"><button class="b" data-up="logo">${s.logo?"Cambiar":"Subir logo"}</button>${s.logo?`<button class="b dng" data-clr="logo">Quitar</button>`:""}</div></div></div>`
  +`<div class="t9fav"><div class="t9favh"><i>${s.favEmoji||"🌐"}</i><div><b>Ícono de la pestaña</b><small>Tocá un emoji para elegirlo</small></div>${s.favEmoji?`<button type="button" data-favpick="">Quitar</button>`:""}</div><div class="t9favg">${FAVS.map(e=>`<button type="button" data-favpick="${e}" class="${s.favEmoji===e?"on":""}">${e}</button>`).join("")}</div></div>`
+F("Título","name",s.name)+F("Texto chico sobre el título (dejalo vacío para ocultarlo)","kicker",s.kicker,"text","Ej: Nueva colección")+F("Frase principal","tagline",s.tagline)+F("Texto del botón","cta",s.cta)
  +F("Título de “Quiénes somos”","aboutT",s.aboutT)+T("Quiénes somos","about",s.about,4);
}
const catList=s=>[...new Set([...(s.cats||[]),...s.productos.map(p=>p.cat).filter(Boolean)])];
const catSel=(s,i,p)=>`<label class="f"><span>Categoría</span><select data-a="productos" data-i="${i}" data-f="cat">${p.cat?"":`<option value="">Elegí una categoría…</option>`}${catList(s).map(c=>`<option value="${esc(c)}" ${c===p.cat?"selected":""}>${esc(c)}</option>`).join("")}</select></label>`;
const nuevoProd=c=>Object.assign(NEW_ITEM.productos(),{n:"",p:"",old:"",d:"",badge:"",img:"",cat:c||""});
const catCard=s=>`<div class="t9card"><b>Nueva categoría</b><div class="t9in"><input id="t9catin" placeholder="Ej: Remeras" maxlength="24"><button class="b pri" data-act="catadd">+ Agregar</button></div><small>Cada categoría es un grupo: agregás los productos adentro.</small></div>`;
function pProd(s){
  const row=(p,i)=>`<details class="t9r2" data-t9p="${i}" ${O.has(String(i))?"open":""}><summary><div class="t9th">${p.img?`<img src="${safeHref(p.img)}" alt="">`:esc((p.n||"?")[0])}</div><div class="nm"><b class="${p.n?"":"emp"}">${esc(p.n||"Sin nombre")}</b><span>${esc(p.p||"Sin precio")}</span></div><button type="button" class="t9x" data-t9del="${i}" title="Quitar producto" aria-label="Quitar producto">✕</button><i class="t9chev"></i></summary><div class="bd"><div class="t9ph"><button class="b" data-up="p:${i}">${p.img?"Cambiar foto":"Subir foto"}</button>${p.img?`<button class="b dng" data-clr="p:${i}">Quitar foto</button>`:""}</div>${A("productos",i,"n","Nombre",p.n)}<div class="row2">${A("productos",i,"p","Precio",p.p)}${A("productos",i,"old","Precio anterior",p.old)}</div>${A("productos",i,"d","Descripción",p.d)}<div class="row2">${catSel(s,i,p)}${A("productos",i,"badge","Etiqueta",p.badge,"Ej: Nuevo")}</div></div></details>`;
  const grp=(title,cat,rm)=>{const idx=s.productos.map((p,i)=>[p,i]).filter(x=>(x[0].cat||"")===cat);return `<div class="t9grp"><div class="t9gh"><b>${esc(title)}</b><span>${idx.length} prod.</span>${rm?`<button class="b dng" data-act="catrm" data-c="${esc(cat)}" title="Quitar categoría">✕</button>`:""}</div>${idx.map(x=>row(x[0],x[1])).join("")}<button class="b" data-act="addin" data-c="${esc(cat)}">+ Agregar producto</button></div>`;};
  const cl=catList(s),loose=s.productos.some(p=>!p.cat);
  return head("Productos","Creá una categoría y poné los productos adentro. Cada categoría se ve separada en tu web.")
  +catCard(s)
  +((!cl.length&&!loose)?`<div class="t9card" style="text-align:center"><b>Todavía no hay productos</b><small>Empezá creando una categoría (ej: Remeras, Tortas, Servicios).</small></div>`:"")
  +cl.map(c=>grp(c,c,true)).join("")
  +(loose?`<div class="t9grp"><div class="t9gh"><b>Elegí una categoría para estos</b></div>${s.productos.map((p,i)=>p.cat?"":row(p,i)).join("")}</div>`:"")
  +`<p class="t9n">Al borrar una categoría también se borran sus productos.</p>`;
}
function pSec(s){
  if(s.order.indexOf("gal")!==s.order.length-1){s.order=s.order.filter(k=>k!=="gal");s.order.push("gal");}
  const ks=s.order.filter(k=>k!=="gal"&&!(k==="pts"&&s.steps==="ticker"));
  return head("Secciones","Elegí cuáles mostrar y en qué orden. ✎ edita su contenido.")
  +`<div class="t9ls">${ks.map((k,i)=>`<div class="t9sr"><label class="tog"><input type="checkbox" data-k="sections.${k}" ${s.sections[k]?"checked":""}> ${SL[k]}</label><button class="b" data-t9="${route(k)}" title="Editar">✎</button><button class="b" data-mvs="${s.order.indexOf(k)}:-1" ${i?"":"disabled"}>↑</button><button class="b" data-mvs="${s.order.indexOf(k)}:1" ${i===ks.length-1?"disabled":""}>↓</button></div>`).join("")}`
  +`<div class="t9sr"><label class="tog"><input type="checkbox" data-k="marqOn" ${s.marqOn!==false?"checked":""}> Cinta animada</label><button class="b" data-t9="sec:marq" title="Editar">✎</button><span style="width:82px;flex:none"></span></div>`
  +`<div class="t9sr"><label class="tog"><input type="checkbox" data-k="announce.on" ${s.announce.on?"checked":""}> Barra de anuncio</label><button class="b" data-t9="sec:announce" title="Editar">✎</button><span style="width:82px;flex:none"></span></div></div>`;
}
function pSecEd(s,k){
  let b="";
  if(k==="pts")b=[0,1,2].map(i=>F("Beneficio "+(i+1),"points."+i,s.points[i])).join("");
  else if(k==="cta")b=F("Título de la banda","ctaT",s.ctaT,"text",s.tagline)+F("Texto del botón","cta",s.cta);
  else if(k==="gal")b=F("Título","galT",s.galT)+`<div class="t9gal">${s.gallery.map((g,i)=>`<div><img src="${safeHref(g)}" alt=""><button data-galrm="${i}">✕</button></div>`).join("")}</div><button class="b pri" data-upgal="1">+ Agregar fotos</button>`;
  else if(k==="test")b=F("Título","testT",s.testT)+s.testimonials.map((t,i)=>`<div class="t9card">${A("testimonials",i,"n","Nombre",t.n)}${AT("testimonials",i,"t","Opinión",t.t)}<button class="b dng" data-rm="testimonials:${i}">Quitar</button></div>`).join("")+`<button class="b" data-add="testimonials">+ Agregar opinión</button>`;
  else if(k==="faq")b=F("Título","faqT",s.faqT)+s.faq.map((q,i)=>`<div class="t9card">${A("faq",i,"q","Pregunta",q.q)}${AT("faq",i,"a","Respuesta",q.a)}<button class="b dng" data-rm="faq:${i}">Quitar</button></div>`).join("")+`<button class="b" data-add="faq">+ Agregar pregunta</button>`;
  if(k==="map")b=F("Dirección (se muestra en Google Maps)","dir",s.dir,"text","Ej: Av. Belgrano 123, Venado Tuerto")+`<p class="t9n">Escribí calle, número y ciudad (ej: Córdoba 1450, Rosario). Abajo ves cómo queda en el mapa. Si queda vacía, el mapa no se muestra.</p>`;
  else if(k==="cont")b=F("Título","contT",s.contT)+F("Teléfono","tel",s.tel,"tel")+F("Email","mail",s.mail,"email")+F("Dirección","dir",s.dir)+T("Horarios","horarios",s.horarios,3);
  if(k==="marq")b=F("Texto de la cinta","marqT",s.marqT!=null?s.marqT:(s.steps==="ticker"?(s.points||[]).filter(Boolean).join(", "):s.tagline),"text","Ej: Envíos gratis, Calidad garantizada")+`<p class="t9n">Separá con comas: entre cada palabra o frase se ve un punto. Se muestra en todos los estilos y se apaga con el toggle.</p>`;
  if(k==="announce")b=F("Texto del anuncio","announce.text",s.announce.text)+F("Link (opcional)","announce.link",s.announce.link,"url");
  return `<button class="t9bk" data-t9="sec">← Secciones</button>`+head(k==="announce"?"Barra de anuncio":k==="marq"?"Cinta animada":(SL[k]||"Sección"),"")+(k==="announce"?TOG("Mostrar la barra arriba","announce.on",s.announce.on):k==="marq"?TOG("Mostrar la cinta","marqOn",s.marqOn!==false):TOG("Mostrar esta sección","sections."+k,s.sections[k]))+b;
}
const ICWA='<svg viewBox="0 0 24 24" fill="currentColor"><path d="M20.5 3.5A11 11 0 0 0 3.2 17.3L2 22l4.8-1.2A11 11 0 1 0 20.5 3.5zM12 20.2a9 9 0 0 1-4.6-1.3l-.3-.2-2.8.7.8-2.7-.2-.3A9 9 0 1 1 12 20.2zm5-6.7c-.3-.1-1.6-.8-1.8-.9s-.4-.1-.6.1-.7.9-.8 1.1-.3.2-.6.1a7.4 7.4 0 0 1-3.7-3.2c-.3-.5.3-.5.8-1.5.1-.2 0-.3 0-.5l-.8-1.9c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.7a2.7 2.7 0 0 0 1.8-1.3 2.2 2.2 0 0 0 .2-1.3c-.1-.1-.3-.2-.6-.3z"/></svg>';
const ICIG='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg>';
function pContact(s){
  return head("Contacto","Aparecen como íconos en el pie de tu web.")
  +`<label class="f"><span>WhatsApp ( código de país, sin el + )</span><div class="t9in"><i class="t9ic wa">${ICWA}</i><input type="tel" data-k="wa" value="${esc(s.wa)}" placeholder="5493462123456"></div></label>`
  +`<label class="f"><span>Instagram</span><div class="t9in"><i class="t9ic ig">${ICIG}</i><input data-k="ig" value="${esc(s.ig)}" placeholder="@usuario"></div></label>`
  +F("Dirección del local","dir",s.dir,"text","Ej: Av. Belgrano 123, Venado Tuerto");
}
function pPay(s){
  const k=mp9.known&&mp9.sid===cloudStoreId,on=k&&mp9.on,err=!k&&mp9.err===cloudStoreId;
  return head("Pagos","Cobrá con Mercado Pago, directo a tu cuenta.")
  +`<div class="t9card${on?" on":""}"><div class="t9mp"><span class="t9logo"><img src="${MP_LOGO_URL}" alt="Mercado Pago"></span><div><b>${err?"No se pudo verificar":!k?"Verificando…":on?"Cuenta conectada":"Cuenta sin conectar"}</b><small>${err?"Revisá tu conexión y reintentá.":!k?"Consultando tu cuenta…":on?"ID de vendedor: "+esc(mp9.id):"Autorizá a TiendaOnline a cobrar por vos. No compartís tus claves."}</small></div></div>${err?`<button class="b" data-act="mpretry">Reintentar</button>`:!k?`<div class="t9sk"><i style="height:44px"></i></div>`:on?`<button class="b dng" data-act="mpoff">Desconectar</button>`:`<button class="b mpb" data-act="mpon">Conectar con Mercado Pago</button>`}</div>`
  +`<div class="t9card"><b>Envío a domicilio</b>${F("¿Cuánto cobrás el envío? ($)","shipCost",s.shipCost||"","text")}${F("Gratis si la compra llega a ($)","shipFree",s.shipFree||"","text")}<p class="t9n">Ejemplo: 3000 y 50000. Se cobra $3.000, y desde $50.000 es gratis. El retiro en el local no paga envío.</p></div>`
  +`<div class="t9card">${TOG("Mostrar medios de pago en el pie de la web","showPayFooter",s.showPayFooter!==false)}<p class="t9n">Visa, Mastercard, American Express, Naranja X, Maestro, Pago Fácil y Rapipago.</p></div>`;
}
   /* ---------- PANEL PEDIDOS ---------- */
let ordersCache = null;
let ordersLoading = false;
let ordersRealtime = null;
let lastV9 = null;
let ordersError = null; // <-- NUEVA VARIABLE

function pOrders(s){
  const sid = (typeof cloudStoreId !== "undefined" && cloudStoreId && !["undefined","null"].includes(String(cloudStoreId)))
              ? cloudStoreId : null;

  if(!supabaseClient || !sid){
    return head("Pedidos","Esperá a que cargue la tienda…");
  }
  
  if(ordersRealtime && ordersRealtime._sid !== sid){
    try{ supabaseClient.removeChannel(ordersRealtime); }catch(e){}
    ordersRealtime = null;
    ordersCache = null;
    ordersLoading = false;
  }
  if(ordersCache === null && !ordersLoading){
    ordersLoading = true;
    ordersError = null;
    console.log("Buscando pedidos para el Store ID:", sid);
    
    supabaseClient.from("wb_cart_orders").select("*")
      .eq("store_id", sid)
      .eq("status", "paid")
      .order("created_at", { ascending: false })
      .limit(200)
      .then(({ data, error }) => {
        ordersLoading = false;
        if (error) {
          console.error("Error Supabase:", error);
          ordersError = error.message || error.details || JSON.stringify(error);
          ordersCache = [];
        } else {
          ordersError = null;
          ordersCache = data || [];
        }
        if(v9 === "orders") renderPanel();
      });
  }
  
  if(!ordersRealtime){
    ordersRealtime = supabaseClient.channel("orders-" + sid)
      .on("postgres_changes", { event: "*", schema: "public", table: "wb_cart_orders", filter: "store_id=eq." + sid }, () => {
                ordersRefresh(sid);
      })
      .subscribe();
    ordersRealtime._sid = sid;
  }
  
  if(ordersCache === null){
    return head("Pedidos","Cargando…");
  }
  
  // FILTRO: Solo mostramos las órdenes que realmente están pagadas
  const orders = (ordersCache || []).filter(o => o.status === "paid");
  const paidOrders = orders.filter(o => o.fulfillment_status !== "cancelled");
  const now = new Date();
  const startMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const weekAgo = new Date(now.getTime() - 7*24*60*60*1000);
  const sum = (arr, f) => arr.reduce((a, o) => a + (Number(f(o)) || 0), 0);
  const totalAll = sum(paidOrders, o => o.total);
  const totalMonth = sum(paidOrders.filter(o => o.paid_at && new Date(o.paid_at) >= startMonth), o => o.total);
  const totalWeek = sum(paidOrders.filter(o => o.paid_at && new Date(o.paid_at) >= weekAgo), o => o.total);
  const money = n => "$" + Number(n || 0).toLocaleString("es-AR", { maximumFractionDigits: 2 });
  const fd = d => d ? new Date(d).toLocaleString("es-AR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }) : "—";

  const statBox = (label, value, sub) => `
    <div class="t9card" style="padding:14px;text-align:center">
      <div style="font-size:11px;color:var(--mut);font-weight:600;text-transform:uppercase;letter-spacing:.05em">${label}</div>
      <div style="font-size:22px;font-weight:800;margin:4px 0">${value}</div>
      ${sub ? `<div style="font-size:11px;color:var(--mut)">${sub}</div>` : ""}
    </div>`;

  const FSTATUS = {
    new:      { l: "Nuevo",      c: "#f5a623", icon: "🆕" },
    preparing:{ l: "Preparando", c: "#009ee3", icon: "📦" },
    shipped:  { l: "Enviado",    c: "#6c7bff", icon: "🚚" },
    delivered:{ l: "Entregado",  c: "#16c784", icon: "✅" },
    cancelled:{ l: "Cancelado",  c: "#ff5c6e", icon: "✕"  }
  };


  return `<div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:12px">
            ${head("Pedidos","Ventas con Mercado Pago. Se actualiza en vivo.")}
            <button class="b" data-orders-refresh="1" style="padding:8px 12px;font-size:16px;line-height:1;border-radius:10px;" title="Refrescar">🔄</button>
          </div>`
    + `<div style="display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin-bottom:6px">
        ${statBox("Facturado total", money(totalAll), paidOrders.length + " pedido" + (paidOrders.length === 1 ? "" : "s"))}
        ${statBox("Este mes", money(totalMonth), now.toLocaleDateString("es-AR", { month: "long" }))}
        ${statBox("Últimos 7 días", money(totalWeek))}
        ${statBox("Ticket promedio", money(paidOrders.length ? totalAll / paidOrders.length : 0), "por pedido")}
      </div>`
    + (ordersError 
      ? `<div class="t9card" style="text-align:center;padding:32px 20px;color:#ff5c6e">
           <b>Error al cargar:</b><br><span style="font-size:12px">${esc(ordersError)}</span><br><br>
           <span style="font-size:11px;color:var(--mut)">ID: ${esc(sid)}</span>
         </div>`
      : orders.length === 0
      ? `<div class="t9card" style="text-align:center;padding:32px 20px;color:var(--mut)">
          Todavía no tenés pedidos.<br><br>
          Cuando alguien pague, aparece acá.
         </div>`
      : `<div class="t9h2" style="margin-top:8px">Últimos ${orders.length} pedidos</div>
         <div style="display:flex;flex-direction:column;gap:4px">${orders.map(o=>ordCard(o,FSTATUS,money,fd)).join("")}</div>`)
    + `<p class="t9n">Los pedidos pagados quedan acá. El cliente además puede avisarte por WhatsApp.</p>`;
}

function t9copy(txt, msg){
  const done = () => { if(typeof UIToast === "function") UIToast(msg, "ok"); };
  function fb(){
    const t = document.createElement("textarea");
    t.value = txt; t.style.position = "fixed"; t.style.opacity = "0";
    document.body.appendChild(t); t.select();
    try{ document.execCommand("copy"); done(); }catch(e){}
    t.remove();
  }
  if(navigator.clipboard && navigator.clipboard.writeText){
    navigator.clipboard.writeText(txt).then(done).catch(fb);
  } else fb();
}
document.addEventListener("click", ev => {
  const m = ev.target.closest("[data-copy]");
  if(m){ t9copy(m.dataset.copy, m.dataset.msg || "Copiado"); return; }
  const b = ev.target.closest("[data-order-copy]");
  if(!b) return;
  const id = b.dataset.orderCopy;
  const order = (ordersCache || []).find(o => String(o.id) === id);
  if(!order) return;
  const items = Array.isArray(order.items) ? order.items : [];
  const txt = order.text || (
    "Pedido de " + (order.buyer || "") + "\n" +
    items.map(it => (it.q || 1) + "× " + (it.n || "?")).join("\n") +
    "\nTotal: $" + Number(order.total || 0).toLocaleString("es-AR") +
    (order.buyer_phone ? "\nTel: " + order.buyer_phone : "") +
    (order.buyer_email ? "\nEmail: " + order.buyer_email : "") +
    (order.delivery_address ? "\nDirección: " + order.delivery_address : "")
  );
  t9copy(txt, "Pedido copiado");
});

document.addEventListener("click", async ev => {
  const b = ev.target.closest("[data-order-fs]");
  if(!b) return;
  const [id, fs] = b.dataset.orderFs.split("|");
  if(!id || !fs) return;
  try {
    const { data, error } = await supabaseClient
      .from("wb_cart_orders")
      .update({ fulfillment_status: fs })
      .eq("id", id)
      .select("id");
    if(error || !data || !data.length){ if(typeof UIToast === "function") UIToast("No se pudo cambiar" + (error ? ": " + error.message : ""), "err"); return; }
    if(typeof UIToast === "function") UIToast("Estado actualizado", "ok");
    const o=(ordersCache||[]).find(x=>String(x.id)===id);
    if(o)o.fulfillment_status=fs;
    if(v9==="orders")renderPanel();
  } catch(e) {
    console.error("estado pedido:", e);
    if(typeof UIToast === "function") UIToast("No se pudo cambiar el estado", "err");
  }
});

document.addEventListener("click", ev => {
  if(!ev.target.closest("[data-orders-refresh]")) return;
  ordersCache = null;
  if(v9 === "orders") renderPanel();
});

/* ---------- FORMATO DE PRECIO: 12500 -> $12.500 ---------- */
function fmtBRL(inp){
  if(inp.dataset.fm) return;
  inp.dataset.fm = "1";
  function fmt(raw, caret){
    if(!/^[\s$\d.,]*$/.test(raw)) return null;
    var cut = raw.indexOf(",");
    var base = cut > -1 ? raw.slice(0, cut) : raw;
    var before = raw.slice(0, Math.min(caret, base.length)).replace(/\D/g, "").length;
    var digits = base.replace(/\D/g, "");
    if(!digits) return { v: "", c: 0 };
    var out = "$" + digits.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    var pos = 1, seen = 0;
    while(pos < out.length && seen < before){ if(/\d/.test(out[pos])) seen++; pos++; }
    if(cut < 0) return { v: out, c: pos };
    var full = out + "," + raw.slice(cut + 1).replace(/\D/g, "").slice(0, 2);
    return { v: full, c: caret > cut ? Math.min(out.length + caret - cut, full.length) : pos };
  }
  inp.addEventListener("input", function(){
    var r = fmt(inp.value, inp.selectionStart || inp.value.length);
    if(!r || r.v === inp.value) return;
    inp.value = r.v;
    try{ inp.setSelectionRange(r.c, r.c); }catch(e){}
  });
  var r0 = fmt(inp.value, inp.value.length);
  if(r0 && r0.v !== inp.value) inp.value = r0.v;
}

/* ---------- DIRECCIÓN DEL LOCAL: vista previa del mapa ---------- */
function attachDirAutocomplete(root){
  root.querySelectorAll('input[data-k="dir"]').forEach(function(inp){
    if(inp.dataset.ac) return;
    inp.dataset.ac = "1";
    inp.setAttribute("autocomplete","off");
    var lab = inp.closest("label") || inp.parentNode;
    var box = document.createElement("div");
    box.style.cssText = "display:none;border-radius:12px;overflow:hidden;border:1px solid var(--ln2,#1e283d)";
    var fr = document.createElement("iframe");
    fr.title = "Vista previa del mapa";
    fr.loading = "lazy";
    fr.style.cssText = "width:100%;height:180px;border:0;display:block";
    var tip = document.createElement("div");
    tip.textContent = "Así lo va a ver el cliente. Si no es el lugar correcto, agregá la ciudad (ej: Córdoba 1450, Rosario).";
    tip.style.cssText = "padding:8px 12px;font-size:12px;opacity:.7";
    box.appendChild(fr);
    box.appendChild(tip);
    lab.parentNode.insertBefore(box, lab.nextSibling);
    var timer = null, last = "";
    function upd(){
      var q = inp.value.trim();
      if(q.length < 4){ box.style.display = "none"; fr.removeAttribute("src"); last = ""; return; }
      if(q === last) return;
      last = q;
      fr.src = "https://www.google.com/maps?q=" + encodeURIComponent(q) + "&hl=es&output=embed";
      box.style.display = "block";
    }
    inp.addEventListener("input", function(){ clearTimeout(timer); timer = setTimeout(upd, 900); });
    upd();
  });
}

let slugInfo={sid:null,loaded:false,slug:"",changed:false};
async function slugLoad(){
  if(typeof cloudReady==="undefined"||!cloudReady||!supabaseClient||!cloudStoreId)return;
  if(slugInfo.sid===cloudStoreId&&slugInfo.loaded)return;
  try{
    const {data,error}=await supabaseClient.rpc("wb_store_slug_info",{p_store_id:cloudStoreId});
    if(error)throw error;
    slugInfo={sid:cloudStoreId,loaded:true,slug:data.slug||"",changed:!!data.changed};
    const si=$("t9slug");
    if(v9==="pub"&&(!si||si.disabled||si.dataset.t===undefined))renderPanel();
  }catch(e){console.error("slugLoad:",e);}
}
function pPub(s){
  const p=s.pub,can=slugInfo.loaded&&!slugInfo.changed;
  return head("Publicar","Tu web online con un click.")
  +`<div class="t9card pub${p?" on":""}"><b>${p?"Tu web está online":"Todavía no publicaste"}</b>${p?`<a href="${esc(p.url)}" target="_blank" rel="noopener">${esc(String(p.url).replace(/^https?:\/\//i,"").replace(/\/+$/,""))}</a><small>Actualizada: ${new Date(p.at).toLocaleString("es-AR")}</small>`:`<small>Queda online con link propio y HTTPS.</small>`}<button class="b pri" data-pub="go" id="t9go">${p?"Actualizar sitio":"Publicar sitio"}</button>${p?`<div class="t9act"><button class="b" data-pub="copy">Copiar link</button><button class="b" data-pub="open">Abrir</button><button class="b dng" data-pub="off">Despublicar</button></div>`:""}</div>`
  +`<div class="t9card t9lk${can?"":" used"}"><div class="t9lkh"><b>Link de tu tienda</b>${!slugInfo.loaded?`<em>Cargando…</em>`:can?`<em class="w">⚠️ Se puede cambiar solo una vez</em>`:`<em>🔒 Cambio ya usado</em>`}</div><div class="t9slug${can?"":" dis"}"><label class="t9sz" data-v="${esc(slugInfo.slug||"mitienda")}"><input id="t9slug" value="${esc(slugInfo.slug)}" placeholder="mitienda" maxlength="42" autocapitalize="none" autocomplete="off" spellcheck="false" ${can?"":"disabled"}></label><span>.tiendaonline.site</span></div><div class="t9sst" id="t9sst"></div>${can?`<button class="b pri" data-act="slugsave" disabled>Guardar</button>`:""}</div>`;
}
document.addEventListener("click",async ev=>{
  const b=ev.target.closest('[data-act="slugsave"]');if(!b||b.disabled)return;
  const i=$("t9slug");if(!i)return;
  const v=i.value.trim().toLowerCase().replace(/[^a-z0-9-]/g,"").replace(/^-+|-+$/g,"");
  if(v.length<3){UIToast("Mínimo 3 letras o números.","err");return;}
  if(v===slugInfo.slug){UIToast("Es el mismo link.","info");return;}
  const s=S(),pub=s&&s.pub;
  const ok=await UIConfirm({title:"Cambiar link",message:"Vas a cambiar tu link a "+v+".tiendaonline.site. Solo se puede hacer una vez."+(pub?" El link anterior deja de funcionar al actualizar el sitio.":""),confirmText:"Cambiar"});
  if(!ok)return;
  b.disabled=true;
  const {data,error}=await supabaseClient.rpc("change_store_slug",{p_store_id:cloudStoreId,p_slug:v});
  if(error){UIToast(error.message,"err",6000);b.disabled=false;return;}
  slugInfo.slug=data.slug;slugInfo.changed=true;
  UIToast(pub?"Link guardado. Tocá Actualizar sitio para aplicarlo.":"Link guardado.","ok",5000);
  renderPanel();
});

   /* Link de tienda: sufijo fijo + chequeo de disponibilidad */
const SLUG_RES=["www","app","admin","api","mail","smtp","panel","login","soporte","tienda","planes"];
let slugT=null,slugSeq=0;
function slugStatus(t,cls,ok){
  const e=$("t9sst"),b=document.querySelector('[data-act="slugsave"]');
  if(e){e.textContent=t;e.className="t9sst "+cls;}
  if(b)b.disabled=!ok;
}
document.addEventListener("input",ev=>{
  const i=ev.target;if(!i||i.id!=="t9slug"||i.disabled)return;
  const v=i.value.toLowerCase().replace(/[^a-z0-9-]/g,"");
  if(v!==i.value)i.value=v;
  i.dataset.t="1";
  i.parentNode.dataset.v=v||"mitienda";
  clearTimeout(slugT);slugSeq++;
  if(!v){slugStatus("","",false);return;}
  if(v===slugInfo.slug){slugStatus("Es tu link actual","",false);return;}
  if(v.length<3){slugStatus("Mínimo 3 caracteres","bad",false);return;}
  if(/^-|-$/.test(v)){slugStatus("No puede empezar ni terminar con guion","bad",false);return;}
  if(SLUG_RES.includes(v)){slugStatus("Ese nombre está reservado","bad",false);return;}
  slugStatus("Verificando…","chk",false);
  const my=++slugSeq;
  slugT=setTimeout(async()=>{
    const {data,error}=await supabaseClient.rpc("wb_check_slug",{p_slug:v});
    if(my!==slugSeq)return;
    if(error){slugStatus("No se pudo verificar. Probá de nuevo.","bad",false);return;}
    data?slugStatus(v+".tiendaonline.site está libre ✓","ok",true):slugStatus("Ese link ya está en uso","bad",false);
  },400);
});
const slugCss=document.createElement("style");
slugCss.textContent=`
.t9lkh{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}
.t9lkh b{font-size:16px}
.t9lkh em{font-style:normal;font-size:12.5px;font-weight:700;color:var(--mut,#6b7a94)}
.t9lkh em.w{color:#ffb020;background:#ffb02018;border:1px solid #ffb02044;padding:4px 10px;border-radius:99px}
.t9slug{display:flex;align-items:center;justify-content:center;min-height:60px;padding:0 16px;border:1px solid var(--ln2,#1e283d);border-radius:14px;background:var(--bg,#000);overflow:hidden;font-size:18px;font-weight:700;letter-spacing:-.01em}
.t9slug:focus-within{border-color:#1ea0ff;box-shadow:0 0 0 3px #1ea0ff33}
.t9slug.dis{opacity:.75;background:transparent;border-style:dashed}
.t9sz{display:inline-grid;min-width:3ch;max-width:100%;font:inherit}
.t9sz::after{content:attr(data-v);visibility:hidden;white-space:pre;grid-area:1/1;font:inherit}
.t9sz input{grid-area:1/1;width:100%;min-width:0;border:0!important;background:transparent!important;box-shadow:none!important;outline:none;padding:0!important;min-height:0!important;color:var(--tx,#eef3ff);font:inherit;text-align:left}
.t9slug span{flex:none;padding:0;color:var(--mut,#6b7a94);user-select:none;pointer-events:none}
.t9sst{min-height:18px;font-size:13px;font-weight:600;color:var(--mut,#6b7a94);text-align:center}
.t9sst:empty{min-height:0}
.t9sst.ok{color:#16c784}.t9sst.bad{color:#ff5c6e}.t9sst.chk{color:#ffb020}
`;
document.head.appendChild(slugCss);

/* ---------- 4) Rail + render ---------- */
renderTabs=function(){
  const cur=v9.split(":")[0];
  let h=NAV.map(([k,l])=>`<button class="rb${k===cur?" act":""}" data-view="${k}" data-t9="${k}">${svg(k)}<span>${l}</span></button>`).join("");
  if(window.IS_GLOBAL_ADMIN)h+='<button class="rb" data-admin-view="true"><i>👑</i><span>Admin</span></button>';
  h+='<button class="rb" data-metrics-view="true"><i>📊</i><span>Métricas</span></button>';
  $("tabs").innerHTML=h;
};
const TM={publicar:"pub",pagos:"pay"};
renderPanel=function(){
  const s=S(),p=$("panel");if(!s||!p)return;
  if(typeof cloudReady==="undefined"||!cloudReady){
    p.innerHTML='<div class="t9sk"><i style="height:30px;width:45%"></i><i style="height:44px"></i><i style="height:120px"></i><i style="height:120px"></i><i style="height:44px"></i></div>';
    return;
  }
  document.body.classList.remove("m-create");
  const a9=!!window.IS_GLOBAL_ADMIN;
  if(adm9!==a9){adm9=a9;renderTabs();}
  if(TM[tab]){v9=TM[tab];renderTabs();}
  if(v9 === "orders" && lastV9 !== "orders") ordersCache = null;
  lastV9 = v9;
  tab="look";
  const key=v9.split(":")[0],arg=v9.split(":")[1],sc=p.scrollTop;

  // ── GATE DE PLAN ─────────────────────────────────────────────
  // Bloquea paneles de edición si el plan está suspendido.
  // Excepciones: 'pay' (para renovar) y 'pub' (para ver estado).
  if(window.currentPlanAccess && window.currentPlanAccess.can_write === false
     && key !== "pay" && key !== "pub" && key !== "orders"){
    p.scrollTop = 0;
    p.innerHTML='<div class="t9h">🔒 Plan suspendido</div>'
      +'<div class="t9card" style="text-align:center;padding:32px 20px">'
      +'<p style="margin:0 0 20px;color:var(--mut);font-size:14px">Renová tu plan para seguir editando tu tienda.</p>'
      +'<button class="b pri" id="t9-pay-cta">Ver planes</button>'
      +'</div>';
    const cta = $("t9-pay-cta");
    if(cta) cta.onclick = () => { const b=$("bPlans"); if(b) b.click(); };
    return;
  }
  // ─────────────────────────────────────────────────────────────

  let h="";
  try{
    h=key==="style"?pStyle(s):key==="brand"?pBrand(s):key==="prod"?pProd(s):key==="sec"?(arg?pSecEd(s,arg):pSec(s)):key==="contact"?pContact(s):key==="pay"?pPay(s):key==="orders"?pOrders(s):pPub(s);
  }catch(e){console.error("editor-v9 panel:",e);h='<p class="t9n">No se pudo mostrar este panel.</p>';}
  p.innerHTML=h;p.scrollTop=sc;
  setTimeout(function(){
    p.querySelectorAll('input[data-f="p"],input[data-f="old"]').forEach(fmtBRL);
    attachDirAutocomplete(p);
  },0);
  if(key==="pay")mpLoad();
  if(key==="pub")slugLoad();
};
async function mpLoad(){
  if(typeof cloudReady==="undefined"||!cloudReady||!supabaseClient||!cloudStoreId)return;
  const sid=cloudStoreId;
  try{
    const {data,error}=await supabaseClient.from("wb_stores").select("mp_user_id").eq("id",sid).maybeSingle();
    if(error)throw error;
    if(sid!==cloudStoreId)return;
    const id=(data&&data.mp_user_id)?String(data.mp_user_id):"";
    const ch=!mp9.known||mp9.sid!==sid||mp9.id!==id;
    mp9={known:true,on:!!id,id:id,sid:sid};
    if(ch&&v9==="pay")renderPanel();
  }catch(e){
    console.error("mpLoad:",e);
    if(sid===cloudStoreId&&!(mp9.known&&mp9.sid===sid)&&mp9.err!==sid){mp9.err=sid;if(v9==="pay")renderPanel();}
  }
}
function open9(v,i){
  v9=v;if(i!=null){O.clear();O.add(String(i));}
  setOff(false);renderTabs();renderPanel();
  if(i!=null){const el=$("panel").querySelector('[data-t9p="'+i+'"]');if(el)el.scrollIntoView({block:"center",behavior:"smooth"});}
}

/* ---------- 5) Eventos del panel ---------- */
document.addEventListener("click",ev=>{
  if(ev.target.closest("[data-admin-view],[data-metrics-view]"))setOff(false);
  const b=ev.target.closest("[data-t9]");
  if(b){
    v9=b.dataset.t9;setOff(false);renderTabs();renderPanel();
    const p=$("panel");if(p)p.scrollTop=0;
    setTimeout(()=>{renderTabs();renderPanel();},0);   /* por si Métricas estaba activo */
    return;
  }
},true);
document.addEventListener("click",ev=>{
  if(ev.target.closest('[data-add="productos"]')){
    const s=S();if(!s)return;
    O.clear();O.add(String(s.productos.length-1));renderPanel();
    const p=$("panel");if(p)p.scrollTo({top:p.scrollHeight,behavior:"smooth"});
  }
  if(ev.target.closest('[data-act="mpretry"]')){mp9.err="";renderPanel();}
  if(ev.target.closest('[data-act="mpon"],[data-act="mpoff"]'))[1500,4000,9000].forEach(t=>setTimeout(mpLoad,t));
  if(ev.target.closest('[data-pub="go"],#bPub')){
    const s=S(),at=s&&s.pub&&s.pub.at,g=$("t9go");let n=0;
    if(g){g.disabled=true;g.textContent="Publicando…";}
    const iv=setInterval(()=>{n++;const c=S();if(((c&&c.pub&&c.pub.at)!==at)||n>90){clearInterval(iv);if(v9==="pub")renderPanel();}},1000);
  }
});
document.addEventListener("click",async ev=>{
  const b=ev.target.closest('[data-act="catadd"],[data-act="catrm"]');if(!b)return;
  const s=S();if(!s)return;
  if(b.dataset.act==="catadd"){
    const inp=$("t9catin"),v=(inp&&inp.value||"").trim();
    if(!v)return;
    s.cats=catList(s);
    if(!s.cats.includes(v))s.cats.push(v);
    s.sections.prod=true;
  }else{
    const c=b.dataset.c,n=s.productos.filter(p=>p.cat===c).length;
    if(n&&!await UIConfirm({title:"Borrar categoría",message:"Se borra “"+c+"” y sus productos ("+n+"). ¿Seguir?",confirmText:"Borrar",danger:true}))return;
    s.cats=catList(s).filter(x=>x!==c);
    s.productos=s.productos.filter(p=>p.cat!==c);
    O.clear();
  }
  commit(true);
});
document.addEventListener("click",ev=>{
  const b=ev.target.closest('[data-act="addin"]');if(!b)return;
  const s=S();if(!s)return;
  const p=nuevoProd(b.dataset.c);
  s.productos.push(p);s.sections.prod=true;
  O.clear();O.add(String(s.productos.length-1));
  commit(true);
});
document.addEventListener("keydown",ev=>{
  if(ev.key==="Enter"&&ev.target&&ev.target.id==="t9catin"){ev.preventDefault();const a=document.querySelector('[data-act="catadd"]');if(a)a.click();}
});
document.addEventListener("toggle",ev=>{
  const d=ev.target;
  if(d&&d.classList&&d.classList.contains("t9r2")){
    const i=d.getAttribute("data-t9p");
    if(d.open){O.clear();O.add(i);document.querySelectorAll(".t9r2[open]").forEach(x=>{if(x!==d)x.open=false;});}
    else O.delete(i);
  }
},true);
document.addEventListener("click",async ev=>{
  const b=ev.target.closest("[data-t9del]");if(!b)return;
  ev.preventDefault();ev.stopPropagation();
  const s=S();if(!s)return;
  const i=+b.dataset.t9del,p=s.productos[i];if(!p)return;
  const ok=await UIConfirm({title:"Quitar producto",message:"¿Quitar “"+(p.n||"este producto")+"”? No se puede deshacer.",confirmText:"Quitar",danger:true});
  if(!ok)return;
  if(s.demoSeed)delete s.demoSeed;
  s.productos.splice(i,1);O.clear();commit(true);
},true);
const _toast=window.UIToast;
window.UIToast=function(m){
  if(/Error al publicar|ublicado|online|Sitio despublicado|No se pudo despublicar/.test(String(m)))setTimeout(()=>{if(v9==="pub")renderPanel();},60);
  return _toast.apply(this,arguments);
};

function t9Dirty(){
  const s=S();
  if(!s||!s.pub||!s.pub.url)return false;
  const k="t9_pubsig2_"+cloudStoreId;
  const c=Object.assign({},s);delete c.pub;delete c.demoSeed;delete c.t9touched;
  if(Array.isArray(c.order))c.order=c.order.filter(x=>x!=="gal");
  const t=JSON.stringify(c,(key,v)=>v&&typeof v==="object"&&!Array.isArray(v)
    ?Object.fromEntries(Object.keys(v).sort().map(n=>[n,v[n]])):v);
  let h=5381;
  for(let i=0;i<t.length;i++)h=((h<<5)+h+t.charCodeAt(i))|0;
  const sig=String(h),at=String(s.pub.at||"");
  let saved=null,savedAt=null,dirty=false;
  try{saved=localStorage.getItem(k);savedAt=localStorage.getItem(k+"_at");}catch(e){}
  if(saved===null||savedAt!==at){
    try{localStorage.setItem(k,sig);localStorage.setItem(k+"_at",at);}catch(e){}
  }else dirty=saved!==sig;
  const sub=String(s.pub.url).match(/\/\/([a-z0-9-]+)\.tiendaonline\.site/i);
  if(sub&&slugInfo.loaded&&slugInfo.sid===cloudStoreId&&slugInfo.slug
     &&sub[1].toLowerCase()!==slugInfo.slug)dirty=true;
  return dirty;
}

window.addEventListener("click",ev=>{
  if(!ev.target.closest('[data-pub="go"],#bPub'))return;
  if(window.currentPlanAccess&&window.currentPlanAccess.can_write===false){
    ev.stopImmediatePropagation();ev.preventDefault();
    if(typeof UIToast==="function")UIToast("Plan suspendido. Renová desde ⭐ Plan.","err",4000);
    return;
  }
  try{window.__t9dirty=t9Dirty();}catch(e){console.warn("[t9dirty]",e);}
},true);

/* ---------- 6) Panel plegable ---------- */
const pe=document.querySelector(".pane-edit");
const tg=document.createElement("button");
tg.id="t9-tg";tg.type="button";
tg.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>';
document.body.appendChild(tg);
function place(){
  if(!pe)return;
  const off=document.body.classList.contains("t9-off"),r=pe.getBoundingClientRect();
  if(off){tg.style.left=r.right+"px";tg.style.top=r.top+"px";tg.style.height=r.height+"px";}
  else{tg.style.left=Math.max(r.right-17,8)+"px";tg.style.top=(r.top+r.height/2)+"px";tg.style.height="";}
}
function setOff(v){
  document.body.classList.toggle("t9-off",!!v);
  try{localStorage.setItem("t9_off",v?"1":"0");}catch(e){}
  tg.title=v?"Mostrar panel":"Ocultar panel";tg.setAttribute("aria-label",tg.title);place();
}
tg.onclick=()=>setOff(!document.body.classList.contains("t9-off"));
if("ResizeObserver" in window&&pe)new ResizeObserver(place).observe(pe);
addEventListener("resize",place);

/* ---------- 7) Edición sobre la página (script dentro de la vista previa) ---------- */
function __th(cfg){
  if(parent===window)return;
  var d=document,on=false,pos=(cfg&&cfg.p!=null)?+cfg.p:50;
  function send(o){o.th=1;parent.postMessage(o,"*");}
  addEventListener("message",function(e){if(e.source===parent&&e.data&&e.data.t9==="on"&&!on){on=true;go();}});
  send({a:"ready"});
  function heroEl(){
    var hu=(cfg&&cfg.hu)||"", norm=hu.replace(/^https?:\/\//,""), el=null, i, e, st, im, abs;
    try{ abs=new URL(hu,location.href).href; }catch(x){ abs=hu; }
    if(hu){
      var all=d.querySelectorAll("*");
      for(i=0;i<all.length;i++){
        e=all[i]; st=(e.getAttribute&&e.getAttribute("style"))||"";
        if(st.indexOf("url(")>-1 && (st.indexOf(hu)>-1||st.indexOf(norm)>-1)){ el=e; break; }
      }
      if(!el){
        im=d.querySelectorAll("img");
        for(i=0;i<im.length;i++){
          var s0=im[i].src||im[i].getAttribute("src")||"";
          if(s0.indexOf(hu)>-1||s0.indexOf(norm)>-1||s0===abs){ el=im[i]; break; }
        }
      }
    }
    if(!el) el=d.querySelector('img[style*="object-fit:cover"][style*="clamp(180px"]');
    return el;
  }
  function applyHero(){
    var e=heroEl(); if(!e)return;
    if(e.tagName==="IMG") e.style.objectPosition="50% "+pos+"%";
    else e.style.backgroundPosition="center "+pos+"%";
  }
  function go(){
    ["gesturestart","gesturechange"].forEach(function(n){d.addEventListener(n,function(e){e.preventDefault();});});
    var s=d.createElement("style");
    s.textContent='[data-t9p]{position:relative}.t9eb{position:absolute;top:10px;right:10px;z-index:30;display:inline-flex;align-items:center;gap:6px;padding:7px 12px;border-radius:99px;background:rgba(10,14,24,.9);color:#fff;border:1px solid rgba(255,255,255,.18);font:700 12px system-ui,sans-serif;cursor:pointer;box-shadow:0 6px 18px rgba(0,0,0,.35)}.t9eb svg{width:13px;height:13px}.t9eb:hover,.t9hb button:hover{background:#2f6bff}.t9hb{position:absolute;right:14px;bottom:14px;z-index:30;display:flex;align-items:center;gap:4px;padding:4px;border-radius:99px;background:rgba(10,14,24,.9);border:1px solid rgba(255,255,255,.18);box-shadow:0 6px 18px rgba(0,0,0,.35);user-select:none}.t9hb span{padding:0 8px 0 10px;font:600 12px system-ui,sans-serif;color:#cfe0ff}.t9hb button{all:unset;cursor:pointer;padding:7px 12px;border-radius:99px;font:700 12px system-ui,sans-serif;color:#fff}.t9drag{cursor:grab!important;touch-action:none}.t9drag:active{cursor:grabbing!important}.t9add{box-sizing:border-box;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;border:2px dashed color-mix(in srgb,var(--ac) 60%,transparent);border-radius:var(--r);color:var(--ac);background:color-mix(in srgb,var(--ac) 6%,transparent);cursor:pointer;transition:background .15s;position:relative;z-index:2}.t9add:hover{background:color-mix(in srgb,var(--ac) 16%,transparent)}.t9add span{font-size:44px;line-height:1;font-weight:300}.t9add b{font:700 14px system-ui,sans-serif}';
    d.head.appendChild(s);
    applyHero();
    var PEN='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg>';
    var PS=[].slice.call(d.querySelectorAll('section[id^="productos"]')),gi=0,ORD=(cfg&&cfg.o)||[];
    PS.forEach(function(P){
      var hs=P.querySelectorAll("h3"),last=null,g0=gi;
      for(var i=0;i<hs.length;i++){
                var el=hs[i].closest(".card")||hs[i];
        while(!el.classList.contains("card")&&el.parentElement&&el.parentElement.querySelectorAll("h3").length===1&&el.parentElement.tagName!=="SECTION"&&!el.parentElement.classList.contains("wrap"))el=el.parentElement;
        el.setAttribute("data-t9p",ORD.length?ORD[gi]:gi);gi++;
        var b=d.createElement("button");b.type="button";b.className="t9eb";b.innerHTML=PEN+"Editar";
        el.appendChild(b);
        last=el;
      }
      if(last){
        var add=d.createElement("div");add.className="t9add";
        add.setAttribute("data-sp",ORD.length?ORD[g0]:g0);
        add.innerHTML='<span>+</span><b>Agregar producto</b>';
        add.style.minHeight=Math.max(last.offsetHeight,160)+"px";
        last.parentNode.insertBefore(add,last.nextSibling);
      }
    });
    var tg=cfg&&cfg.h?heroEl():null,kind=tg?(tg.tagName==="IMG"?2:1):0;
    var hbHost=tg?(kind===2?tg.parentElement:tg):null;
    if(hbHost){
      if(getComputedStyle(hbHost).position==="static")hbHost.style.position="relative";
      var hb=d.createElement("div");hb.className="t9hb";
      hb.innerHTML=(tg?'<span>↕ Arrastrá la imagen</span><button data-o="full">'+(cfg.f?"◧ Foto al lado":"⛶ Ancho completo")+'</button>':'')+'<button data-o="edit">✎ Editar</button>';
      hbHost.appendChild(hb);
    }
    if(tg){
      tg.classList.add("t9drag");
      if(kind===2)tg.draggable=false;
      var drag=false,sy=0,sp=0,hh=400;
      function apply(){
        if(kind===1)tg.style.backgroundPosition="center "+pos+"%";
        else tg.style.objectPosition="50% "+pos+"%";
      }
      tg.addEventListener("pointerdown",function(e){
        if(e.target.closest("button,a,.t9hb"))return;
        e.preventDefault();
        try{tg.setPointerCapture(e.pointerId);}catch(x){}
        drag=true;sy=e.clientY;sp=pos;hh=tg.getBoundingClientRect().height||400;
      });
      d.addEventListener("pointermove",function(e){
        if(!drag)return;
        pos=Math.max(0,Math.min(100,sp-((e.clientY-sy)/hh)*100));
        apply();
      });
      function end(){
        if(!drag)return;drag=false;
        send({a:"heroPos",v:Math.round(pos)});
      }
      d.addEventListener("pointerup",end);
      d.addEventListener("pointercancel",end);
    }
    d.addEventListener("click",function(e){
      var eb=e.target.closest(".t9eb"),hbtn=e.target.closest(".t9hb button"),ad=e.target.closest(".t9add");
      if(eb){e.preventDefault();e.stopPropagation();var c=eb.closest("[data-t9p]");send({a:"prod",i:+c.getAttribute("data-t9p"),op:"edit"});return;}
      if(hbtn){e.preventDefault();e.stopPropagation();send(hbtn.getAttribute("data-o")==="full"?{a:"heroFull"}:{a:"sec",k:"brand",op:"edit"});return;}
      if(ad){e.preventDefault();e.stopPropagation();send({a:"padd",i:+ad.getAttribute("data-sp")});return;}
      var a=e.target.closest("a[href]");
      if((a&&a.getAttribute("href").charAt(0)!=="#")||e.target.closest("button.btn:not([data-cart])")){e.preventDefault();e.stopPropagation();}
    },true);
  }
}
   function __cart(c){
  var d=document,K="wb_cart_"+c.sid,cart=[],buyer="";
  // Idempotency key: se genera una vez por carrito y se reusa en todos los retries
  var idemKey;
  try { idemKey = localStorage.getItem(K+"_idem"); } catch(e){}
  if(!idemKey){
    idemKey = crypto.randomUUID();
    try { localStorage.setItem(K+"_idem", idemKey); } catch(e){}
  }
  try{cart=JSON.parse(localStorage.getItem(K)||"[]");}catch(e){}
  cart=cart.filter(function(l){if(l.n!=null&&(!c.items[l.i]||c.items[l.i].n!==l.n))l.i=c.items.findIndex(function(x){return x.n===l.n;});return c.items[l.i];});
  function num(t){var m=String(t||"").match(/[\d.,]+/);if(!m)return 0;var x=m[0];if(x.indexOf(",")>-1)x=x.replace(/\./g,"").replace(",",".");else if(/\.\d{3}(\.|$)/.test(x))x=x.replace(/\./g,"");return parseFloat(x)||0;}
  function money(n){return "$"+n.toLocaleString("es-AR");}
  function esc(t){return String(t).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/"/g,"&quot;");}
  function save(resetIdem){
    if(!cart.length || resetIdem){
      idemKey = crypto.randomUUID();
      try{ localStorage.setItem(K+"_idem", idemKey); }catch(e){}
    }
    try{ localStorage.setItem(K,JSON.stringify(cart)); }catch(e){}
  }
  function count(){return cart.reduce(function(a,l){return a+l.q;},0);}
  function total(){return cart.reduce(function(a,l){return a+num(c.items[l.i].p)*l.q;},0);}
  function shipping(){var m=d.getElementById("wc-method");if(!cart.length||(m&&m.value==="pickup")||(c.free&&total()>=c.free))return 0;return c.ship||0;}
  var st=d.createElement("style");
  st.textContent='#wc-btn{position:fixed;right:30px;bottom:80px;z-index:60;width:54px;height:54px;border-radius:50%;border:0;cursor:pointer;background:var(--acf);color:var(--ink);display:grid;place-items:center;box-shadow:0 8px 24px rgba(0,0,0,.35)}#wc-btn svg{width:26px;height:26px}#wc-btn b{position:absolute;top:-4px;right:-4px;min-width:20px;height:20px;padding:0 5px;border-radius:99px;background:#fff;color:#111;font:800 12px system-ui,sans-serif;display:grid;place-items:center}#wc-ov{position:fixed;inset:0;z-index:99990;background:rgba(0,0,0,.55);display:none}#wc-ov.on{display:block}#wc-dr{position:absolute;top:0;right:0;bottom:0;width:min(420px,100%);background:var(--bg);color:var(--tx);display:flex;flex-direction:column;box-shadow:-20px 0 60px rgba(0,0,0,.5);font-family:system-ui,sans-serif}.wc-h{display:flex;align-items:center;justify-content:space-between;padding:18px 20px;border-bottom:1px solid var(--ln);font-weight:800;font-size:18px}.wc-x{all:unset;cursor:pointer;font-size:26px;line-height:1;padding:0 6px}#wc-list{flex:1;overflow:auto;padding:8px 20px}.wc-r{display:flex;align-items:center;gap:12px;padding:14px 0;border-bottom:1px solid var(--ln)}.wc-r div{flex:1;min-width:0}.wc-r b{display:block;font-size:15px}.wc-r span{font-size:13px;opacity:.7}.wc-q{display:flex;align-items:center;gap:8px}.wc-q button{all:unset;cursor:pointer;width:28px;height:28px;border-radius:50%;border:1px solid var(--ln);display:grid;place-items:center;font-weight:800}.wc-e{padding:40px 0;text-align:center;opacity:.6}.wc-f{padding:16px 20px 20px;border-top:1px solid var(--ln);display:flex;flex-direction:column;gap:10px}.wc-f input{width:100%;padding:12px 14px;border-radius:12px;border:1px solid var(--ln);background:var(--cd);color:var(--tx);font-size:15px}.wc-t{display:flex;justify-content:space-between;font-weight:800;font-size:18px}.wcb{all:unset;box-sizing:border-box;cursor:pointer;text-align:center;padding:14px;border-radius:var(--br);font:800 15px system-ui,sans-serif;background:var(--acf);color:var(--ink)}.wcb.mp{background:#009ee3;color:#fff}.wcb.wa{background:transparent;color:var(--tx);border:2px solid var(--ln)}.wcb[disabled]{opacity:.5}.wc-m{font-size:13px;color:#ff6b6b;min-height:16px}#wc-ok{position:fixed;inset:0;z-index:99995;background:rgba(0,0,0,.6);display:grid;place-items:center;padding:20px}#wc-ok div{background:var(--bg);color:var(--tx);border-radius:20px;padding:30px;max-width:380px;text-align:center;display:flex;flex-direction:column;gap:14px;font-family:system-ui,sans-serif}#wc-ok h3{font-size:22px}.wc-hb{display:none;position:relative;width:40px;height:40px;border-radius:50%;border:0;cursor:pointer;background:var(--acf);color:var(--ink);place-items:center;flex:none;z-index:45}.wc-hb svg{width:22px;height:22px}.wc-hb b{position:absolute;top:-4px;right:-4px;min-width:18px;height:18px;padding:0 4px;border-radius:99px;background:#fff;color:#111;font:800 11px system-ui,sans-serif;display:grid;place-items:center}@media(max-width:760px){.wc-hb{display:grid}body.wc-hh #wc-btn{display:none}body.wc-hh header .wrap{padding-right:64px}}';
  d.head.appendChild(st);
      st.textContent+='#wc-dr{width:min(440px,100%);border-radius:20px 0 0 20px}@media(max-width:520px){#wc-dr{border-radius:0}}#wc-dr .wc-h{padding:20px 22px;font-size:20px}#wc-dr .wc-h em{font-style:normal;opacity:.55;font-weight:600;font-size:15px;margin-left:6px}#wc-dr .wc-x{width:36px;height:36px;display:grid;place-items:center;border-radius:50%;background:color-mix(in srgb,var(--tx) 8%,transparent);font-size:22px;padding:0}#wc-list{padding:4px 22px}#wc-dr .wc-r{display:flex;align-items:center;gap:14px;padding:16px 0}#wc-dr .wc-i{width:72px;height:72px;flex:none;border-radius:14px;object-fit:cover;background:var(--cd)}#wc-dr .wc-i.ph{display:grid;place-items:center;font-weight:800;font-size:26px;color:var(--acf);border:1px solid var(--ln)}#wc-dr .wc-d{flex:1;min-width:0;display:flex;flex-direction:column;gap:4px}#wc-dr .wc-d b{font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;display:block}#wc-dr .wc-d span{font-size:14px;opacity:.65}#wc-dr .wc-q{flex:none;display:inline-flex;align-items:center;gap:0;margin-top:6px;width:max-content;border:1px solid var(--ln);border-radius:99px}#wc-dr .wc-q button{width:32px;height:32px;border:0;border-radius:50%;font-size:17px}#wc-dr .wc-q b{display:inline;min-width:22px;text-align:center;font-size:14px}#wc-dr .wc-s{flex:none;align-self:flex-start;font-weight:800;font-size:15px;padding-top:2px}#wc-dr .wc-e{padding:60px 0}#wc-dr .wc-f{padding:18px 22px 22px;gap:12px;max-height:80%;overflow:auto}#wc-dr .wc-f input,#wc-dr .wc-f select{padding:13px 14px}.wc-form{display:none;flex-direction:column;gap:10px}#wc-dr.co .wc-form{display:flex}#wc-dr.co .wcb.go{display:none}#wc-dr:not(.co) .wcb.mp,#wc-dr:not(.co) .wcb.wa{display:none}.wc-bk{all:unset;display:none;cursor:pointer;text-align:center;font-size:14px;opacity:.7;padding:4px}#wc-dr.co .wc-bk{display:block}#wc-dr.empty .wc-f{display:none}';
      st.textContent+='html:has(#wc-ov.on){overflow:hidden}#wc-list,#wc-dr .wc-f{scrollbar-width:none;overscroll-behavior:contain}#wc-list::-webkit-scrollbar,#wc-dr .wc-f::-webkit-scrollbar{display:none}#wc-dr.co #wc-list{display:none}#wc-dr.co .wc-f{flex:1;min-height:0;max-height:none;border-top:0;padding:14px 22px 16px;gap:8px}#wc-dr.co .wc-f>*,#wc-dr.co .wc-form>*{flex:none}#wc-dr.co .wc-form{gap:8px}#wc-dr.co .wc-form input,#wc-dr.co .wc-form select{box-sizing:border-box;width:100%;height:44px;padding:0 14px!important}#wc-dr.co .wc-m{margin-top:auto}#wc-dr.co .wcb{padding:13px}@media(max-height:680px){#wc-dr .wc-h{padding:12px 22px}#wc-dr.co .wc-f{padding:10px 22px;gap:6px}#wc-dr.co .wc-form{gap:6px}#wc-dr.co .wc-form input,#wc-dr.co .wc-form select{height:38px}#wc-dr.co .wcb{padding:10px}}';
  var btn=d.createElement("button");btn.id="wc-btn";btn.type="button";btn.setAttribute("aria-label","Carrito");
  btn.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2 3h3l2.7 12.4a1 1 0 0 0 1 .8h8.9a1 1 0 0 0 1-.8L20 7H6"/></svg><b class="wcbd">0</b>';
  d.body.appendChild(btn);
  var hbtn=d.createElement("button");hbtn.type="button";hbtn.className="wc-hb";hbtn.setAttribute("aria-label","Carrito");
  hbtn.innerHTML=btn.innerHTML;
  var hd=d.querySelector("header");
  if(hd){
    if(getComputedStyle(hd).position==="static")hd.style.position="relative";
    var ctr=!!hd.querySelector('.wrap > div[style*="text-align:center"]')||hd.style.textAlign==="center";
    hbtn.style.cssText="position:absolute;right:14px;"+(ctr?"top:14px":"top:50%;margin-top:-20px");
    hd.appendChild(hbtn);
    d.body.classList.add("wc-hh");
  }
  var ov=d.createElement("div");ov.id="wc-ov";
  ov.innerHTML='<div id="wc-dr"><div class="wc-h"><span>Tu carrito<em id="wc-cnt"></em></span><button class="wc-x" data-wc="close">×</button></div><div id="wc-list"></div><div class="wc-f">'
    +'<div id="wc-ship" style="display:flex;justify-content:space-between;font-size:14px;opacity:.75"><span>Envío</span><span></span></div>'
    +'<div class="wc-t"><span>Total</span><span id="wc-tot"></span></div>'
    +'<div class="wc-form">'
      +'<input id="wc-name" placeholder="Tu nombre *" autocomplete="name">'
      +'<input id="wc-email" type="email" placeholder="Email *" autocomplete="email">'
      +'<input id="wc-phone" type="tel" placeholder="Teléfono (opcional)" autocomplete="tel">'
      +'<select id="wc-method" style="width:100%;padding:12px 14px;border-radius:12px;border:1px solid var(--ln);background:var(--cd);color:var(--tx);font-size:15px">'
        +'<option value="delivery">Envío a domicilio</option>'
        +'<option value="pickup">Retiro en el local</option>'
      +'</select>'
      +'<input id="wc-address" placeholder="Dirección de envío *" autocomplete="street-address">'
      +'<input id="wc-notes" placeholder="Notas (opcional)" maxlength="500">'
    +'</div>'
    +'<div class="wc-m" id="wc-msg"></div>'
    +'<button class="wcb go" data-wc="go">Finalizar compra</button>'
    +'<button class="wcb mp" data-wc="pay">Pagar con Mercado Pago</button>'
    +(c.wa?'<button class="wcb wa" data-wc="wa">Pedir por WhatsApp</button>':'')
    +'<button class="wc-bk" data-wc="back">← Volver al carrito</button>'
    +'</div></div>';
  d.body.appendChild(ov);
  function msg(t){d.getElementById("wc-msg").textContent=t||"";}
  function render(){
    var n=count();[].forEach.call(d.querySelectorAll(".wcbd"),function(x){x.textContent=n;});
    var l=d.getElementById("wc-list"),dr=d.getElementById("wc-dr");
    l.innerHTML=cart.length?cart.map(function(x,k){var it=c.items[x.i],u=num(it.p);return '<div class="wc-r">'+(it.img?'<img class="wc-i" src="'+esc(it.img)+'" alt="">':'<div class="wc-i ph">'+esc((it.n||"?").charAt(0))+'</div>')+'<div class="wc-d"><b>'+esc(it.n)+'</b><span>'+money(u)+'</span><div class="wc-q"><button data-wc="dec:'+k+'">−</button><b>'+x.q+'</b><button data-wc="inc:'+k+'">+</button></div></div><div class="wc-s">'+money(u*x.q)+'</div></div>';}).join(""):'<div class="wc-e">Tu carrito está vacío</div>';
    dr.classList.toggle("empty",!cart.length);
    if(!cart.length)dr.classList.remove("co");
    var sh=shipping(),row=d.getElementById("wc-ship"),m=d.getElementById("wc-method");
    row.style.display=c.ship&&cart.length&&(!m||m.value!=="pickup")?"flex":"none";
    row.lastChild.textContent=sh?money(sh):"Gratis";
    row.firstChild.textContent=sh&&c.free?"Envío (gratis si sumás "+money(c.free-total())+")":"Envío";
    d.getElementById("wc-tot").textContent=money(total()+sh);
    var h=d.getElementById("wc-cnt");if(h)h.textContent=n?"("+n+")":"";
  }
  function orderTxt(paid){
    var t=(paid?"¡Hola! Ya pagué mi pedido en ":"¡Hola! Quiero hacer este pedido en ")+c.name+(paid?" por Mercado Pago:":":")+"\n\n";
    cart.forEach(function(x){var it=c.items[x.i];t+="• "+x.q+" x "+it.n+" - "+it.p+"\n";});
    var sh=shipping();if(sh)t+="• Envío: "+money(sh)+"\n";
    t+="\nTotal: "+money(total()+sh);
    if(buyer)t+="\n\nDatos del cliente:";
    if(buyer)t+="\n• Nombre: "+buyer;
    var eF=(d.getElementById("wc-email")||{}).value||"";
    var pF=(d.getElementById("wc-phone")||{}).value||"";
    var mF=(d.getElementById("wc-method")||{}).value||"delivery";
    var aF=(d.getElementById("wc-address")||{}).value||"";
    var nF=(d.getElementById("wc-notes")||{}).value||"";
    if(eF)t+="\n• Email: "+eF;
    if(pF)t+="\n• Teléfono: "+pF;
    if(mF==="delivery"&&aF)t+="\n• Dirección: "+aF;
    else if(mF==="pickup")t+="\n• Retira en el local";
    if(nF)t+="\n• Notas: "+nF;
    return t;
  }
  function openWA(t){window.open("https://wa.me/"+c.wa+"?text="+encodeURIComponent(t),"_blank");}
  function open(){d.getElementById("wc-dr").classList.remove("co");ov.classList.add("on");render();}
  function add(i,el){
    var f=cart.filter(function(x){return x.i===i;})[0];
    if(f?f.q>=20:cart.length>=30){open();msg("Llegaste al máximo del carrito");return;}
    if(f)f.q++;else cart.push({i:i,q:1,n:(c.items[i]||{}).n});
    save(true);render();
        if(el){
      if(el._t9orig==null)el._t9orig=el.textContent;
      el.textContent="✓ Agregado";
      el.classList.add("ok");
      clearTimeout(el._t9tm);
      el._t9tm=setTimeout(function(){el.textContent=el._t9orig;el._t9orig=null;el.classList.remove("ok");},900);
    }
    btn.style.transition="transform .18s";btn.style.transform="scale(1.18)";setTimeout(function(){btn.style.transform="";},200);
  }
  btn.addEventListener("click",open);hbtn.addEventListener("click",open);
  d.addEventListener("click",function(e){
       var a=e.target.closest("[data-cart]");
    if(a){e.preventDefault();add(+a.getAttribute("data-cart"),a);return;}
    if(e.target===ov){ov.classList.remove("on");return;}
    var w=e.target.closest("[data-wc]");if(!w)return;
    var p=w.getAttribute("data-wc").split(":"),k=+p[1];
    if(p[0]==="close")ov.classList.remove("on");
    else if(p[0]==="go")d.getElementById("wc-dr").classList.add("co");
    else if(p[0]==="back")d.getElementById("wc-dr").classList.remove("co");
    else if(p[0]==="inc"){if(cart[k].q>=20){msg("Máximo 20 por producto");return;}cart[k].q++;save(true);render();}
    else if(p[0]==="dec"){cart[k].q--;if(cart[k].q<1)cart.splice(k,1);save(true);render();}
    else if(p[0]==="wa"){buyer=d.getElementById("wc-name").value.trim();if(!cart.length)return;if(!buyer){msg("Escribí tu nombre");return;}openWA(orderTxt(false));}
    else if(p[0]==="pay"){
      var nameV=(d.getElementById("wc-name").value||"").trim();
      var emailV=(d.getElementById("wc-email").value||"").trim();
      var phoneV=(d.getElementById("wc-phone").value||"").replace(/\D/g,"");
      var methodV=(d.getElementById("wc-method")||{}).value||"delivery";
      var addrV=(d.getElementById("wc-address").value||"").trim();
      var notesV=(d.getElementById("wc-notes").value||"").trim();
      buyer=nameV;
      if(!cart.length)return;
      if(!nameV){msg("Escribí tu nombre");return;}
      if(!emailV || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailV)){msg("Email inválido");return;}
      if(methodV==="delivery" && !addrV){msg("Escribí la dirección de envío");return;}
      if(w.getAttribute("data-busy"))return;
      if(w._lastClickAt && Date.now() - w._lastClickAt < 8000){
        msg("Esperá unos segundos antes de reintentar.");
        return;
      }
      w._lastClickAt = Date.now();
      if(!d.getElementById("wc-spin")){
        var sp=d.createElement("style");sp.id="wc-spin";
        sp.textContent='@keyframes wcspin{to{transform:rotate(360deg)}}.wcsp{display:inline-block;width:16px;height:16px;margin-right:10px;vertical-align:-3px;border:2px solid #fff;border-right-color:transparent;border-radius:50%;animation:wcspin .7s linear infinite}';
        d.head.appendChild(sp);
      }
      var old=w.innerHTML;
      function busy(t){w.setAttribute("data-busy","1");w.style.opacity=".9";w.style.cursor="wait";w.innerHTML='<span class="wcsp"></span>'+t;}
      function idle(){w.removeAttribute("data-busy");w.style.opacity="";w.style.cursor="";w.innerHTML=old;}
      msg("");busy("Procesando…");
      fetch(c.fn,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({
        store_id:c.sid,
        items:cart.map(function(x){return {index:x.i,qty:x.q,n:(c.items[x.i]||{}).n};}),
        buyer:{name:nameV,email:emailV,phone:phoneV},
        delivery_method:methodV,
        shipping:shipping(),
        total:total()+shipping(),
        delivery_address:methodV==="delivery"?addrV:"",
        notes:notesV,
        idempotency_key:idemKey
      })})
      .then(function(r){return r.json();})
      .then(function(j){
        if(j.init_point){
          busy("Redirigiendo a Mercado Pago…");
          if(window.top===window){location.href=j.init_point;return;}
          window.open(j.init_point,"_blank");
        }else msg(j.error||"No se pudo generar el pago");
        idle();
      })
      .catch(function(){msg("Error de conexión");idle();});
    }
  });
        (function(){
    var methodSel = d.getElementById("wc-method");
    var addrInput = d.getElementById("wc-address");
    if(!methodSel || !addrInput) return;
    var syncAddr = function(){
      addrInput.style.display = methodSel.value === "delivery" ? "" : "none";
    };
    methodSel.addEventListener("change", syncAddr);
    methodSel.addEventListener("change", function(){save(true);render();});
    syncAddr();
  })();

    /* Vuelta de Mercado Pago: el servidor verifica el pago antes de mostrar nada */
  try{
    var q=new URLSearchParams(window.__wbq||location.search),s2=q.get("status")||q.get("collection_status");
    var pid=q.get("payment_id")||q.get("collection_id"),ref=q.get("external_reference");
    if(s2==="approved"&&pid&&ref){
      fetch(c.vf,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({store_id:c.sid,payment_id:pid,ref:ref})})
      .then(function(r){return r.json();})
      .then(function(j){
        if(!j.ok||!j.text)return;
        cart=[];save();render();
        var ok=d.createElement("div");ok.id="wc-ok";
        ok.innerHTML='<div><h3>¡Pago confirmado!</h3><p>'+(c.wa?'Mandanos tu pedido por WhatsApp para coordinar la entrega.':'Tu pedido quedó registrado.')+'</p><button class="wcb">'+(c.wa?'Enviar pedido por WhatsApp':'Listo')+'</button></div>';
        ok.querySelector("button").onclick=function(){if(c.wa)openWA(j.text);ok.remove();};
        d.body.appendChild(ok);
      }).catch(function(){});
    }
    }catch(e){}
  addEventListener("pageshow",function(e){if(e.persisted){var b=d.querySelector('[data-wc="pay"]');if(b&&b.getAttribute("data-busy")){b.removeAttribute("data-busy");b.style.opacity="";b.style.cursor="";b.textContent="Pagar con Mercado Pago";}}});
  render();
}
const PAYCSS='<style>.wh-site-footer .wh-pay-head{font-size:14px!important;gap:10px!important}.wh-site-footer .wh-pay-head img{height:34px!important}.wh-site-footer .wh-pay-logos{gap:9px!important;max-width:640px}.wh-site-footer .wh-pay-chip{height:40px!important;min-width:60px!important;padding:5px 11px!important}.wh-site-footer .wh-pay-chip img{max-height:28px!important;max-width:72px!important}.wh-site-footer .wh-pay-chip.sq{padding:2px!important}.wh-site-footer .wh-pay-chip.sq img{max-height:100%!important;max-width:100%!important}@media(max-width:520px){.wh-site-footer .wh-pay-logos{display:grid!important;grid-template-columns:repeat(4,1fr)!important;gap:7px!important;width:100%;max-width:360px}.wh-site-footer .wh-pay-chip{min-width:0!important;width:100%!important;height:40px!important;padding:4px 6px!important}.wh-site-footer .wh-pay-chip img{max-height:24px!important;max-width:100%!important}.wh-site-footer .wh-pay-head img{height:30px!important}}</style>';
const _b9=buildSite;
buildSite=function(s){
  if(s.fab&&s.fab.label!=="WhatsApp")s.fab.label="WhatsApp";
  if(s.fab)s.fab.on=false;
  s.sections.gal=false;
  const _tx=String(s.marqT||"").trim(),_s1=(s.layout==="editorial"&&s.steps==="ticker")?Object.assign({},s,{steps:"line"}):s,_tk=_s1.steps==="ticker"?Object.assign({},_s1,{points:_tx?_tx.split(",").map(x=>x.trim()).filter(Boolean):_s1.points,sections:Object.assign({},_s1.sections,{pts:_s1.marqOn!==false})}):_s1;
  const _nl=Object.assign({},_tk,{nav:s.nav==="center"?"bar":s.nav,prod:(s.layout==="carta"&&(s.prod==="auto"||s.prod==="menu"))?"grid":s.prod,productos:(_tk.productos||[]).map(p=>Object.assign({},p,{link:""}))});
  let ord9=[];
  let h=_b9(_nl);
  try{
    h=h.replace(/<div style="text-align:center;margin-top:10px"><a class="btn sm"[^>]*>Escribinos<\/a><\/div>/g,"").replace(/<a class="btn sm"[^>]*>Escribinos<\/a>/g,"");
  }catch(e){console.error("hdr:",e);}
  try{
    const cl=catList(s);
    if(s.sections.prod&&s.layout!=="bio"&&cl.length){
      const parts=[];
      [["","Productos"]].concat(cl.map(c=>[c,c])).forEach(g=>{
        const idx=[];(s.productos||[]).forEach((p,i)=>{if((p.cat||"")===g[0])idx.push(i);});
        if(!idx.length)return;
        const m=_b9(Object.assign({},_nl,{productos:idx.map(i=>_nl.productos[i]),prodT:g[1]})).match(/<section id="productos"[\s\S]*?<\/section>/);
        if(!m)return;
        let sec=m[0].replace(/pagarConMP\('([^']*)', (\d+), this\)/g,(x,sid,n)=>"pagarConMP('"+sid+"', "+idx[+n]+", this)");
        if(parts.length)sec=sec.replace('<section id="productos"','<section id="productos-'+parts.length+'"');
        parts.push(sec);ord9=ord9.concat(idx);
      });
      const full=h.match(/<section id="productos"[\s\S]*?<\/section>/);
      if(full&&parts.length)h=h.replace(full[0],()=>parts.join(""));
    }
  }catch(e){console.error("cats sections:",e);}
  if(!(s.productos||[]).length)h=h.replace(/<section id="productos"[\s\S]*?<\/section>/,"");
  try{
    if(s.sections.prod&&s.layout!=="bio"&&(s.productos||[]).length){
      h=h.replace(/<button class="btn sm" onclick="pagarConMP\('[^']*', (\d+), this\)">Comprar<\/button>/g,'<button class="btn sm" data-cart="$1">Agregar al carrito</button>');
      h=h.replace(/<body[^>]*>/,m=>m+'<script>window.__wbq=location.search<\/script>');
      const cc={sid:(typeof cloudStoreId!=="undefined"&&cloudStoreId)||DB.cur,fn:SUPABASE_URL+"/functions/v1/mp-cart-checkout",vf:SUPABASE_URL+"/functions/v1/mp-order-verify",wa:String(s.wa||"").replace(/\D/g,""),name:s.name||"",ship:+String(s.shipCost||"").split(",")[0].replace(/\D/g,""),free:+String(s.shipFree||"").split(",")[0].replace(/\D/g,""),items:s.productos.map(p=>({n:p.n,p:p.p,img:p.img||""}))};
      const sc3="<script>("+__cart.toString()+")("+JSON.stringify(cc).replace(/</g,"\\u003c")+")<\/script>",j3=h.lastIndexOf("</body>");
      h=j3>-1?h.slice(0,j3)+sc3+h.slice(j3):h+sc3;
    }
  }catch(e){console.error("cart:",e);}
  try{
    h=h.split("grid-template-columns:repeat(4,1fr);gap:14px;grid-auto-rows:minmax(160px,auto)").join("grid-template-columns:repeat(4,1fr);gap:14px;grid-auto-rows:minmax(160px,auto);grid-auto-flow:dense");
  }catch(e){console.error("mosaic:",e);}
  try{
const mi=h.indexOf("animation:mq 32s linear infinite");
    if(mi>-1&&(s.marqOn===false||String(s.marqT||"").trim())){
      const st2=h.lastIndexOf("<div",mi),out=h.lastIndexOf("<div",st2-1),gt=h.indexOf(">",mi),cl=h.indexOf("</div>",gt);
      if(st2>-1&&out>-1&&cl>-1){
        const end=cl+"</div></div>".length;
        if(s.marqOn===false)h=h.slice(0,out)+h.slice(end);
        else{
          const tk=Array(8).fill(String(s.marqT).split(",").map(x=>esc(x.trim())).filter(Boolean).join(" &nbsp;•&nbsp; ")).join(" &nbsp;•&nbsp; ");
          h=h.slice(0,gt+1)+tk+" &nbsp;•&nbsp; "+tk+h.slice(cl);
        }
      }
    }
  }catch(e){console.error("marq:",e);}
  try{
    if(s.marqOn!==false&&!h.includes("animation:mq ")&&!/class="[^"]*\bticker\b/.test(h)){
      const raw=String(s.marqT||"").trim()||(s.steps==="ticker"?(s.points||[]).filter(Boolean).join(","):"")||s.tagline||s.name||"";
      const one=String(raw).split(",").map(x=>esc(x.trim())).filter(Boolean).join(" &nbsp;•&nbsp; ");
      if(one){
        const tk=Array(8).fill(one).join(" &nbsp;•&nbsp; ")+" &nbsp;•&nbsp; ";
        const band='<style>.t9mq{width:100%;overflow:hidden;padding:12px 0;background:var(--acf);color:var(--ink)}.t9mq>div{display:flex;width:max-content;animation:t9mq 32s linear infinite}.t9mq span{white-space:nowrap;font-weight:800;padding-right:.5em}@keyframes t9mq{to{transform:translateX(-50%)}}</style><div class="t9mq"><div><span>'+tk+'</span><span>'+tk+'</span></div></div>';
        let i=h.indexOf('<section id="productos"');
        if(i<0)i=h.indexOf("<footer");
        if(i<0)i=h.lastIndexOf("</body>");
        if(i>-1)h=h.slice(0,i)+band+h.slice(i);
      }
    }
  }catch(e){console.error("t9 cinta:",e);}
  try{
    h=h.split('style="height:38px;width:auto"').join('style="height:54px;width:auto;max-width:200px;object-fit:contain"');
    h=h.replace("</body>",()=>PAYCSS+'<style>.ticker .ht::after{content:"•";margin-left:40px;opacity:.85}section[id^=productos] .card{display:flex;flex-direction:column;height:100%}section[id^=productos] .card>div[style*="padding:16px"]{flex:1;display:flex;flex-direction:column}section[id^=productos] .card>div[style*="padding:16px"]>div:last-child{margin-top:auto}section[id^=productos] .card img{background:var(--cd);width:100%!important;height:auto!important;aspect-ratio:1/1!important;object-fit:contain!important;display:block!important;padding:4px!important;box-sizing:border-box!important}header,.wh-site-header,[class*="site-header"],footer,.wh-site-footer,[class*="site-footer"]{background:color-mix(in srgb,var(--ac) 28%,var(--bg))!important;color:var(--tx)!important;text-shadow:0 1px 1px rgba(0,0,0,.12)}header{border-bottom:3px solid var(--ac)!important;top:0!important;margin-top:0!important}footer,.wh-site-footer{border-top:3px solid var(--ac)!important}*{caret-color:transparent}input:focus,textarea:focus{caret-color:auto}body{cursor:default}a,button,select,summary,[data-cart],[data-wc],.btn{cursor:pointer}input,textarea{cursor:text}input[type=checkbox],input[type=radio],input[type=color],input[type=file]{cursor:pointer}</style></body>');
  }catch(e){console.error("pay css:",e);}
  try{
    const wn=String(s.wa||"").replace(/\D/g,""),ig=String(s.ig||"").replace(/^.*instagram\.com\//i,"").replace(/[^A-Za-z0-9._]/g,"");
    if(wn||ig){
      const lk=(u,l,c,i)=>'<a href="'+u+'" target="_blank" rel="noopener" aria-label="'+l+'" style="width:46px;height:46px;border-radius:50%;display:grid;place-items:center;background:'+c+';color:#fff;box-shadow:0 6px 18px rgba(0,0,0,.25)">'+i.replace("<svg",'<svg style="width:24px;height:24px"')+'</a>';
      const row='<div style="display:flex;justify-content:center;gap:14px;margin:6px 0 18px;position:relative;z-index:1">'+(wn?lk("https://wa.me/"+wn,"WhatsApp","#25d366",ICWA):"")+(ig?lk("https://instagram.com/"+ig,"Instagram","linear-gradient(45deg,#f9ce34,#ee2a7b 50%,#6228d7)",ICIG):"")+'</div>';
      h=h.replace('<div class="wh-footer-copy">',()=>row+'<div class="wh-footer-copy">');
    }
  }catch(e){console.error("social:",e);}
  try{
    if(s.hero&&s.heroPos!=null&&+s.heroPos!==50){
      const hp=Math.max(0,Math.min(100,+s.heroPos||0));
      h=h.split("') center/cover").join("') center "+hp+"% / cover");
      h=h.split("height:clamp(180px,34vw,400px);object-fit:cover").join("height:clamp(180px,34vw,400px);object-fit:cover;object-position:50% "+hp+"%");
    }
  }catch(e){console.error("heroPos:",e);}
    try{
    if(s.logo&&!(h.match(/<section id="nosotros"[\s\S]*?<\/section>/)||[""])[0].includes(safeHref(s.logo))){
      const lg='<img class="t9alogo" src="'+safeHref(s.logo)+'" alt="'+esc(s.name||"")+'" loading="lazy" style="display:block;width:min(260px,60%);height:auto;max-height:200px;object-fit:contain;margin:0 auto 18px">';
      let done=false;
      const at=(s.aboutT||"").trim();
      if(at){
        const escT=at.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");
        const re=new RegExp('(<h[1-4][^>]*>\\s*'+escT+'\\s*</h[1-4]>)');
        const mm=h.match(re);
        if(mm){h=h.replace(mm[1],function(){return lg+mm[1];});done=true;}
        if(!done){
          const secIdx=h.indexOf(at);
          if(secIdx>-1){
            const before=h.slice(0,secIdx);
            const secStart=before.lastIndexOf('<section');
            if(secStart>-1){
              const gt=h.indexOf('>',secStart);
              if(gt>-1){h=h.slice(0,gt+1)+lg+h.slice(gt+1);done=true;}
            }
          }
        }
      }
      if(!done){
        const sm=h.match(/<section[^>]*id="(?:about|nosotros|quienes|brand)"[^>]*>/i);
        if(sm)h=h.replace(sm[0],function(){return sm[0]+lg;});
      }
    }
  }catch(e){console.error("about logo:",e);}
  try{
    if(s===S()){
      const sc="<script>("+__th.toString()+")("+JSON.stringify({p:(s.heroPos==null?50:s.heroPos),h:!!s.hero,f:s.heroFull!==false,hu:s.hero||"",o:ord9})+")<\/script>",i=h.lastIndexOf("</body>");
      h=i>-1?h.slice(0,i)+sc+h.slice(i):h+sc;
    }
  }catch(e){console.error("editor-v9 preview:",e);}
  return h;
};

/* ---------- AJUSTES: beneficios sin número + CTA compacto ---------- */
function __fix(c){
  var d=document;
  var norm=function(t){return String(t||"").replace(/\s+/g," ").trim();};
  var all=[].slice.call(d.body.querySelectorAll("*")).filter(function(e){return !e.closest("script,style,.ticker,.t9mq");});

  /* Beneficios: ocultar los números */
  var found=c.pts.map(function(p){
    return all.filter(function(e){return norm(e.textContent)===norm(p);}).pop();
  }).filter(Boolean);
  if(found.length){
    var box=found[0].parentElement;
    while(box&&box!==d.body&&!found.every(function(e){return box.contains(e);}))box=box.parentElement;
    if(found.length<2)box=found[0].closest("section")||box;
    if(box&&box!==d.body){
      box.classList.add("t9nonum");
      [].forEach.call(box.querySelectorAll("*"),function(e){
        if(!e.children.length&&/^(0?[1-9]|[①②③])[.)]?$/.test(norm(e.textContent)))e.style.setProperty("display","none","important");
      });
    }
  }

  /* Contraste robusto: kicker, tagline y TÍTULO sobre imagen o color sólido */
  var _lum=function(c){
    var m=String(c||"").match(/\d+/g);
    if(!m||m.length<3)return 0.5;
    return (0.299*(+m[0])+0.587*(+m[1])+0.114*(+m[2]))/255;
  };
  var _bgInfo=function(el){
    var node=el.parentElement,img=false,rgb=null;
    while(node&&node!==d.documentElement){
      var cs=getComputedStyle(node);
      if(cs.backgroundImage&&cs.backgroundImage!=="none"){img=true;break;}
      if(cs.backgroundColor&&cs.backgroundColor!=="rgba(0, 0, 0, 0)"&&cs.backgroundColor!=="transparent"){rgb=cs.backgroundColor;break;}
      node=node.parentElement;
    }
    return {img:img,rgb:rgb};
  };
  var _paint=function(el,big){
    var info=_bgInfo(el),cs=getComputedStyle(el),fL=_lum(cs.color);
    if(info.img){
      /* Sobre imagen: SIEMPRE texto claro + outline oscuro pegado al glifo */
      if(fL<0.55)el.style.setProperty("color","#ffffff","important");
      el.style.setProperty("paint-order","stroke fill","important");
      el.style.setProperty("-webkit-text-stroke",(big?"2px":"0.7px")+" rgba(0,0,0,.55)","important");
      el.style.setProperty("text-shadow",
        "0 0 1px rgba(0,0,0,.95),"+
        "0 0 6px rgba(0,0,0,.75),"+
        "0 1px 2px rgba(0,0,0,.95),"+
        "0 -1px 2px rgba(0,0,0,.95),"+
        "1px 0 2px rgba(0,0,0,.95),"+
        "-1px 0 2px rgba(0,0,0,.95),"+
        "1px 1px 2px rgba(0,0,0,.9),"+
        "-1px -1px 2px rgba(0,0,0,.9)",
        "important");
    } else if(info.rgb){
      var bL=_lum(info.rgb);
      if(Math.abs(bL-fL)<0.4){
        el.style.setProperty("color",bL>0.5?"#111111":"#ffffff","important");
      }
    }
  };

  /* Título principal (h1) — también sobre imagen */
  var h1el=d.querySelector("h1");
  if(h1el)_paint(h1el,true);

  /* Kicker y tagline */
  [c.kicker,c.tagline].forEach(function(txt){
    if(!txt||!String(txt).trim())return;
    var targets=all.filter(function(e){
      return e.children.length===0&&norm(e.textContent)===norm(txt);
    });
    targets.forEach(function(el){_paint(el,false);});
  });

  /* Llamado a la acción: sin botón y más bajo */
  var h=c.cta&&all.filter(function(e){return /^H[2-4]$/.test(e.tagName)&&norm(e.textContent)===norm(c.cta);}).pop();
  if(!h)return;
  var sec=h.closest("section");
  if(!sec){sec=h.parentElement;while(sec.parentElement!==d.body&&!sec.querySelector(".btn"))sec=sec.parentElement;}
  if(!sec.querySelector(".btn")||sec.querySelector("h1,[data-cart]"))return;
  [].forEach.call(sec.querySelectorAll(".btn"),function(b){b.style.setProperty("display","none","important");});
  var set=function(e,k,v){e.style.setProperty(k,v,"important");};
  set(h,"margin","0");
  for(var e=h.parentElement;e;e=e.parentElement){
    var cs=getComputedStyle(e),bg=cs.backgroundImage!=="none"||cs.backgroundColor!=="rgba(0, 0, 0, 0)";
    var pad=e===sec?"12px":bg?"22px":"0";
    set(e,"padding-top",pad);set(e,"padding-bottom",pad);
    set(e,"min-height","0");set(e,"height","auto");
    if(e===sec)break;
  }
}
const _bFix=buildSite;
buildSite=function(s){
  const h=_bFix(s),sec=s.sections||{};
  const cfg={pts:sec.pts?(s.points||[]).filter(Boolean):[],cta:sec.cta?(s.ctaT||s.tagline||""):"",kicker:s.kicker||"",tagline:s.tagline||""};
  const add='<style>.t9nonum *::before{content:none!important}</style><script>('+__fix.toString()+')('+JSON.stringify(cfg).replace(/</g,"\\u003c")+')<\/script>';
  const i=h.lastIndexOf("</body>");
  return i>-1?h.slice(0,i)+add+h.slice(i):h+add;
};

/* ---------- FOTOS DE PRODUCTO: siempre 1:1 y completas ---------- */
function __sq(){
  var d=document;
  function set(e,o){for(var k in o)e.style.setProperty(k,o[k],"important");}
  function css(e){return getComputedStyle(e);}
  function legible(e){
    if(!e.matches(".btn,button,.btn *,button *"))set(e,{color:"var(--tx)","text-shadow":"none","-webkit-text-stroke":"0"});
  }
  /* marcar la portada */
  var t=d.querySelector("h1");
  if(t){
    while(t.parentElement&&t.parentElement!==d.body&&!t.parentElement.querySelector("h2,.card,[data-cart]"))t=t.parentElement;
    t.classList.add("t9top");
  }
  /* logo repetido en Quiénes somos: queda uno solo */
  [].forEach.call(d.querySelectorAll("img.t9alogo"),function(l){
    var z=l.closest("section")||l.parentElement.parentElement;
    if([].some.call(z.querySelectorAll("img"),function(i){return i!==l&&i.src===l.src;}))l.remove();
  });
  /* Contacto: sin botón de compra por WhatsApp ni de Instagram */
  [].forEach.call(d.querySelectorAll('#contacto a.btn[href*="wa.me"],#contacto a.btn[href*="instagram.com"]'),function(a){a.remove();});
  [].forEach.call(d.querySelectorAll('section[id^="productos"]'),function(sec){
    /* 1) fotos puestas como fondo: pasan a ser <img> */
    [].forEach.call(sec.querySelectorAll("*"),function(e){
      if(e.tagName==="IMG")return;
      var m=css(e).backgroundImage.match(/url\(["']?(.*?)["']?\)/);
      if(!m||m[1].indexOf("data:image/svg")===0)return;
      var img=d.createElement("img");img.src=m[1];img.alt="";
      set(e,{"background-image":"none"});
      if(e.textContent.trim()){legible(e);[].forEach.call(e.querySelectorAll("*"),legible);}
      e.insertBefore(img,e.firstChild);
    });
    /* 2) cada foto: cuadrada, entera y sin recortes del contenedor */
    [].forEach.call(sec.querySelectorAll("img"),function(img){
      var box=img.parentElement,w=img.getBoundingClientRect().width;
      /* texto encima de la foto: pasa abajo */
      if(css(img).position==="absolute"){
        [].forEach.call(box.children,function(c){
          if(c===img||css(c).position!=="absolute"||c.matches(".t9eb"))return;
          if(!c.textContent.trim()){set(c,{display:"none"});return;}
          set(c,{position:"static",background:"none"});
          legible(c);[].forEach.call(c.querySelectorAll("*"),legible);
        });
      }
      set(img,{position:"static",transform:"none","aspect-ratio":"1 / 1","object-fit":"contain","object-position":"center","min-height":"0","max-height":"none",display:"block",flex:"none"});
      var bs=css(box),fila=bs.display.indexOf("flex")>-1&&bs.flexDirection.indexOf("row")===0&&box.children.length>1;
      var dw=img.style.width;
      if(/px$/.test(dw)&&parseFloat(dw)<140)set(img,{width:dw,height:dw});   /* miniaturas de lista */
      else if(fila)set(img,{width:"40%",height:"auto","align-self":"flex-start"});
      else set(img,{width:"100%",height:"auto","max-width":"560px",margin:"0 auto"});
      /* soltar alturas fijas hasta llegar a la grilla */
      for(var e=box;e&&e!==sec&&!e.classList.contains("wrap");e=e.parentElement){
        var p=e.parentElement,grid=css(p).display.indexOf("grid")>-1;
        if(css(e).display.indexOf("grid")<0)set(e,{height:"auto","min-height":"0","max-height":"none","aspect-ratio":"auto"});
        if(grid){
          if(!e.classList.contains("card"))set(e,{"grid-row":"auto","grid-column":"auto"});
          set(p,{"grid-auto-rows":"auto","grid-template-rows":"none"});
          break;
        }
      }
    });
  });
}
const _bSq=buildSite;
buildSite=function(s){
  const pre='<style>html:not(.t9sq) section[id^=productos]{animation:t9in .01s 1.5s both}@keyframes t9in{from{opacity:0}to{opacity:1}}</style>';
  const h=_bSq(s).replace("</head>",()=>pre+"</head>"),sc="<script>("+__sq.toString()+")();document.documentElement.classList.add('t9sq')<\/script>",i=h.lastIndexOf("</body>");
  return i>-1?h.slice(0,i)+sc+h.slice(i):h+sc;
};

/* ---------- NOMBRE EN LA PESTAÑA: borra el SEO viejo y usa el Título de Marca ---------- */
const _bTit=buildSite;
buildSite=function(s){
  s.seoT="";s.seoD="";
  return _bTit(s);
};
/* ---------- PUBLICAR: un solo click ---------- */
let pubBusy=false,pubPass=false;
function pubWait(ms){return new Promise(r=>setTimeout(r,ms));}
function pubBtn(busy,txt){
  const b=$("bPub");if(!b)return;
  b.disabled=busy;b.style.opacity=busy?".75":"";
  if(txt)b.textContent=txt;
}
window.addEventListener("click",async ev=>{
  if(!ev.target.closest("#bPub"))return;
  if(pubPass){pubPass=false;return;}                 /* segunda pasada: publica */
  ev.preventDefault();ev.stopImmediatePropagation();
  if(pubBusy||!S())return;
  pubBusy=true;pubBtn(true,"⏳ Guardando…");
  try{
    /* primero sube las fotos y guarda (máx. 60 s), así no cambian después de publicar */
    await Promise.race([(async()=>{
      while(cloudBusy)await pubWait(200);
      clearTimeout(cloudSaveTimer);
      await saveCloudConfig();
    })(),pubWait(60000)]);
  }catch(e){console.error("guardar antes de publicar:",e);}
  const antes=S().pub&&S().pub.at,prevToast=window.UIToast;
  let fin=false;
  const toast=function(m){
    if(/publicado|Error al publicar|Iniciá sesión/i.test(String(m)))fin=true;
    return prevToast.apply(this,arguments);
  };
  window.UIToast=toast;
  pubBtn(false);pubPass=true;$("bPub").click();pubPass=false;
  pubBtn(true,"⏳ Publicando…");
  for(let n=0;n<360&&!fin&&(S().pub&&S().pub.at)===antes;n++)await pubWait(250);
  if(window.UIToast===toast)window.UIToast=prevToast;
  pubBusy=false;
  pubBtn(false,S().pub?"🚀 Actualizar":"🚀 Publicar");
},true);

/* ---------- 8) Acciones que llegan desde la vista previa ---------- */
function secAct(s,k,op){
  if(op==="edit"){open9(route(k));return;}
  if(op==="hide"){s.sections[k]=false;commit(true);UIToast("Sección oculta. Volvé a sumarla con + Sección.","info");return;}
  const o=s.order,dir=op==="up"?-1:1,i=o.indexOf(k);let j=i+dir;
  while(j>=0&&j<o.length&&!s.sections[o[j]])j+=dir;
  if(i<0||j<0||j>=o.length)return;
  [o[i],o[j]]=[o[j],o[i]];commit(true);
}
async function prodAct(s,i,op){
  const a=s.productos;
  if(op==="edit"){open9("prod",i);return;}
  if(op==="add"){a.splice(i+1,0,NEW_ITEM.productos());commit(true);open9("prod",i+1);return;}
  if(op==="up"||op==="down"){const j=i+(op==="up"?-1:1);if(j<0||j>=a.length)return;[a[i],a[j]]=[a[j],a[i]];commit(true);return;}
  if(op==="del"){
    const ok=await UIConfirm({title:"Quitar producto",message:"¿Quitar “"+((a[i]&&a[i].n)||"este producto")+"”?",confirmText:"Quitar",danger:true});
    if(ok){a.splice(i,1);commit(true);}
  }
}
function pickSec(s){
  const hid=s.order.filter(k=>!s.sections[k]&&k!=="gal");
  if(!hid.length){UIToast("Ya están todas las secciones en tu página.","info");return;}
  let m=$("t9-pop");if(m)m.remove();
  m=document.createElement("div");m.id="t9-pop";
  m.innerHTML='<div class="t9pc"><b>Agregar sección</b>'+hid.map(k=>'<button data-k="'+k+'">'+SL[k]+'</button>').join("")+'<button data-k="">Cancelar</button></div>';
  m.onclick=e=>{
    const b=e.target.closest("button");
    if(e.target!==m&&!b)return;
    m.remove();
    if(b&&b.dataset.k){s.sections[b.dataset.k]=true;commit(true);open9(route(b.dataset.k));}
  };
  document.body.appendChild(m);
}
addEventListener("message",ev=>{
  const d=ev.data;if(!d||d.th!==1)return;
  const w=$("pwrap");if(!w||![].slice.call(w.querySelectorAll("iframe")).some(f=>f.contentWindow===ev.source))return;
  const s=S();if(!s)return;
  if(d.a==="ready"){ev.source.postMessage({t9:"on"},"*");return;}
  if(window.currentPlanAccess&&window.currentPlanAccess.can_write===false){UIToast("Plan suspendido. Renová desde ⭐ Plan.","err",4000);return;}
  if(d.a==="padd"||(d.a==="prod"&&d.op!=="edit"))delete s.demoSeed;
  if(d.a==="sec")secAct(s,d.k,d.op);
  else if(d.a==="prod")prodAct(s,+d.i,d.op);
  else if(d.a==="padd"){const bp=s.productos[d.i];s.sections.prod=true;s.productos.push(nuevoProd(bp&&bp.cat));commit(true);open9("prod",s.productos.length-1);}
  else if(d.a==="addsec")pickSec(s);
  else if(d.a==="heroFull"){s.heroFull=s.heroFull===false;commit(true);}
  else if(d.a==="heroPos"){
    s.heroPos=Math.max(0,Math.min(100,+d.v||0));
    commit(false);
  }
});

/* ---------- 9) Estilos del editor ---------- */
const css=document.createElement("style");css.id="t9-css";
css.textContent=`
#bSignOut{cursor:pointer;transition:background .15s,border-color .15s,color .15s}
#bSignOut:hover{background:#ff5c6e!important;border-color:#ff5c6e!important;color:#fff!important}
body.t9-ready .main{transition:grid-template-columns .28s ease}
@media(min-width:901px){
body .main{grid-template-columns:clamp(520px,38vw,680px) minmax(0,1fr)!important}
body .pane-edit{height:100%!important;align-items:stretch!important}
body #tabs .rb{flex:1 1 0!important;height:auto!important;min-height:52px!important;max-height:110px!important;padding:4px 2px!important}
body #tabs.tabs{width:84px!important;flex:none!important;height:100%!important;align-self:stretch!important;gap:4px!important;padding:14px 6px!important;overflow-y:auto!important}
body.t9-off .main{grid-template-columns:106px minmax(0,1fr)!important}
body.t9-off .pane-edit{width:84px!important;min-width:84px!important}
body.t9-off .pane-edit #panel{display:none!important}}
body #tabs .rb{flex-direction:column!important;justify-content:center!important;align-items:center!important;gap:5px!important;text-align:center!important}
body #tabs .rb span{font-size:11px;line-height:1.1;white-space:nowrap}
body #tabs .rb.act::before{left:-6px}
@media(max-width:900px){#t9-tg{display:none}body #tabs .rb{flex:none!important;height:auto!important;min-height:52px!important;min-width:64px!important}}
#t9-tg{position:fixed;z-index:70;top:50%;margin-top:-18px;width:34px;height:34px;border-radius:50%;border:0;background:linear-gradient(135deg,#0a5cff,#1ea0ff 55%,#7fdcff);color:#fff;display:grid;place-items:center;cursor:pointer;padding:0;box-shadow:0 0 0 4px rgba(30,160,255,.18),0 8px 24px -4px #1ea0ff}
body.t9-off #t9-tg{margin-top:0;width:22px;border-radius:0 14px 14px 0;box-shadow:0 0 24px -4px #1ea0ff}
#t9-tg:hover{filter:brightness(1.15)}
#t9-tg svg{width:18px;height:18px;transition:transform .28s}
body.t9-off #t9-tg svg{transform:rotate(180deg)}
#tabs .rb{display:flex!important;flex-direction:column;align-items:center;justify-content:center;gap:5px;width:100%;border:0!important;border-radius:14px!important;background:transparent!important;color:var(--mut,#6b7a94)!important;font-family:inherit;font-size:11px!important;font-weight:600!important;line-height:1.1;cursor:pointer;position:relative}
#tabs .rb svg{width:22px;height:22px}
#tabs .rb i{font-style:normal;font-size:20px}
#tabs .rb:hover{color:var(--tx,#eef3ff)!important}
#tabs .rb.act{background:var(--ac-soft,#0c1c3d)!important;color:#fff!important}
#panel{padding:16px!important;display:flex!important;flex-direction:column;gap:14px!important}
.t9h{font-size:21px;font-weight:800;letter-spacing:-.02em}
.t9h small{display:block;margin-top:4px;font-size:13px;font-weight:500;color:var(--mut,#6b7a94);letter-spacing:0}
.t9h2{font-size:15px;font-weight:800;margin-top:6px}
.t9n{font-size:12.5px;color:var(--mut,#6b7a94);line-height:1.45}
.t9seg,.t9chips{display:flex;gap:4px;flex-wrap:wrap}
.t9seg{padding:4px;border-radius:12px;background:var(--bg3,#0d121e);border:1px solid var(--ln,#141b2b)}
.t9seg button{flex:1;padding:8px;border:0;border-radius:9px;background:transparent;color:var(--tx2,#9aa9c4);font-family:inherit;font-weight:600;font-size:13px;cursor:pointer;white-space:nowrap}
.t9seg button.on{background:var(--fire,#2f6bff);color:#fff}
.t9chips button{padding:6px 12px;border-radius:99px;border:1px solid var(--ln2,#1e283d);background:transparent;color:var(--tx2,#9aa9c4);font-family:inherit;font-weight:600;font-size:12px;cursor:pointer}
.t9chips button.on{background:var(--fire,#2f6bff);border-color:transparent;color:#fff}

.t9s{display:flex;flex-direction:column;gap:6px;padding:8px;border:1px solid var(--ln2,#1e283d);border-radius:14px;background:var(--bg2,#080b14);color:var(--tx,#eef3ff);text-align:left;font-family:inherit;cursor:pointer;transition:border-color .15s,transform .15s}
.t9s:hover{border-color:var(--ac,#3d8bff);transform:translateY(-2px)}
.t9s.on{border-color:var(--ac,#3d8bff);box-shadow:0 0 0 2px rgba(61,139,255,.35)}



.t9col{display:grid;grid-template-columns:repeat(5,1fr);gap:8px}
.t9col .f span{font-size:10px}
.t9col input[type=color]{height:38px;width:100%;padding:2px;border-radius:10px}
.t9up{display:flex;align-items:center;gap:10px}
.t9up span{flex:1;font-weight:600;font-size:14px}
.t9th{width:42px;height:42px;border-radius:10px;overflow:hidden;background:var(--fire,#2f6bff);display:grid;place-items:center;color:#fff;font-weight:800;flex-shrink:0}
.t9th img{width:100%;height:100%;object-fit:cover}
.t9r2{border:1px solid var(--ln,#141b2b);border-radius:14px;background:var(--bg2,#080b14)}
.t9r2>summary{list-style:none;display:flex;align-items:center;gap:10px;padding:10px;cursor:pointer}
.t9r2>summary::-webkit-details-marker{display:none}
.t9r2 .nm{flex:1;min-width:0;display:flex;flex-direction:column}
.t9r2 .nm b{font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.t9r2 .nm span{font-size:12px;color:var(--mut,#6b7a94)}
.t9r2 .bd{padding:2px 12px 14px;display:flex;flex-direction:column;gap:10px}
.t9act{display:flex;gap:6px;align-items:center;flex-wrap:wrap}
.t9act .sp{flex:1}
.t9ls{display:flex;flex-direction:column;gap:8px}
.t9sr{display:flex;align-items:center;gap:6px;padding:6px 8px;border:1px solid var(--ln,#141b2b);border-radius:12px;background:var(--bg2,#080b14)}
.t9sr .tog{flex:1}
.t9bk{align-self:flex-start;padding:6px 2px;border:0;background:none;color:var(--mut,#6b7a94);font-family:inherit;font-size:13px;cursor:pointer}
.t9bk:hover{color:var(--tx,#eef3ff)}
.t9card{display:flex;flex-direction:column;gap:12px;padding:16px;border:1px solid var(--ln2,#1e283d);border-radius:16px;background:var(--bg2,#080b14)}
.t9card.on{border-color:var(--ac,#3d8bff)}
.t9card small{display:block;color:var(--mut,#6b7a94);font-size:12.5px;margin-top:2px}
.t9card.pub a{color:var(--ac,#3d8bff);font-weight:700;overflow-wrap:anywhere}
.t9mp{display:flex;align-items:center;gap:12px}
.t9mp b{display:block;font-size:15px}
.t9logo{width:46px;height:46px;border-radius:12px;background:#009ee3;display:grid;place-items:center;padding:6px;flex-shrink:0}
.t9logo img{width:100%;height:100%;object-fit:contain}
.mpb{background:#009ee3!important;border:0!important;color:#fff!important;font-weight:800}
.t9gal{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.t9gal div{position:relative}
.t9gal img{width:100%;aspect-ratio:1;object-fit:cover;border-radius:10px}
.t9gal button{position:absolute;top:4px;right:4px;border:0;border-radius:6px;background:rgba(0,0,0,.65);color:#fff;cursor:pointer}
#t9-pop{position:fixed;inset:0;z-index:100000;display:grid;place-items:center;background:rgba(2,4,10,.6)}
.t9pc{width:min(320px,90vw);padding:18px;border-radius:18px;background:var(--bg2,#080b14);border:1px solid var(--ln2,#1e283d);display:flex;flex-direction:column;gap:8px}
.t9pc b{font-size:16px;margin-bottom:4px}
.t9pc button{padding:11px 14px;border:1px solid var(--ln2,#1e283d);border-radius:12px;background:var(--bg3,#0d121e);color:var(--tx,#eef3ff);font-family:inherit;font-weight:600;font-size:14px;text-align:left;cursor:pointer}
.t9pc button:hover{border-color:var(--ac,#3d8bff)}
#panel>*{width:100%;max-width:600px;margin-inline:auto;flex-shrink:0}
#panel .t9h{padding-bottom:12px;border-bottom:1px solid var(--ln,#141b2b)}
#panel .f input,#panel .f select{min-height:44px}
#panel .f textarea{min-height:84px}
#panel .row2{align-items:end}
#panel .b{min-height:40px;display:inline-flex;align-items:center;justify-content:center}
#panel .tog{min-height:46px}
body #tabs.tabs{scrollbar-width:none}
body #tabs.tabs::-webkit-scrollbar{display:none}
body .pane-edit::after{left:0!important;right:0!important;height:240px!important;background:radial-gradient(75% 100% at 50% 125%,#0a4fb555,transparent)!important}
#panel .t9sr .tog{min-height:30px}
#panel .t9sr .b{min-height:30px}
.t9in{display:flex;align-items:center;gap:10px}
.t9in input{flex:1;min-width:0}
.t9ic{width:44px;height:44px;border-radius:12px;display:grid;place-items:center;color:#fff;flex:none;font-style:normal}
.t9ic svg{width:24px;height:24px}
.t9ic.wa{background:#25d366}
.t9ic.ig{background:linear-gradient(45deg,#f9ce34,#ee2a7b 50%,#6228d7)}
.t9seg button{min-height:36px}
.t9r2>summary{min-height:62px}
.t9sr .tog{border:0;background:transparent;padding:6px 8px}
.t9sr .b{width:38px;padding:0!important}
.t9card>.b{width:100%}
.t9act{justify-content:flex-start}
.t9card.pub .t9act{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;width:100%}
.t9card.pub .t9act .b{width:100%;padding:0 6px}
.t9hero{position:relative;width:100%;aspect-ratio:16/6;border-radius:16px;border:1.5px dashed var(--ln2,#1e283d);background:var(--bg2,#080b14) center/cover no-repeat;overflow:hidden;display:grid;place-items:center}
.t9hero.has{border:1px solid var(--ln2,#1e283d)}
.t9hero .ph{display:flex;flex-direction:column;align-items:center;gap:4px;color:var(--mut,#6b7a94);font-size:12.5px}
.t9hero .ph b{font-size:15px;color:var(--tx,#eef3ff)}
.t9hero .bar{position:absolute;left:0;right:0;bottom:0;display:flex;gap:8px;justify-content:center;padding:10px;background:linear-gradient(transparent,rgba(0,0,0,.7))}
.t9hero:not(.has) .bar{position:static;background:none}
.t9lg{display:flex;align-items:center;gap:16px;padding:14px;border:1px solid var(--ln2,#1e283d);border-radius:16px;background:var(--bg2,#080b14)}
.t9lgi{width:104px;height:104px;border-radius:18px;background:var(--bg3,#0d121e);border:1px solid var(--ln2,#1e283d);display:grid;place-items:center;overflow:hidden;flex:none;color:var(--mut,#6b7a94);font-weight:700}
.t9lgi img{width:100%;height:100%;object-fit:contain;padding:8px}
.t9lgb{display:flex;flex-direction:column;gap:6px;min-width:0}
.t9lgb small{color:var(--mut,#6b7a94);font-size:12.5px}
.t9in input{background:var(--bg,#000);border:1px solid var(--ln2,#1e283d);border-radius:12px;padding:0 14px;min-height:44px;color:var(--tx,#eef3ff);font-size:15px;font-family:inherit}
.t9in input:focus{outline:none;border-color:#1ea0ff;box-shadow:0 0 0 3px #1ea0ff33}
.t9in input::placeholder{color:var(--mut,#6b7a94)}
.t9grp{display:flex;flex-direction:column;gap:10px;padding:12px;border:1px solid var(--ln2,#1e283d);border-radius:16px;background:var(--bg,#000)}
.t9gh{display:flex;align-items:center;gap:10px}
.t9gh b{flex:1;font-size:15px}
.t9gh span{color:var(--mut,#6b7a94);font-size:12px}
.t9gh .b{width:38px;padding:0!important}
#panel:has(.t9ls){overflow:hidden!important;padding-bottom:12px!important}
#panel:has(.t9ls)::after{display:none!important}
#panel .t9ls{flex:1 1 0;min-height:0;gap:6px;overflow-y:auto;scrollbar-width:none}
#panel .t9sr{flex:1 0 36px;min-height:36px;max-height:none;padding:2px 10px}
#panel iframe[title="Vista previa del mapa"]{height:clamp(200px,32vh,300px)!important}
@media(prefers-reduced-motion:reduce){.main,#t9-tg svg{transition:none}}
*{caret-color:transparent}
input:focus,textarea:focus{caret-color:auto}
body{cursor:default}
a,button,select,summary,label.tog,.rb,.t9s,[data-t9],[data-act]{cursor:pointer}
input,textarea{cursor:text}
input[type=checkbox],input[type=radio],input[type=color],input[type=file]{cursor:pointer}
`;
document.head.appendChild(css);
const t9pc=document.createElement("style");
t9pc.textContent=`
.t9r2>summary{gap:10px}
.t9r2[open]{border-color:var(--ac,#3d8bff)}
.t9r2 .nm b.emp{color:var(--mut,#6b7a94);font-weight:600}
.t9r2 .bd{gap:12px}
.t9x{flex:none;width:34px;height:34px;padding:0;display:grid;place-items:center;border-radius:10px;border:1px solid var(--ln2,#1e283d);background:transparent;color:#ff5c6e;font-size:14px;cursor:pointer;transition:background .15s,color .15s}
.t9x:hover{background:#ff5c6e;border-color:#ff5c6e;color:#fff}
.t9chev{flex:none;width:0;height:0;border-left:5px solid transparent;border-right:5px solid transparent;border-top:6px solid var(--mut,#6b7a94);transition:transform .2s}
.t9r2[open] .t9chev{transform:rotate(180deg)}
.t9ph{display:flex;gap:8px}
.t9ph .b{flex:1}
`;
document.head.appendChild(t9pc);

/* ---------- FAVICON ---------- */
const FAVS="🛍️ 🛒 🏪 🏷️ 📦 🎁 👕 👗 👟 🧢 👜 💍 👓 ⌚ 💄 💅 💈 🌸 🌿 🪴 🍔 🍕 🍰 🧁 🍫 ☕ 🧉 🍷 🐶 🐱 🧸 ⚽ 🚲 🔧 📱 💻 🎨 ⭐ 🔥 💎".split(" ");
document.addEventListener("click",ev=>{
  const b=ev.target.closest("[data-favpick]");if(!b)return;
  const s=S();if(!s)return;
  s.favEmoji=b.dataset.favpick;
  commit(true);
});
const favCss=document.createElement("style");
favCss.textContent=`
.t9fav{display:flex;flex-direction:column;gap:12px;padding:14px;border:1px solid var(--ln2,#1e283d);border-radius:18px;background:radial-gradient(120% 80% at 50% 0,#0a4fb533,transparent 70%),var(--bg2,#080b14)}
.t9favh{display:flex;align-items:center;gap:12px}
.t9favh i{width:52px;height:52px;flex:none;display:grid;place-items:center;border-radius:14px;font-style:normal;font-size:28px;background:var(--bg3,#0d121e);box-shadow:0 0 0 1px #1ea0ff66,0 8px 24px -8px #1ea0ff}
.t9favh div{flex:1;min-width:0}
.t9favh b{display:block;font-size:15px}
.t9favh small{font-size:12px;color:var(--mut,#6b7a94)}
.t9favh button{padding:7px 12px;border-radius:99px;border:1px solid var(--ln2,#1e283d);background:transparent;color:var(--mut,#6b7a94);font-family:inherit;font-weight:600;font-size:12px;cursor:pointer}
.t9favg{display:grid;grid-template-columns:repeat(8,1fr);gap:6px}
.t9favg button{aspect-ratio:1;min-width:0;padding:0;display:grid;place-items:center;border:1px solid transparent;border-radius:12px;background:var(--bg3,#0d121e);font-size:22px;line-height:1;cursor:pointer;transition:transform .15s,border-color .15s,box-shadow .15s}
.t9favg button:hover{transform:translateY(-2px) scale(1.12);border-color:#1ea0ff}
.t9favg button.on{border-color:#7fdcff;background:linear-gradient(135deg,#0a5cff,#1ea0ff);box-shadow:0 0 18px -2px #1ea0ff}
`;
document.head.appendChild(favCss);
const _bFav=buildSite;
buildSite=function(s){
  let h=_bFav(s);
  if(s.favEmoji){
    const ic="data:image/svg+xml,"+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><text x="50" y="54" font-size="84" text-anchor="middle" dominant-baseline="middle">'+s.favEmoji+'</text></svg>');
    h=h.replace(/<link[^>]*rel=["'](?:shortcut )?icon["'][^>]*>/gi,"").replace("</head>",()=>'<link rel="icon" href="'+ic+'"></head>');
  }
  try{
    if(s.showPayFooter!==false){
      const PM=[
        "https://i.postimg.cc/SxYFyFcq/visa.webp",
        "https://i.postimg.cc/t4nQXQFj/images-%2815%29.png",
        "https://i.postimg.cc/bwSczc1X/logo-amex-portada.jpg",
        "https://i.postimg.cc/vZxFQFf2/channels4-profile.jpg",
        "https://i.postimg.cc/sgGdVd7T/visa-debito-ee7cdc2509.png",
        "https://i.postimg.cc/4xHkJkV5/images-%2816%29.png",
        "https://i.postimg.cc/Y9zBJ6YM/mercadopago-logo-png-seeklogo-199533.png",
        "https://i.postimg.cc/YqsBKqGb/images-%2817%29.png",
        "https://i.postimg.cc/KzDhdPBZ/4fa71efa2b42e14c3384c91c67a3e111bd336e9a-1920x1080.avif",
        "https://i.postimg.cc/G2CHFjbC/mercadopago-logo-square-rounded-mercadopago-logo-free-download-mercadopago-logo-free-png.webp"
      ];
      const tags='<link rel="preconnect" href="https://i.postimg.cc" crossorigin>'+PM.map(u=>'<link rel="preload" as="image" href="'+u+'">').join("");
      h=h.replace("</head>",()=>tags+"</head>");
    }
  }catch(e){console.error("pm preload:",e);}
  return h;
};

/* ---------- PEDIDOS: tarjeta nueva ---------- */
const ordOpen=new Set();
function ordCard(o,FSTATUS,money,fd){
  const items=Array.isArray(o.items)?o.items:[];
  const cur=o.fulfillment_status||"new";
  const fs=FSTATUS[cur]||FSTATUS.new;
  const pickup=o.delivery_method==="pickup";
  const tel=String(o.buyer_phone||"").replace(/\D/g,"").replace(/^0+/,"").replace(/^54/,"").replace(/^9/,"").replace(/^(\d{2,4})15(\d{6,8})$/,(m,a,b)=>m.length===12?a+b:m);
  const line=(ic,txt,cp)=>{const i=`<i>${ic}</i><span>${esc(txt)}</span>`;return cp?`<button type="button" class="t9ol t9cp" data-copy="${esc(txt)}" data-msg="Copiado" title="Tocá para copiar">${i}<em>📋</em></button>`:`<div class="t9ol">${i}</div>`;};
  return `<details name="t9ped" class="t9o" style="--c:${fs.c}" data-oid="${esc(o.id)}" ${ordOpen.has(String(o.id))?"open":""}>
    <summary>
      <div class="t9oa">${esc((String(o.buyer||"").trim()[0]||"?").toUpperCase())}</div>
      <div class="t9on"><b>${esc(o.buyer||"Sin nombre")}</b><span>${fd(o.paid_at||o.created_at)} · ${pickup?"Retiro":"Envío"}</span></div>
      <div class="t9ot"><b>${money(o.total)}</b><span>${fs.l}</span></div>
      <i class="t9ar"></i>
    </summary>
    <div class="t9ob">
      <div class="t9oi">${items.map(ordItem).join("")}</div>
      <div class="t9oc">
        ${o.buyer_email?line("📧",o.buyer_email,true):""}
        ${tel?`<a class="t9ol" href="https://wa.me/549${tel}" target="_blank" rel="noopener"><i>💬</i><span>+54${tel}</span><em>↗</em></a>`:""}
        ${!pickup&&o.delivery_address?line("📍",o.delivery_address,true):""}
        ${pickup?line("🏪","Retira en el local"):""}
        ${o.notes?line("📝",o.notes):""}
      </div>
      <div class="t9os">${["new","preparing","shipped","delivered"].map(k=>`<button type="button" style="--c:${FSTATUS[k].c}" class="${cur===k?"on":""}" data-order-fs="${esc(o.id)}|${k}"><i>${FSTATUS[k].icon}</i>${FSTATUS[k].l}</button>`).join("")}</div>
      <div class="t9of">
        <button type="button" data-order-copy="${esc(o.id)}">📋 Copiar</button>
        <button type="button" class="x${cur==="cancelled"?" on":""}" data-order-fs="${esc(o.id)}|cancelled">✕ ${cur==="cancelled"?"Cancelado":"Cancelar pedido"}</button>
        ${o.payment_id?`<button type="button" class="t9mpid" data-copy="${esc(o.payment_id)}" data-msg="ID de Mercado Pago copiado" title="Tocá para copiar"><b>MP</b>${esc(o.payment_id)} 📋</button>`:""}
      </div>
    </div>
  </details>`;
}
document.addEventListener("toggle",ev=>{
  const d=ev.target;
  if(!d||!d.classList||!d.classList.contains("t9o"))return;
  if(d.open)ordOpen.add(d.dataset.oid);else ordOpen.delete(d.dataset.oid);
},true);
const ordCss=document.createElement("style");
ordCss.textContent=`
.t9o{border:1px solid var(--ln2,#1e283d);border-radius:16px;background:var(--bg2,#080b14);overflow:hidden;transition:border-color .2s}
.t9o+.t9o{margin-top:6px}
.t9o[open],.t9o:hover{border-color:var(--c)}
.t9o summary{list-style:none;display:flex;align-items:center;gap:12px;padding:12px 14px;cursor:pointer}
.t9o summary::-webkit-details-marker{display:none}
.t9oa{width:42px;height:42px;flex:none;display:grid;place-items:center;border-radius:50%;font-weight:800;font-size:17px;color:var(--c);border:2px solid var(--c)}
.t9on{flex:1;min-width:0}
.t9on b,.t9on span{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.t9on b{font-size:15px;text-transform:capitalize}
.t9on span{font-size:12px;color:var(--mut,#6b7a94)}
.t9ot{flex:none;display:flex;flex-direction:column;align-items:flex-end;gap:3px}
.t9ot b{font-size:16px;font-weight:800}
.t9ot span{padding:2px 9px;border-radius:99px;font-size:11px;font-weight:700;color:var(--c);border:1px solid var(--c)}
.t9ob{display:flex;flex-direction:column;gap:10px;padding:0 14px 14px}
.t9oi{border-top:1px solid var(--ln,#141b2b)}
.t9oi div{display:flex;gap:10px;padding:8px 2px;font-size:13px;border-bottom:1px solid var(--ln,#141b2b)}
.t9oi i{font-style:normal;font-weight:800;color:var(--c)}
.t9oc{display:flex;flex-direction:column;border-radius:12px;background:var(--bg3,#0d121e);overflow:hidden}
.t9ol{display:flex;align-items:center;gap:10px;padding:9px 12px;font-size:13px;color:inherit;text-decoration:none}
.t9ol i{font-style:normal}
.t9ol span{flex:1;min-width:0;overflow-wrap:anywhere}
.t9ol em{font-style:normal;color:var(--mut,#6b7a94)}
a.t9ol:hover{background:#1ea0ff1f}
.t9os{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}
.t9os button{display:flex;flex-direction:column;align-items:center;gap:4px;min-width:0;padding:9px 2px;border:1px solid var(--ln2,#1e283d);border-radius:12px;background:transparent;color:var(--tx2,#9aa9c4);font-family:inherit;font-weight:700;font-size:11.5px;cursor:pointer}
.t9os i{font-style:normal;font-size:18px}
.t9os button:hover{border-color:var(--c)}
.t9os button.on{background:var(--c);border-color:var(--c);color:#fff;box-shadow:0 6px 18px -8px var(--c)}
.t9of{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.t9of button{padding:7px 12px;border:1px solid var(--ln2,#1e283d);border-radius:99px;background:transparent;color:var(--tx,#eef3ff);font-family:inherit;font-weight:600;font-size:12px;cursor:pointer}
.t9of button.x{color:#ff5c6e}
.t9of button.x.on{background:#ff5c6e;border-color:#ff5c6e;color:#fff}
.t9of small{margin-left:auto;font-size:11px;color:var(--mut,#6b7a94)}
`;
document.head.appendChild(ordCss);

/* ---------- PEDIDOS: foto, estado in situ ---------- */
function ordItem(it){
  const s=S(),list=(s&&s.productos)||[];
  const p=(list[it.index]&&list[it.index].n===it.n)?list[it.index]:list.find(x=>x.n===it.n);
  const img=p&&p.img?`<img src="${safeHref(p.img)}" alt="">`:`<em>${esc(String(it.n||"?")[0])}</em>`;
  return `<div>${img}<span>${esc(it.n||"?")}</span><i>${Number(it.q)||1}×</i></div>`;
}
async function ordersRefresh(sid){
  const {data,error}=await supabaseClient.from("wb_cart_orders").select("*").eq("store_id",sid).eq("status","paid").order("created_at",{ascending:false}).limit(200);
  if(error||!data)return;
  const sig=a=>(a||[]).map(o=>[o.id,o.status,o.fulfillment_status].join()).join("|");
  const changed=sig(data)!==sig(ordersCache);
  ordersCache=data;
  if(changed&&v9==="orders")renderPanel();
}
const ordCss2=document.createElement("style");
ordCss2.textContent=`
.t9oi div{align-items:center;gap:12px}
.t9oi img,.t9oi em{width:46px;height:46px;flex:none;border-radius:10px;object-fit:cover;background:var(--bg3,#0d121e)}
.t9oi em{display:grid;place-items:center;font-style:normal;font-weight:800;color:var(--c)}
.t9oi span{flex:1;min-width:0;font-weight:600}
.t9of button{height:36px;white-space:nowrap}
.t9of small{flex:1;min-width:140px;height:36px;margin:0;display:flex;align-items:center;justify-content:center;gap:8px;border-radius:99px;background:var(--bg3,#0d121e);font-size:12px;font-variant-numeric:tabular-nums;white-space:nowrap}
.t9of small b{color:#009ee3}
.t9ar{flex:none;width:0;height:0;border-left:6px solid transparent;border-right:6px solid transparent;border-top:8px solid var(--c);transition:transform .2s}
.t9o[open] .t9ar{transform:rotate(180deg)}
.t9of .t9mpid{border:0;flex:1;min-width:140px;height:36px;display:flex;align-items:center;justify-content:center;gap:8px;border-radius:99px;background:var(--bg3,#0d121e);font-size:12px;font-variant-numeric:tabular-nums;white-space:nowrap;cursor:pointer}
.t9of .t9mpid b{color:#009ee3}
button.t9cp{all:unset;box-sizing:border-box;width:100%;display:flex;align-items:center;gap:10px;padding:9px 12px;font-size:13px;color:inherit;cursor:pointer}
button.t9cp:hover{background:#1ea0ff1f}
button.t9cp span{flex:1;min-width:0;overflow-wrap:anywhere;text-align:left}
button.t9cp em{font-style:normal}
`;
document.head.appendChild(ordCss2);

   /* ---------- ESTILO EN 3 PESTAÑAS: Diseño · Colores · Ajustes ---------- */
(function(){
const hx=c=>{c=String(c||"").trim();if(/^#[0-9a-f]{3}$/i.test(c))c="#"+c[1]+c[1]+c[2]+c[2]+c[3]+c[3];return /^#[0-9a-f]{6}$/i.test(c)?c:null;};
const lum=h=>{const n=parseInt(h.slice(1),16),f=v=>(v/=255)<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4);return .2126*f(n>>16&255)+.7152*f(n>>8&255)+.0722*f(n&255);};
const cr=(a,b)=>{a=hx(a);b=hx(b);if(!a||!b)return 21;const x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);};
const ink=c=>cr(c,"#111111")>cr(c,"#ffffff")?"#111111":"#ffffff";

/* las primeras 42 se muestran; las otras las usan los estilos */
const PAL={
 blanco_azul:["#ffffff","#0d1117","#1f4fff","#ff3b30","#f1f4fa"],
 noche_lima:["#0c0d10","#f4f6f0","#c8ff2e","#7a5cff","#181a20"],
 rojo_full:["#d7263d","#ffffff","#ffe8a3","#14213d","#e23d52"],
 crema_verde:["#f7f0df","#1f2a1c","#1f6f43","#e4572e","#fffaf0"],
 azul_electrico:["#1b36d8","#ffffff","#ffd60a","#ff7ab6","#2a46e6"],
 rosa_chicle:["#ffc2d9","#3a0620","#c2005a","#4b2cc4","#ffd9e8"],
 negro_naranja:["#111111","#fafafa","#ff6a00","#00c2ff","#1e1e1e"],
 amarillo:["#ffd23f","#1a1400","#1a1400","#d7263d","#ffdf73"],
 violeta:["#3d1a78","#f7f2ff","#ff9de2","#5ef2c8","#4d278f"],
 menta_coral:["#d8f5e6","#07301f","#d9442f","#126b56","#ecfbf4"],
 marino_oro:["#0b1a33","#f3f5fa","#e8b84a","#6fa8ff","#142746"],
 naranja_full:["#ff6b35","#1c0b00","#1c0b00","#fff1d0","#ff8559"],
 gris_rojo:["#ececec","#141414","#d00000","#141414","#ffffff"],
 bosque_ambar:["#12372a","#f2f7ee","#ffb000","#9be564","#1b4a39"],
 celeste:["#bfe6ff","#06263d","#005bbb","#e8590c","#d9f0ff"],
 vino_rosa:["#4a0e2b","#fff0f5","#ff85a1","#ffd166","#5e1839"],
 negro_fucsia:["#0b0710","#fbf5ff","#ff2e93","#25e6e6","#18101f"],
 arena:["#ead7b7","#2e1f0f","#8c3b12","#1f5f66","#f4e6cc"],
 turquesa:["#00a6a6","#021d1d","#021d1d","#fff3c4","#1fbaba"],
 lima_full:["#b8f200","#121a00","#121a00","#5b21b6","#c9f73d"],
 chocolate_menta:["#2b1a12","#fbf0e4","#7be0b0","#ff9f68","#3b261b"],
 lavanda:["#e4dcff","#1e1145","#5a32d6","#d6336c","#f1ecff"],
 verde_neon:["#04110a","#eafff1","#22ff88","#ffe14d","#0b2214"],
 terracota:["#b5502f","#fff7ef","#ffe1a8","#123c3a","#c2603f"],
 azul_hielo:["#f0f7ff","#0a1f44","#0a66ff","#00b894","#ffffff"],
 ciruela_sol:["#2e0f3a","#fceeff","#ffcf33","#ff5d8f","#40184f"],
 coral_full:["#ff7f6e","#2a0600","#2a0600","#fff0e6","#ff978a"],
 grafito_cian:["#1f252d","#f0f4f8","#22d3ee","#f472b6","#2b333d"],
 papel_negro:["#fbfaf7","#0a0a0a","#0a0a0a","#b08d57","#ffffff"],
 petroleo_coral:["#053b45","#eaffff","#ff7a66","#7ee8d0","#0b4e5a"],
 purpura_neon:["#14002b","#f6eaff","#b517ff","#39ffcf","#22083f"],
 mostaza_azul:["#e9a800","#171000","#0f2a6b","#fff4d1","#f0ba2e"],
 verde_oliva:["#5a6420","#fbfbea","#f6d365","#ffffff","#69752a"],
 rojo_noche:["#17070a","#fff1f1","#ff3b4e","#ffb84d","#260d12"],
 durazno:["#ffd8be","#3d1808","#b23a0e","#2b5f75","#ffe7d6"],
 magenta_full:["#c4127d","#ffffff","#ffe45e","#29085c","#d42a8c"],
 negro_rojo:["#050505","#ffffff","#ff1f3d","#f5c400","#151515"],
 cielo_naranja:["#8fd3ff","#05233b","#d9480f","#3a1fa8","#b5e3ff"],
 tinta_menta:["#111a33","#effcf6","#5dffb0","#ff7ad9","#1b2747"],
 blanco_morado:["#fbf9ff","#160a2e","#6d28d9","#f59e0b","#ffffff"],
 cafe_rosa:["#3b2a2a","#fff3ee","#ffa5b0","#9fe0c9","#4c3838"],
 oliva_crema:["#ecefd5","#222807","#556b12","#b5387a","#f7f9e6"],
 asfaltox:["#101010","#fafaf5","#ff5400","#ffd000","#1c1c1c"],
 estudio:["#0b0a1f","#f2f0ff","#a78bfa","#22d3ee","#15132e"],
 sol:["#ffd60a","#161200","#161200","#2563eb","#fff1a8"],
 coral:["#ff5a4f","#1c0503","#fff1d6","#2e7d32","#ff776e"],
 menta:["#eefaf4","#0c2b20","#047857","#065f46","#ffffff"],
 cielo:["#eef6ff","#0b2545","#0369a1","#38bdf8","#ffffff"],
 rosa:["#fff1f4","#3b1020","#d6246e","#f472b6","#ffffff"],
 bosque:["#0e2a20","#f1f7ee","#c6f432","#38bdf8","#163b2d"],
 vinotinto:["#2a0a18","#ffeef2","#ff6b8b","#ffc15e","#3b1224"],
 oro:["#0f0e0c","#f6f1e4","#d4af37","#f5d67b","#1b1914"]
};
Object.entries(PAL).forEach(([k,c])=>PRESETS[k]={cat:"Combos",bg:c[0],tx:c[1],ac:c[2],ac2:c[3],card:c[4]});

/* 8 estilos extra (16 en total), cada uno con su propio armado */
st("studio","Studio","Portfolio redondeado con mosaico","Diseñador","estudio","portfolio","soft","pill","mosaic","grid","cards","soft",["moderna","redondo","amplio","shadow",false,108,0,false,"solid",false,false,"none"],E);
st("pop","Pop Amarillo","Zapatillas vibrantes con grilla y cinta","Diseñador","sol","landing","brutal","bar","grid","grid","ticker","epic",["urbana","recto","normal","border",true,132,2,false,"solid",false,false,"none"],E);
st("coral","Coral Fresh","Redondo, alegre y directo","Diseñador","coral","catalogo","soft","pill","grid","quote","cards","soft",["moderna","redondo","normal","shadow",false,108,0,false,"solid",false,false,"none"],E);
st("menta","Menta Bio","Natural, limpio y con aire","Diseñador","menta","portfolio","organic","center","lookbook","grid","line","soft",["fraunces","suave","amplio","flat",false,105,0,false,"solid",false,false,"none"],E);
st("cielo","Cielo Claro","Claro, técnico y ordenado","Diseñador","cielo","editorial","base","bar","grid","wall","cards","soft",["arquitecta","suave","normal","border",false,110,0,false,"solid",false,false,"none"],E);
st("rosa","Rosa Dulce","Pastelería y regalos","Diseñador","rosa","carta","soft","center","auto","quote","line","soft",["romance","redondo","amplio","shadow",false,110,0,false,"solid",false,false,"none"],E);
st("bosque","Bosque","Verde profundo con lima","Diseñador","bosque","landing","organic","center","lookbook","quote","cards","epic",["fraunces","suave","amplio","border",false,118,0,false,"outline",true,false,"none"],E);
st("vino","Vino Noble","Elegante, vino y dorado","Diseñador","vinotinto","catalogo","luxe","center","grid","wall","line","soft",["editorial","recto","amplio","flat",false,122,1,false,"outline",true,false,"none"],E);
st("oro","Oro Negro","Negro y oro, premium","Diseñador","oro","catalogo","luxe","bar","mosaic","quote","line","epic",["arquitecta","recto","normal","border",true,118,2,false,"solid",true,false,"none"],E);

/* colores, layout, skin, nav, productos, opiniones, beneficios de los 8 originales */
const SET={
 drop:["asfaltox","catalogo","brutal","bar","mosaic","wall","ticker"],
 pista:["pista","landing","neon","bar","grid","grid","line"],
 lino:["lino","editorial","organic","center","lookbook","quote","line"],
 cafe:["cafe","carta","luxe","center","auto","quote","cards"],
 medit:["medit","landing","soft","pill","lookbook","wall","line"],
 limpio:["limpio_x","catalogo","base","bar","grid","grid","cards"],
 puro:["blanco","portfolio","swiss","center","grid","quote","line"],
 studio:["estudio","portfolio","soft","pill","mosaic","grid","cards"]
};
Object.entries(SET).forEach(([k,a])=>{if(STYLES[k])Object.assign(STYLES[k],{colors:a[0],layout:a[1],skin:a[2],nav:a[3],prod:a[4],test:a[5],steps:a[6]});});

   const IMG=SUPABASE_URL+"/storage/v1/object/public/styles/";

/* palettes faithful to each image (must come AFTER the SET line) */
PRESETS.medit={cat:"Combos",bg:"#e9f6f4",tx:"#0f3b39",ac:"#0f7f8c",ac2:"#6b7d2a",card:"#ffffff"};
PRESETS.limpio_x={cat:"Combos",bg:"#f3f4fb",tx:"#161a2b",ac:"#4a5bd8",ac2:"#9aa6e8",card:"#ffffff"};
if(STYLES.medit)STYLES.medit.colors="medit";
if(STYLES.limpio)STYLES.limpio.colors="limpio_x";

const P=(n,p)=>({n,p});
const DEMO={
 drop:["DROP URBANO","Nueva colección","Streetwear sin reglas","Ver el drop","Merch",[P("Gorra Crown","$18.000"),P("Remera Crown","$25.000"),P("Buzo Crown","$52.000"),P("Campera Crown","$78.000")]],
 pista:["SPORT PRO","Running técnico","Rendimiento en cada paso","Comprar ahora","Zapatillas",[P("Pro Runner Azul","$95.000"),P("Pro Runner Negra","$98.000"),P("Pro Runner Flash","$102.000"),P("Pro Trail","$110.000")]],
 lino:["Lino y Seda","Colección verano","Prendas simples, hechas para durar","Ver colección","Camisas",[P("Camisa Lino Arena","$62.000"),P("Camisa Lino Blanca","$62.000"),P("Camisa Seda","$74.000"),P("Camisa Oversize","$68.000")]],
 cafe:["Café de Autor","Tostado artesanal","Granos elegidos, tostados con calma","Ver cafés","Café",[P("Blend Clásico 250g","$9.800"),P("Etiopía 250g","$12.500"),P("Reserva 250g","$14.000"),P("Descafeinado 250g","$10.500")]],
 medit:["Mediterránea","Escapadas","Aire de mar en cada pieza","Ver colección","Playa",[P("Sombrero de Paja","$18.000"),P("Toalla de Playa","$22.000"),P("Lentes de Sol","$16.000"),P("Bolso de Playa","$34.000")]],
 limpio:["Limpio","Tecnología","Lo esencial, bien hecho","Ver catálogo","Gadgets",[P("Auriculares Pro","$120.000"),P("Smartwatch","$150.000"),P("Funda Azul","$18.000"),P("Cargador Inalámbrico","$22.000")]],
 puro:["Blanco Puro","Hogar","Diseño simple para tu casa","Ver colección","Hogar",[P("Almohadón Lino","$15.000"),P("Bowl Cerámica","$12.000"),P("Set Decorativo","$28.000"),P("Silla Nórdica","$85.000")]],
 studio:["Studio","Creativos","Objetos con personalidad","Explorar","Objetos",[P("Libreta Studio","$8.500"),P("Taza Studio","$7.200"),P("Planta Deco","$11.000"),P("Set Globos","$5.500")]],
 pop:["Pop Amarillo","Zapatillas","Color en cada paso","Ver zapatillas","Zapatillas",[P("Runner Azul","$85.000"),P("Runner Roja","$82.000"),P("Urbana Blanca","$78.000"),P("Slip On Negra","$65.000")]],
 coral:["Coral Fresh","Accesorios de verano","Vení con onda este verano","Ver novedades","Verano",[P("Anteojos de Sol","$24.000"),P("Lentes Aviador","$28.000"),P("Sombrero de Paja","$18.000"),P("Sandalias","$36.000")]],
 menta:["Menta Bio","Cuidado natural","Natural, simple y sin vueltas","Ver productos","Bio",[P("Aceite Esencial","$8.500"),P("Crema Corporal","$11.000"),P("Sérum Facial","$14.000"),P("Jabón Natural","$4.500")]],
 cielo:["Cielo Claro","Aire libre","Todo para disfrutar afuera","Ver productos","Aire libre",[P("Manta de Picnic","$18.000"),P("Sombrilla","$26.000"),P("Conservadora","$32.000"),P("Reposera","$45.000")]],
 rosa:["Rosa Dulce","Pastelería","Dulces para cada ocasión","Hacer mi pedido","Dulces",[P("Budín Cacao","$6.500"),P("Cupcake Frutilla","$3.200"),P("Cupcake Chocolate","$3.200"),P("Caja x6","$18.000")]],
 bosque:["Bosque","Outdoor","Equipate para la montaña","Ver equipo","Outdoor",[P("Mochila Trek","$72.000"),P("Mochila Urbana","$58.000"),P("Botella Verde","$14.000"),P("Termo Outdoor","$19.000")]],
 vino:["Vino Noble","Bodega","Etiquetas para brindar","Ver vinos","Vinos",[P("Malbec Reserva","$18.000"),P("Cabernet","$16.500"),P("Blend Noble","$22.000"),P("Gran Reserva","$34.000")]],
 oro:["Oro Negro","Relojería","Tiempo con presencia","Ver relojes","Relojes",[P("Reloj Gold","$320.000"),P("Cadena Oro","$95.000"),P("Colgante Oro","$88.000"),P("Reloj Classic","$280.000")]]
};

document.addEventListener("click",ev=>{
  const b=ev.target.closest(".t9s[data-style]");if(!b)return;
  const k=b.dataset.style,D=DEMO[k];if(!D)return;
  setTimeout(()=>{
    const s=S();if(!s)return;
    const isDemo=u=>!u||String(u).startsWith(IMG);
    const virgin=!s.t9touched&&!s.hero&&!(s.productos||[]).some(p=>p.img||p.n);
    const untouched=isDemo(s.hero)&&(s.productos||[]).every(p=>isDemo(p.img));
    if(!untouched||!(s.demoSeed||virgin))return;
    s.demoSeed=k;
    s.hero=IMG+k+"-hero.webp";s.heroPos=50;
    s.name=D[0];s.kicker=D[1];s.tagline=D[2];s.cta=D[3];
    s.cats=[D[4]];
    s.productos=D[5].map((x,i)=>Object.assign(NEW_ITEM.productos(),{n:x.n,p:x.p,cat:D[4],img:IMG+k+"-"+(i+1)+".webp"}));
    s.sections.prod=true;
    commit(true);
  },0);
});
document.addEventListener("input",ev=>{
  if(!ev.target.closest("#panel")||ev.target.id==="t9slug"||ev.target.id==="t9catin")return;
  const s=S();if(!s)return;
  s.t9touched=true;
  delete s.demoSeed;
});
document.addEventListener("click",ev=>{
  if(!ev.target.closest('[data-act="addin"],[data-act="catadd"],[data-act="catrm"],[data-rm]'))return;
  const s=S();if(s&&s.demoSeed)delete s.demoSeed;
},true);

let tab3="dis";
pStyle=function(s){
  const tabs=`<div class="t9seg">${[["dis","Diseño"],["col","Colores"],["aj","Ajustes"]].map(([k,l])=>`<button data-stab="${k}" class="${k===tab3?"on":""}">${l}</button>`).join("")}</div>`;
  let b="";
  if(tab3==="dis")b=`<div class="t9g">${Object.entries(STYLES).map(([k,v])=>{
    const ks=Object.keys(STYLES).filter(x=>STYLES[x].layout===s.layout&&STYLES[x].skin===s.skin),on=k===(ks.find(x=>STYLES[x].nav===s.nav)||ks[0]);
    return `<button class="t9s${on?" on":""}" data-style="${k}" title="${esc(v.n)}" aria-label="${esc(v.n)}"><div class="t9k" style="background-image:url('${IMG}${k}-thumb.png')"></div></button>`;
  }).join("")}</div>`;
  else if(tab3==="col")b=`<div class="t9pal">${Object.keys(PAL).slice(0,42).map(k=>{
    const p=PRESETS[k],on=s.colors.bg===p.bg&&s.colors.ac===p.ac&&s.colors.ac2===p.ac2;
    return `<button data-preset="${k}" title="${k}" aria-label="${k}" class="${on?"on":""}" style="--b:${p.bg};--t:${p.tx};--a:${p.ac};--a2:${p.ac2}"><i>Aa</i><span></span><span></span></button>`;
  }).join("")}</div><div class="t9card"><div class="t9col" style="grid-template-columns:repeat(3,1fr)">${F("Principal","colors.ac",s.colors.ac,"color")}${F("Fondo","colors.bg",s.colors.bg,"color")}${F("Secundario","colors.ac2",s.colors.ac2,"color")}</div></div>`;
  else{
    const ks=Object.keys(STYLES).filter(k=>STYLES[k].layout===s.layout&&STYLES[k].skin===s.skin),key=ks.find(k=>STYLES[k].nav===s.nav)||ks[0];
    b=`<div class="t9card">`
    +`<div class="t9ag">${SEL("Fuente","font",s.font,FN)}${sg("Bordes","radius",s.radius,{recto:"Rect.",suave:"Suave",redondo:"Redond."})}${sg("Tarjetas","cardStyle",s.cardStyle,{border:"Borde",flat:"Plano",shadow:"Sombra"})}${sg("Botones","btnStyle",s.btnStyle,{solid:"Sólido",outline:"Contorno"})}</div>`
    +`<div class="t9tg3">${TOG("Mayúsculas","upper",!!s.upper)}</div>`
    +(key?`<button class="b" data-style="${key}">↺ Restablecer estilo</button>`:"")+`</div>`;
  }
  return (tab3==="aj"?head("Estilo",""):"")+tabs+b;
};
document.addEventListener("click",ev=>{
  const b=ev.target.closest("[data-stab]");if(!b)return;
  tab3=b.dataset.stab;renderPanel();
});

/* cuadrados 1:1 que llenan el panel, sin scroll */
function fitGrid(){
  const g=document.querySelector("#panel .t9g,#panel .t9pal"),p=$("panel");
  if(!g||!p)return;
  const set=(k,v)=>g.style.setProperty(k,v,"important");
  p.scrollTop=0;
  const pal=g.classList.contains("t9pal"),n=g.children.length,gap=pal?8:10;
  const top=g.getBoundingClientRect().top,tb=$("tabs");
  let bottom=Math.min(p.getBoundingClientRect().bottom,innerHeight),after=0;
  if(tb){const t=tb.getBoundingClientRect().top;if(t>top)bottom=Math.min(bottom,t);}
  for(let e=g.nextElementSibling;e;e=e.nextElementSibling)after+=e.offsetHeight+(parseFloat(getComputedStyle(p).rowGap)||0);
  const W=g.clientWidth-6,H=Math.floor(bottom-top-after-(parseFloat(getComputedStyle(p).paddingBottom)||0)-2);
  let cols=4,size=0;
  (pal?[6,7,14]:[4]).forEach(c=>{
    const r=Math.ceil(n/c),s=Math.floor(Math.min((W-gap*(c-1))/c,(H-6-gap*(r-1))/r));
    if(s>size){size=s;cols=c;}
  });
  size=Math.max(24,size);
  set("flex","none");set("height",H+"px");set("gap",gap+"px");
  set("grid-template-columns","repeat("+cols+","+size+"px)");
  set("grid-auto-rows",size+"px");
  set("justify-content","space-evenly");
  set("align-content","space-evenly");
}
const _rpFit=renderPanel;
renderPanel=function(){
  _rpFit.apply(this,arguments);
  requestAnimationFrame(fitGrid);
};
addEventListener("resize",()=>requestAnimationFrame(fitGrid));

/* texto legible + footer con tinte del principal y borde del secundario */
const _bc=buildSite;
buildSite=function(s){
  const c=s.colors,tx=c.tx,card=c.card;
  if(cr(c.tx,c.bg)<4.5)c.tx=ink(c.bg);
  if(cr(c.card,c.tx)<4.5)c.card=c.bg;
  try{
    const out=_bc(s);
    if(typeof out!=="string")return out;
    let css=`<style>html body footer,html body .wh-site-footer{background:color-mix(in srgb,${c.ac} 28%,${c.bg})!important;color:${c.tx}!important;border-top:4px solid ${c.ac2}!important;text-shadow:0 1px 1px rgba(0,0,0,.12)}</style>`;
    const a2=c.ac2,k2=ink(a2);
    const extra=`<style>
html body .t9hx small{display:inline-block!important;background:${a2}!important;color:${k2}!important;padding:6px 14px;border-radius:99px;text-shadow:none!important}
html body .t9mq,html body div:has(>div>[style*="animation:mq "]){background:${a2}!important;color:${k2}!important}
html body div:has(>div>[style*="animation:mq "]) *{color:${k2}!important}
html body section[id^=productos] h2::after{content:"";display:block;width:64px;height:6px;margin:12px auto 0;border-radius:99px;background:${a2}}
html body section[id^=productos] div.card{border-bottom:4px solid ${a2}!important}
html body .wcbd{background:${a2}!important;color:${k2}!important}
html body [data-cart]:hover{background:${a2}!important;border-color:${a2}!important;color:${k2}!important}
</style>`;
    css+=extra;
    return out.includes("</head>")?out.replace("</head>",css+"</head>"):out+css;
  }finally{c.tx=tx;c.card=card;}
};

const x=document.createElement("style");
x.textContent=`
#panel .t9g{flex:1 1 0;min-height:240px;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));grid-template-rows:repeat(4,minmax(0,1fr));gap:8px;align-items:stretch;justify-items:stretch}
#panel .t9s{display:block!important;position:relative;width:100%;height:100%;justify-self:stretch;align-self:stretch;padding:0!important;gap:0;min-width:0;min-height:0;overflow:visible;border:0!important;border-radius:0!important;background:none!important;box-shadow:none!important}
#panel .t9s:hover{transform:scale(1.04);border:0}
#panel .t9s .t9k{position:absolute;inset:0;width:100%;height:100%;border:0;border-radius:0}
.t9k{display:block;background-size:contain;background-position:center;background-repeat:no-repeat}
#panel .t9s.on .t9k{filter:drop-shadow(0 0 3px #1ea0ff) drop-shadow(0 0 8px #1ea0ff)}
.t9k .hd{display:flex;justify-content:space-between;align-items:center;padding:3px 6px;background:var(--c);border-bottom:1px solid #8883}
.t9k i,.t9k u,.t9k h4,.t9k em,.t9k s{display:block;margin:0;border-radius:2px;text-decoration:none}
.t9k .hd i{width:22%;height:4px;background:var(--t)}
.t9k .hd u{width:30%;height:3px;background:var(--t);opacity:.5}
.t9k .mn{flex:1;display:flex;flex-direction:column;gap:2px;padding:4px 6px;min-height:0}
.t9k h4{width:55%;height:6px;background:var(--t)}
.t9k em{width:24%;height:4px;background:var(--a)}
.t9k .rw{display:flex;gap:3px;flex:1;min-height:0}
.t9k s{flex:1;background:var(--c);border-bottom:3px solid var(--a2)}
.t9k .ft{padding:3px 6px;background:var(--a)}
.t9k .ft i{width:35%;height:3px;margin:auto;background:var(--b)}
.k-drop h4{width:90%;height:9px}.k-drop s:first-child{flex:2}
.k-pista .hd{justify-content:center;background:var(--b)}.k-pista .mn{align-items:center}.k-pista h4{width:80%}.k-pista em{margin:auto}
.k-lino .hd{flex-direction:column;gap:2px}
.k-lino .mn{display:grid;grid-template-columns:1fr 1fr;align-content:center}.k-lino .rw{grid-column:2;grid-row:1/3}
.k-cafe .hd{flex-direction:column;gap:2px}.k-cafe .mn{align-items:center}.k-cafe .rw{flex-direction:column;width:70%}.k-cafe s{border-bottom-width:2px}
.k-medit .hd{margin:3px 8px 0;border-radius:99px;border:0}.k-medit h4{width:40%}.k-medit s{border-radius:8px 8px 2px 2px}
.k-limpio .rw{order:3}.k-limpio h4{width:35%}
.k-puro h4{width:85%;height:8px;margin:auto}.k-puro em{margin:auto}
.k-studio .hd{margin:3px 18px 0;border-radius:99px;border:0}.k-studio s:nth-child(2){flex:2}.k-studio s{border-radius:6px}
.k-pop .hd{background:var(--a);border:0}.k-pop .hd i,.k-pop .hd u{background:var(--b)}.k-pop h4{width:92%;height:9px}.k-pop .rw s:last-child{flex:2}
.k-coral .hd{margin:3px 6px 0;border-radius:99px;border:0}.k-coral .mn{align-items:center}.k-coral h4{width:62%}.k-coral em{width:30%;border-radius:99px}.k-coral s{border-radius:99px 99px 3px 3px}
.k-menta .mn{display:grid;grid-template-columns:1.3fr 1fr;grid-template-rows:auto auto 1fr;gap:2px 6px}.k-menta .rw{grid-column:2;grid-row:1/4;flex-direction:column}.k-menta s{border-radius:6px;border-bottom-width:2px}
.k-cielo .hd{background:var(--b)}.k-cielo h4{width:100%;height:11px;background:var(--a2)}.k-cielo em{display:none}.k-cielo s{border-bottom:0;border-top:3px solid var(--a)}
.k-rosa .mn{align-items:center}.k-rosa h4{width:48%}.k-rosa em{width:20%;border-radius:99px}.k-rosa .rw s:nth-child(3){display:none}.k-rosa s{border-radius:8px 8px 14px 14px}
.k-bosque .hd{background:transparent;border:0}.k-bosque h4{width:72%;height:8px}.k-bosque s{border-bottom:0;border-left:3px solid var(--a)}
.k-vino .hd{flex-direction:column;gap:2px;background:var(--b)}.k-vino .hd u{width:46%}.k-vino h4{width:34%;margin:0 auto}.k-vino em{width:14%;margin:0 auto}.k-vino s{background:transparent;border:1px solid var(--a2)}
.k-oro .rw s:first-child{flex:3}.k-oro s{border-bottom-color:var(--a)}.k-oro .ft{background:var(--b);border-top:2px solid var(--a)}.k-oro .ft i{background:var(--a)}
#panel .t9pal{flex:1 1 0;min-height:240px;display:grid;grid-template-columns:repeat(8,minmax(0,1fr));grid-template-rows:repeat(5,minmax(0,1fr));gap:8px;padding:3px}
.t9pal button{min-width:0;min-height:0;padding:0;border-radius:14px;border:1px solid #8886;cursor:pointer;overflow:hidden;display:grid;grid-template-columns:1fr 1fr;grid-template-rows:1.4fr 1fr;transition:transform .15s}
.t9pal button i{grid-column:1/3;background:var(--b);color:var(--t);font:700 13px/1 system-ui,sans-serif;font-style:normal;display:grid;place-items:center}
.t9pal button span:nth-of-type(1){background:var(--a)}
.t9pal button span:nth-of-type(2){background:var(--a2)}
.t9pal button:hover{transform:scale(1.08)}
.t9pal button.on{outline:2px solid #fff;outline-offset:2px}
.t9ag{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.t9ag .t9seg{flex-wrap:nowrap}
.t9ag .t9seg button{padding:6px 2px;font-size:12px;min-width:0}
.t9tg3{display:grid;grid-template-columns:1fr;gap:8px}
.t9tg3 .tog{min-width:0}
#panel:has(.t9g),#panel:has(.t9pal){overflow-y:auto!important}
#panel .t9g,#panel .t9pal{flex:none!important;height:auto!important;min-height:0!important;grid-template-rows:none!important;align-content:start}
#panel .t9g>.t9s{height:auto!important;aspect-ratio:7/6}
#panel .t9pal>button{aspect-ratio:4/5}
#panel .t9g,#panel .t9pal{flex:1 0 auto!important}
#panel .t9g{align-content:space-evenly;gap:12px 10px}
#panel .t9g>.t9s{aspect-ratio:1/1}
#panel .t9pal{grid-auto-rows:minmax(56px,1fr);align-content:stretch}
#panel:has(.t9g),#panel:has(.t9pal){overflow:hidden!important;padding-bottom:10px!important;gap:10px!important}
#panel:has(.t9g)::after,#panel:has(.t9pal)::after{display:none!important}
#panel .t9g .t9s .t9k{background-size:100% 100%!important}
#panel .t9pal+.t9card{padding:10px 14px}
#panel .t9pal>button{aspect-ratio:auto}
`;
document.head.appendChild(x);
})();

   /* ---------- MOBILE: todo ajustado, sin zoom, menú simple ---------- */
(function(){
const mq=document.createElement("style");mq.id="t9-mobile";
mq.textContent=`
html,body{max-width:100%;overflow-x:hidden;overscroll-behavior:none}
*{touch-action:manipulation;-webkit-text-size-adjust:100%}
@media(max-width:900px){
.top{flex-wrap:nowrap!important;gap:6px!important;padding:8px 10px!important}
.top .logo .wm,#projNameDisplay,#bUndo,#bRedo,#cloudStatus{display:none!important}
.top .logo .cart{height:30px!important}
.top .b{padding:8px 10px!important;font-size:13px!important;white-space:nowrap}
#bSignOut{margin-left:0!important}
#bPub{padding:9px 14px!important}
#planBar{font-size:12px!important;padding:6px 10px!important}
body .tabs{padding:4px 4px calc(4px + env(safe-area-inset-bottom))!important;gap:2px!important;overflow:hidden!important}
body #tabs .rb{flex:1 1 0!important;min-width:0!important;min-height:48px!important;padding:6px 0!important}
body #tabs .rb span{display:none!important}
body #tabs .rb svg{width:24px;height:24px}
body #tabs .rb i{font-size:22px}
#panel{padding:12px 12px 20px!important;gap:12px!important;overflow-x:hidden!important;-webkit-overflow-scrolling:touch}
#panel>*{max-width:100%!important}
#panel input,#panel select,#panel textarea,#authGate input{font-size:16px!important}
#panel .t9h{font-size:19px}
#panel .t9g,#panel .t9pal{gap:6px}
#panel .t9s b{font-size:10px}
#panel .t9pal{grid-template-columns:repeat(5,minmax(0,1fr));grid-template-rows:repeat(8,minmax(0,1fr))}
.t9ag{grid-template-columns:1fr!important}
.t9favg{grid-template-columns:repeat(6,1fr)!important}
.t9lgi{width:80px;height:80px}
.t9slug{font-size:15px;padding:0 10px;min-height:52px}
.t9seg button{padding:8px 4px;font-size:12.5px}
#panel iframe[title="Vista previa del mapa"]{height:200px!important}
.t9card.pub .t9act{grid-template-columns:1fr!important}
#authGate{padding:12px!important}
.authCard{padding:22px 16px!important}
.top{align-items:center!important}
.top .logo{margin-right:auto!important;flex:none}
#bSignOut,#bView,#bPlans,#bPub{box-sizing:border-box;height:42px!important;flex:none;margin:0!important;border-radius:12px!important;white-space:nowrap}
#bView,#bPlans{width:42px!important;min-width:42px;padding:0!important;font-size:0!important;text-align:center}
#bPlans *{display:none!important}
#bView::before{content:"👁";font-size:19px}
body.show-prev #bView::before{content:"✏️"}
#bPlans::before{content:"⭐";font-size:19px}
#bPub{position:relative;padding:0 14px!important;font-size:14px!important}
#bPub.t9dirty::after{content:"";position:absolute;top:-3px;right:-3px;width:11px;height:11px;border-radius:50%;background:#ffb020;border:2px solid #05070d}
#t9-tg{display:none!important}
body .pane-edit::after{display:none!important}
}`;
document.head.appendChild(mq);

/* sin pellizco ni doble toque (iOS) */
["gesturestart","gesturechange"].forEach(e=>document.addEventListener(e,ev=>ev.preventDefault()));

/* botón de vista: Ver / Editar */
const bv=$("bView");
if(bv){
  bv.textContent="👁 Ver";
  bv.addEventListener("click",()=>setTimeout(()=>{bv.textContent=document.body.classList.contains("show-prev")?"✏️ Editar":"👁 Ver";},0));
}

/* la web generada: nada fuera de pantalla, sin zoom */
const SITEM=`html,body{max-width:100%;overflow-x:clip}
#wc-dr input,#wc-dr select{font-size:16px!important}
img,video,iframe{max-width:100%}
@media(max-width:700px){
html body .wrap{padding-left:16px;padding-right:16px}
html body section[id^=productos] [style*="repeat(4,1fr)"]{grid-template-columns:repeat(2,1fr)!important}
html body section[id^=productos] [style*="repeat(4,1fr)"]>*{grid-column:auto!important;grid-row:auto!important;min-height:200px}
html body section[id^=productos] .card{transition:transform .2s}
}`;
const _bMob=buildSite;
buildSite=function(s){
  let h=_bMob(s);
  try{
    h=h.replace(/<meta[^>]*name=["']viewport["'][^>]*>/i,'<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">');
    h=h.replace("</head>",()=>"<style>"+SITEM+"</style></head>");
  }catch(e){console.error("mobile site:",e);}
  return h;
};
})();

   /* ---------- TIENDA: hero sin botones · portada baja · productos 2x2 ---------- */
const _bG=buildSite;
buildSite=function(s){
  const old=s.prod;
  let h;
  s.prod="grid";
  try{h=_bG(s);}finally{s.prod=old;}

  const a=h.indexOf("<body"),b=h.indexOf("<section",a);
  if(a>-1&&b>-1){
    const top=h.slice(a,b)
      .replace(/<a class="btn(?: gh)?"[^>]*>[\s\S]*?<\/a>/g,"")
      .replace(/<(div|header) style="(?=background:linear-gradient)/,'<$1 class="t9top" style="')
      .replace("aspect-ratio:4/5;border-radius","aspect-ratio:var(--t9ar,4/5);border-radius");
    h=h.slice(0,a)+top+h.slice(b);
  }

  const P="html body section[id^=productos] ";
  const css="<style>"
    +P+".card h3{font-weight:700!important;opacity:1!important;margin:0 0 4px!important}"
    +P+".card div:has(>[data-cart]){display:flex!important;flex-direction:column!important;align-items:stretch!important;gap:10px!important}"
    +P+".card [data-cart]{width:100%!important;min-height:44px;margin:0!important;white-space:nowrap;border-radius:10px!important;transition:background .2s,transform .1s}"
    +P+".card [data-cart]:active{transform:scale(.97)}"
    +P+".card [data-cart].ok{background:#16a34a!important;border-color:#16a34a!important;color:#fff!important}"
    +"@media(max-width:700px){"
    +"html body{--t9ar:4/3}"
    +"html body .t9top{min-height:auto!important;aspect-ratio:4/3;padding:0!important;display:flex!important;flex-direction:column;justify-content:center}"
    +"html body .t9top .wrap{flex:none!important;padding-top:12px!important;padding-bottom:12px!important}"
    +"html body .t9top .wrap div{padding:0!important}"
    +"html body .t9top h1{font-size:clamp(30px,10vw,44px)!important}"
    +"html body .t9top p{margin:8px auto 0!important}"
    +"html body section#beneficios{padding:6px 0!important}"
    +"html body .t9mq{padding:6px 0!important}"
    +"html body section[id^=productos]{padding:20px 0!important}"
    +P+"div:has(>.card){display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:18px 10px!important}"
    +P+".card{min-width:0;background:none!important;border:0!important;box-shadow:none!important;transform:none!important}"
    +P+".card img{padding:0!important;border-radius:10px!important}"
    +P+".card>div:nth-child(2){padding:8px 0 0!important}"
    +P+".card h3{font-size:15px!important}"
    +P+".card p{display:none}"
    +P+".card>div:nth-child(2)>div:last-child{flex-direction:column;align-items:stretch!important;gap:6px!important}"
    +P+".card .btn{width:100%;padding:10px 4px!important;font-size:13px!important;box-shadow:none!important}"
    +"}</style>";
  return h.replace("</head>",()=>css+"</head>");
};

/* ---------- ARMADO: PC siempre 4 por fila · celu según estilo [tipo, columnas, texto] ----------
   g = grilla · l = lista (foto al costado) · f = primer producto destacado */
const ARR={
  drop:["f",2,"left"],   pista:["g",2,"left"],   lino:["g",1,"center"], cafe:["l",1,"left"],
  medit:["g",1,"center"],limpio:["g",2,"left"],  puro:["g",2,"center"], studio:["f",2,"center"],
  pop:["g",2,"left"],    coral:["g",2,"center"], menta:["g",1,"left"],  cielo:["l",1,"left"],
  rosa:["l",1,"center"], bosque:["f",1,"left"],  vino:["l",1,"center"], oro:["f",2,"left"]
};
const _bArr=buildSite;
buildSite=function(s){
  const h=_bArr(s);
  const ks=Object.keys(STYLES).filter(k=>STYLES[k].layout===s.layout&&STYLES[k].skin===s.skin);
  const [mode,mob,al]=ARR[ks.find(k=>STYLES[k].nav===s.nav)||ks[0]]||["g",2,"left"];
  const P="html body section[id^=productos] ",G=P+"div:has(>.card)",C=P+".card";
  const row=C+"{display:grid!important;grid-template-columns:38% minmax(0,1fr)!important;align-items:center;gap:14px}"
    +C+">div:nth-child(2){padding:0 8px!important}";
  const css=P+"h2{text-align:center!important}"+C+">div:nth-child(2){text-align:"+al+"!important}"
    +"@media(min-width:701px){"
      +"html body .t9top{min-height:0!important;height:auto!important;aspect-ratio:auto!important;padding:24px 0!important}"
      +"html body .t9top *{min-height:0!important}"
      +"html body .t9top img[style*=\"object-fit\"],html body .t9top img[style*=\"aspect-ratio\"]{width:100%!important;height:clamp(260px,46vh,400px)!important;aspect-ratio:auto!important;object-fit:cover!important}"
      +"html body section[id^=productos]{padding:44px 0!important}"
      +G+"{display:flex!important;flex-wrap:wrap!important;justify-content:center!important;align-items:stretch!important;gap:20px!important;max-width:1160px;margin-left:auto!important;margin-right:auto!important}"
      +G+">*{box-sizing:border-box;width:calc((100% - 60px)/4)!important;height:auto!important;margin:0!important}"
    +"}"
    +"@media(min-width:701px) and (max-width:900px){"+G+">*{width:calc((100% - 40px)/3)!important}}"
    +"@media(max-width:700px){"
      +G+"{grid-template-columns:repeat("+mob+",minmax(0,1fr))!important;gap:18px 10px!important}"
      +(mode==="l"?row:"")
      +(mode==="f"?C+":first-child{grid-column:1/-1!important}":"")
    +"}";
  return h.replace("</head>",()=>"<style>"+css+"</style></head>");
};

   /* ---------- PORTADA ÚNICA: texto + foto al lado en todos los diseños ---------- */
function __hero(c){
  var d=document,h1=d.querySelector("h1");
  if(!h1||!c.name)return;
  function all(q){return [].slice.call(d.querySelectorAll(q));}
  function el(tag,cls,txt){var e=d.createElement(tag);if(cls)e.className=cls;if(txt)e.textContent=txt;return e;}
  var t=h1.parentElement;
  if(!t||t===d.body)t=h1;
  while(t.parentElement&&t.parentElement!==d.body&&!t.parentElement.querySelector("h2,.card,[data-cart],nav,.wc-hb"))t=t.parentElement;
  var f=getComputedStyle(h1),font={fontFamily:f.fontFamily,fontWeight:f.fontWeight,fontStyle:f.fontStyle,textTransform:f.textTransform};
  var keep=[].slice.call(t.querySelectorAll("nav,.wc-hb"));
  var box=el("div","t9hx"+(c.hero?(c.full?" full":" foto"):"")),tx=el("div","t9hx-t"),h=el("h1");
  if(c.kicker)tx.appendChild(el("small","",c.kicker));
  for(var k in font)h.style[k]=font[k];
  tx.appendChild(h);
  if(c.tagline)tx.appendChild(el("p","",c.tagline));
  box.appendChild(tx);
  t.textContent="";
  keep.forEach(function(e){t.appendChild(e);});
  t.appendChild(box);
  t.classList.remove("t9top");
  t.classList.add("t9hx-w");

  /* la portada no se repite como fondo en ningún lado */
  if(c.hero){
    var clave=c.hero.replace(/^https?:\/\//,"");
    all("body,body *").forEach(function(e){
      if(getComputedStyle(e).backgroundImage.indexOf(clave)>-1)e.style.setProperty("background-image","none","important");
    });
    all("img").forEach(function(i){if((i.getAttribute("src")||"")===c.hero)i.remove();});
    var fig=el("div","t9hx-f"),im=el("img");
    im.src=c.hero;im.alt="";im.style.objectPosition="50% "+c.pos+"%";
    fig.appendChild(im);box.appendChild(fig);
  }
  /* logo: chico y solo en el menú */
  all("header img.t9alogo,nav img.t9alogo").forEach(function(i){
    if(i.parentElement.querySelector("img:not(.t9alogo)"))i.remove();else i.classList.remove("t9alogo");
  });
  all("header img,nav img").forEach(function(i){
    if(i.closest(".wc-hb,.t9hx"))return;
    var s={height:"52px",width:"auto","max-width":"160px","max-height":"52px","object-fit":"contain",margin:"0",position:"static",transform:"none"};
    for(var p in s)i.style.setProperty(p,s[p],"important");
  });

  var st=el("style");
  st.textContent=".t9hx-w{display:block!important;position:relative!important;width:100%!important;max-width:none!important;grid-column:1/-1!important;flex:0 0 100%!important;background:var(--bg)!important;color:var(--tx)!important;padding:0!important;margin:0!important;min-height:0!important;height:auto!important;aspect-ratio:auto!important}"
    +".t9hx-w::before,.t9hx-w::after{display:none!important}"
    +".t9hx{box-sizing:border-box;width:100%;max-width:1160px;margin:0 auto;padding:56px 24px;display:grid;grid-template-columns:minmax(0,1fr);gap:48px;align-items:center;text-align:center}"
    +".t9hx.foto{grid-template-columns:minmax(0,1fr) minmax(0,1fr);text-align:left}"
    +".t9hx-t{min-width:0}.t9hx small{display:block;color:var(--ac);font:700 13px/1.4 system-ui,sans-serif;letter-spacing:.2em;text-transform:uppercase;margin-bottom:16px}"
    +".t9hx h1{margin:0!important;padding:0!important;line-height:1.02!important;letter-spacing:-.01em!important;color:var(--tx)!important;-webkit-text-stroke:0!important;text-shadow:none!important}"
    +".t9hx p{margin:18px 0 0!important;font-size:18px;line-height:1.5;opacity:.8}"
    +".t9hx-f{position:relative;min-width:0}.t9hx-f>img{display:block;width:100%;aspect-ratio:4/3;max-height:440px;object-fit:cover;border-radius:var(--r,16px)}"
    +".t9hx.full{position:relative;max-width:none;padding:0;gap:0;min-height:clamp(420px,72vh,640px);align-content:center;justify-items:center;overflow:hidden}"
    +".t9hx.full .t9hx-f{position:absolute;inset:0}"
    +".t9hx.full .t9hx-f>img{width:100%;height:100%;max-height:none;aspect-ratio:auto;border-radius:0}"
    +".t9hx.full .t9hx-f::after{content:'';position:absolute;inset:0;background:rgba(0,0,0,.42);pointer-events:none}"
    +".t9hx.full .t9hx-t{position:relative;z-index:2;box-sizing:border-box;width:100%;max-width:960px;padding:48px 24px;color:#fff;pointer-events:none;text-shadow:0 2px 16px rgba(0,0,0,.55)}"
    +".t9hx.full h1{color:#fff!important;text-shadow:0 2px 24px rgba(0,0,0,.45)!important}"
    +".t9hx.full small{color:#fff}.t9hx.full p{opacity:.95}"
    +"@media(max-width:700px){.t9hx.full{min-height:360px}.t9hx.full .t9hx-t{padding:32px 16px}}"
    +"@media(max-width:700px){.t9hx:not(.full){padding:28px 16px;gap:22px}.t9hx.foto{grid-template-columns:minmax(0,1fr);text-align:center}.t9hx p{font-size:16px}}";
     d.head.appendChild(st);

  /* título: nunca se sale de su columna */
  var words=c.name.trim().split(/\s+/);
  function fit(){
    var w=tx.clientWidth;if(!w)return;
    var pc=window.innerWidth>700,max=pc?(c.full&&c.hero?104:84):48,min=pc?56:36;
    function medir(lines){
      h.textContent="";
      var ss=lines.map(function(l){
        var s=el("span","",l);
        s.style.cssText="display:block;width:max-content;white-space:nowrap;padding-right:.1em";
        if(!c.hero||c.full||!pc)s.style.margin="0 auto";
        h.appendChild(s);return s;
      });
      h.style.setProperty("font-size",max+"px","important");
      var ancho=Math.max.apply(null,ss.map(function(s){return s.getBoundingClientRect().width;}));
      var size=Math.floor(Math.min(max,max*w/ancho));
      h.style.setProperty("font-size",size+"px","important");
      return size;
    }
    if(words.length===2&&medir([words.join(" ")])<min)medir(words);
    else if(words.length===1||(words.length>2&&c.name.length<15))medir([c.name]);
    else if(words.length>2){
      var m=Math.ceil(words.length/2);
      medir([words.slice(0,m).join(" "),words.slice(m).join(" ")]);
    }
  }
  fit();
  if(d.fonts){d.fonts.ready.then(fit);d.fonts.addEventListener("loadingdone",fit);}
  addEventListener("resize",fit);
  addEventListener("load",fit);
}
const _bHero=buildSite;
buildSite=function(s){
  const h=_bHero(s);
  const cfg={name:s.name||"",kicker:s.kicker||"",tagline:s.tagline||"",hero:s.hero||"",logo:s.logo||"",pos:s.heroPos==null?50:+s.heroPos,full:s.heroFull!==false};
  const sc="<script>("+__hero.toString()+")("+JSON.stringify(cfg).replace(/</g,"\\u003c")+")<\/script>",i=h.lastIndexOf("</body>");
  return i>-1?h.slice(0,i)+sc+h.slice(i):h+sc;
};

/* ---------- 10) Arranque ---------- */
try{if(localStorage.getItem("t9_off")==="1")document.body.classList.add("t9-off");}catch(e){}
tg.title=document.body.classList.contains("t9-off")?"Mostrar panel":"Ocultar panel";tg.setAttribute("aria-label",tg.title);
place();
pcat="Todas";
renderPrev();renderPrev();

/* Carga: una sola pantalla centrada con blur */
(function(){
  const host=document.querySelector(".main")||document.body;
  if(!document.querySelector(".pane-prev"))return;
  const st=document.createElement("style");
  st.textContent=`
.t9sk{display:flex;flex-direction:column;gap:14px;width:100%;max-width:600px;margin:0 auto}
.t9sk i{display:block;border-radius:14px;background:linear-gradient(90deg,var(--bg2,#080b14) 0,var(--bg3,#0d121e) 50%,var(--bg2,#080b14) 100%);background-size:200% 100%;animation:t9sk 1.2s linear infinite}
@keyframes t9sk{to{background-position:-200% 0}}
.pane-prev,.pane-edit{position:relative}
#t9-load{position:fixed;inset:0;z-index:99999;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:22px;background:radial-gradient(60% 50% at 50% 48%,#0a3a8a55,transparent 70%),#05070d;transition:opacity .45s ease,visibility .45s}
#t9-load.out{opacity:0;visibility:hidden;pointer-events:none}
#t9-load i{position:relative;width:72px;height:72px;border-radius:50%;background:conic-gradient(transparent 20%,#0a5cff,#1ea0ff,#7fdcff);-webkit-mask:radial-gradient(farthest-side,transparent calc(100% - 4px),#000 calc(100% - 3px));mask:radial-gradient(farthest-side,transparent calc(100% - 4px),#000 calc(100% - 3px));animation:t9spin .9s linear infinite}
#t9-load b{font-size:22px;font-weight:800;letter-spacing:-.02em;color:#fff}
#t9-load small{margin-top:-16px;font-size:13px;color:#8d9cb8;animation:t9pulse 1.6s ease-in-out infinite}
@keyframes t9spin{to{transform:rotate(360deg)}}
@keyframes t9pulse{50%{opacity:.4}}`;
  document.head.appendChild(st);
  let ov=$("t9-load");
  if(!ov){
    ov=document.createElement("div");
    ov.id="t9-load";
    ov.innerHTML='<i></i><b>TiendaOnline</b><small>Cargando tu tienda…</small>';
    document.body.appendChild(ov);
  }
  let done=false,t=null;
  const finish=()=>{
    if(done)return;done=true;clearTimeout(t);removeEventListener("message",onMsg);
    try{renderTabs();renderPanel();}catch(e){console.error("t9 load:",e);}
    requestAnimationFrame(()=>requestAnimationFrame(()=>{
      document.documentElement.classList.add("t9-ui");
      ov.classList.add("out");
      setTimeout(()=>ov.remove(),400);
      setTimeout(()=>document.body.classList.add("t9-ready"),450);
    }));
  };
  const onMsg=e=>{
    const d=e.data;
    if(d&&d.th===1&&d.a==="ready"&&typeof cloudReady!=="undefined"&&cloudReady){clearTimeout(t);t=setTimeout(finish,500);}
  };
  addEventListener("message",onMsg);
  setTimeout(finish,12000);
  const iv2=setInterval(()=>{
    if(done){clearInterval(iv2);return;}
    if(typeof cloudReady!=="undefined"&&cloudReady){clearInterval(iv2);clearTimeout(t);mpLoad();t=setTimeout(finish,1200);}
  },200);
})();

/* Actualizar botón del header dinámicamente */
setInterval(() => {
    // Actualizar el nombre de la tienda en el header (por si cambia)
    const display = document.getElementById('projNameDisplay');
    const select = document.getElementById('projSel');
    if (display && typeof cloudReady !== "undefined" && cloudReady) {
        const sidNow = (typeof cloudStoreId !== "undefined") ? cloudStoreId : null;
        if (sidNow && slugInfo.sid !== sidNow && Date.now() - (window.__t9st || 0) > 5000) {
            window.__t9st = Date.now();
            slugLoad();
        }
        const nm = (slugInfo.loaded && slugInfo.sid === sidNow && slugInfo.slug)
            ? slugInfo.slug
            : (select && select.options.length ? select.options[select.selectedIndex].text : "");
        if (nm && display.textContent !== nm) display.textContent = nm;
    }

    // Publicar / Actualizar / Actualizar cambios (aviso de cambios sin publicar)
    const bPub = document.getElementById('bPub');
    if (bPub && typeof S === 'function' && typeof cloudReady !== "undefined" && cloudReady) {
                const s = S();
        const isPublished = s && s.pub && s.pub.url;
        const dirty = t9Dirty();
        window.__t9dirty = dirty;
        bPub.classList.toggle('t9dirty', dirty);
        const targetText = dirty && innerWidth > 900 ? 'Actualizar cambios' : (isPublished ? 'Actualizar' : 'Publicar');
        if (!bPub.disabled && /Publicar|Actualizar/.test(bPub.textContent) && bPub.textContent.replace(/^\W+/, '').trim() !== targetText) {
            bPub.innerHTML = '🚀 ' + targetText;
        }
    }
}, 1000);

/* avisar si cierra la pestaña con cambios sin publicar */
addEventListener("beforeunload", e => { if (window.__t9dirty) { e.preventDefault(); e.returnValue = ""; } });

/* "Guardado en la nube" oculto: solo avisar si hay un error */
(function(){
  const st = document.getElementById("cloudStatus");
  if (!st) return;
  let last = "";
  new MutationObserver(() => {
    const t = st.textContent.trim();
    if (t !== last && /error|fall|no se pudo|sin conex/i.test(t) && typeof UIToast === "function") UIToast(t, "err", 6000);
    last = t;
  }).observe(st, { childList: true, characterData: true, subtree: true });
})();

})();
