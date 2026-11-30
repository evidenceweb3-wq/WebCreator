/* =========================================================================
   WEBHUB PRO · script.js
   Orden de ejecución (idéntico al original):
   1) UI Kit (toasts + modal + MPToast)
   2) DATA + buildSite + STORAGE + auth + conectarMercadoPago
   3) EDITOR (renderTabs, renderPanel, historial, eventos, initCloudAuth)
   --- PARTE 2 (pegar debajo) ---
   4) REVAMP UI
   5) V3 (autor + movimiento)
   6) V4 (estilos juntos + ajuste rápido + MP OAuth)
   7) V6 (publicar GitHub Pages)
   8) V7 (UI 4 pasos · fuego azul)
   ========================================================================= */

/* ============================================================
   1) UI KIT · toast + modal + MP toast
   ============================================================ */
window.UIToast=function(msg,type,timeout){
  type=type||"info";timeout=timeout==null?4000:timeout;
  var wrap=document.getElementById("toastWrap");
  if(!wrap){wrap=document.createElement("div");wrap.id="toastWrap";document.body.appendChild(wrap);}
  var icons={ok:"✅",err:"⚠️",info:"ℹ️"};
  var t=document.createElement("div");
  t.className="toast "+(type==="ok"?"ok":type==="err"?"err":"info");
  var i=document.createElement("span");i.className="ico";i.textContent=icons[type]||icons.info;
  var m=document.createElement("span");m.className="msg";m.textContent=String(msg==null?"":msg);
  t.appendChild(i);t.appendChild(m);wrap.appendChild(t);
  var remove=function(){t.classList.add("out");setTimeout(function(){if(t.parentNode)t.parentNode.removeChild(t);},250);};
  var timer=setTimeout(remove,timeout);
  t.addEventListener("click",function(){clearTimeout(timer);remove();});
  return t;
};
window.UIConfirm=function(opts){
  return new Promise(function(resolve){
    var m=document.getElementById("uiModal");
    if(!m){
      m=document.createElement("div");m.id="uiModal";
      m.innerHTML='<div class="uimCard"><h3></h3><p></p><div class="acts"><button class="b" data-a="no">Cancelar</button><button class="b pri" data-a="yes">Confirmar</button></div></div>';
      document.body.appendChild(m);
    }
    var o=typeof opts==="string"?{message:opts}:(opts||{});
    m.querySelector("h3").textContent=o.title||"Confirmar";
    m.querySelector("p").textContent=o.message||"¿Estás seguro?";
    var yes=m.querySelector('[data-a="yes"]');
    var no=m.querySelector('[data-a="no"]');
    yes.textContent=o.confirmText||"Confirmar";
    no.textContent=o.cancelText||"Cancelar";
    yes.className="b pri"+(o.danger?" danger":"");
    var close=function(v){
      m.classList.remove("show");
      yes.onclick=null;no.onclick=null;m.onclick=null;
      document.removeEventListener("keydown",onKey);
      resolve(v);
    };
    var onKey=function(e){if(e.key==="Escape")close(false);};
    yes.onclick=function(){close(true);};
    no.onclick=function(){close(false);};
    m.onclick=function(e){if(e.target===m)close(false);};
    document.addEventListener("keydown",onKey);
    m.classList.add("show");
    setTimeout(function(){no.focus();},50);
  });
};
window.MPToast=function(){
  var wrap=document.getElementById("toastWrap");
  if(!wrap){wrap=document.createElement("div");wrap.id="toastWrap";document.body.appendChild(wrap);}
  wrap.classList.add("center");
  var t=document.createElement("div");
  t.className="toast epic";
  t.innerHTML=
    '<img class="mp-logo" src="'+MP_LOGO_URL+'" alt="Mercado Pago">'+
    '<span class="ico">✅</span>'+
    '<span class="msg">Mercado Pago conectado</span>'+
    '<span class="sub">Ya podés cobrar en tu sitio. Los pagos caen directo en tu cuenta.</span>';
  wrap.appendChild(t);
  var remove=function(){
    t.classList.add("out");
    setTimeout(function(){
      if(t.parentNode)t.parentNode.removeChild(t);
      if(!wrap.children.length)wrap.classList.remove("center");
    },300);
  };
  var timer=setTimeout(remove,6000);
  t.addEventListener("click",function(){clearTimeout(timer);remove();});
  return t;
};

/* ============================================================
   2) DATA · PRESETS + SKINS + NAVS + vistas + STYLES + LAYOUTS + FONTS
   ============================================================ */
const PRESETS = {
  champagne:{cat:"Alta gama",bg:"#faf6ef",tx:"#2b2117",ac:"#b8925a",ac2:"#d4b483",card:"#ffffff"},
  oro:{cat:"Alta gama",bg:"#0a0806",tx:"#f4ecd8",ac:"#d4af37",ac2:"#f5e1a4",card:"#15110a"},
  marfil:{cat:"Alta gama",bg:"#f7f2e9",tx:"#1b1710",ac:"#9a7b2f",ac2:"#c9a961",card:"#fffdf8"},
  noir:{cat:"Alta gama",bg:"#0c0c0e",tx:"#f5f2e9",ac:"#c9a961",ac2:"#e8d5a3",card:"#16161a"},
  obsidiana:{cat:"Alta gama",bg:"#050506",tx:"#f1f1f3",ac:"#e8e8ec",ac2:"#8c8c99",card:"#0f0f12"},
  bordeaux:{cat:"Alta gama",bg:"#1a0d0f",tx:"#f7ecec",ac:"#b24747",ac2:"#d97a5a",card:"#2a1518"},
  borgona:{cat:"Alta gama",bg:"#14060b",tx:"#f8ecee",ac:"#c9304d",ac2:"#e8b27a",card:"#220b13"},
  italian:{cat:"Alta gama",bg:"#f8f4ec",tx:"#1c1814",ac:"#8b3a1f",ac2:"#c47a4a",card:"#fdfbf5"},
  esmeralda:{cat:"Alta gama",bg:"#04120e",tx:"#e8f5ee",ac:"#2ee6a6",ac2:"#d4af37",card:"#0a1f19"},
  emerald:{cat:"Alta gama",bg:"#f5faf7",tx:"#0e2a1f",ac:"#0e5c3f",ac2:"#7cb89a",card:"#ffffff"},
  ivory:{cat:"Alta gama",bg:"#fbf8f1",tx:"#231e18",ac:"#a88544",ac2:"#d4b878",card:"#ffffff"},
  titanio:{cat:"Alta gama",bg:"#0c0f14",tx:"#e9edf2",ac:"#9fb4c9",ac2:"#e6eef7",card:"#151a22"},
  bosque:{cat:"Alta gama",bg:"#0b1510",tx:"#ecf3ea",ac:"#c8a15a",ac2:"#7fb069",card:"#13221a"},
  blush:{cat:"Románticos",bg:"#fdf6f4",tx:"#3a2228",ac:"#c9808d",ac2:"#e6a8b3",card:"#ffffff"},
  rosegold:{cat:"Románticos",bg:"#fbf0ee",tx:"#2a1a1c",ac:"#b76e79",ac2:"#e8b4a0",card:"#fffaf9"},
  lavender:{cat:"Románticos",bg:"#f7f4fb",tx:"#251b35",ac:"#7d5ba6",ac2:"#b197d1",card:"#ffffff"},
  powder:{cat:"Románticos",bg:"#f4f7fb",tx:"#1c2833",ac:"#5b7a99",ac2:"#9ab3cc",card:"#ffffff"},
  peach:{cat:"Románticos",bg:"#fef6f1",tx:"#2e1c14",ac:"#d47f5a",ac2:"#f0b89a",card:"#fffaf5"},
  lilac:{cat:"Románticos",bg:"#f8f4fb",tx:"#221833",ac:"#8a6db0",ac2:"#c0a4d8",card:"#ffffff"},
  sage:{cat:"Naturales",bg:"#f3f5ef",tx:"#2a3325",ac:"#7d8a63",ac2:"#b8c4a0",card:"#ffffff"},
  forest:{cat:"Naturales",bg:"#0e1a14",tx:"#eaf2ec",ac:"#4a9d6e",ac2:"#8cc9a4",card:"#16261c"},
  sand:{cat:"Naturales",bg:"#f4ede1",tx:"#2a2118",ac:"#8b6f47",ac2:"#c4a780",card:"#fbf8f2"},
  terracotta:{cat:"Naturales",bg:"#faf3ed",tx:"#2e1f18",ac:"#b5623a",ac2:"#d99772",card:"#ffffff"},
  olive:{cat:"Naturales",bg:"#f5f3e8",tx:"#2a2817",ac:"#6b7044",ac2:"#a8ad78",card:"#fdfcf3"},
  stone:{cat:"Naturales",bg:"#f3f1ec",tx:"#26221b",ac:"#7d7568",ac2:"#b5ad9e",card:"#ffffff"},
  cream:{cat:"Editoriales",bg:"#faf8f2",tx:"#1a1815",ac:"#c8a86b",ac2:"#e6cfa0",card:"#ffffff"},
  charcoal:{cat:"Editoriales",bg:"#141414",tx:"#f2eee6",ac:"#c4a262",ac2:"#e0c894",card:"#1e1e1e"},
  midnight:{cat:"Editoriales",bg:"#0a0e1a",tx:"#e8ebf5",ac:"#7089ff",ac2:"#a8b8ff",card:"#12182a"},
  medianoche:{cat:"Editoriales",bg:"#020617",tx:"#e2e8f0",ac:"#38bdf8",ac2:"#a78bfa",card:"#0b1226"},
  ink:{cat:"Editoriales",bg:"#f5f5f5",tx:"#0f0f0f",ac:"#1f4ee0",ac2:"#6688e8",card:"#ffffff"},
  paper_rose:{cat:"Editoriales",bg:"#f6ece8",tx:"#2a1a1a",ac:"#a35c5c",ac2:"#d49a9a",card:"#fefaf8"},
  neon:{cat:"Vibrantes",bg:"#07090d",tx:"#f2f5f7",ac:"#00ff88",ac2:"#00c2ff",card:"#10141b"},
  noche:{cat:"Vibrantes",bg:"#05070a",tx:"#e8ecf1",ac:"#4da3ff",ac2:"#7b5cff",card:"#0e131a"},
  violeta:{cat:"Vibrantes",bg:"#0f0a1f",tx:"#f3eeff",ac:"#a66bff",ac2:"#ff6bd6",card:"#191030"},
  vino:{cat:"Vibrantes",bg:"#1a0a10",tx:"#fbeff2",ac:"#e8445f",ac2:"#ff8a65",card:"#26121a"},
  oceano:{cat:"Vibrantes",bg:"#0a1a2f",tx:"#eaf2ff",ac:"#ffc531",ac2:"#ff7a45",card:"#112642"},
  amarillo:{cat:"Vibrantes",bg:"#111111",tx:"#ffffff",ac:"#ffd400",ac2:"#ff8a00",card:"#1c1c1c"},
  aurora:{cat:"Vibrantes",bg:"#070816",tx:"#eef0ff",ac:"#7c5cff",ac2:"#00e0c6",card:"#10122a"},
  sunset:{cat:"Vibrantes",bg:"#150a1c",tx:"#fff1ec",ac:"#ff6a3d",ac2:"#ff3d9a",card:"#221230"},
  claro:{cat:"Clásicos",bg:"#fafaf7",tx:"#16181d",ac:"#1f6feb",ac2:"#8b5cf6",card:"#ffffff"},
  verde:{cat:"Clásicos",bg:"#f1f7f1",tx:"#11261a",ac:"#1f9d55",ac2:"#8bd450",card:"#ffffff"},
  menta:{cat:"Clásicos",bg:"#f0fbf8",tx:"#0e2a26",ac:"#12b5a0",ac2:"#4fd1c5",card:"#ffffff"},
  tierra:{cat:"Clásicos",bg:"#f3ece2",tx:"#2b2118",ac:"#b5532a",ac2:"#e0a458",card:"#fffaf2"},
  rosa:{cat:"Clásicos",bg:"#fff5f8",tx:"#2a1520",ac:"#ff3d8b",ac2:"#ff9a5c",card:"#ffffff"},
  coral:{cat:"Clásicos",bg:"#fff7f2",tx:"#2b1a14",ac:"#ff5a3c",ac2:"#ff9a3c",card:"#ffffff"},
  brutal:{cat:"Vibrantes",bg:"#fff6d6",tx:"#111111",ac:"#ff5c8a",ac2:"#ffd400",card:"#ffffff"},
  arcade:{cat:"Vibrantes",bg:"#0b0221",tx:"#f4ecff",ac:"#ff2bd6",ac2:"#27f5ff",card:"#150636"},
  swiss:{cat:"Clásicos",bg:"#f4f4f1",tx:"#0b0b0b",ac:"#e10600",ac2:"#0b0b0b",card:"#ffffff"},
  retro:{cat:"Clásicos",bg:"#f2e3c6",tx:"#3a2412",ac:"#d9622b",ac2:"#2f7d6d",card:"#fbf1da"},
  tienda:{cat:"Clásicos",bg:"#f6f7fb",tx:"#10131c",ac:"#4f46e5",ac2:"#06b6d4",card:"#ffffff"}
};

const SKINS = {base:"Base",brutal:"Neo-brutal",mag:"Revista",terminal:"Terminal",luxe:"Lujo dorado",soft:"Suave floral",neon:"Neón glow",swiss:"Suizo",retro:"Retro 70s"};
const NAVS = {bar:"Barra clásica",center:"Logo centrado",pill:"Cápsula flotante"};
const PRODVIEWS = {auto:"Según estructura",grid:"Grilla",list:"Lista",lookbook:"Lookbook",overlay:"Hover overlay",mosaic:"Mosaico"};
const TESTVIEWS = {grid:"Tarjetas",quote:"Cita grande",wall:"Muro"};
const STEPSVIEWS = {cards:"Tarjetas",line:"Números en línea",ticker:"Cinta"};

const STYLES = {
  hallmark:{n:"Hallmark",d:"Cálido · familiar · premium",colors:"champagne",layout:"landing",skin:"soft",nav:"center",prod:"lookbook",test:"quote",steps:"line",
    apply:{font:"romance",radius:"suave",spacing:"amplio",cardStyle:"flat",upper:false,headScale:110,ls:2,grad:false,btnStyle:"solid",grain:true,titleGrad:false,fx:"none",animate:true}},
  vogue:{n:"Vogue",d:"Editorial dramático",colors:"noir",layout:"editorial",skin:"mag",nav:"bar",prod:"mosaic",test:"wall",steps:"line",
    apply:{font:"didone",radius:"recto",spacing:"amplio",cardStyle:"flat",upper:true,headScale:130,ls:5,grad:false,btnStyle:"outline",grain:true,titleGrad:true,fx:"spotlight",animate:true}},
  atelier:{n:"Atelier",d:"Boutique minimalista",colors:"sand",layout:"catalogo",skin:"swiss",nav:"bar",prod:"grid",test:"grid",steps:"line",
    apply:{font:"atelier",radius:"suave",spacing:"amplio",cardStyle:"border",upper:false,headScale:105,ls:1,grad:false,btnStyle:"solid",grain:true,titleGrad:false,fx:"none",animate:true}},
  romantic:{n:"Romantic",d:"Soft & floral",colors:"blush",layout:"landing",skin:"soft",nav:"pill",prod:"overlay",test:"quote",steps:"cards",
    apply:{font:"romance",radius:"redondo",spacing:"normal",cardStyle:"shadow",upper:false,headScale:115,ls:2,grad:false,btnStyle:"solid",grain:false,titleGrad:false,fx:"none",animate:true}},
  glamour:{n:"Glamour",d:"Noche & oro",colors:"charcoal",layout:"portfolio",skin:"luxe",nav:"center",prod:"overlay",test:"quote",steps:"ticker",
    apply:{font:"didone",radius:"suave",spacing:"amplio",cardStyle:"glass",upper:true,headScale:120,ls:3,grad:true,btnStyle:"solid",grain:true,titleGrad:true,fx:"spotlight",animate:true}},
  editorial:{n:"Editorial",d:"Revista moderna",colors:"cream",layout:"editorial",skin:"mag",nav:"bar",prod:"lookbook",test:"wall",steps:"line",
    apply:{font:"editorial",radius:"recto",spacing:"amplio",cardStyle:"flat",upper:false,headScale:120,ls:0,grad:false,btnStyle:"solid",grain:false,titleGrad:false,fx:"none",animate:true}},
  aurora:{n:"Aurora",d:"Gradiente suave",colors:"aurora",layout:"landing",skin:"base",nav:"pill",prod:"mosaic",test:"grid",steps:"cards",
    apply:{font:"fraunces",radius:"suave",spacing:"normal",cardStyle:"glass",upper:false,headScale:110,ls:0,grad:true,btnStyle:"solid",grain:false,titleGrad:true,fx:"aurora",animate:true}},
  noir:{n:"Noir",d:"Oscuro de lujo",colors:"obsidiana",layout:"portfolio",skin:"luxe",nav:"bar",prod:"overlay",test:"grid",steps:"ticker",
    apply:{font:"lujo",radius:"suave",spacing:"amplio",cardStyle:"border",upper:true,headScale:115,ls:4,grad:false,btnStyle:"outline",grain:true,titleGrad:false,fx:"spotlight",animate:true}},
  botanic:{n:"Botanic",d:"Natural y sereno",colors:"sage",layout:"catalogo",skin:"soft",nav:"center",prod:"grid",test:"quote",steps:"cards",
    apply:{font:"italiana",radius:"suave",spacing:"amplio",cardStyle:"border",upper:false,headScale:115,ls:1,grad:false,btnStyle:"solid",grain:false,titleGrad:false,fx:"none",animate:true}},
  festivo:{n:"Festivo",d:"Bold y luminoso",colors:"oceano",layout:"landing",skin:"brutal",nav:"bar",prod:"mosaic",test:"wall",steps:"ticker",
    apply:{font:"arquitecta",radius:"suave",spacing:"normal",cardStyle:"shadow",upper:true,headScale:115,ls:2,grad:true,btnStyle:"solid",grain:false,titleGrad:true,fx:"none",animate:true}},
  blackgold:{n:"Black & Gold",d:"Lujo oscuro, filo dorado",colors:"oro",layout:"editorial",skin:"luxe",nav:"pill",prod:"lookbook",test:"quote",steps:"line",
    apply:{font:"lujo",radius:"recto",spacing:"amplio",cardStyle:"border",upper:true,headScale:120,ls:5,grad:true,btnStyle:"solid",grain:true,titleGrad:true,fx:"spotlight",animate:true}},
  ivory:{n:"Ivory",d:"Marfil, calma",colors:"marfil",layout:"catalogo",skin:"soft",nav:"center",prod:"grid",test:"grid",steps:"line",
    apply:{font:"atelier",radius:"suave",spacing:"amplio",cardStyle:"flat",upper:false,headScale:110,ls:1,grad:false,btnStyle:"outline",grain:true,titleGrad:false,fx:"none",animate:true}},
  cyber:{n:"Neon Grid",d:"Cuadrícula y neón",colors:"neon",layout:"landing",skin:"terminal",nav:"bar",prod:"grid",test:"wall",steps:"line",
    apply:{font:"mono",radius:"recto",spacing:"normal",cardStyle:"border",upper:true,headScale:115,ls:2,grad:true,btnStyle:"solid",grain:false,titleGrad:false,fx:"grid",animate:true}},
  couture:{n:"Rose Couture",d:"Rosé dorado",colors:"rosegold",layout:"catalogo",skin:"luxe",nav:"center",prod:"overlay",test:"quote",steps:"cards",
    apply:{font:"lujo",radius:"redondo",spacing:"amplio",cardStyle:"shadow",upper:false,headScale:115,ls:1,grad:true,btnStyle:"soft",grain:true,titleGrad:false,fx:"none",animate:true}},
  vapor:{n:"Sunset Vapor",d:"Atardecer, vidrio",colors:"sunset",layout:"landing",skin:"neon",nav:"pill",prod:"mosaic",test:"quote",steps:"cards",
    apply:{font:"suave",radius:"redondo",spacing:"normal",cardStyle:"glass",upper:false,headScale:115,ls:0,grad:true,btnStyle:"solid",grain:false,titleGrad:true,fx:"aurora",animate:true}},
  swiss:{n:"Swiss",d:"Grid limpio",colors:"swiss",layout:"catalogo",skin:"swiss",nav:"bar",prod:"grid",test:"wall",steps:"line",
    apply:{font:"moderna",radius:"recto",spacing:"normal",cardStyle:"flat",upper:false,headScale:100,ls:0,grad:false,btnStyle:"solid",grain:false,titleGrad:false,fx:"none",animate:true}},
  retro:{n:"Retro 70s",d:"Nostálgico",colors:"retro",layout:"landing",skin:"retro",nav:"center",prod:"overlay",test:"quote",steps:"cards",
    apply:{font:"fraunces",radius:"redondo",spacing:"amplio",cardStyle:"border",upper:false,headScale:115,ls:1,grad:false,btnStyle:"solid",grain:true,titleGrad:false,fx:"none",animate:true}}
};

const LAYOUTS = {
  catalogo:{n:"Catálogo",d:"Header, hero y grilla."},
  landing:{n:"Landing",d:"Hero full, beneficios y carrusel."},
  editorial:{n:"Editorial",d:"Tipografía gigante y cinta."},
  bio:{n:"Link en bio",d:"Una columna de botones."},
  carta:{n:"Carta / Menú",d:"Lista con puntos y precios."},
  portfolio:{n:"Portfolio",d:"Título enorme y galería."}
};
const LAYOUT_DEF = {
  catalogo:{heroAlign:"center",heroH:"medio",sections:{pts:false,cta:false}},
  landing:{heroAlign:"left",heroH:"pantalla",sections:{pts:true,cta:true}},
  editorial:{heroAlign:"left",heroH:"medio",sections:{pts:false,cta:false}},
  bio:{heroAlign:"center",heroH:"medio",sections:{}},
  carta:{heroAlign:"center",heroH:"medio",sections:{pts:false,cta:false}},
  portfolio:{heroAlign:"left",heroH:"medio",sections:{pts:false,cta:false,gal:true}}
};
const FONTS = {
  moderna:{n:"Moderna (Inter)",h:"'Inter',system-ui,sans-serif",b:"'Inter',system-ui,sans-serif",w:800,gf:"Inter:wght@400;500;600;700;800;900"},
  elegante:{n:"Elegante (Playfair)",h:"'Playfair Display',Georgia,serif",b:"'Inter',system-ui,sans-serif",w:700,gf:"Playfair+Display:ital,wght@0,400;0,700;1,400;1,700&family=Inter:wght@400;500;600"},
  clasica:{n:"Clásica (Palatino)",h:"'Palatino Linotype','Book Antiqua',serif",b:"'Palatino Linotype','Book Antiqua',serif",w:700},
  urbana:{n:"Urbana (Bebas)",h:"'Bebas Neue',Impact,sans-serif",b:"'Inter',system-ui,sans-serif",w:400,up:1,gf:"Bebas+Neue&family=Inter:wght@400;500;600"},
  condensada:{n:"Condensada (Oswald)",h:"'Oswald','Arial Narrow',sans-serif",b:"'Inter',system-ui,sans-serif",w:700,up:1,gf:"Oswald:wght@400;500;600;700&family=Inter:wght@400;500;600"},
  geometrica:{n:"Geométrica (Montserrat)",h:"'Montserrat',sans-serif",b:"'Montserrat',sans-serif",w:800,gf:"Montserrat:wght@400;500;600;700;800;900"},
  mono:{n:"Mono (Space)",h:"'Space Mono',monospace",b:"'Space Mono',monospace",w:700,gf:"Space+Mono:wght@400;700"},
  suave:{n:"Suave (Quicksand)",h:"'Quicksand',sans-serif",b:"'Quicksand',sans-serif",w:700,gf:"Quicksand:wght@400;500;600;700"},
  didone:{n:"Didone (Playfair)",h:"'Playfair Display',Georgia,serif",b:"'Inter',system-ui,sans-serif",w:900,gf:"Playfair+Display:ital,wght@0,400;0,900;1,400&family=Inter:wght@400;500;600"},
  lujo:{n:"Lujo (Bodoni)",h:"'Bodoni Moda',Georgia,serif",b:"'Inter',system-ui,sans-serif",w:700,gf:"Bodoni+Moda:ital,wght@0,400;0,500;0,700;0,900;1,400&family=Inter:wght@400;500;600"},
  romance:{n:"Romántica (Cormorant)",h:"'Cormorant Garamond',Georgia,serif",b:"'Cormorant Garamond',Georgia,serif",w:500,gf:"Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400"},
  editorial:{n:"Editorial (Baskerville)",h:"'Libre Baskerville',Georgia,serif",b:"'Libre Baskerville',Georgia,serif",w:700,gf:"Libre+Baskerville:ital,wght@0,400;0,700;1,400"},
  italiana:{n:"Italiana (fina)",h:"'Italiana',Georgia,serif",b:"'Inter',system-ui,sans-serif",w:400,gf:"Italiana&family=Inter:wght@400;500;600"},
  script:{n:"Manuscrita (Dancing)",h:"'Dancing Script',cursive",b:"'Inter',system-ui,sans-serif",w:600,gf:"Dancing+Script:wght@400;500;600;700&family=Inter:wght@400;500;600"},
  arquitecta:{n:"Arquitecta (Archivo)",h:"'Archivo',sans-serif",b:"'Archivo',system-ui,sans-serif",w:800,up:1,gf:"Archivo:wght@400;500;600;700;800;900"},
  fraunces:{n:"Fraunces (soft serif)",h:"'Fraunces',Georgia,serif",b:"'Inter',system-ui,sans-serif",w:800,gf:"Fraunces:ital,wght@0,400;0,700;0,900;1,400&family=Inter:wght@400;500;600"},
  atelier:{n:"Atelier (Marcellus)",h:"'Marcellus',Georgia,serif",b:"'Inter',system-ui,sans-serif",w:400,gf:"Marcellus&family=Inter:wght@400;500;600"},
  brutal:{n:"Brutal (Archivo Black)",h:"'Archivo Black',sans-serif",b:"'Inter',system-ui,sans-serif",w:900,up:1,gf:"Archivo+Black&family=Inter:wght@400;500;600"}
};
const RADIUS = {recto:["0px","0px"],suave:["12px","10px"],redondo:["26px","999px"]};
const SL = {pts:"Beneficios",prod:"Productos",about:"Quiénes somos",gal:"Galería",test:"Opiniones",faq:"Preguntas",map:"Mapa",cta:"Llamado a la acción",cont:"Contacto"};
const ANCH = {pts:"beneficios",prod:"productos",about:"nosotros",gal:"galeria",test:"opiniones",faq:"faq",map:"mapa",cta:"cta",cont:"contacto"};
const ORDER = ["pts","prod","about","gal","test","faq","map","cta","cont"];

const newSite = (name="Mi Negocio") => ({
  name, layout:"catalogo",
  skin:"base", nav:"bar", prod:"auto", test:"grid", steps:"cards",
  font:"moderna", radius:"suave", colors:{...PRESETS.neon}, grad:false,
  headScale:100, ls:0, upper:false, btnStyle:"solid", cardStyle:"border", spacing:"normal", width:"normal",
  heroAlign:"center", heroH:"medio", overlay:55, animate:true,
  grain:false, titleGrad:false, fx:"none", mo:"soft",
  kicker:"", tagline:"Lo mejor de tu zona, directo a tu puerta", cta:"Pedir por WhatsApp",
  points:["Envíos a todo el país","Calidad garantizada","Atención personalizada"],
  prodT:"Nuestros productos", aboutT:"Quiénes somos",
  about:"Contá tu historia en dos líneas: quién sos, qué hacés y por qué te eligen.",
  galT:"Galería", testT:"Lo que dicen de nosotros", faqT:"Preguntas frecuentes", ctaT:"", contT:"Contacto",
  horarios:"Lun a Vie 9 a 18 hs\nSáb 9 a 13 hs", dir:"", wa:"", tel:"", ig:"", fb:"", tt:"", yt:"", mail:"", mp:"",
  mpCur:"ARS", mpCheckout:false, backUrl:"",
  showPayFooter:true,
  logo:"", hero:"", emoji:"✨",
  announce:{on:false,text:"🔥 Envíos gratis en compras mayores a $50.000",link:""},
  stickyHeader:true, navLinks:true, fab:{on:true,label:"WhatsApp",pos:"right"},
  seoT:"", seoD:"", css:"", html:"",
  order:[...ORDER],
  sections:{pts:false,prod:true,about:true,gal:false,test:false,faq:false,map:false,cta:false,cont:true},
  gallery:[],
  testimonials:[{n:"Cliente feliz",t:"Excelente atención y muy rápido todo. Lo recomiendo."},{n:"Otra clienta",t:"Superó mis expectativas, volvería a comprar sin dudar."}],
  faq:[{q:"¿Hacen envíos?",a:"Sí, enviamos a todo el país."},{q:"¿Qué medios de pago aceptan?",a:"Mercado Pago, transferencia y efectivo."}],
  productos:[
    {n:"Producto 1",p:"$10.000",old:"",badge:"",d:"Descripción corta",img:"",link:""},
    {n:"Producto 2",p:"$15.000",old:"",badge:"",d:"Descripción corta",img:"",link:""},
    {n:"Producto 3",p:"$20.000",old:"",badge:"",d:"Descripción corta",img:"",link:""}
  ]
});

const P = (n,p,d,b="") => ({n,p,old:"",badge:b,d,img:"",link:""});
const TEMPLATES = {
  gastro:{n:"🍽 Gastronomía",layout:"carta",colors:PRESETS.tierra,font:"clasica",radius:"suave",cardStyle:"flat",kicker:"Cocina casera",tagline:"Sabores de siempre, hechos con ingredientes frescos",cta:"Hacer un pedido",prodT:"Nuestra carta",aboutT:"Nuestra historia",about:"Somos un emprendimiento familiar. Cocinamos todos los días con recetas de casa.",productos:[P("Milanesa napolitana","$9.500","Con papas rústicas","Favorito"),P("Pizza muzzarella","$8.000","Masa madre, 8 porciones"),P("Empanadas (docena)","$12.000","Carne, pollo o jamón y queso"),P("Flan casero","$3.500","Con dulce de leche y crema","Nuevo")]},
  ropa:{n:"👕 Ropa / Marca",layout:"catalogo",colors:PRESETS.amarillo,font:"urbana",radius:"recto",cardStyle:"border",kicker:"Nueva colección",tagline:"Streetwear con identidad propia",cta:"Comprar por WhatsApp",prodT:"Colección",aboutT:"La marca",about:"Diseñamos prendas pensadas para la calle. Tirada corta, calidad real.",productos:[P("Remera Oversize","$18.000","Algodón peinado 100%","Nuevo"),P("Buzo Canguro","$35.000","Frisa premium"),P("Gorra Snapback","$9.000","Bordado a mano","Oferta"),P("Pantalón Cargo","$32.000","Gabardina elastizada")]},
  servicios:{n:"🛠 Servicios",layout:"landing",colors:PRESETS.claro,font:"moderna",radius:"suave",cardStyle:"shadow",grad:true,heroAlign:"left",heroH:"pantalla",kicker:"Profesionales a tu servicio",tagline:"Resolvemos tu problema rápido y sin vueltas",cta:"Pedir presupuesto",prodT:"Servicios",aboutT:"Quiénes somos",about:"Más de 10 años trabajando en la zona. Presupuesto sin cargo, trabajo garantizado.",points:["Presupuesto sin cargo","Trabajo garantizado","Respuesta en el día"],productos:[P("Consulta inicial","Gratis","Evaluamos tu caso"),P("Servicio estándar","Desde $25.000","Materiales y mano de obra","Popular"),P("Plan mensual","$40.000","Mantenimiento y soporte")],sections:{pts:true,cta:true,test:true,faq:true}},
  estetica:{n:"💅 Belleza",layout:"editorial",colors:PRESETS.rosa,font:"elegante",radius:"redondo",cardStyle:"flat",kicker:"Belleza & bienestar",tagline:"Tu momento, tu estilo",cta:"Reservar turno",prodT:"Servicios",aboutT:"El espacio",about:"Un lugar pensado para que te relajes y salgas renovada.",productos:[P("Corte y peinado","$12.000","Incluye lavado"),P("Color completo","$28.000","Con tratamiento"),P("Manicuría","$9.000","Semipermanente","Popular"),P("Limpieza facial","$15.000","Profunda, 60 min")]},
  creativo:{n:"🎨 Creativo",layout:"portfolio",colors:PRESETS.noche,font:"geometrica",radius:"suave",cardStyle:"glass",grad:true,kicker:"Diseño & desarrollo",tagline:"Webs y piezas que se notan",cta:"Hablemos",prodT:"Trabajos",aboutT:"Sobre mí",about:"Diseño y desarrollo proyectos a medida para marcas y emprendedores.",productos:[P("Identidad visual","Desde $60.000","Logo, paleta y piezas base"),P("Sitio web","Desde $120.000","Diseño y desarrollo completo"),P("Pack redes","$40.000","12 piezas para el mes","Nuevo")],sections:{gal:true}},
  bodas:{n:"💍 Bodas / Eventos",layout:"landing",colors:PRESETS.champagne,font:"romance",radius:"suave",cardStyle:"flat",grad:false,heroAlign:"center",heroH:"pantalla",kicker:"Una historia para siempre",tagline:"Diseñamos momentos que se recuerdan toda la vida",cta:"Pedir información",prodT:"Servicios",aboutT:"Nuestra filosofía",about:"Cada evento es único. Trabajamos con detalle, elegancia y dedicación.",points:["Asesoría personalizada","Diseño a medida","Coordinación el día del evento"],productos:[P("Boda íntima","Desde $350.000","Hasta 50 invitados"),P("Boda clásica","Desde $650.000","Hasta 150 invitados","Popular"),P("Evento corporativo","A medida","Presupuesto personalizado")],sections:{pts:true,cta:true,test:true,gal:true}},
  joyeria:{n:"💎 Joyería / Lujo",layout:"editorial",colors:PRESETS.oro,font:"lujo",radius:"recto",cardStyle:"border",grad:true,upper:true,ls:4,kicker:"Alta joyería",tagline:"Piezas únicas, hechas a mano",cta:"Consultar disponibilidad",prodT:"Colección",aboutT:"El atelier",about:"Cada pieza está pensada y trabajada artesanalmente. Materiales nobles, diseño atemporal.",productos:[P("Anillo Solitario","$480.000","Oro 18k, circón","Pieza única"),P("Collar Luna","$210.000","Plata 925 bañada en oro"),P("Aros Aurora","$140.000","Oro blanco 18k")],sections:{gal:true,test:true}},
  barberia:{n:"💈 Barbería",layout:"landing",colors:PRESETS.bosque,font:"condensada",radius:"recto",cardStyle:"border",upper:true,ls:3,kicker:"Desde 2015",tagline:"Corte clásico, barba impecable",cta:"Reservar turno",prodT:"Servicios",aboutT:"La barbería",about:"Un espacio de barrio con atención de primera. Toalla caliente, navaja y buen mate.",points:["Turnos online","Productos premium","Barberos con experiencia"],productos:[P("Corte clásico","$9.000","Con lavado y peinado"),P("Barba + toalla","$7.000","Perfilado a navaja","Popular"),P("Combo completo","$14.000","Corte y barba")],sections:{pts:true,cta:true}},
  fitness:{n:"🏋 Fitness",layout:"landing",colors:PRESETS.neon,font:"brutal",radius:"suave",cardStyle:"border",grad:true,upper:true,ls:1,kicker:"Entrená distinto",tagline:"Resultados reales, sin vueltas",cta:"Clase de prueba gratis",prodT:"Planes",aboutT:"Quiénes somos",about:"Entrenadores certificados, grupos reducidos y un plan armado para vos.",points:["Clase de prueba","Grupos reducidos","Plan personalizado"],productos:[P("Pase libre","$28.000","Todos los días"),P("3 veces x semana","$22.000","Horario a elección","Popular"),P("Personalizado","$45.000","Con entrenador")],sections:{pts:true,cta:true,faq:true}},
  tech:{n:"🚀 Tech / SaaS",layout:"landing",colors:PRESETS.aurora,font:"geometrica",radius:"redondo",cardStyle:"glass",grad:true,kicker:"Nuevo",tagline:"Automatizá tu negocio en minutos",cta:"Probar gratis",prodT:"Planes",aboutT:"Por qué nosotros",about:"Software simple, rápido y pensado para equipos chicos que quieren crecer.",points:["Sin instalación","Soporte en español","Cancelás cuando quieras"],productos:[P("Starter","Gratis","Para empezar"),P("Pro","$15 / mes","Todo lo que necesitás","Popular"),P("Equipo","$49 / mes","Usuarios ilimitados")],sections:{pts:true,cta:true,faq:true,test:true}},
  inmo:{n:"🏡 Inmobiliaria",layout:"catalogo",colors:PRESETS.titanio,font:"lujo",radius:"suave",cardStyle:"shadow",kicker:"Propiedades seleccionadas",tagline:"Encontrá el lugar donde querés vivir",cta:"Coordinar visita",prodT:"Propiedades",aboutT:"La inmobiliaria",about:"Acompañamos cada operación de principio a fin, con asesoramiento legal y tasaciones sin cargo.",productos:[P("Depto 2 amb · Palermo","USD 145.000","65 m², balcón","Nuevo"),P("Casa 3 dorm · Zona Norte","USD 280.000","180 m², jardín"),P("PH reciclado · Centro","USD 95.000","90 m², patio")]}
};

function merge(d,o){
  if(d===null||typeof d!=="object"||Array.isArray(d)) return o===undefined?d:o;
  const r={...d};
  for(const k in (o||{})){
    r[k]=(d[k]&&typeof d[k]==="object"&&!Array.isArray(d[k])&&o[k]&&typeof o[k]==="object"&&!Array.isArray(o[k]))?merge(d[k],o[k]):o[k];
  }
  return r;
}
function normalize(o){
  const s=merge(newSite(),o||{});
  ORDER.forEach(k=>{if(!s.order.includes(k))s.order.push(k);});
  s.order=s.order.filter(k=>ORDER.includes(k));
  if(!FONTS[s.font])s.font="moderna";
  if(!LAYOUTS[s.layout])s.layout="catalogo";
  if(!SKINS[s.skin])s.skin="base";
  if(!NAVS[s.nav])s.nav="bar";
  if(!PRODVIEWS[s.prod])s.prod="auto";
  if(!TESTVIEWS[s.test])s.test="grid";
  if(!STEPSVIEWS[s.steps])s.steps="cards";
  return s;
}

/* ============================================================
   3) buildSite · helper + construcción de la web
   ============================================================ */
const esc = t => String(t==null?"":t).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
function safeHref(u){
  if(!u || typeof u !== "string") return "";
  if(!/^(https:\/\/|data:image\/|data:video\/|mailto:|tel:|#)/.test(u)) return "";
  return esc(u);
}
function safeCssUrl(u){
  if(!u || typeof u !== "string") return "";
  if(!/^(https:\/\/|data:image\/)/.test(u)) return "";
  return u.replace(/'/g,"%27").replace(/[<>"`\\\n\r]/g, c => "%" + c.charCodeAt(0).toString(16).toUpperCase());
}
function ink(hex){const n=parseInt(String(hex).slice(1),16)||0,r=n>>16&255,g=n>>8&255,b=n&255;return (0.299*r+0.587*g+0.114*b)>150?"#0b0b0b":"#ffffff";}

function buildSite(s){
  const e=esc,c=s.colors,f=FONTS[s.font],[R,BR]=RADIUS[s.radius]||RADIUS.suave;
  const gfLink=f.gf?`<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=${f.gf}&display=swap">`:"";
  const nl=t=>e(t).replace(/\n/g,"<br>");
  const num=(s.wa||"").replace(/\D/g,"");
  const wa=m=>"https://wa.me/"+num+(m?"?text="+encodeURIComponent(m):"");
  const waMain=wa("Hola! Vi la página de "+s.name+" y quiero consultar.");
  const PAD={compacto:44,normal:64,amplio:100}[s.spacing]||64;
  const CW={angosto:900,normal:1080,ancho:1280}[s.width]||1080;
  const upc=(f.up||s.upper)?"text-transform:uppercase;":"";
  const acf=s.grad?`linear-gradient(135deg,${c.ac},${c.ac2})`:c.ac;
  const cardCss={border:"border:1px solid var(--ln)",flat:"border:0",shadow:"border:0;box-shadow:0 14px 34px rgba(0,0,0,.2)",glass:"border:1px solid var(--ln);background:color-mix(in srgb,var(--cd) 55%,transparent);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px)"}[s.cardStyle]||"";
  const btnCss={solid:"background:var(--acf);color:var(--ink);border:2px solid transparent",outline:"background:transparent;color:var(--ac);border:2px solid var(--ac)",soft:"background:color-mix(in srgb,var(--ac) 18%,transparent);color:var(--ac);border:2px solid transparent"}[s.btnStyle]||"";
  const oa=Math.min(Math.max(+s.overlay||0,0),90)/100;
  const hh={medio:"62vh",alto:"82vh",pantalla:"100vh"}[s.heroH]||"62vh";
  const al=s.heroAlign==="left"?"left":"center";
  const bio=s.layout==="bio";
  const fxClass=s.fx&&s.fx!=="none"?`fx-${s.fx}`:"";

  const skinCss = {
    base:"",
    brutal:`.card{border:3px solid var(--tx) !important;box-shadow:7px 7px 0 var(--tx) !important;border-radius:0 !important}.btn{border:3px solid var(--tx) !important;box-shadow:5px 5px 0 var(--tx) !important;border-radius:0 !important}h1,h2,h3{letter-spacing:-.02em}`,
    mag:`h1{font-size:clamp(60px,14vw,180px) !important;line-height:.85 !important}.sec-t{border-bottom:2px solid var(--tx);padding-bottom:14px;display:inline-block}h2{font-style:italic}section{padding:${Math.round(PAD*1.2)}px 0}`,
    terminal:`body{font-family:'Space Mono',ui-monospace,monospace !important}.card{border:1px solid var(--ac) !important;background:color-mix(in srgb,var(--ac) 6%,var(--cd)) !important;box-shadow:0 0 24px color-mix(in srgb,var(--ac) 22%,transparent) !important}.btn{font-family:'Space Mono',monospace !important;text-transform:uppercase;letter-spacing:.1em}.kick::before{content:"$ ";opacity:.7}`,
    luxe:`.sec-t::after{content:"";display:block;width:56px;height:1px;background:var(--ac);margin-top:14px}h1{font-style:italic}.btn{letter-spacing:.05em}.kick{letter-spacing:.5em}section{padding:${Math.round(PAD*1.1)}px 0}`,
    soft:`.card{border-radius:24px !important;box-shadow:0 18px 40px -22px color-mix(in srgb,var(--ac) 40%,transparent) !important}h1,h2{letter-spacing:-.01em}h1{font-style:italic}`,
    neon:`.card{border:1px solid var(--ac) !important;box-shadow:0 0 0 1px var(--ac),0 0 40px -10px var(--ac) !important}.btn{box-shadow:0 0 24px -4px var(--ac)}.kick{text-shadow:0 0 12px var(--ac)}h1{text-shadow:0 0 30px color-mix(in srgb,var(--ac) 40%,transparent)}`,
    swiss:`.sec-t{border-bottom:1px solid var(--tx);padding-bottom:12px;font-weight:800 !important}h1,h2,h3{font-weight:800 !important;letter-spacing:-.02em}.card{border-radius:0 !important}.btn{border-radius:0 !important}.kick{letter-spacing:.3em}`,
    retro:`.card{border:2px solid var(--tx) !important;border-radius:20px !important;box-shadow:8px 8px 0 color-mix(in srgb,var(--tx) 22%,transparent) !important}.btn{border-radius:20px !important;border:2px solid var(--tx) !important}h1,h2{letter-spacing:-.01em}`
  }[s.skin]||"";

  const css=`:root{--bg:${c.bg};--tx:${c.tx};--ac:${c.ac};--ac2:${c.ac2};--acf:${acf};--cd:${c.card};--ink:${ink(c.ac)};--r:${R};--br:${BR};--mu:color-mix(in srgb,var(--tx) 62%,transparent);--ln:color-mix(in srgb,var(--tx) 14%,transparent)}
*{box-sizing:border-box;margin:0;padding:0}html{scroll-behavior:smooth}
body{background:var(--bg);color:var(--tx);font-family:${f.b};line-height:1.55;-webkit-font-smoothing:antialiased;overflow-x:hidden;position:relative}
${s.fx==="aurora"?`.fx-aurora{position:fixed;inset:0;pointer-events:none;z-index:0;background:radial-gradient(ellipse 60% 40% at 20% 10%,color-mix(in srgb,var(--ac) 18%,transparent),transparent 60%),radial-gradient(ellipse 50% 50% at 80% 80%,color-mix(in srgb,var(--ac2) 15%,transparent),transparent 60%);animation:auroraMove 18s ease infinite alternate}@keyframes auroraMove{0%{transform:translate(0,0) scale(1)}100%{transform:translate(-5%,5%) scale(1.1)}`:""}
${s.fx==="grid"?`.fx-grid{position:fixed;inset:0;pointer-events:none;z-index:0;background-image:linear-gradient(color-mix(in srgb,var(--ac) 8%,transparent) 1px,transparent 1px),linear-gradient(90deg,color-mix(in srgb,var(--ac) 8%,transparent) 1px,transparent 1px);background-size:40px 40px}`:""}
${s.fx==="spotlight"?`.fx-spotlight{position:fixed;inset:0;pointer-events:none;z-index:0;background:radial-gradient(ellipse 50% 30% at 50% 0%,color-mix(in srgb,var(--ac) 22%,transparent),transparent 70%)}`:""}
${s.grain?`body::before{content:"";position:fixed;inset:0;pointer-events:none;z-index:9998;opacity:.06;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='100'%3E%3Cfilter id='n'%3E%3CfeTurbulence baseFrequency='.9' numOctaves='3'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")}`:""}
.title-grad{background:linear-gradient(135deg,var(--ac),var(--ac2));-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent}
h1,h2,h3,.ht{font-family:${f.h};font-weight:${f.w};${upc}letter-spacing:${(+s.ls||0)/100}em;line-height:1.05;position:relative;z-index:1}
h1,h2{zoom:${(+s.headScale||100)/100}}
a{color:inherit;text-decoration:none}img{max-width:100%;display:block}
.btn{display:inline-block;${btnCss};font-weight:800;padding:14px 26px;border-radius:var(--br);font-size:15px;cursor:pointer;text-align:center;position:relative;z-index:1}
.btn.gh{background:transparent;color:inherit;border:2px solid currentColor}
.btn.sm{padding:9px 18px;font-size:14px}
.wrap{max-width:${CW}px;margin:0 auto;padding:0 20px;position:relative;z-index:1}
.bio .wrap{max-width:520px}
section{padding:${PAD}px 0;position:relative;z-index:1}
.card{background:var(--cd);border-radius:var(--r);overflow:hidden;${cardCss}}
.pr{color:var(--ac);font-weight:800}.mu{color:var(--mu)}
.sec-t{font-size:clamp(30px,5.5vw,46px);margin-bottom:26px}
.kick{font-size:13px;letter-spacing:3px;text-transform:uppercase;color:var(--ac);font-weight:800;margin-bottom:14px;position:relative;z-index:1}
.nav{display:flex;gap:22px;font-size:14px;font-weight:600}.nav a{opacity:.8}.nav a:hover{opacity:1}
@media(max-width:760px){.nav{display:none}}
.fab{position:fixed;${s.fab.pos==="left"?"left":"right"}:14px;bottom:14px;background:#25d366;color:#04230f;font-weight:800;padding:13px 20px;border-radius:var(--br);box-shadow:0 8px 24px rgba(0,0,0,.35);z-index:50;font-size:14px}
details summary::-webkit-details-marker{display:none}
details summary{list-style:none}
.lk{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:16px 20px;border-radius:var(--br);border:2px solid var(--ac);background:var(--cd);font-weight:700;margin-bottom:12px;text-align:left}
.rv{opacity:0;transform:translateY(26px);transition:opacity .7s ease,transform .7s ease}.rv.in{opacity:1;transform:none}
footer{padding:30px 0;text-align:center;font-size:13px;position:relative;z-index:1}
@keyframes mq{from{transform:translateX(0)}to{transform:translateX(-50%)}}
@keyframes ticker{from{transform:translateX(0)}to{transform:translateX(-50%)}}
.ticker{overflow:hidden;white-space:nowrap;display:flex}
.ticker>div{display:flex;gap:24px;padding-right:24px;animation:ticker 30s linear infinite}
${skinCss}`;

  const brand=`<a href="#" style="display:flex;align-items:center;gap:10px">${s.logo?`<img src="${safeHref(s.logo)}" alt="" style="height:38px;width:auto">`:""}<span class="ht" style="font-size:21px">${e(s.name)}</span></a>`;
  const LBL={prod:s.prodT,about:s.aboutT,gal:s.galT,test:"Opiniones",faq:"FAQ",cont:s.contT};
  const navItems=["prod","about","gal","test","faq","cont"].filter(k=>s.sections[k]).map(k=>`<a href="#${ANCH[k]}">${e(LBL[k]||k)}</a>`).join("");
  const nav=navItems?`<nav class="nav">${navItems}</nav>`:"";

  let header;
  if(s.nav==="center"){
    header=inHero=>`<header style="${inHero?"position:relative;z-index:2;":(s.stickyHeader?"position:sticky;top:0;z-index:40;":"")+"background:color-mix(in srgb,var(--bg) 88%,transparent);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);border-bottom:1px solid var(--ln);"}"><div class="wrap" style="padding:14px 20px"><div style="text-align:center;margin-bottom:10px">${brand}</div>${nav?`<div style="display:flex;justify-content:center">${nav}</div>`:""}<div style="text-align:center;margin-top:10px"><a class="btn sm" href="${waMain}" target="_blank" rel="noopener">Escribinos</a></div></div></header>`;
  } else if(s.nav==="pill"){
    header=inHero=>`<header style="${inHero?"position:relative;z-index:2;padding:14px 0;":(s.stickyHeader?"position:sticky;top:10px;z-index:40;":"padding:14px 0;")}"><div class="wrap"><div style="display:flex;align-items:center;justify-content:space-between;gap:16px;background:color-mix(in srgb,var(--cd) 92%,transparent);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);border:1px solid var(--ln);padding:8px 8px 8px 16px;border-radius:999px;box-shadow:0 8px 30px rgba(0,0,0,.18)">${brand}${nav}<a class="btn sm" href="${waMain}" target="_blank" rel="noopener" style="border-radius:999px">Escribinos</a></div></div></header>`;
  } else {
    header=inHero=>`<header style="${inHero?"position:relative;z-index:2;":(s.stickyHeader?"position:sticky;top:0;z-index:40;":"")+"background:color-mix(in srgb,var(--bg) 88%,transparent);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);border-bottom:1px solid var(--ln);"}"><div class="wrap" style="display:flex;align-items:center;justify-content:space-between;gap:16px;height:68px">${brand}${nav}<a class="btn sm" href="${waMain}" target="_blank" rel="noopener">Escribinos</a></div></header>`;
  }

  const heroBg=s.hero?`background:linear-gradient(rgba(0,0,0,${(oa*.75).toFixed(2)}),rgba(0,0,0,${oa.toFixed(2)})),url('${safeCssUrl(s.hero)}') center/cover;color:#fff;`:`background:linear-gradient(160deg,var(--cd),var(--bg));`;
  const tcls=s.titleGrad?"title-grad":"";
  const heroInner=`${s.kicker?`<div class="kick">${e(s.kicker)}</div>`:""}<h1 class="${tcls}" style="font-size:clamp(40px,8.5vw,84px)">${e(s.name)}</h1><p style="font-size:clamp(17px,2.4vw,22px);margin:18px 0 30px;opacity:.88;max-width:600px;${al==="center"?"margin-left:auto;margin-right:auto;":""}">${e(s.tagline)}</p><div style="display:flex;gap:12px;flex-wrap:wrap;${al==="center"?"justify-content:center":""}"><a class="btn" href="${waMain}" target="_blank" rel="noopener">${e(s.cta)}</a>${s.sections.prod?`<a class="btn gh" href="#productos">Ver más</a>`:""}</div>`;
  const heroBox=`<div style="max-width:820px;margin:0 ${al==="center"?"auto":"0"}">${heroInner}</div>`;
  const heroBanner=s.hero?`<div class="wrap"><img src="${safeHref(s.hero)}" alt="" style="width:100%;height:clamp(180px,34vw,400px);object-fit:cover;border-radius:var(--r)"></div>`:"";

  const igUrl=s.ig?"https://instagram.com/"+s.ig.replace(/^@/,""):"";
  const mpBtn=s.mp?`<a class="btn gh" href="${e(s.mp)}" target="_blank" rel="noopener">Pagar con Mercado Pago</a>`:"";
  const Pr=s.productos;
  const pbtn=(p, index)=>{
    if(p.link) return `<a class="btn sm" href="${e(p.link)}" target="_blank" rel="noopener">Comprar</a>`;
    if(p.p && p.p.toLowerCase().includes("gratis")) return `<a class="btn sm" href="${wa("Hola! Quiero info de: "+p.n)}" target="_blank" rel="noopener">Consultar</a>`;
    return `<button class="btn sm" onclick="pagarConMP('${DB.cur}', ${index}, this)">Comprar</button>`;
  };
  const badge=p=>p.badge?`<span style="position:absolute;top:10px;left:10px;background:var(--acf);color:var(--ink);font-size:12px;font-weight:800;padding:4px 10px;border-radius:var(--br)">${e(p.badge)}</span>`:"";
  const priceH=p=>`<span class="pr">${p.old?`<s class="mu" style="font-weight:400;font-size:.8em;margin-right:6px">${e(p.old)}</s>`:""}${e(p.p)}</span>`;
  const imgBox=(p,ratio)=>`<div style="position:relative">${p.img?`<img src="${safeHref(p.img)}" alt="${e(p.n)}" style="width:100%;aspect-ratio:${ratio};object-fit:cover">`:`<div style="aspect-ratio:${ratio};display:grid;place-items:center;background:linear-gradient(135deg,var(--ac),var(--cd));font-size:60px;font-weight:900;color:var(--ink)">${e((p.n||"?")[0])}</div>`}${badge(p)}</div>`;
  const prodCard=(p, i)=>`<div class="card">${imgBox(p,"1")}<div style="padding:16px"><h3 style="font-size:20px">${e(p.n)}</h3><p class="mu" style="font-size:14px;margin:6px 0 12px">${e(p.d)}</p><div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">${priceH(p)}${pbtn(p, i)}</div></div></div>`;
  const sec=(id,title,inner,style="")=>`<section id="${id}" style="${style}"><div class="wrap">${title?`<h2 class="sec-t ${tcls}">${e(title)}</h2>`:""}${inner}</div></section>`;

  function renderProdView(){
    if(!Pr.length)return "";
    const v=s.prod==="auto"?(
      s.layout==="landing"?"lookbook":s.layout==="editorial"?"list":s.layout==="carta"?"menu":s.layout==="portfolio"?"overlay":"grid"
    ):s.prod;
    if(v==="grid") return sec("productos",s.prodT,`<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:18px">${Pr.map((p,i)=>prodCard(p,i)).join("")}</div>`);
    if(v==="list") return sec("productos",s.prodT,`<div style="max-width:820px">${Pr.map((p,i)=>`<div style="display:grid;grid-template-columns:44px 1fr auto;gap:16px;align-items:center;padding:20px 0;border-top:1px solid var(--ln)"><span class="pr ht" style="font-size:22px">${String(i+1).padStart(2,"0")}</span><div style="display:flex;gap:14px;align-items:center">${p.img?`<img src="${safeHref(p.img)}" alt="" style="width:72px;height:72px;object-fit:cover;border-radius:var(--r)">`:""}<div><h3 style="font-size:22px">${e(p.n)}${p.badge?` <small class="pr" style="font-size:12px;font-family:system-ui">${e(p.badge)}</small>`:""}</h3><p class="mu" style="font-size:14px">${e(p.d)}</p></div></div><div style="text-align:right;display:flex;flex-direction:column;gap:8px;align-items:flex-end">${priceH(p)}${pbtn(p, i)}</div></div>`).join("")}</div>`);
    if(v==="lookbook") return sec("productos",s.prodT,`<div style="display:grid;gap:0">${Pr.map((p,i)=>`<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:28px;align-items:center;padding:36px 0;border-top:1px solid var(--ln);${i%2?"direction:rtl":""}">${imgBox(p,"4/3")}<div style="${i%2?"direction:ltr":""}"><h3 style="font-size:clamp(24px,3.5vw,36px)">${e(p.n)}${p.badge?` <small class="pr" style="font-size:13px;font-family:system-ui">${e(p.badge)}</small>`:""}</h3><p class="mu" style="margin:10px 0 16px;font-size:16px">${e(p.d)}</p><div style="display:flex;gap:16px;align-items:center;flex-wrap:wrap">${priceH(p)}${pbtn(p, i)}</div></div></div>`).join("")}</div>`);
    if(v==="overlay") return sec("productos",s.prodT,`<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:16px">${Pr.map((p,i)=>`<div class="card" style="position:relative;overflow:hidden">${p.link?`<a href="${e(p.link)}" target="_blank" rel="noopener" style="display:block">${imgBox(p,"4/5")}</a>`:imgBox(p,"4/5")}<div style="position:absolute;left:0;right:0;bottom:0;padding:48px 18px 18px;background:linear-gradient(transparent,rgba(0,0,0,.82));color:#fff;pointer-events:none"><h3 style="font-size:22px">${e(p.n)}</h3><div style="display:flex;justify-content:space-between;gap:10px;font-size:14px;opacity:.9"><span>${e(p.d)}</span><b>${e(p.p)}</b></div><div style="margin-top:10px;pointer-events:auto">${pbtn(p,i)}</div></div></div>`).join("")}</div>`);
    if(v==="mosaic") return sec("productos",s.prodT,`<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:14px;grid-auto-rows:minmax(160px,auto)">${Pr.map((p,i)=>{const sizes=[[2,2],[2,1],[1,1],[1,2]];const [cs,rs]=sizes[i%sizes.length];return `<div class="card" style="position:relative;grid-column:span ${cs};grid-row:span ${rs};min-height:180px;overflow:hidden;color:#fff">${p.img?`<img src="${safeHref(p.img)}" alt="" style="width:100%;height:100%;object-fit:cover;position:absolute;inset:0">`:`<div style="width:100%;height:100%;background:linear-gradient(135deg,var(--ac),var(--cd));display:grid;place-items:center;font-size:60px;color:var(--ink);font-weight:900">${e((p.n||"?")[0])}</div>`}<div style="position:absolute;inset:0;background:linear-gradient(transparent 40%,rgba(0,0,0,.78));display:flex;flex-direction:column;justify-content:flex-end;padding:16px;z-index:1"><h3 style="font-size:20px;color:#fff">${e(p.n)}</h3><span style="font-size:14px;opacity:.9">${e(p.p)}</span><div style="margin-top:10px">${pbtn(p,i)}</div></div></div>`;}).join("")}</div>`);
    if(v==="menu") return sec("productos",s.prodT,`<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:8px 56px">${Pr.map((p,i)=>`<div style="padding:14px 0;border-bottom:1px dashed var(--ln)"><div style="display:flex;align-items:baseline;gap:10px"><h3 style="font-size:21px">${e(p.n)}${p.badge?` <small class="pr" style="font-size:12px;font-family:system-ui">${e(p.badge)}</small>`:""}</h3><span style="flex:1;border-bottom:2px dotted var(--ln);transform:translateY(-4px)"></span>${priceH(p)}</div><p class="mu" style="font-size:14px;margin-top:4px">${e(p.d)}</p>${pbtn(p, i)}</div>`).join("")}</div>`);
    return sec("productos",s.prodT,`<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:18px">${Pr.map((p,i)=>prodCard(p,i)).join("")}</div>`);
  }

  function renderSteps(){
    const pt=s.points.filter(Boolean);if(!pt.length)return "";
    if(s.steps==="line") return `<section id="beneficios" style="padding:${Math.round(PAD*.7)}px 0"><div class="wrap" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:16px">${pt.map((t,i)=>`<div class="card" style="padding:24px"><div class="pr ht" style="font-size:34px">0${i+1}</div><h3 style="font-size:21px;margin-top:8px">${e(t)}</h3></div>`).join("")}</div></section>`;
    if(s.steps==="ticker") return `<section id="beneficios" style="padding:${Math.round(PAD*.7)}px 0;background:var(--acf);color:var(--ink);overflow:hidden"><div class="ticker"><div>${pt.concat(pt).map(t=>`<span class="ht" style="font-size:clamp(20px,3vw,32px);padding:6px 20px">${e(t)}</span>`).join("")}</div></div></section>`;
    return `<section id="beneficios" style="padding:${Math.round(PAD*.7)}px 0"><div class="wrap" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:16px">${pt.map(t=>`<div class="card" style="padding:24px"><h3 style="font-size:20px">${e(t)}</h3></div>`).join("")}</div></section>`;
  }

  function renderTest(){
    const ts=s.testimonials;if(!ts.length)return "";
    if(s.test==="wall") return sec("opiniones",s.testT,`<div style="columns:2 260px;column-gap:16px">${ts.map(t=>`<div class="card" style="padding:22px;margin-bottom:14px;break-inside:avoid"><p style="font-size:15px;margin-bottom:14px">"${e(t.t)}"</p><b style="font-size:14px">${e(t.n)}</b></div>`).join("")}</div>`);
    if(s.test==="quote") return sec("opiniones",s.testT,`<div style="max-width:820px;margin:0 auto;text-align:center">${ts.map(t=>`<blockquote style="margin:18px 0"><div class="pr ht" style="font-size:80px;line-height:.4;opacity:.4">"</div><p style="font-size:clamp(20px,3vw,28px);font-style:italic;margin:14px 0 18px;line-height:1.35">${e(t.t)}</p><b class="pr">${e(t.n)}</b></blockquote>`).join("")}</div>`);
    return sec("opiniones",s.testT,`<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:16px">${ts.map(t=>`<div class="card" style="padding:24px"><div class="pr ht" style="font-size:44px;line-height:.6">"</div><p style="margin:12px 0 16px">${e(t.t)}</p><b>${e(t.n)}</b></div>`).join("")}</div>`);
  }

  const SM={
    pts:renderSteps,
    prod:renderProdView,
    about:()=>{
      if(s.layout==="landing")return `<section id="nosotros"><div class="wrap" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:34px;align-items:center"><div style="aspect-ratio:1;border-radius:var(--r);overflow:hidden;background:var(--acf);display:grid;place-items:center">${s.logo?`<img src="${safeHref(s.logo)}" alt="" style="width:60%;height:auto">`:`<span class="ht" style="font-size:120px;color:var(--ink)">${e((s.name||"?")[0])}</span>`}</div><div><h2 class="sec-t ${tcls}">${e(s.aboutT)}</h2><p class="mu" style="font-size:18px">${nl(s.about)}</p></div></div></section>`;
      if(s.layout==="editorial")return `<section id="nosotros" style="background:var(--cd)"><div class="wrap" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:30px"><h2 class="sec-t ${tcls}" style="margin:0">${e(s.aboutT)}</h2><p style="font-size:clamp(20px,3vw,28px);line-height:1.4">${nl(s.about)}</p></div></section>`;
      return `<section id="nosotros"><div class="wrap" style="max-width:${bio?520:780}px"><h2 class="sec-t ${tcls}">${e(s.aboutT)}</h2><p style="font-size:18px" class="mu">${nl(s.about)}</p></div></section>`;
    },
    gal:()=>s.gallery.length?sec("galeria",s.galT,`<div style="columns:3 200px;column-gap:12px">${s.gallery.map(g=>`<img class="rvx" src="${safeHref(g)}" alt="" style="width:100%;border-radius:var(--r);margin-bottom:12px;break-inside:avoid">`).join("")}</div>`):"",
    test:renderTest,
    faq:()=>s.faq.length?sec("faq",s.faqT,`<div style="max-width:760px">${s.faq.map(q=>`<details class="card" style="padding:16px 20px;margin-bottom:10px"><summary style="cursor:pointer;font-weight:700;list-style:none;display:flex;justify-content:space-between;gap:12px">${e(q.q)}<span class="pr">+</span></summary><p class="mu" style="margin-top:10px">${nl(q.a)}</p></details>`).join("")}</div>`):"",
    map:()=>s.dir?sec("mapa","",`<iframe title="mapa" loading="lazy" src="https://www.google.com/maps?q=${encodeURIComponent(s.dir)}&output=embed" style="width:100%;height:340px;border:0;border-radius:var(--r)"></iframe>`,`padding:${Math.round(PAD*.5)}px 0`):"",
    cta:()=>`<section id="cta" style="background:var(--acf);color:var(--ink);text-align:center"><div class="wrap"><h2 style="font-size:clamp(28px,5vw,44px);margin-bottom:22px">${e(s.ctaT||s.tagline)}</h2><a class="btn" style="background:var(--ink);color:var(--ac);border:2px solid var(--ink)" href="${waMain}" target="_blank" rel="noopener">${e(s.cta)}</a></div></section>`,
    cont:()=>{
      const info=[["Dirección",s.dir],["Horarios",s.horarios],["Teléfono",s.tel]].filter(x=>x[1]).map(x=>`<div class="card" style="padding:20px"><div class="mu" style="font-size:12px;text-transform:uppercase;letter-spacing:2px">${x[0]}</div><div style="margin-top:6px;font-weight:600">${x[0]==="Teléfono"?`<a href="tel:${e(s.tel.replace(/[^\d+]/g,""))}">${e(x[1])}</a>`:nl(x[1])}</div></div>`).join("");
      const soc=[[igUrl,"Instagram"],[s.fb,"Facebook"],[s.tt,"TikTok"],[s.yt,"YouTube"]].filter(x=>x[0]).map(x=>`<a class="btn gh" href="${e(x[0])}" target="_blank" rel="noopener">${x[1]}</a>`).join("");
      return sec("contacto",s.contT,`<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px">${info}</div><div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:22px"><a class="btn" href="${waMain}" target="_blank" rel="noopener">${e(s.cta)}</a>${soc}${s.mail?`<a class="btn gh" href="mailto:${e(s.mail)}">Email</a>`:""}${mpBtn}</div>`);
    }
  };

  let top="";
  if(s.layout==="catalogo"){
    top=header(false)+`<div style="${heroBg}min-height:${hh};display:flex;align-items:center;text-align:${al}"><div class="wrap" style="width:100%;padding-top:50px;padding-bottom:50px">${heroBox}</div></div>`;
  } else if(s.layout==="landing"){
    top=`<div style="${heroBg}min-height:${hh};display:flex;flex-direction:column;text-align:${al}">${header(true)}<div class="wrap" style="flex:1;display:flex;align-items:center;width:100%"><div style="width:100%;padding:30px 0 70px">${heroBox}</div></div></div>`;
  } else if(s.layout==="editorial"){
    const tk=Array(8).fill(e(s.tagline)).join(" &nbsp;✦&nbsp; ");
    top=header(false)+`<div class="wrap" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:32px;padding-top:34px;padding-bottom:54px;align-items:center"><div>${s.kicker?`<div class="kick">${e(s.kicker)}</div>`:""}<h1 class="${tcls}" style="font-size:clamp(52px,12vw,130px);word-break:break-word">${e(s.name)}</h1><p style="font-size:20px;margin:22px 0 28px;max-width:420px" class="mu">${e(s.tagline)}</p><div style="display:flex;gap:10px;flex-wrap:wrap"><a class="btn" href="${waMain}" target="_blank" rel="noopener">${e(s.cta)}</a>${mpBtn}</div></div><div style="aspect-ratio:4/5;border-radius:var(--r);overflow:hidden;background:var(--acf);display:grid;place-items:center">${s.hero?`<img src="${safeHref(s.hero)}" alt="" style="width:100%;height:100%;object-fit:cover">`:`<span class="ht" style="font-size:180px;color:var(--ink)">${e((s.name||"?")[0])}</span>`}</div></div><div style="border-block:2px solid var(--tx);overflow:hidden;padding:14px 0;white-space:nowrap"><div style="display:inline-block;animation:mq 32s linear infinite;font-family:${f.h};font-size:22px;font-weight:${f.w};text-transform:uppercase">${tk} &nbsp;✦&nbsp; ${tk}</div></div>`;
  } else if(s.layout==="carta"){
    top=`<header style="text-align:center;padding:38px 20px 26px">${s.logo?`<img src="${safeHref(s.logo)}" alt="" style="height:64px;margin:0 auto 12px">`:""}<div class="kick">${e(s.kicker||"Carta")}</div><h1 class="${tcls}" style="font-size:clamp(44px,9vw,92px)">${e(s.name)}</h1><p class="mu" style="margin:14px auto 0;max-width:520px;font-size:18px">${e(s.tagline)}</p><div class="pr" style="margin:20px 0 6px;letter-spacing:12px">✦ ✦ ✦</div>${nav?`<div style="display:flex;justify-content:center;margin-top:10px">${nav}</div>`:""}<div style="margin-top:22px"><a class="btn" href="${waMain}" target="_blank" rel="noopener">${e(s.cta)}</a></div></header>${heroBanner}`;
  } else if(s.layout==="portfolio"){
    top=header(false)+`<div class="wrap" style="padding-top:70px;padding-bottom:34px">${s.kicker?`<div class="kick">${e(s.kicker)}</div>`:""}<h1 class="${tcls}" style="font-size:clamp(48px,11vw,128px);word-break:break-word">${e(s.name)}</h1><p class="mu" style="font-size:clamp(18px,2.6vw,24px);margin:20px 0 28px;max-width:560px">${e(s.tagline)}</p><a class="btn" href="${waMain}" target="_blank" rel="noopener">${e(s.cta)}</a></div>${heroBanner}`;
  } else {
    top=`<div class="wrap" style="padding-top:44px;padding-bottom:10px;text-align:center"><div style="width:104px;height:104px;border-radius:50%;margin:0 auto 16px;border:3px solid var(--ac);overflow:hidden;display:grid;place-items:center;background:var(--cd);font-size:42px;font-weight:900;color:var(--ac)">${s.logo?`<img src="${safeHref(s.logo)}" alt="" style="width:100%;height:100%;object-fit:cover">`:e((s.name||"?")[0])}</div>${s.kicker?`<div class="kick">${e(s.kicker)}</div>`:""}<h1 style="font-size:32px">${e(s.name)}</h1><p class="mu" style="margin:8px 0 26px">${e(s.tagline)}</p><div>${num?`<a class="lk" href="${waMain}" target="_blank" rel="noopener"><span>${e(s.cta)}</span><span class="pr">WhatsApp</span></a>`:""}${s.sections.prod?`<div class="mu" style="font-size:12px;letter-spacing:2px;text-transform:uppercase;margin:22px 0 12px">${e(s.prodT)}</div>${Pr.map(p=>`<a class="lk" href="${e(p.link||wa("Hola! Quiero consultar por: "+p.n))}" target="_blank" rel="noopener"><span>${e(p.n)}${p.badge?` <small class="pr">${e(p.badge)}</small>`:""}${p.d?`<br><small class="mu" style="font-weight:400">${e(p.d)}</small>`:""}</span>${priceH(p)}</a>`).join("")}`:""}${s.mp?`<a class="lk" href="${e(s.mp)}" target="_blank" rel="noopener"><span>Pagar con Mercado Pago</span><span class="pr">→</span></a>`:""}${igUrl?`<a class="lk" href="${e(igUrl)}" target="_blank" rel="noopener"><span>Instagram</span><span class="pr">@${e(s.ig.replace(/^@/,""))}</span></a>`:""}${s.fb?`<a class="lk" href="${e(s.fb)}" target="_blank" rel="noopener"><span>Facebook</span><span class="pr">→</span></a>`:""}${s.tt?`<a class="lk" href="${e(s.tt)}" target="_blank" rel="noopener"><span>TikTok</span><span class="pr">→</span></a>`:""}${s.yt?`<a class="lk" href="${e(s.yt)}" target="_blank" rel="noopener"><span>YouTube</span><span class="pr">→</span></a>`:""}${s.mail?`<a class="lk" href="mailto:${e(s.mail)}"><span>Email</span><span class="pr">→</span></a>`:""}</div></div>`;
  }

  const skip=bio?["prod","cta","pts"]:[];
  const mid=s.order.filter(k=>s.sections[k]&&!skip.includes(k)).map(k=>SM[k]()).join("");
  const ann=s.announce.on&&s.announce.text?`<div style="background:var(--acf);color:var(--ink);text-align:center;padding:9px 16px;font-weight:700;font-size:14px">${s.announce.link?`<a href="${e(s.announce.link)}" target="_blank" rel="noopener">${e(s.announce.text)}</a>`:e(s.announce.text)}</div>`:"";
const PAY_LOGOS=`<div class="wh-pay">
<style>
.wh-pay{margin-top:24px;padding-top:22px;border-top:1px solid color-mix(in srgb,var(--tx) 12%,transparent);display:flex;flex-direction:column;align-items:center;gap:14px;text-align:center;color:inherit}
.wh-pay-head{display:inline-flex;align-items:center;justify-content:center;gap:7px;flex-wrap:wrap;font-size:13px;line-height:1.5;padding:0 10px;opacity:.9}
.wh-pay-head svg{width:14px;height:14px;flex-shrink:0}
.wh-pay-head img{height:16px;width:auto;display:inline-block;vertical-align:middle;filter:drop-shadow(0 0 6px color-mix(in srgb,var(--ac) 30%,transparent))}
.wh-pay-logos{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:7px;max-width:100%;padding:0 4px}
.wh-pay-chip{height:32px;min-width:48px;padding:4px 9px;border-radius:8px;background:#fff;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 8px rgba(0,0,0,.18);transition:transform .18s ease,box-shadow .18s ease}
.wh-pay-chip:hover{transform:translateY(-2px);box-shadow:0 6px 14px rgba(0,0,0,.28)}
.wh-pay-chip img{max-height:22px;max-width:58px;height:auto;width:auto;object-fit:contain;display:block}
.wh-pay-chip.sq{padding:2px}
.wh-pay-chip.sq img{max-height:100%;max-width:100%;border-radius:5px}
@media(max-width:520px){.wh-pay-logos{gap:5px}.wh-pay-chip{height:28px;min-width:42px;padding:3px 7px}.wh-pay-chip img{max-height:19px;max-width:50px}.wh-pay-chip.sq{padding:2px}.wh-pay-head{font-size:12px;gap:6px}.wh-pay-head img{height:14px}}
</style>
<div class="wh-pay-head">
<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="11" width="18" height="11" rx="2.5"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
<span>Compra segura a través de</span>
<img src="${MP_LOGO_URL}" alt="Mercado Pago">
</div>
<div class="wh-pay-logos">
<div class="wh-pay-chip"><img src="https://i.postimg.cc/SxYFyFcq/visa.webp" alt="Visa" loading="lazy"></div>
<div class="wh-pay-chip"><img src="https://i.postimg.cc/t4nQXQFj/images-%2815%29.png" alt="Mastercard" loading="lazy"></div>
<div class="wh-pay-chip"><img src="https://i.postimg.cc/bwSczc1X/logo-amex-portada.jpg" alt="American Express" loading="lazy"></div>
<div class="wh-pay-chip sq"><img src="https://i.postimg.cc/vZxFQFf2/channels4-profile.jpg" alt="Naranja X" loading="lazy"></div>
<div class="wh-pay-chip"><img src="https://i.postimg.cc/sgGdVd7T/visa-debito-ee7cdc2509.png" alt="Visa Débito" loading="lazy"></div>
<div class="wh-pay-chip"><img src="https://i.postimg.cc/4xHkJkV5/images-%2816%29.png" alt="Maestro" loading="lazy"></div>
<div class="wh-pay-chip"><img src="https://i.postimg.cc/YqsBKqGb/images-%2817%29.png" alt="Pago Fácil" loading="lazy"></div>
<div class="wh-pay-chip"><img src="https://i.postimg.cc/KzDhdPBZ/4fa71efa2b42e14c3384c91c67a3e111bd336e9a-1920x1080.avif" alt="Rapipago" loading="lazy"></div>
</div>
</div>`;
const foot=`
<footer class="mu wh-site-footer">
  <div class="wh-footer-copy">© ${new Date().getFullYear()} ${e(s.name)}</div>
  ${s.showPayFooter!==false?PAY_LOGOS:""}
</footer>
`;
  const fab=(num&&s.fab.on)?`<a class="fab" href="${waMain}" target="_blank" rel="noopener">${e(s.fab.label||"WhatsApp")}</a>`:"";
  const anim=s.animate?`<script>(function(){if(!("IntersectionObserver" in window))return;var t=document.querySelectorAll("section .card,section h2,.rvx");t.forEach(function(x){x.classList.add("rv")});var o=new IntersectionObserver(function(en){en.forEach(function(i){if(i.isIntersecting){i.target.classList.add("in");o.unobserve(i.target)}})},{threshold:.1});t.forEach(function(x){o.observe(x)})})()<\/script>`:"";
  const fav=encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>${s.emoji||"✨"}</text></svg>`);
  const fxLayer=fxClass?`<div class="${fxClass}"></div>`:"";
       const scriptMP = `<script>
  (function(){
    try{
      var q=new URLSearchParams(location.search),st=q.get("status")||q.get("collection_status");
      if(!st)return;
      var ok=st==="approved",pend=st==="pending"||st==="in_process";
      var t=document.createElement("div");
      t.style.cssText="position:fixed;bottom:20px;left:50%;transform:translateX(-50%);z-index:99999;background:#0a1214;border:1px solid "+(ok?"#00e5a0":pend?"#ffb020":"#ff5c6e")+";border-radius:14px;padding:18px 24px;text-align:center;box-shadow:0 20px 60px rgba(0,0,0,.6);font-family:system-ui,sans-serif;max-width:92vw";
      t.innerHTML='<img src="${MP_LOGO_URL}" style="height:40px;width:auto;display:block;margin:0 auto 8px"><div style="font-size:15px;font-weight:800;color:#e7ecf3">'+(ok?"¡Pago aceptado!":pend?"Pago pendiente":"El pago no se completó")+'</div><div style="font-size:12px;color:#a0abb9;margin-top:4px">'+(ok?"Gracias por tu compra.":pend?"Te avisamos cuando se acredite.":"Podés intentar de nuevo.")+'</div>';
      document.body.appendChild(t);
      setTimeout(function(){t.remove()},7000);
      history.replaceState(null,"",location.pathname);
    }catch(e){}
  })();
  async function pagarConMP(storeId, index, btn){
    const txt=btn?btn.innerText:"";
    if(btn){btn.innerText="Procesando...";btn.disabled=true;}
    try{
      const res=await fetch("${SUPABASE_URL}/functions/v1/mp-checkout",{
        method:"POST",
        headers:{"Content-Type":"application/json"},
        body:JSON.stringify({store_id:storeId,index:index})
      });
      const data=await res.json();
      if(data.init_point){
        if(window.top===window){window.location.href=data.init_point;}
        else{window.open(data.init_point,"_blank");}
        return;
      }
      alert("Error: "+(data.error||"No se pudo generar el pago"));
    }catch(e){alert("Error de conexión con el servidor");}
    if(btn){btn.innerText=txt;btn.disabled=false;}
  }
  <\/script>`;
  return `<!DOCTYPE html><html lang="es"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${e(s.seoT||s.name)}</title><meta name="description" content="${e(s.seoD||s.tagline)}"><meta name="theme-color" content="${e(c.bg)}"><meta property="og:title" content="${e(s.seoT||s.name)}"><meta property="og:description" content="${e(s.seoD||s.tagline)}"><meta property="og:type" content="website"><link rel="icon" href="data:image/svg+xml,${fav}">${gfLink}<style>${css}${s.css}</style></head><body class="${s.layout} skin-${s.skin}">${fxLayer}${ann}${top}${mid}${foot}${fab}${anim}${s.html}${scriptMP}</body></html>`;
}

/* ============================================================
   4) STORAGE + Supabase + auth + MP helper
   ============================================================ */
const SUPABASE_URL = "https://xlmcfasawbsrblwtxrgb.supabase.co";
const MP_LOGO_URL = "https://i.postimg.cc/zvPz7v5k/CIHzw-Oj-Zs-I0DEAE.webp";
const MP_BRAND_COLOR = "#009ee3";
const SUPABASE_ANON_KEY = "sb_publishable_ywKS0a9KCBfEjFjErpJwpA_I6kLVSjZ";
const MP_APP_ID = "2618196341026968"; // 👈 PONÉ TU CLIENT ID ACÁ (el número largo que vimos)
const MP_REDIRECT = "https://xlmcfasawbsrblwtxrgb.supabase.co/functions/v1/mp-oauth";
let supabaseClient = null;
let cloudUser = null;
let cloudStoreId = null;
let cloudReady = false;
let cloudSaveTimer = null;
let cloudBusy = false;
let cloudLoadingUserId = null;
let DB={cur:null,list:{}};
const uid=()=>Math.random().toString(36).slice(2,8);

function loadDB(){
  // Always start with a fresh, empty workspace.
  // Real data comes from the cloud AFTER login (loadOrCreateCloudStore).
  DB = { cur: null, list: {} };
  const id = uid();
  DB.list[id] = newSite("Cliente 1");
  DB.cur = id;
}
let warned=false;
function lsKey(){
  return cloudUser ? ("webhub_v2_" + cloudUser.id) : "webhub_v2_guest";
}
function saveDB(){
  try{localStorage.setItem(lsKey(), JSON.stringify(DB));}
  catch(e){if(!warned){warned=true;UIToast("Se llenó la memoria del navegador. Descargá el proyecto con 'Guardar .json' para no perderlo.","err",8000);}}
  scheduleCloudSave();
}
function setCloudStatus(message,isError=false){
  const el=document.getElementById("cloudStatus");
  if(el){el.textContent=message;el.className="status"+(isError?" err":" ok");}
}
function setAuthMessage(message,isError=false){
  const el=document.getElementById("authMsg");
  if(el){el.textContent=message;el.className=isError?"err":"";}
}
function showAuth(show){document.getElementById("authGate")?.classList.toggle("show",show);}
function scheduleCloudSave(){
  if(!cloudReady||!supabaseClient||!cloudStoreId||!cloudUser)return;
  clearTimeout(cloudSaveTimer);
  cloudSaveTimer=setTimeout(saveCloudConfig,900);
}
async function uploadCloudImage(dataUrl,objectPath){
  if(typeof dataUrl!=="string"||!dataUrl.startsWith("data:image/"))return dataUrl;
  const response=await fetch(dataUrl);
  const blob=await response.blob();
  const ext=blob.type.includes("png")?"png":blob.type.includes("webp")?"webp":"jpg";
  const path=objectPath+"."+ext;
  const {error}=await supabaseClient.storage.from("wb-store-assets").upload(path,blob,{upsert:true,contentType:blob.type||"image/jpeg",cacheControl:"3600"});
  if(error)throw error;
  return supabaseClient.storage.from("wb-store-assets").getPublicUrl(path).data.publicUrl;
}
async function prepareCloudConfig(config){
  const copy=JSON.parse(JSON.stringify(config));
  if(copy.logo)copy.logo=await uploadCloudImage(copy.logo,cloudStoreId+"/logo/main");
  if(copy.hero)copy.hero=await uploadCloudImage(copy.hero,cloudStoreId+"/hero/main");
  if(Array.isArray(copy.productos)){for(let i=0;i<copy.productos.length;i++)if(copy.productos[i]?.img)copy.productos[i].img=await uploadCloudImage(copy.productos[i].img,cloudStoreId+"/products/product-"+i);}
  if(Array.isArray(copy.gallery)){for(let i=0;i<copy.gallery.length;i++)if(copy.gallery[i])copy.gallery[i]=await uploadCloudImage(copy.gallery[i],cloudStoreId+"/gallery/image-"+i);}
  return copy;
}
async function saveCloudConfig(){
  if(!cloudReady||!supabaseClient||!cloudStoreId||!cloudUser||cloudBusy)return;
  const current=S();if(!current)return;
  // Guardia: nunca guardar si el store activo no coincide (evita contaminación cruzada)
  if(cloudStoreId !== DB.cur){console.error("saveCloudConfig: store mismatch", {cloudStoreId, cur: DB.cur}); return;}
  cloudBusy=true;setCloudStatus("Guardando…");
  let snapshot;
  try{snapshot=await prepareCloudConfig(JSON.parse(JSON.stringify(current)));}
  catch(uploadError){cloudBusy=false;setCloudStatus("Error al subir imágenes",true);console.error("WebHub image upload:",uploadError);return;}
  const {error}=await supabaseClient.from("wb_site_configs").upsert({store_id:cloudStoreId,config:snapshot,version:1,updated_at:new Date().toISOString()},{onConflict:"store_id"});
  cloudBusy=false;
  if(error){setCloudStatus("Error al guardar",true);console.error("WebHub cloud save:",error);return;}
  setCloudStatus("Guardado en la nube");
  if(JSON.stringify(S())!==JSON.stringify(snapshot))scheduleCloudSave();
}
async function loadOrCreateCloudStore(user){
  // 1. Capture the local "pending" name in case this is a brand-new user
  const pendingName = (S()?.name || "Mi negocio").trim();

  // 2. Wipe any state left over from a previous user on this browser
  DB = { cur: null, list: {} };
  cloudStoreId = null;
  cloudReady = false;
  Object.keys(localStorage)
    .filter(k => k.startsWith("webhub"))
    .forEach(k => localStorage.removeItem(k));

  // 3. Load only this user's stores
  setCloudStatus("Cargando tienda…");
  const {data:members,error:memberError}=await supabaseClient
    .from("wb_store_members")
    .select("store_id")
    .eq("user_id",user.id);
  if(memberError)throw memberError;

  let store=null;
  if(members?.length){
    const ids=members.map(x=>x.store_id);
    const {data:stores,error:storeError}=await supabaseClient
      .from("wb_stores")
      .select("id,name,slug,status,mp_user_id")
      .in("id",ids)
      .order("created_at",{ascending:true});

    if(!storeError && stores?.length){
      // Preferir la tienda donde soy owner
      store = stores.find(s=>s.id===members[0].store_id) || stores[0];
    }
    // Si wb_stores falla (sin grant), fallback: usar datos mínimos de members
    if(!store){
      store = { id: members[0].store_id, name: pendingName || "Mi negocio",
                slug: "", status: "draft", mp_user_id: null };
    }
  }

  // 4. Create a store for first-time users
  if(!store){
    const base=pendingName||"Mi negocio";
    const safeSlug=base.toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g,"")
      .replace(/[^a-z0-9]+/g,"-")
      .replace(/^-|-$/g,"")
      .slice(0,42)
      .replace(/-+$/g,"")||"mi-negocio";

    const {data:newId,error:createError}=await supabaseClient.rpc("wb_create_store",{p_name:base,p_slug:safeSlug});
    if(createError)throw createError;
    store={id:newId,name:base,slug:safeSlug,status:"draft"};
  }

  // 5. Load the site config for that store
  cloudStoreId=store.id;
  const {data:cfg,error:configError}=await supabaseClient.from("wb_site_configs").select("config,version").eq("store_id",store.id).maybeSingle();
  if(configError)throw configError;

  const remote=cfg?.config;
  if(remote&&typeof remote==="object"&&!Array.isArray(remote)&&Object.keys(remote).length){
    DB.list[store.id]=normalize(remote);
  }else{
    // No remote config yet → seed from a clean default, NOT from another user's leftovers
    DB.list[store.id]=newSite(store.name||"Mi negocio");
  }
  DB.cur=store.id;
  cloudReady=true;
  renderProj();renderPanel();renderPrev();

  if(!remote||!Object.keys(remote||{}).length)await saveCloudConfig();
  else setCloudStatus("Conectado · "+store.name);
  return store;
}
async function finishCloudLogin(session){
  if(!session?.user)return;
  const userId=session.user.id;
  if(cloudReady&&cloudUser?.id===userId)return;
  if(cloudLoadingUserId===userId)return;
  cloudLoadingUserId=userId;
  cloudUser=session.user;

  // 🔥 VERIFICAMOS SI ES EL ADMIN
  window.IS_GLOBAL_ADMIN = session.user.email === 'evidenceweb3@gmail.com';

  // Clean the ugly token from the URL bar
  if(location.hash.includes("access_token") || location.hash.includes("error_description")){
    history.replaceState(null, "", location.pathname);
  }

  document.getElementById("bSignOut").style.display="inline-block";
  showAuth(false);
  try{await loadOrCreateCloudStore(session.user);}
  catch(err){cloudReady=false;showAuth(true);setAuthMessage("No se pudo cargar la tienda: "+(err.message||err),true);setCloudStatus("Error de conexión",true);}
  finally{cloudLoadingUserId=null;}
}
async function initCloudAuth(){
  if(!window.supabase?.createClient){setAuthMessage("No se pudo cargar la librería de Supabase.",true);return;}
  supabaseClient=window.supabase.createClient(SUPABASE_URL,SUPABASE_ANON_KEY);
  
  // 1. Escuchamos eventos
  supabaseClient.auth.onAuthStateChange((event,session)=>{
    if(event==="SIGNED_IN" && session){
      setTimeout(()=>finishCloudLogin(session),0);
    }
    if(event==="SIGNED_OUT"){
      cloudReady=false;
      cloudUser=null;
      cloudStoreId=null;
      cloudLoadingUserId=null;
      DB={cur:null,list:{}};
      Object.keys(localStorage)
        .filter(k => k.startsWith("webhub"))
        .forEach(k => localStorage.removeItem(k));
      document.getElementById("bSignOut").style.display="none";
      showAuth(true);
      setCloudStatus("Sesión cerrada");
      setAuthMessage("Iniciá sesión o creá tu cuenta para continuar.");
    }
  });

  // 2. Revisamos si ya hay sesión (o si venimos del link del email)
  try {
    const {data,error}=await supabaseClient.auth.getSession();
    if(error){
      setAuthMessage(error.message,true);
      return;
    }
    if(data.session){
      await finishCloudLogin(data.session);
    }else{
      showAuth(true);
      setAuthMessage("Iniciá sesión o creá tu cuenta para continuar.");
      setCloudStatus("Sin iniciar sesión");
    }
  } catch(err) {
    setAuthMessage("Error de conexión: " + err.message, true);
  }
}

  // 2. Revisamos si ya hay sesión (o si venimos del link del email)
  try {
    const {data,error}=await supabaseClient.auth.getSession();
    if(error){
      setAuthMessage(error.message,true);
      return;
    }
    if(data.session){
      await finishCloudLogin(data.session);
    }else{
      showAuth(true);
      setAuthMessage("Iniciá sesión o creá tu cuenta para continuar.");
      setCloudStatus("Sin iniciar sesión");
    }
  } catch(err) {
    setAuthMessage("Error de conexión: " + err.message, true);
  }
}

async function authAction(mode){
  if(!supabaseClient){setAuthMessage("Supabase todavía está cargando.",true);return;}
  const email=document.getElementById("authEmail").value.trim();
  const password=document.getElementById("authPassword").value;
  if(!email||!password){setAuthMessage("Ingresá email y contraseña.",true);return;}
  if(password.length<6){setAuthMessage("La contraseña debe tener al menos 6 caracteres.",true);return;}
  setAuthMessage(mode==="signup"?"Creando cuenta…":"Iniciando sesión…");
  const result=mode==="signup"
    ?await supabaseClient.auth.signUp({email,password})
    :await supabaseClient.auth.signInWithPassword({email,password});
  if(result.error){setAuthMessage(result.error.message,true);return;}
  if(mode==="signup"&&!result.data.session){setAuthMessage("Cuenta creada. Revisá tu email y confirmá la dirección; después volvé e iniciá sesión.");return;}
  if(result.data.session)await finishCloudLogin(result.data.session);
}
const S=()=>DB.list[DB.cur];

function generarUUID(){
  if (typeof crypto !== "undefined" && crypto.randomUUID) return crypto.randomUUID();
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
    const r = (Math.random() * 16) | 0;
    return (c === 'x' ? r : ((r & 0x3) | 0x8)).toString(16);
  });
}

async function conectarMercadoPago(storeId) {
  if(!supabaseClient) return UIToast("Esperá a que cargue Supabase","err");

  const { data: { user }, error: userError } = await supabaseClient.auth.getUser();
  if(userError || !user) return UIToast("Tenés que iniciar sesión para vincular Mercado Pago","err");

  const state = generarUUID();
  const returnUrl = window.location.origin + window.location.pathname;

  const { error } = await supabaseClient.from("wb_mp_states").insert({
    state: state,
    store_id: storeId,
    user_id: user.id,
    return_url: returnUrl
  });

  if (error) return UIToast("Error al iniciar la conexión: " + error.message,"err",6000);

  UIToast("Redirigiendo a Mercado Pago…","info",2000);
  const authUrl = `https://auth.mercadopago.com/authorization?client_id=${MP_APP_ID}&response_type=code&platform_id=mp&state=${state}&redirect_uri=${MP_REDIRECT}`;
  window.location.href = authUrl;
}

/* ============================================================
   5) EDITOR · renderTabs, renderPanel, historial, eventos, init
   ============================================================ */
const $=id=>document.getElementById(id);
let tab="inicio",pcat="Todas",imgTarget=null,tmr=null,htm=null;
const TABS={inicio:"Inicio",diseno:"Diseño",marca:"Marca",textos:"Textos",productos:"Productos",secciones:"Secciones",extras:"Extras",contacto:"Contacto",avanzado:"Avanzado"};
const TAB_ICONS={inicio:"🏠",diseno:"🎨",marca:"🏷",textos:"✏",productos:"📦",secciones:"📑",extras:"✨",contacto:"📞",avanzado:"⚙"};

const F=(l,k,v,t="text",ph="")=>`<label class="f"><span>${l}</span><input type="${t}" data-k="${k}" value="${esc(v)}" placeholder="${esc(ph)}"></label>`;
const T=(l,k,v,r=3,cls="")=>`<label class="f"><span>${l}</span><textarea class="${cls}" rows="${r}" data-k="${k}">${esc(v)}</textarea></label>`;
const SEL=(l,k,v,o)=>`<label class="f"><span>${l}</span><select data-k="${k}">${Object.entries(o).map(([a,b])=>`<option value="${a}" ${a===v?"selected":""}>${b}</option>`).join("")}</select></label>`;
const RNG=(l,k,v,mn,mx,st,u="")=>`<label class="f"><span class="lb">${l}<span class="v">${v}${u}</span></span><input type="range" data-k="${k}" data-u="${u}" min="${mn}" max="${mx}" step="${st}" value="${v}"></label>`;
const TOG=(l,k,v)=>`<label class="tog"><input type="checkbox" data-k="${k}" ${v?"checked":""}> ${l}</label>`;
const A=(a,i,f,l,v,ph="")=>`<label class="f"><span>${l}</span><input data-a="${a}" data-i="${i}" data-f="${f}" value="${esc(v)}" placeholder="${esc(ph)}"></label>`;
const AT=(a,i,f,l,v)=>`<label class="f"><span>${l}</span><textarea rows="2" data-a="${a}" data-i="${i}" data-f="${f}">${esc(v)}</textarea></label>`;

function renderTabs(){$("tabs").innerHTML=Object.entries(TABS).map(([k,v])=>`<button data-tab="${k}" class="${k===tab?"on":""}"><i>${TAB_ICONS[k]}</i>${v}</button>`).join("");}

function renderPanel(){
  const s=S();let h="";
  if(tab==="inicio"){
    const cats=["Todas",...new Set(Object.values(PRESETS).map(p=>p.cat))];
    const filtered=pcat==="Todas"?Object.entries(PRESETS):Object.entries(PRESETS).filter(([k,p])=>p.cat===pcat);
    h=`<div class="h">Estilos épicos <span class="cnt">${Object.keys(STYLES).length} packs · 1 click</span></div>
<div class="packs">${Object.entries(STYLES).map(([k,v])=>`<button class="pack" data-style="${k}"><span class="aa">Aa</span><b>${v.n}</b><span>${v.d}</span></button>`).join("")}</div>
<div class="h">Rubros</div><div class="tpl">${Object.entries(TEMPLATES).map(([k,t])=>`<button class="b" data-tpl="${k}">${t.n}</button>`).join("")}</div>
<div class="h">Estructura</div><div class="lay">${Object.entries(LAYOUTS).map(([k,v])=>`<button data-layout="${k}" class="${s.layout===k?"on":""}"><b>${v.n}</b><span>${v.d}</span></button>`).join("")}</div>
<div class="h">Paletas <span class="cnt">${Object.keys(PRESETS).length} combos</span></div>
<div class="ptabs">${cats.map(c=>`<button class="ptab ${c===pcat?"on":""}" data-pcat="${c}">${c}</button>`).join("")}</div>
<div class="swatches">${filtered.map(([k,p])=>{const active=s.colors.bg===p.bg&&s.colors.ac===p.ac;return `<div class="swatch ${active?"active":""}" data-preset="${k}" title="${k} · ${p.cat}"><div class="cc"><i style="background:${p.bg}"></i><i style="background:${p.ac}"></i></div><small>${k}</small></div>`;}).join("")}</div>`;
  }
  if(tab==="diseno"){
    h=`<div class="h">Colores</div>
<div class="row3">${F("Fondo","colors.bg",s.colors.bg,"color")}${F("Texto","colors.tx",s.colors.tx,"color")}${F("Tarjetas","colors.card",s.colors.card,"color")}</div>
<div class="row2">${F("Acento","colors.ac",s.colors.ac,"color")}${F("Acento 2","colors.ac2",s.colors.ac2,"color")}</div>
${TOG("Degradé en botones y detalles","grad",s.grad)}
<div class="h">Tipografía</div>
${SEL("Fuente","font",s.font,Object.fromEntries(Object.entries(FONTS).map(([k,v])=>[k,v.n])))}
${RNG("Tamaño de títulos","headScale",s.headScale,70,140,5,"%")}
${RNG("Espaciado de letras","ls",s.ls,-4,12,1)}
${TOG("Títulos en MAYÚSCULAS","upper",s.upper)}
${TOG("Título con gradiente","titleGrad",s.titleGrad)}
<div class="h">Formas</div>
${SEL("Bordes","radius",s.radius,{recto:"Rectos",suave:"Suaves",redondo:"Muy redondos"})}
${SEL("Botones","btnStyle",s.btnStyle,{solid:"Sólidos",outline:"Contorno",soft:"Suaves"})}
${SEL("Tarjetas","cardStyle",s.cardStyle,{border:"Con borde",flat:"Planas",shadow:"Con sombra",glass:"Vidrio"})}
<div class="h">Espacios</div>
${SEL("Aire entre secciones","spacing",s.spacing,{compacto:"Compacto",normal:"Normal",amplio:"Amplio"})}
${SEL("Ancho del contenido","width",s.width,{angosto:"Angosto",normal:"Normal",ancho:"Ancho"})}
<div class="h">Portada</div>
${SEL("Alineación","heroAlign",s.heroAlign,{center:"Centrado",left:"A la izquierda"})}
${SEL("Altura","heroH",s.heroH,{medio:"Media",alto:"Alta",pantalla:"Pantalla completa"})}
${RNG("Oscurecer foto","overlay",s.overlay,0,90,5,"%")}
<div class="h">Variantes épicas <span class="cnt">cambian el look</span></div>
${SEL("Skin","skin",s.skin,SKINS)}
${SEL("Estilo de navegación","nav",s.nav,NAVS)}
${SEL("Vista de productos","prod",s.prod,PRODVIEWS)}
${SEL("Vista de testimonios","test",s.test,TESTVIEWS)}
${SEL("Vista de beneficios","steps",s.steps,STEPSVIEWS)}
<div class="h">Efectos épicos</div>
${SEL("Fondo animado","fx",s.fx,{none:"Sin efecto",aurora:"Aurora",grid:"Cuadrícula",spotlight:"Foco"})}
${TOG("Grano de película","grain",s.grain)}
${TOG("Animación al hacer scroll","animate",s.animate)}`;
  }
  if(tab==="marca"){
    h=`${F("Nombre del negocio","name",s.name)}${F("Texto chico sobre el título (opcional)","kicker",s.kicker,"text","Ej: Nueva colección")}
<div class="h">Imágenes</div>
<div class="prod"><div class="ph"><div class="thumb">${s.logo?`<img class="thumb" src="${safeHref(s.logo)}">`:"Logo"}</div><button class="b" data-up="logo">Subir logo</button>${s.logo?`<button class="b dng" data-clr="logo">Quitar</button>`:""}</div></div>
<div class="prod"><div class="ph"><div class="thumb">${s.hero?`<img class="thumb" src="${safeHref(s.hero)}">`:"Portada"}</div><button class="b" data-up="hero">Foto de portada</button>${s.hero?`<button class="b dng" data-clr="hero">Quitar</button>`:""}</div></div>
<div class="h">Ícono de la pestaña</div>${F("Emoji","emoji",s.emoji,"text","✨")}`;
  }
  if(tab==="textos"){
    h=`${F("Frase principal","tagline",s.tagline)}${F("Texto del botón principal","cta",s.cta)}
<div class="h">Beneficios</div>${F("1","points.0",s.points[0])}${F("2","points.1",s.points[1])}${F("3","points.2",s.points[2])}
<div class="h">Títulos de secciones</div>
${F("Productos","prodT",s.prodT)}${F("Quiénes somos","aboutT",s.aboutT)}${F("Galería","galT",s.galT)}${F("Opiniones","testT",s.testT)}${F("Preguntas","faqT",s.faqT)}${F("Contacto","contT",s.contT)}${F("Banda CTA (vacío = frase principal)","ctaT",s.ctaT)}
<div class="h">Quiénes somos</div>${T("Texto","about",s.about,5)}`;
  }
  if(tab==="productos"){
    const n=s.productos.length;
    h=s.productos.map((p,i)=>`<div class="prod">
<div class="ph"><div class="thumb">${p.img?`<img class="thumb" src="${safeHref(p.img)}">`:"Foto"}</div><button class="b" data-up="p:${i}">Foto</button>${p.img?`<button class="b dng" data-clr="p:${i}">Quitar</button>`:""}<span class="sp"></span><button class="b" data-mv="productos:${i}:-1" ${i===0?"disabled":""}>↑</button><button class="b" data-mv="productos:${i}:1" ${i===n-1?"disabled":""}>↓</button><button class="b dng" data-rm="productos:${i}">✕</button></div>
${A("productos",i,"n","Nombre",p.n)}
<div class="row2">${A("productos",i,"p","Precio",p.p)}${A("productos",i,"old","Precio anterior",p.old)}</div>
<div class="row2">${A("productos",i,"badge","Etiqueta",p.badge,"Nuevo, Oferta…")}${A("productos",i,"link","Link de pago",p.link,"Mercado Pago")}</div>
${A("productos",i,"d","Descripción",p.d)}</div>`).join("")+`<button class="b pri" data-add="productos">+ Agregar producto</button><p class="small">Sin link de pago, el botón abre WhatsApp ("Consultar"). Con link dice "Comprar".</p>`;
  }
  if(tab==="secciones"){
    h=`<div class="h">Qué se muestra y en qué orden</div>`+s.order.map((k,i)=>`<div class="ord"><label class="tog" style="flex:1"><input type="checkbox" data-k="sections.${k}" ${s.sections[k]?"checked":""}> ${SL[k]}</label><button class="b" data-mvs="${i}:-1" ${i===0?"disabled":""}>↑</button><button class="b" data-mvs="${i}:1" ${i===s.order.length-1?"disabled":""}>↓</button></div>`).join("")+`<p class="small">En "Link en bio" los productos van arriba siempre.</p>`;
  }
  if(tab==="extras"){
    h=`<div class="h">Galería de fotos</div>
<div class="gal">${s.gallery.map((g,i)=>`<div><img src="${safeHref(g)}"><button data-galrm="${i}">✕</button></div>`).join("")}</div>
<button class="b pri" data-upgal="1">+ Agregar fotos</button>
<p class="small">Activá "Galería" en Secciones para mostrarla.</p>
<div class="h">Opiniones de clientes</div>
${s.testimonials.map((t,i)=>`<div class="prod"><div class="ph"><span class="sp"></span><button class="b dng" data-rm="testimonials:${i}">✕</button></div>${A("testimonials",i,"n","Nombre",t.n)}${AT("testimonials",i,"t","Opinión",t.t)}</div>`).join("")}
<button class="b" data-add="testimonials">+ Agregar opinión</button>
<div class="h">Preguntas frecuentes</div>
${s.faq.map((q,i)=>`<div class="prod"><div class="ph"><span class="sp"></span><button class="b dng" data-rm="faq:${i}">✕</button></div>${A("faq",i,"q","Pregunta",q.q)}${AT("faq",i,"a","Respuesta",q.a)}</div>`).join("")}
<button class="b" data-add="faq">+ Agregar pregunta</button>`;
  }
  if(tab==="contacto"){
    h=`${F("WhatsApp (con código de país, sin +)","wa",s.wa,"tel","5493462123456")}${F("Teléfono para mostrar","tel",s.tel,"tel")}${F("Email","mail",s.mail,"email")}
<div class="h">Redes</div>${F("Instagram","ig",s.ig,"text","@usuario")}${F("Facebook (link)","fb",s.fb,"url")}${F("TikTok (link)","tt",s.tt,"url")}${F("YouTube (link)","yt",s.yt,"url")}
<div class="h">Ubicación</div>${F("Dirección (también arma el mapa)","dir",s.dir)}${T("Horarios","horarios",s.horarios,3)}
<div class="h">Pagos</div>
<div class="prod" style="background:var(--ac-soft);border-color:var(--ac);margin-bottom:12px">
  <p class="small" style="color:var(--tx);margin-bottom:8px">Conectá tu cuenta de Mercado Pago para que los cobros de la web caigan directo en tu cuenta.</p>
  <button class="b pri" onclick="conectarMercadoPago('${DB.cur}')">🔗 Vincular Mercado Pago</button>
</div>
${F("Link de pago manual (opcional)","mp",s.mp,"url","https://mpago.la/...")}`;
  }
  if(tab==="avanzado"){
    h=`<div class="h">Footer de medios de pago</div>
${TOG("Mostrar logos de medios de pago en el footer","showPayFooter",s.showPayFooter!==false)}
<p class="small">Activalo o desactivalo para cada sitio.</p><div class="h">Barra de anuncio</div>${TOG("Mostrar barra arriba","announce.on",s.announce.on)}${F("Texto","announce.text",s.announce.text)}${F("Link (opcional)","announce.link",s.announce.link,"url")}
<div class="h">Encabezado</div>${TOG("Encabezado fijo al hacer scroll","stickyHeader",s.stickyHeader)}${TOG("Menú con links","navLinks",s.navLinks)}
<div class="h">Botón flotante WhatsApp</div>${TOG("Mostrar","fab.on",s.fab.on)}${F("Texto","fab.label",s.fab.label)}${SEL("Posición","fab.pos",s.fab.pos,{right:"Derecha",left:"Izquierda"})}
<div class="h">SEO (Google)</div>${F("Título de la pestaña","seoT",s.seoT,"text",s.name)}${T("Descripción","seoD",s.seoD,3)}
<div class="h">Código propio</div>${T("CSS extra","css",s.css,6,"code")}${T("HTML extra (al final)","html",s.html,6,"code")}
<div class="h">Zona de riesgo</div><button class="b dng" data-reset="1">Restablecer este proyecto</button>`;
  }
  const sc=$("panel").scrollTop;$("panel").innerHTML=h;$("panel").scrollTop=sc;
}

function renderProj(){$("projSel").innerHTML=Object.entries(DB.list).map(([id,p])=>`<option value="${id}" ${id===DB.cur?"selected":""}>${esc(p.name||"Sin nombre")}</option>`).join("");}

function renderPrev(){
  clearTimeout(tmr);
  tmr=setTimeout(()=>{
    try{
      const site=S();
      if(!site||typeof site!=="object")throw new Error("No site");
      const html=buildSite(site);
      if(!html||html.includes('id="authGate"')||html.includes("WEBHUB"))throw new Error("Bad HTML");
      $("frame").srcdoc=html;
    }catch(e){
      console.error("Preview error:",e);
      $("frame").srcdoc='<!DOCTYPE html><html><body style="display:grid;place-items:center;height:100vh;font-family:system-ui;color:#999;background:#0f141b">Preparando vista previa…</body></html>';
    }
  },140);
}

let H={a:[],i:-1};
function histInit(){H={a:[JSON.stringify(S())],i:0};updUndo();}
function histSnap(){const j=JSON.stringify(S());if(H.a[H.i]===j)return;H.a=H.a.slice(0,H.i+1);H.a.push(j);if(H.a.length>30)H.a.shift();H.i=H.a.length-1;updUndo();}
function updUndo(){$("bUndo").disabled=H.i<=0;$("bRedo").disabled=H.i>=H.a.length-1;}
function histGo(d){const n=H.i+d;if(n<0||n>=H.a.length)return;H.i=n;DB.list[DB.cur]=normalize(JSON.parse(H.a[n]));saveDB();renderProj();renderPanel();renderPrev();updUndo();}
function commit(form){saveDB();renderProj();renderPrev();if(form)renderPanel();clearTimeout(htm);htm=setTimeout(histSnap,500);}
function setPath(o,path,v){const ks=path.split(".");let t=o;for(let i=0;i<ks.length-1;i++)t=t[ks[i]];t[ks[ks.length-1]]=v;}

function fileToData(file,max,cb){
  const fr=new FileReader();
  fr.onload=()=>{const im=new Image();im.onload=()=>{
    const k=Math.min(1,max/Math.max(im.width,im.height)),cv=document.createElement("canvas");
    cv.width=Math.round(im.width*k);cv.height=Math.round(im.height*k);
    cv.getContext("2d").drawImage(im,0,0,cv.width,cv.height);
    cb(file.type==="image/png"&&max<=400?cv.toDataURL("image/png"):cv.toDataURL("image/jpeg",.8));
  };im.src=fr.result;};fr.readAsDataURL(file);
}

function applyLayoutDefaults(s,l){const d=LAYOUT_DEF[l]||{};if(d.heroAlign)s.heroAlign=d.heroAlign;if(d.heroH)s.heroH=d.heroH;Object.assign(s.sections,d.sections||{});}
const NEW_ITEM={productos:()=>({n:"Nuevo producto",p:"$0",old:"",badge:"",d:"",img:"",link:""}),testimonials:()=>({n:"Nombre",t:"Escribí acá la opinión del cliente."}),faq:()=>({q:"Nueva pregunta",a:"Respuesta."})};

document.addEventListener("input",ev=>{
  const el=ev.target,s=S();if(!s)return;
  if(el.dataset.k){
    const v=el.type==="checkbox"?el.checked:el.type==="range"?+el.value:el.value;
    setPath(s,el.dataset.k,v);
    if(el.type==="range"){const sp=el.closest("label").querySelector(".v");if(sp)sp.textContent=v+(el.dataset.u||"");}
    commit(false);
  } else if(el.dataset.a){s[el.dataset.a][+el.dataset.i][el.dataset.f]=el.value;commit(false);}
});

document.addEventListener("click",ev=>{
  const t=ev.target.closest("[data-tab],[data-layout],[data-preset],[data-style],[data-pcat],[data-tpl],[data-add],[data-rm],[data-mv],[data-mvs],[data-up],[data-upgal],[data-clr],[data-galrm],[data-reset],[data-dev]");
  if(!t||t.disabled)return;const s=S(),d=t.dataset;
  if(d.tab){tab=d.tab;renderTabs();renderPanel();return;}
  if(d.pcat){pcat=d.pcat;renderPanel();return;}
  if(d.style){
    const sp=STYLES[d.style];if(!sp)return;
    Object.assign(s,sp.apply);
    if(sp.layout)s.layout=sp.layout;
    if(sp.skin)s.skin=sp.skin;
    if(sp.nav)s.nav=sp.nav;
    if(sp.prod)s.prod=sp.prod;
    if(sp.test)s.test=sp.test;
    if(sp.steps)s.steps=sp.steps;
    if(sp.colors&&PRESETS[sp.colors])s.colors={...PRESETS[sp.colors]};
    commit(true);return;
  }
  if(d.layout){s.layout=d.layout;applyLayoutDefaults(s,d.layout);commit(true);return;}
  if(d.preset){s.colors={...PRESETS[d.preset]};commit(true);return;}
  if(d.tpl){
    UIConfirm({title:"Aplicar rubro",message:"Se reemplazan estructura, estilo, textos y productos por el ejemplo de este rubro. ¿Seguir?",confirmText:"Aplicar"}).then(ok=>{
      if(!ok)return;
      const tp=JSON.parse(JSON.stringify(TEMPLATES[d.tpl]));delete tp.n;
      const sec=tp.sections||{};delete tp.sections;
      Object.assign(s,tp);s.colors={...tp.colors};applyLayoutDefaults(s,tp.layout);
      if(tp.heroAlign)s.heroAlign=tp.heroAlign;if(tp.heroH)s.heroH=tp.heroH;
      if(tp.grad===undefined)s.grad=false;
      Object.assign(s.sections,sec);commit(true);
      UIToast("Rubro aplicado","ok");
    });
    return;
  }
  if(d.add){s[d.add].push(NEW_ITEM[d.add]());commit(true);return;}
  if(d.rm){const[a,i]=d.rm.split(":");s[a].splice(+i,1);commit(true);return;}
  if(d.mv){const[a,i,dir]=d.mv.split(":"),x=+i,y=x+(+dir);if(y<0||y>=s[a].length)return;[s[a][x],s[a][y]]=[s[a][y],s[a][x]];commit(true);return;}
  if(d.mvs){const[i,dir]=d.mvs.split(":"),x=+i,y=x+(+dir);if(y<0||y>=s.order.length)return;[s.order[x],s.order[y]]=[s.order[y],s.order[x]];commit(true);return;}
  if(d.up){imgTarget=d.up;$("fileImg").value="";$("fileImg").click();return;}
  if(d.upgal){$("fileGal").value="";$("fileGal").click();return;}
  if(d.clr){if(d.clr.startsWith("p:"))s.productos[+d.clr.slice(2)].img="";else s[d.clr]="";commit(true);return;}
  if(d.galrm!==undefined){s.gallery.splice(+d.galrm,1);commit(true);return;}
  if(d.reset){
  UIConfirm({title:"Restablecer proyecto",message:`¿Restablecer “${s.name}”? Se pierden sus datos.`,confirmText:"Restablecer",danger:true}).then(ok=>{
    if(!ok)return;
    DB.list[DB.cur]=newSite(s.name);commit(true);
    UIToast("Proyecto restablecido","ok");
  });
  return;
}
  if(d.dev){setDev(d.dev);return;}
});

$("fileImg").addEventListener("change",ev=>{
  const f=ev.target.files[0];if(!f||!imgTarget)return;const s=S(),tg=imgTarget;
  fileToData(f,tg==="hero"?1400:tg==="logo"?360:720,data=>{if(tg.startsWith("p:"))s.productos[+tg.slice(2)].img=data;else s[tg]=data;commit(true);});
});
$("fileGal").addEventListener("change",ev=>{
  const fs=[...ev.target.files];if(!fs.length)return;const s=S();let n=0;
  fs.forEach(f=>fileToData(f,900,d=>{s.gallery.push(d);if(++n===fs.length){s.sections.gal=true;commit(true);}}));
});

$("projSel").onchange=e=>{DB.cur=e.target.value;saveDB();histInit();renderPanel();renderPrev();};
$("bNew").onclick=()=>{const n=prompt("Nombre del cliente/negocio:","Cliente "+(Object.keys(DB.list).length+1));if(!n)return;const id=uid();DB.list[id]=newSite(n);DB.cur=id;saveDB();histInit();renderProj();renderPanel();renderPrev();};
$("bDup").onclick=()=>{const id=uid(),c=JSON.parse(JSON.stringify(S()));c.name+=" (copia)";DB.list[id]=c;DB.cur=id;saveDB();histInit();renderProj();renderPanel();renderPrev();};
$("bDel").onclick=async()=>{
  const cur=S();if(!cur)return;
  const ok=await UIConfirm({
    title:"Borrar proyecto",
    message:`¿Borrar “${cur.name}”? Se pierden sus datos locales. Esta acción no se puede deshacer.`,
    confirmText:"Borrar",
    danger:true
  });
  if(!ok)return;
  delete DB.list[DB.cur];
  const remaining=Object.keys(DB.list);
  if(remaining.length){DB.cur=remaining[0];}
  else{const id=uid();DB.list[id]=newSite("Cliente 1");DB.cur=id;}
  saveDB();histInit();renderProj();renderPanel();renderPrev();
  UIToast("Proyecto borrado","ok");
};
$("bUndo").onclick=()=>histGo(-1);
$("bRedo").onclick=()=>histGo(1);
document.addEventListener("keydown",ev=>{
  if(!(ev.ctrlKey||ev.metaKey))return;const k=ev.key.toLowerCase();
  if(ev.target.matches&&ev.target.matches("input[type=text],input:not([type]),textarea"))return;
  if(k==="z"&&!ev.shiftKey){ev.preventDefault();histGo(-1);}else if(k==="y"||(k==="z"&&ev.shiftKey)){ev.preventDefault();histGo(1);}
});

const slug=t=>(t||"web").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")||"web";
function download(name,text,type){const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;document.body.appendChild(a);a.click();a.remove();}
$("bExport").onclick=()=>download(slug(S().name)+".html",buildSite(S()),"text/html");
$("bTab").onclick=()=>{
  const html=buildSite(S());
  const escAttr=s=>s.replace(/&/g,"&amp;").replace(/"/g,"&quot;");
  const wrapped='<!DOCTYPE html><html><head><meta charset="utf-8"><title>Preview</title><style>html,body{margin:0;height:100%}iframe{border:0;width:100%;height:100%;display:block}</style></head><body><iframe sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox allow-forms allow-modals" srcdoc="'+escAttr(html)+'"></iframe></body></html>';
  const u=URL.createObjectURL(new Blob([wrapped],{type:"text/html"}));
  window.open(u,"_blank","noopener");
  setTimeout(()=>URL.revokeObjectURL(u),30000);
};
$("bJson").onclick=()=>download(slug(S().name)+".webhub.json",JSON.stringify(S()),"application/json");
$("bBackup").onclick=()=>download("webhub-backup-"+new Date().toISOString().slice(0,10)+".json",JSON.stringify(DB),"application/json");
$("bOpen").onclick=()=>$("fileJson").click();
$("fileJson").onchange=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=async()=>{
  try{
    const raw=JSON.parse(r.result);
    const badUrl=u=>u&&typeof u==="string"&&!/^(https:\/\/|data:image\/)/.test(u);
    const sanitize=site=>{
      if(badUrl(site.hero))site.hero="";
      if(badUrl(site.logo))site.logo="";
      if(Array.isArray(site.gallery))site.gallery=site.gallery.filter(g=>!badUrl(g));
      if(Array.isArray(site.productos))site.productos.forEach(p=>{if(badUrl(p.img))p.img="";});
      return site;
    };
    const hasBad=site=>badUrl(site.hero)||badUrl(site.logo)||(site.gallery||[]).some(badUrl)||(site.productos||[]).some(p=>badUrl(p.img));
    const confirmBad=()=>UIConfirm({title:"URLs no permitidas",message:"El archivo contiene URLs de imagen no permitidas. Se descartarán. ¿Continuar?",confirmText:"Continuar"});
    if(raw&&raw.list){
      let warned=false;
      for(const k in raw.list){
        if(!warned&&hasBad(raw.list[k])){warned=true;if(!(await confirmBad()))return;}
        const id=uid();DB.list[id]=sanitize(normalize(raw.list[k]));DB.cur=id;
      }
    }else{
      if(hasBad(raw)){if(!(await confirmBad()))return;}
      const id=uid();DB.list[id]=sanitize(normalize(raw));DB.cur=id;
    }
    saveDB();histInit();renderProj();renderPanel();renderPrev();
    UIToast("Proyecto importado","ok");
  }catch(x){UIToast("Archivo inválido","err");}
  };r.readAsText(f);};

function setDev(v){const w=$("pwrap"),fr=$("frame");if(v==="full"){w.classList.add("full");fr.style.width="";}else{w.classList.remove("full");fr.style.width=v+"px";}
  document.querySelectorAll("[data-dev]").forEach(b=>b.classList.toggle("on",b.dataset.dev===v));}
$("bView").onclick=()=>document.body.classList.toggle("show-prev");

loadDB();histInit();renderTabs();renderPanel();renderProj();renderPrev();setDev("390");
$("bLogin").onclick=()=>authAction("login");
$("bSignup").onclick=()=>authAction("signup");
$("bSignOut").onclick=async()=>{if(supabaseClient)await supabaseClient.auth.signOut();};
$("authPassword").addEventListener("keydown",e=>{if(e.key==="Enter")authAction("login");});
initCloudAuth();


/* ============================================================
   6) REVAMP UI
   ============================================================ */
(function(){
if(typeof renderPanel!=="function"||typeof STYLES==="undefined"){document.write('<body style="font:16px system-ui;padding:30px"><h3>Este archivo no se abre solo</h3><p>Es un parche: pegalo antes del último &lt;/body&gt; de tu WebHub PRO.</p></body>');return;}
try{
const ACC={};
const st=document.createElement("style");
st.textContent=`.pane-edit{flex-direction:row!important}
.tabs{flex-direction:column!important;width:70px;border-right:1px solid var(--ln);border-bottom:0!important;overflow-y:auto!important;padding:8px 5px!important;gap:3px;flex-shrink:0}
.tabs button{flex-direction:column;gap:3px!important;padding:11px 2px!important;font-size:10px!important;border:0!important;border-radius:11px;width:100%;justify-content:center}
.tabs button i{font-size:19px}.tabs button.on{background:var(--ac-soft)}
#panel{padding:12px!important;gap:8px!important}
.ac{background:var(--bg);border:1px solid var(--ln);border-radius:14px;overflow:hidden;flex-shrink:0}.ac.open{border-color:var(--ln2);background:var(--bg2)}
.ach{width:100%;display:flex;align-items:center;gap:8px;background:none;border:0;padding:13px 14px;cursor:pointer;text-align:left;font-weight:700;font-size:13px;color:var(--tx)}
.ach em{margin-left:auto;font-style:normal;font-weight:500;font-size:11px;color:var(--mut);max-width:46%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ach i{font-style:normal;color:var(--mut);transition:.2s}.ac.open .ach i{transform:rotate(90deg);color:var(--ac)}
.acb{padding:2px 14px 16px;display:flex;flex-direction:column;gap:13px}
.seg{display:flex;flex-wrap:wrap;gap:5px}
.seg button{background:var(--bg3);border:1px solid var(--ln2);border-radius:99px;padding:6px 12px;font-size:12px;cursor:pointer;font-weight:600;color:var(--tx2);transition:.12s}
.seg button:hover{border-color:var(--ac);color:var(--tx)}.seg button.on{background:var(--ac);color:var(--ac-ink);border-color:var(--ac)}
.hs{display:flex;gap:9px;overflow-x:auto;padding:2px 2px 10px;scroll-snap-type:x proximity}
.mc{flex:0 0 138px;scroll-snap-align:start;background:var(--b);color:var(--t);border:1px solid var(--ln2);border-radius:14px;padding:13px;text-align:left;cursor:pointer;display:flex;flex-direction:column;gap:3px;transition:.15s}
.mc:hover{transform:translateY(-3px);box-shadow:0 10px 24px rgba(0,0,0,.45)}
.mc i{display:block;height:5px;width:36px;border-radius:9px;background:var(--a);margin-bottom:9px}.mc b{font-size:13px}.mc small{font-size:10px;opacity:.65;line-height:1.3}
.hs .swatch{flex:0 0 62px}
.cols{display:grid;grid-template-columns:repeat(5,1fr);gap:8px}.cols .f span{font-size:10px}.cols .f input[type=color]{height:38px;padding:2px;border-radius:10px}
.lay{grid-template-columns:repeat(3,1fr)!important}.lay span{display:none}.lay b{margin:0!important;font-size:12px!important;text-align:center}.lay button{padding:12px 6px!important}
.tgrid{display:grid;grid-template-columns:1fr 1fr;gap:7px}.tgrid .tog{padding:9px 10px;font-size:12px}
.ord{margin:0!important}.ord .tog{padding:8px 11px}
.top .vsep{display:none}`;
document.head.appendChild(st);

const SEG=(l,k,v,o)=>`<div class="f"><span>${l}</span><div class="seg">${Object.entries(o).map(([a,b])=>`<button data-set="${k}|${a}" class="${a===v?"on":""}">${b}</button>`).join("")}</div></div>`;
const acc=(tb,items)=>{const open=ACC[tb]===undefined?items[0][0]:ACC[tb];return items.map(([k,ti,sub,body])=>`<section class="ac${open===k?" open":""}"><button class="ach" data-acc="${tb}:${k}"><span>${ti}</span><em>${sub||""}</em><i>›</i></button>${open===k?`<div class="acb">${body}</div>`:""}</section>`).join("");};
const FN=Object.fromEntries(Object.entries(FONTS).map(([k,v])=>[k,v.n.split(" (")[0]]));
const GL={catalogo:"▦",landing:"▭",editorial:"☰",bio:"⋮",carta:"≡",portfolio:"◫"};
const imgRow=(k,lb,v)=>`<div class="prod"><div class="ph"><div class="thumb">${v?`<img class="thumb" src="${safeHref(v)}">`:lb}</div><button class="b" data-up="${k}">Subir ${lb.toLowerCase()}</button>${v?`<button class="b dng" data-clr="${k}">Quitar</button>`:""}</div></div>`;

const PANELS={
inicio:s=>{
  const cats=["Todas",...new Set(Object.values(PRESETS).map(p=>p.cat))];
  const fl=pcat==="Todas"?Object.entries(PRESETS):Object.entries(PRESETS).filter(([k,p])=>p.cat===pcat);
  return acc("inicio",[
  ["estilos","Estilos listos",Object.keys(STYLES).length+" looks",`<div class="hs">${Object.entries(STYLES).map(([k,v])=>{const p=PRESETS[v.colors]||PRESETS.neon;return `<button class="mc" data-style="${k}" style="--b:${p.bg};--t:${p.tx};--a:${p.ac}"><i></i><b>${v.n}</b><small>${(LAYOUTS[v.layout]||{}).n||""} · ${SKINS[v.skin]||""}</small></button>`;}).join("")}</div><p class="small">Un click cambia estructura, skin, navegación y vistas.</p>`],
  ["estructura","Estructura",LAYOUTS[s.layout].n,`<div class="lay">${Object.entries(LAYOUTS).map(([k,v])=>`<button data-layout="${k}" class="${s.layout===k?"on":""}"><b>${GL[k]||""} ${v.n}</b></button>`).join("")}</div>`],
  ["paletas","Paletas",Object.keys(PRESETS).length+" combos",`<div class="ptabs">${cats.map(c=>`<button class="ptab ${c===pcat?"on":""}" data-pcat="${c}">${c}</button>`).join("")}</div><div class="hs">${fl.map(([k,p])=>`<div class="swatch ${s.colors.bg===p.bg&&s.colors.ac===p.ac?"active":""}" data-preset="${k}" title="${k}"><div class="cc"><i style="background:${p.bg}"></i><i style="background:${p.ac}"></i></div><small>${k}</small></div>`).join("")}</div>`],
  ["rubros","Rubros de ejemplo",Object.keys(TEMPLATES).length+"",`<div class="tpl">${Object.entries(TEMPLATES).map(([k,t])=>`<button class="b" data-tpl="${k}">${t.n}</button>`).join("")}</div>`]]);},
diseno:s=>acc("diseno",[
  ["col","Colores","",`<div class="cols">${F("Fondo","colors.bg",s.colors.bg,"color")}${F("Texto","colors.tx",s.colors.tx,"color")}${F("Tarjeta","colors.card",s.colors.card,"color")}${F("Acento","colors.ac",s.colors.ac,"color")}${F("Acento 2","colors.ac2",s.colors.ac2,"color")}</div><div class="tgrid">${TOG("Degradé","grad",s.grad)}${TOG("Título degradé","titleGrad",s.titleGrad)}</div>`],
  ["tip","Tipografía",FN[s.font],`${SEG("Fuente","font",s.font,FN)}${RNG("Tamaño de títulos","headScale",s.headScale,70,140,5,"%")}${RNG("Espaciado de letras","ls",s.ls,-4,12,1)}<div class="tgrid">${TOG("MAYÚSCULAS","upper",s.upper)}</div>`],
  ["for","Formas","",`${SEG("Bordes","radius",s.radius,{recto:"Rectos",suave:"Suaves",redondo:"Redondos"})}${SEG("Botones","btnStyle",s.btnStyle,{solid:"Sólidos",outline:"Contorno",soft:"Suaves"})}${SEG("Tarjetas","cardStyle",s.cardStyle,{border:"Borde",flat:"Planas",shadow:"Sombra",glass:"Vidrio"})}`],
  ["esp","Espacios","",`${SEG("Aire entre secciones","spacing",s.spacing,{compacto:"Compacto",normal:"Normal",amplio:"Amplio"})}${SEG("Ancho","width",s.width,{angosto:"Angosto",normal:"Normal",ancho:"Ancho"})}`],
  ["por","Portada","",`${SEG("Alineación","heroAlign",s.heroAlign,{center:"Centrada",left:"Izquierda"})}${SEG("Altura","heroH",s.heroH,{medio:"Media",alto:"Alta",pantalla:"Completa"})}${RNG("Oscurecer foto","overlay",s.overlay,0,90,5,"%")}`],
  ["var","Variantes de UI",SKINS[s.skin],`${SEG("Skin","skin",s.skin,SKINS)}${SEG("Navegación","nav",s.nav,NAVS)}${SEG("Productos","prod",s.prod,PRODVIEWS)}${SEG("Testimonios","test",s.test,TESTVIEWS)}${SEG("Beneficios","steps",s.steps,STEPSVIEWS)}`],
  ["fx","Efectos","",`${SEG("Fondo animado","fx",s.fx,{none:"Ninguno",aurora:"Aurora",grid:"Grilla",spotlight:"Foco"})}<div class="tgrid">${TOG("Grano de película","grain",s.grain)}${TOG("Animar al scroll","animate",s.animate)}</div>`]]),
marca:s=>acc("marca",[
  ["id","Identidad",s.name,`${F("Nombre del negocio","name",s.name)}${F("Texto chico sobre el título","kicker",s.kicker,"text","Ej: Nueva colección")}${F("Emoji de la pestaña","emoji",s.emoji,"text","✨")}`],
  ["img","Imágenes",(s.logo?"logo ":"")+(s.hero?"portada":""),`${imgRow("logo","Logo",s.logo)}${imgRow("hero","Portada",s.hero)}`]]),
textos:s=>acc("textos",[
  ["pri","Principal","",`${F("Frase principal","tagline",s.tagline)}${F("Texto del botón","cta",s.cta)}`],
  ["ben","Beneficios","",`${F("1","points.0",s.points[0])}${F("2","points.1",s.points[1])}${F("3","points.2",s.points[2])}`],
  ["tit","Títulos de secciones","",`<div class="row2">${F("Productos","prodT",s.prodT)}${F("Nosotros","aboutT",s.aboutT)}${F("Galería","galT",s.galT)}${F("Opiniones","testT",s.testT)}${F("Preguntas","faqT",s.faqT)}${F("Contacto","contT",s.contT)}</div>${F("Banda CTA (vacío = frase)","ctaT",s.ctaT)}`],
  ["abo","Quiénes somos","",T("Texto","about",s.about,5)]]),
productos:s=>{const n=s.productos.length;return acc("productos",s.productos.map((p,i)=>["p"+i,p.n||"Producto",p.p,`<div class="ph" style="display:flex;gap:8px;align-items:center"><div class="thumb">${p.img?`<img class="thumb" src="${safeHref(p.img)}">`:"Foto"}</div><button class="b" data-up="p:${i}">Foto</button>${p.img?`<button class="b dng" data-clr="p:${i}">Quitar</button>`:""}<span class="sp"></span><button class="b" data-mv="productos:${i}:-1" ${i?"":"disabled"}>↑</button><button class="b" data-mv="productos:${i}:1" ${i===n-1?"disabled":""}>↓</button><button class="b dng" data-rm="productos:${i}">✕</button></div>${A("productos",i,"n","Nombre",p.n)}<div class="row2">${A("productos",i,"p","Precio",p.p)}${A("productos",i,"old","Antes",p.old)}</div><div class="row2">${A("productos",i,"badge","Etiqueta",p.badge,"Nuevo…")}${A("productos",i,"link","Link de pago",p.link)}</div>${A("productos",i,"d","Descripción",p.d)}`]))+`<button class="b pri" data-add="productos">+ Agregar producto</button><p class="small">Sin link de pago el botón abre WhatsApp.</p>`;},
secciones:s=>`<div class="small">Elegí qué se muestra y su orden.</div>`+s.order.map((k,i)=>`<div class="ord"><label class="tog" style="flex:1"><input type="checkbox" data-k="sections.${k}" ${s.sections[k]?"checked":""}> ${SL[k]}</label><button class="b" data-mvs="${i}:-1" ${i?"":"disabled"}>↑</button><button class="b" data-mvs="${i}:1" ${i===s.order.length-1?"disabled":""}>↓</button></div>`).join(""),
extras:s=>acc("extras",[
  ["gal","Galería",s.gallery.length+" fotos",`<div class="gal">${s.gallery.map((g,i)=>`<div><img src="${safeHref(g)}"><button data-galrm="${i}">✕</button></div>`).join("")}</div><button class="b pri" data-upgal="1">+ Agregar fotos</button><p class="small">Activá "Galería" en Secciones.</p>`],
  ["opi","Opiniones",s.testimonials.length+"",s.testimonials.map((t,i)=>`<div class="prod"><div class="ph"><span class="sp"></span><button class="b dng" data-rm="testimonials:${i}">✕</button></div>${A("testimonials",i,"n","Nombre",t.n)}${AT("testimonials",i,"t","Opinión",t.t)}</div>`).join("")+`<button class="b" data-add="testimonials">+ Agregar opinión</button>`],
  ["faq","Preguntas",s.faq.length+"",s.faq.map((q,i)=>`<div class="prod"><div class="ph"><span class="sp"></span><button class="b dng" data-rm="faq:${i}">✕</button></div>${A("faq",i,"q","Pregunta",q.q)}${AT("faq",i,"a","Respuesta",q.a)}</div>`).join("")+`<button class="b" data-add="faq">+ Agregar pregunta</button>`]]),
contacto:s=>acc("contacto",[
  ["con","Contacto",s.wa?"WhatsApp ok":"falta WhatsApp",`${F("WhatsApp (con código de país, sin +)","wa",s.wa,"tel","5493462123456")}${F("Teléfono","tel",s.tel,"tel")}${F("Email","mail",s.mail,"email")}`],
  ["red","Redes","",`${F("Instagram","ig",s.ig,"text","@usuario")}${F("Facebook","fb",s.fb,"url")}${F("TikTok","tt",s.tt,"url")}${F("YouTube","yt",s.yt,"url")}`],
  ["ubi","Ubicación","",`${F("Dirección (arma el mapa)","dir",s.dir)}${T("Horarios","horarios",s.horarios,3)}`],
  ["pag","Pagos","",F("Link de Mercado Pago","mp",s.mp,"url","https://mpago.la/...")]]),
avanzado:s=>acc("avanzado",[
  ["anu","Barra de anuncio",s.announce.on?"activa":"",`${TOG("Mostrar barra arriba","announce.on",s.announce.on)}${F("Texto","announce.text",s.announce.text)}${F("Link","announce.link",s.announce.link,"url")}`],
  ["enc","Encabezado y botón flotante","",`<div class="tgrid">${TOG("Encabezado fijo","stickyHeader",s.stickyHeader)}${TOG("Menú con links","navLinks",s.navLinks)}${TOG("Botón WhatsApp","fab.on",s.fab.on)}</div>${F("Texto del botón","fab.label",s.fab.label)}${SEG("Posición","fab.pos",s.fab.pos,{right:"Derecha",left:"Izquierda"})}`],
  ["seo","SEO","",`${F("Título de la pestaña","seoT",s.seoT,"text",s.name)}${T("Descripción","seoD",s.seoD,3)}`],
  ["cod","Código propio","",`${T("CSS extra","css",s.css,6,"code")}${T("HTML extra (al final)","html",s.html,6,"code")}`],
  ["rie","Zona de riesgo","",`<button class="b dng" data-reset="1">Restablecer este proyecto</button>`]])
};

renderTabs=function(){$("tabs").innerHTML=Object.entries(TABS).map(([k,v])=>`<button data-tab="${k}" class="${k===tab?"on":""}"><i>${TAB_ICONS[k]}</i>${v}</button>`).join("");};
renderPanel=function(){const s=S();if(!s)return;const sc=$("panel").scrollTop;$("panel").innerHTML=(PANELS[tab]||PANELS.inicio)(s);$("panel").scrollTop=sc;};

document.addEventListener("click",ev=>{
  const t=ev.target.closest("[data-set],[data-acc]");if(!t)return;const s=S();if(!s)return;
  if(t.dataset.set){const x=t.dataset.set,i=x.indexOf("|");setPath(s,x.slice(0,i),x.slice(i+1));commit(true);return;}
  const a=t.dataset.acc.split(":");ACC[a[0]]=(ACC[a[0]]===a[1]?"":a[1]);renderPanel();
});
renderTabs();renderPanel();
}catch(err){console.error(err);alert("Revamp de UI: "+err.message);}
})();

/* ============================================================
   7) V3 · diseños de autor + movimiento
   ============================================================ */
(function(){
if(typeof buildSite!=="function"||typeof STYLES==="undefined"||typeof SKINS==="undefined"){document.write('<body style="font:16px system-ui;padding:30px"><h3>Este archivo no se abre solo</h3><p>Es un parche: pegalo antes del último &lt;/body&gt; de tu WebHub PRO (después de los otros parches).</p></body>');return;}
try{
const ed=document.createElement("style");
ed.textContent=`body{font-size:16px!important}
@media(min-width:901px){.main{grid-template-columns:540px 1fr!important}}
.tabs{width:86px!important}.tabs button{font-size:12px!important}.tabs button i{font-size:23px!important}
.f{font-size:14px!important}.f input,.f textarea,.f select{font-size:15px!important;padding:11px 12px!important}
.ach{font-size:16px!important;padding:15px 16px!important}.ach em{font-size:13px!important}
.seg button{font-size:14px!important;padding:8px 14px!important}.b{font-size:14px!important;padding:9px 14px!important}
.tog{font-size:14px!important}.small{font-size:13px!important}.ptab{font-size:12px!important;padding:6px 12px!important}
.hs{display:grid!important;grid-template-columns:repeat(2,1fr);overflow:visible!important;gap:10px;padding:2px 0 6px!important}
.hs:has(.swatch){grid-template-columns:repeat(auto-fill,minmax(76px,1fr))}
.mc{flex:none!important;padding:15px!important}.mc b{font-size:16px!important}.mc small{font-size:12px!important}
.swatch small{font-size:11px!important;max-width:76px!important}`;
document.head.appendChild(ed);
try{pcat="Alta gama";}catch(e){}

const PAL={gl:{cat:"Vibrantes",bg:"#080614",tx:"#f1eeff",ac:"#8b7bff",ac2:"#3df2d0",card:"#14102a"},
 cin:{cat:"Alta gama",bg:"#0b0908",tx:"#f3ece2",ac:"#e2552b",ac2:"#f0b36a",card:"#14110f"},
 bnt:{cat:"Románticos",bg:"#f1eefb",tx:"#16122b",ac:"#6d4dff",ac2:"#ff7ab8",card:"#ffffff"},
 rio:{cat:"Vibrantes",bg:"#f5f1e8",tx:"#0d0d0d",ac:"#c6ff3d",ac2:"#ff4d2e",card:"#ffffff"},
 chr:{cat:"Vibrantes",bg:"#0a0d1c",tx:"#e9f1ff",ac:"#6fb8ff",ac2:"#ff7ad9",card:"#121830"},
 org:{cat:"Naturales",bg:"#f6efe3",tx:"#2d2418",ac:"#c4582b",ac2:"#7c9a6b",card:"#fffaf0"},
 npr:{cat:"Editoriales",bg:"#f1ece1",tx:"#161310",ac:"#b3261e",ac2:"#161310",card:"#f8f4ea"},
 club:{cat:"Vibrantes",bg:"#0b0221",tx:"#f4ecff",ac:"#ff2bd6",ac2:"#27f5ff",card:"#150636"}};
Object.assign(PRESETS,PAL);
Object.assign(SKINS,{glass:"Vidrio flotante",cinema:"Cinema",bento:"Bento",outline:"Outline",chrome:"Chrome Y2K",organic:"Orgánico"});
const ap=(font,radius,spacing,cardStyle,upper,headScale,ls,grad,btnStyle,grain,titleGrad,fx)=>({font,radius,spacing,cardStyle,upper,headScale,ls,grad,btnStyle,grain,titleGrad,fx,animate:true});
const D=(n,d,colors,layout,skin,nav,prod,test,steps,mo,apply)=>({cat:"Autor",n,d,colors,layout,skin,nav,prod,test,steps,mo,apply,sec:{prod:true,pts:true,test:true}});
Object.assign(STYLES,{
 auroraglass:D("Aurora Glass","Vidrio flotante y luz en movimiento","gl","landing","glass","pill","mosaic","quote","cards","epic",ap("fraunces","redondo","amplio","glass",false,115,-1,true,"solid",false,true,"aurora")),
 cinema:D("Cinema","Pantalla grande, viñeta y serif itálica","cin","portfolio","cinema","center","overlay","quote","ticker","epic",ap("didone","recto","amplio","flat",false,120,0,false,"outline",true,false,"spotlight")),
 bento:D("Bento Pop","Bloques de color que reaccionan","bnt","catalogo","bento","pill","grid","wall","cards","soft",ap("geometrica","redondo","normal","flat",false,110,-1,false,"solid",false,false,"none")),
 riot:D("Outline Riot","Tipos huecos y bloques de color","rio","editorial","outline","bar","list","wall","ticker","epic",ap("brutal","recto","normal","border",true,120,0,false,"solid",false,false,"none")),
 chrome:D("Chrome Y2K","Metal líquido, brillo futurista","chr","landing","chrome","center","grid","grid","line","epic",ap("geometrica","redondo","normal","border",true,115,1,true,"solid",false,false,"grid")),
 organic:D("Organic Studio","Formas vivas, tonos de tierra","org","landing","organic","center","lookbook","quote","cards","soft",ap("fraunces","redondo","amplio","shadow",false,115,0,false,"solid",true,false,"none")),
 newsprint:D("Newsprint","Diario de autor, columnas y filetes","npr","editorial","mag","center","list","wall","line","soft",ap("editorial","recto","amplio","flat",false,120,0,false,"outline",true,false,"none")),
 club:D("Neon Club","Noche eléctrica con luz en el cursor","club","landing","neon","bar","overlay","quote","ticker","epic",ap("urbana","recto","normal","border",true,115,2,true,"solid",false,false,"grid"))});

const SK=`.skin-glass{--r:26px;--br:999px}.skin-glass::after{content:"";position:fixed;inset:-20%;z-index:0;pointer-events:none;background:radial-gradient(circle at 15% 20%,color-mix(in srgb,var(--ac) 38%,transparent),transparent 35%),radial-gradient(circle at 85% 70%,color-mix(in srgb,var(--ac2) 32%,transparent),transparent 38%);filter:blur(40px);animation:drift 22s ease-in-out infinite alternate}@keyframes drift{to{transform:translate(4%,-4%) rotate(6deg) scale(1.08)}}
.skin-glass .card{background:color-mix(in srgb,var(--cd) 40%,transparent)!important;backdrop-filter:blur(22px) saturate(160%)!important;-webkit-backdrop-filter:blur(22px) saturate(160%)!important;border:1px solid color-mix(in srgb,var(--tx) 18%,transparent)!important;box-shadow:0 30px 60px -30px rgba(0,0,0,.6),inset 0 1px 0 color-mix(in srgb,var(--tx) 22%,transparent)!important}.skin-glass .btn{box-shadow:0 10px 30px -8px color-mix(in srgb,var(--ac) 70%,transparent)}
.skin-cinema{--r:2px;--br:2px}.skin-cinema::after{content:"";position:fixed;inset:0;z-index:9990;pointer-events:none;background:radial-gradient(ellipse at center,transparent 55%,rgba(0,0,0,.65))}
.skin-cinema h1{font-size:clamp(56px,13vw,170px)!important;font-weight:400!important;font-style:italic;letter-spacing:-.02em;line-height:.9!important}.skin-cinema .sec-t{font-weight:400;font-style:italic;font-size:clamp(34px,6vw,64px)}.skin-cinema .kick{letter-spacing:.6em}
.skin-cinema .card{background:transparent!important;border:0!important;box-shadow:none!important}.skin-cinema .card img{filter:contrast(1.1) saturate(.85)}.skin-cinema section+section{border-top:1px solid var(--ln)}
.skin-bento{--r:30px;--br:999px}.skin-bento section{padding-block:clamp(36px,6vw,70px)}.skin-bento .card{border:0!important;box-shadow:none!important;border-radius:30px!important;transition:transform .35s cubic-bezier(.2,.8,.2,1)}.skin-bento .card:hover{transform:scale(1.03) rotate(-.6deg)}
.skin-bento .card:nth-child(4n+1){background:var(--ac)!important;color:var(--ink)}.skin-bento .card:nth-child(4n+1) .mu,.skin-bento .card:nth-child(4n+1) .pr{color:var(--ink)!important}.skin-bento .card:nth-child(4n+1) .btn{background:var(--ink)!important;color:var(--ac)!important}.skin-bento .card:nth-child(4n+3){background:color-mix(in srgb,var(--ac2) 28%,var(--cd))!important}
.skin-outline{--r:0px;--br:0px}.skin-outline h1,.skin-outline .sec-t{-webkit-text-stroke:2px var(--tx);-webkit-text-fill-color:transparent!important;text-transform:uppercase}.skin-outline h1{font-size:clamp(56px,14vw,180px)!important;line-height:.88!important}
.skin-outline .card{border:2px solid var(--tx)!important;box-shadow:none!important;background:transparent!important}.skin-outline .card:hover{background:var(--ac)!important;color:var(--ink)}.skin-outline .btn{border:2px solid var(--tx)!important;background:var(--ac)!important;color:var(--ink)!important;box-shadow:6px 6px 0 var(--tx)}.skin-outline section:nth-of-type(even){background:var(--ac);color:var(--ink)}
.skin-chrome{--r:22px;--br:999px}.skin-chrome .btn{background:linear-gradient(180deg,#fff 0%,color-mix(in srgb,var(--ac) 40%,#fff) 45%,var(--ac) 55%,color-mix(in srgb,var(--ac2) 70%,#000) 100%)!important;color:#0b0b14!important;border:1px solid rgba(255,255,255,.7)!important;box-shadow:0 8px 24px -6px color-mix(in srgb,var(--ac) 80%,transparent),inset 0 2px 0 rgba(255,255,255,.9)!important}
.skin-chrome h1,.skin-chrome h2{background:linear-gradient(180deg,#fff 0,color-mix(in srgb,var(--ac) 55%,#fff) 40%,var(--ac2) 55%,color-mix(in srgb,var(--tx) 30%,transparent) 100%);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;filter:drop-shadow(0 0 18px color-mix(in srgb,var(--ac) 45%,transparent))}
.skin-chrome .card{border:1px solid rgba(255,255,255,.22)!important;background:linear-gradient(160deg,color-mix(in srgb,var(--cd) 88%,#fff),var(--cd))!important;box-shadow:0 20px 50px -20px color-mix(in srgb,var(--ac) 50%,transparent),inset 0 1px 0 rgba(255,255,255,.18)!important}
.skin-organic .card{border:0!important;box-shadow:0 24px 50px -28px color-mix(in srgb,var(--ac) 55%,transparent)!important;border-radius:46px 18px 46px 18px!important}.skin-organic .card:nth-child(even){border-radius:18px 46px 18px 46px!important}
.skin-organic section:nth-of-type(even){background:color-mix(in srgb,var(--ac2) 14%,var(--bg));border-radius:80px;margin:0 12px}.skin-organic h1,.skin-organic h2{font-style:italic}
.skin-organic::after{content:"";position:fixed;width:46vmax;height:46vmax;right:-14vmax;top:-10vmax;background:var(--ac2);opacity:.16;border-radius:58% 42% 63% 37%/45% 55% 45% 55%;animation:morph 14s ease-in-out infinite alternate;z-index:0;pointer-events:none}@keyframes morph{to{border-radius:37% 63% 42% 58%/55% 45% 55% 45%;transform:rotate(18deg)}}`;

function __mo(L){
 var d=document;
 d.addEventListener("click",function(e){var a=e.target.closest('a[href^="#"]');if(!a)return;e.preventDefault();var h=a.getAttribute("href").slice(1),t=h?d.getElementById(h):null;if(t)t.scrollIntoView({behavior:"smooth",block:"start"});else window.scrollTo({top:0,behavior:"smooth"})});
 if(L==="off")return;
 var bar=d.createElement("div");bar.style.cssText="position:fixed;top:0;left:0;height:3px;width:0;background:var(--acf,var(--ac));z-index:9999";d.body.appendChild(bar);
 addEventListener("scroll",function(){var h=d.documentElement;bar.style.width=(h.scrollTop/((h.scrollHeight-h.clientHeight)||1)*100)+"%"},{passive:true});
 if(L!=="epic")return;
 var g=d.createElement("div");g.style.cssText="position:fixed;width:420px;height:420px;margin:-210px 0 0 -210px;border-radius:50%;pointer-events:none;z-index:1;background:radial-gradient(circle,color-mix(in srgb,var(--ac) 22%,transparent),transparent 65%);opacity:0;transition:opacity .3s";d.body.appendChild(g);
 addEventListener("pointermove",function(e){g.style.opacity=1;g.style.left=e.clientX+"px";g.style.top=e.clientY+"px"});
 var h1=d.querySelector("h1");addEventListener("scroll",function(){if(h1&&scrollY<innerHeight)h1.style.transform="translateY("+scrollY*.25+"px)"},{passive:true});
 d.querySelectorAll(".card,.btn").forEach(function(c){var tilt=c.classList.contains("card");c.addEventListener("pointermove",function(e){var r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;c.style.transition="transform .15s ease-out";c.style.transform=tilt?"perspective(800px) rotateY("+x*8+"deg) rotateX("+(-y*8)+"deg)":"translate("+x*8+"px,"+y*6+"px)"});c.addEventListener("pointerleave",function(){c.style.transform=""})});
}
const _b=buildSite;
buildSite=function(s){let h=_b(s);try{h=h.replace("<style>",()=>"<style>"+SK);h=h.replace("</body>",()=>"<script>("+__mo.toString()+")("+JSON.stringify(s.mo||"soft")+")<\/script></body>");}catch(e){console.error(e);}return h;};

const MO={off:"Sin movimiento",soft:"Suave",epic:"Épico"};let stF="Autor";
const _rp=renderPanel;
renderPanel=function(){_rp();const p=$("panel"),s=S();if(!s)return;
 if(tab==="inicio"){const m=[].slice.call(p.querySelectorAll(".mc"));if(m.length){m.forEach(x=>{const c=(STYLES[x.dataset.style]||{}).cat||"Clásicos";x.style.display=(stF==="Todos"||stF===c)?"":"none";});
  m[0].parentElement.insertAdjacentHTML("beforebegin",`<div class="seg" style="margin-bottom:10px">${["Autor","Clásicos","Todos"].map(c=>`<button data-stf="${c}" class="${c===stF?"on":""}">${c}</button>`).join("")}</div>`);}}
 if(tab==="diseno")p.insertAdjacentHTML("beforeend",`<section class="ac open"><div class="ach" style="cursor:default"><span>Movimiento</span><em>${MO[s.mo||"soft"]}</em></div><div class="acb"><div class="seg">${Object.entries(MO).map(([k,v])=>`<button data-mo="${k}" class="${(s.mo||"soft")===k?"on":""}">${v}</button>`).join("")}</div><p class="small">Épico: parallax, tilt 3D, luz que sigue al cursor y botones magnéticos.</p></div></section>`);
};
document.addEventListener("click",ev=>{const s=S();if(!s)return;let t;
 if(t=ev.target.closest("[data-mo]")){s.mo=t.dataset.mo;commit(true);return;}
 if(t=ev.target.closest("[data-stf]")){stF=t.dataset.stf;renderPanel();return;}
 if(t=ev.target.closest("[data-style]")){const sp=STYLES[t.dataset.style];if(sp){s.mo=sp.mo||"soft";if(sp.sec)Object.assign(s.sections,sp.sec);commit(true);}}
});
renderPanel();renderPrev();
}catch(err){console.error(err);alert("V3: "+err.message);}
})();

/* ============================================================
   8) V4 · estilos juntos + ajuste rápido + Mercado Pago OAuth
   ============================================================ */
(function(){
if(typeof buildSite!=="function"||typeof STYLES==="undefined"||typeof TABS==="undefined"||typeof renderPanel!=="function"){document.write('<body style="font:16px system-ui;padding:30px"><h3>Este archivo no se abre solo</h3><p>Es un parche: pegalo antes del último &lt;/body&gt; de tu WebHub PRO.</p></body>');return;}
try{
const MP_REDIRECT=SUPABASE_URL+"/functions/v1/mp-oauth";
const MP_CHECKOUT=SUPABASE_URL+"/functions/v1/mp-checkout";

Object.keys(TABS).forEach(k=>delete TABS[k]);
Object.assign(TABS,{estilos:"Estilos",diseno:"Ajustes",marca:"Marca",textos:"Textos",productos:"Productos",secciones:"Secciones",extras:"Extras",contacto:"Contacto",pagos:"Pagos",avanzado:"Avanzado"});
Object.assign(TAB_ICONS,{estilos:"🎨",diseno:"🎛",pagos:"💳"});
if(tab==="inicio")tab="estilos";

const css=document.createElement("style");
css.textContent=`.sg{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}
.sc{background:var(--b);color:var(--t);border:1px solid var(--ln2);border-radius:14px;padding:14px;text-align:left;cursor:pointer;display:flex;flex-direction:column;gap:3px;transition:.15s;position:relative;overflow:hidden}
.sc:hover{transform:translateY(-3px);box-shadow:0 12px 26px rgba(0,0,0,.5);border-color:var(--a)}
.sc i{display:flex;gap:4px;margin-bottom:9px}.sc i u{height:6px;border-radius:9px;background:var(--a);width:34px}.sc i u+u{background:var(--a2);width:16px}
.sc b{font-size:15px}.sc small{font-size:12px;opacity:.7;line-height:1.3}.sc em{font-style:normal;font-size:10px;letter-spacing:1px;text-transform:uppercase;opacity:.55;margin-top:5px}
.sc.on{outline:2px solid var(--a)}
.q4{position:sticky;top:-12px;z-index:5;background:var(--panel);padding:4px 0 8px}
.q4 input{width:100%;background:var(--bg);border:1px solid var(--ln2);border-radius:99px;padding:11px 16px;font-size:15px}
.q4 input:focus{outline:none;border-color:var(--ac)}
.mpc{display:flex;align-items:center;gap:12px;border:1px solid var(--ln2);border-radius:14px;padding:14px;background:var(--bg)}
.mpc .dot{width:12px;height:12px;border-radius:50%;background:var(--mut);flex-shrink:0}.mpc.on .dot{background:var(--ac);box-shadow:0 0 12px var(--ac)}
.mpc .mp-logo-badge{flex-shrink:0;display:grid;place-items:center;width:44px;height:44px;border-radius:10px;background:#009ee3;padding:6px}
.mpc .mp-logo-badge img{width:100%;height:100%;object-fit:contain}
.mpb{background:#009ee3;border-color:#009ee3;color:#fff;font-weight:800}.mpb:hover{background:#27b2f0;border-color:#27b2f0}`;
document.head.appendChild(css);

let F4="Todos",Q4="";
const KEYS=[
  "layout","skin","nav","prod","test","steps",
  "font","radius","spacing","cardStyle","upper",
  "headScale","ls","grad","btnStyle","grain",
  "titleGrad","fx","animate","mo","colors",
  "width","heroAlign","heroH","overlay",
  "mpCheckout","mpCur","mp","backUrl",
  "showPayFooter","showSecureFooter"
];
const SEG4=(l,k,v,o)=>`<div class="f"><span>${l}</span><div class="seg">${Object.entries(o).map(([a,b])=>`<button data-set="${k}|${a}" class="${a===v?"on":""}">${b}</button>`).join("")}</div></div>`;
function items(){
  const o=[];
  Object.entries(STYLES).forEach(([k,v])=>o.push({t:"style",k,n:v.n,d:v.d,cat:v.cat==="Autor"?"Autor":"Clásicos",p:PRESETS[v.colors]||PRESETS.neon,tag:((LAYOUTS[v.layout]||{}).n||"")+" · "+(SKINS[v.skin]||"")}));
  Object.entries(TEMPLATES).forEach(([k,v])=>o.push({t:"tpl",k,n:v.n,d:"Ejemplo con textos y productos",cat:"Rubros",p:v.colors,tag:(LAYOUTS[v.layout]||{}).n||""}));
  return o;
}
function grid4(){
  const q=Q4.trim().toLowerCase(),s=S();
  const list=items().filter(x=>(F4==="Todos"||F4===x.cat)&&F4!=="Paletas"&&(!q||(x.n+" "+x.d+" "+x.tag+" "+x.cat).toLowerCase().includes(q)));
  const pals=Object.entries(PRESETS).filter(([k,p])=>(F4==="Todos"||F4==="Paletas")&&(!q||(k+" "+p.cat).toLowerCase().includes(q)));
  let h=list.length?`<div class="sg">${list.map(x=>`<button class="sc" ${x.t==="style"?`data-style="${x.k}"`:`data-tpl="${x.k}"`} style="--b:${x.p.bg};--t:${x.p.tx};--a:${x.p.ac};--a2:${x.p.ac2||x.p.ac}"><i><u></u><u></u></i><b>${x.n}</b><small>${x.d}</small><em>${x.cat} · ${x.tag}</em></button>`).join("")}</div>`:"";
  if(pals.length)h+=`<div class="h" style="margin-top:14px">Solo colores <span class="cnt">${pals.length}</span></div><div class="hs">${pals.map(([k,p])=>`<div class="swatch ${s.colors.bg===p.bg&&s.colors.ac===p.ac?"active":""}" data-preset="${k}" title="${k} · ${p.cat}"><div class="cc"><i style="background:${p.bg}"></i><i style="background:${p.ac}"></i></div><small>${k}</small></div>`).join("")}</div>`;
  return h||`<p class="small">Sin resultados.</p>`;
}
function draw4(){
  const s=S();if(!s)return;const FN=Object.fromEntries(Object.entries(FONTS).map(([k,v])=>[k,v.n.split(" (")[0]]));
  const sc=$("panel").scrollTop;
  $("panel").innerHTML=`<div class="q4"><input id="sq4" placeholder="Buscar estilo, rubro, skin o color…" value="${esc(Q4)}"></div>
<div class="seg">${["Todos","Autor","Clásicos","Rubros","Paletas"].map(c=>`<button data-f4="${c}" class="${c===F4?"on":""}">${c}</button>`).join("")}</div>
<section class="ac open"><div class="ach" style="cursor:default"><span>Ajuste rápido</span><em>en vivo</em></div><div class="acb">
${SEL("Fuente","font",s.font,FN)}${RNG("Tamaño de títulos","headScale",s.headScale,70,140,5,"%")}
${SEG4("Bordes","radius",s.radius,{recto:"Rectos",suave:"Suaves",redondo:"Redondos"})}
${SEG4("Aire","spacing",s.spacing,{compacto:"Compacto",normal:"Normal",amplio:"Amplio"})}
${SEG4("Movimiento","mo",s.mo||"soft",{off:"Sin",soft:"Suave",epic:"Épico"})}
<div class="seg"><button data-act="shuffle">🎲 Sorprendeme</button><button data-act="copy">Copiar estilo</button><button data-act="paste">Pegar estilo</button></div>
<p class="small">Todo lo demás (colores, tarjetas, efectos, skins) está en <b>Ajustes</b>.</p></div></section>
<div id="g4">${grid4()}</div>`;
  $("panel").scrollTop=sc;
}
function refresh4(){const g=$("g4");if(g)g.innerHTML=grid4();}

const MP={st:"?",id:""};
function MPSuccessScreen(){
  var el=document.createElement("div");
  el.id="mpSuccessScreen";
  el.style.cssText="position:fixed;inset:0;z-index:10001;display:grid;place-items:center;background:radial-gradient(ellipse at 50% 0%,#0f1a1e,#04060a 70%);animation:mpFade .35s ease";
  el.innerHTML=`
    <style>
      @keyframes mpFade{from{opacity:0}to{opacity:1}}
      @keyframes mpPop{0%{transform:scale(.8);opacity:0}70%{transform:scale(1.03)}100%{transform:scale(1);opacity:1}}
      #mpSuccessScreen .card{background:linear-gradient(180deg,#0d1a1e,#0a1214);border:1px solid var(--ac);border-radius:20px;padding:38px 34px;max-width:440px;text-align:center;box-shadow:0 30px 90px rgba(0,0,0,.7);animation:mpPop .45s cubic-bezier(.2,.8,.2,1)}
      #mpSuccessScreen img{height:76px;width:auto;margin:0 auto 18px;display:block;filter:drop-shadow(0 0 24px rgba(0,229,160,.35))}
      #mpSuccessScreen .check{font-size:52px;line-height:1;margin-bottom:10px;filter:drop-shadow(0 0 18px var(--ac))}
      #mpSuccessScreen h2{font-size:22px;margin-bottom:10px;color:var(--tx);font-weight:800}
      #mpSuccessScreen p{font-size:13.5px;color:var(--tx2);line-height:1.5;margin-bottom:22px}
      #mpSuccessScreen button{width:100%}
    </style>
    <div class="card">
      <img src="${MP_LOGO_URL}" alt="Mercado Pago">
      <div class="check">✅</div>
      <h2>Mercado Pago conectado</h2>
      <p>Ya podés cobrar en tu sitio. Los pagos caen directo en tu cuenta.</p>
      <button class="b pri" onclick="this.closest('#mpSuccessScreen').remove()">Listo</button>
    </div>`;
  document.body.appendChild(el);
  setTimeout(function(){
    if(el.parentNode)el.remove();
  },9000);
}
async function mpRefresh(){
  if(!cloudReady||!supabaseClient)return;
  const {data}=await supabaseClient.from("wb_stores").select("mp_user_id").eq("id",cloudStoreId).maybeSingle();
  MP.st=(data&&data.mp_user_id)?"on":"off";
  MP.id=(data&&data.mp_user_id)||"";
  if(tab==="pagos")renderPanel();
}
async function mpConnect(){
  if(!cloudReady || !cloudStoreId){
    UIToast("Iniciá sesión y seleccioná tu tienda.","err");
    return;
  }

  if(typeof conectarMercadoPago==="function"){
    return conectarMercadoPago(cloudStoreId);
  }

  UIToast("No se encontró la función de conexión Mercado Pago.","err");
}
async function mpDisconnect(){
  const ok=await UIConfirm({
    title:"Desconectar Mercado Pago",
    message:"¿Desconectar Mercado Pago de este sitio? Los cobros dejarán de funcionar hasta que lo vuelvas a conectar.",
    confirmText:"Desconectar",
    danger:true
  });
  if(!ok)return;
  const {error}=await supabaseClient.rpc("wb_mp_disconnect",{p_store:cloudStoreId});
  if(error){UIToast(error.message,"err",6000);return;}
  MP.st="off";MP.id="";renderPanel();
  UIToast("Mercado Pago desconectado","ok");
}
function drawPay(){
  const s=S();if(!s)return;const on=MP.st==="on";
const mpLogo = `<img src="${MP_LOGO_URL}" alt="Mercado Pago" style="height:34px;width:auto;display:block">`;
$("panel").innerHTML=`<section class="ac open"><div class="ach" style="cursor:default"><span>Mercado Pago</span><em>${on?"conectado":MP.st==="off"?"sin conectar":"…"}</em></div><div class="acb">
<div class="mpc ${on?"on":""}">${on?`<span class="mp-logo-badge">${mpLogo}</span>`:`<span class="dot"></span>`}<div style="flex:1"><b>${on?"Cuenta conectada":"Cuenta no conectada"}</b><div class="small">${on?"ID de vendedor: "+esc(MP.id):"Autorizá a WebHub a cobrar por vos (OAuth). No compartís tu contraseña ni tus claves."}</div></div></div>
${on?`<button class="b dng" data-act="mpoff">Desconectar</button>`:`<button class="b mpb" data-act="mpon">Conectar con Mercado Pago</button>`}
</div></section>
<section class="ac open"><div class="ach" style="cursor:default"><span>Cobro en la web</span></div><div class="acb">
${TOG("Botón «Pagar con Mercado Pago» en productos sin link propio","mpCheckout",s.mpCheckout)}
${SEL("Moneda","mpCur",s.mpCur||"ARS",{ARS:"Peso argentino (ARS)",USD:"Dólar (USD)",UYU:"Peso uruguayo",CLP:"Peso chileno",MXN:"Peso mexicano",BRL:"Real"})}
<p class="small">El monto se toma del campo Precio de cada producto (ej. "$18.000" → 18000). Los productos con "Link de pago" siguen usando ese link.</p>
${F("URL de vuelta tras el pago","backUrl",s.backUrl,"url","https://tu-dominio.com/gracias")}
${F("Link manual de Mercado Pago (alternativa)","mp",s.mp,"url","https://mpago.la/...")}</div></section>
<section class="ac open">
  <div class="ach" style="cursor:default">
    <span>Footer y confianza</span>
    <em>Personalizable</em>
  </div>
  <div class="acb">
    ${TOG(
      "Mostrar logos de medios de pago",
      "showPayFooter",
      s.showPayFooter!==false
    )}
    <p class="small">Visa, Mastercard, American Express y otros medios de pago.</p>

    ${TOG(
      "Mostrar sello de compra segura",
      "showSecureFooter",
      s.showSecureFooter===true
    )}
    <p class="small">Activa o desactiva el sello de compra segura de Mercado Pago.</p>
  </div>
</section>`;
}

const _rp=renderPanel;
renderPanel=function(){if(tab==="estilos")return draw4();if(tab==="pagos")return drawPay();return _rp();};

document.addEventListener("input",ev=>{if(ev.target.id==="sq4"){Q4=ev.target.value;refresh4();}});
document.addEventListener("click",async ev=>{
  const t=ev.target.closest("[data-f4],[data-act],[data-tab]");if(!t)return;const s=S();if(!s)return;
  if(t.dataset.tab==="pagos"){mpRefresh();return;}
  if(t.dataset.f4){F4=t.dataset.f4;draw4();return;}
  const a=t.dataset.act;
  if(a==="mpon")return mpConnect();
  if(a==="mpoff")return mpDisconnect();
  if(a==="shuffle"){
    const pk=x=>x[Math.floor(Math.random()*x.length)],sp=STYLES[pk(Object.keys(STYLES))];
    Object.assign(s,sp.apply);["layout","skin","nav","prod","test","steps"].forEach(k=>{if(sp[k])s[k]=sp[k];});
    s.colors={...PRESETS[pk(Object.keys(PRESETS))]};s.font=pk(Object.keys(FONTS));s.mo=sp.mo||"soft";
    if(sp.sec)Object.assign(s.sections,sp.sec);commit(true);return;
  }
  if(a==="copy"){const o={};KEYS.forEach(k=>o[k]=s[k]);const j=JSON.stringify(o);
    try{await navigator.clipboard.writeText(j);UIToast("Estilo copiado","ok");}catch(e){prompt("Copiá este texto:",j);}return;}
  if(a==="paste"){const j=prompt("Pegá el estilo copiado:");if(!j)return;
    try{const o=JSON.parse(j);KEYS.forEach(k=>{if(o[k]!==undefined)s[k]=o[k];});commit(true);UIToast("Estilo aplicado","ok");}catch(e){UIToast("Estilo inválido","err");}}
});

function __mp(c){
  var d=document;
  d.querySelectorAll("[data-mp]").forEach(function(a){
  a.removeAttribute("target");
  if(a.classList.contains("btn")){
    a.innerHTML='<img src="'+MP_LOGO_URL+'" alt="" style="height:18px;width:auto;vertical-align:middle;margin-right:8px">Pagar con Mercado Pago';
    a.style.background=MP_BRAND_COLOR;
    a.style.color="#fff";
    a.style.borderColor=MP_BRAND_COLOR;
    a.style.fontWeight="800";
    a.style.display="inline-flex";
    a.style.alignItems="center";
  }
});
  d.addEventListener("click",function(e){
    var a=e.target.closest("[data-mp]");if(!a)return;
    e.preventDefault();e.stopImmediatePropagation();a.style.opacity=.6;
    fetch(c.fn,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({store_id:c.s,index:+a.dataset.mp})})
    .then(function(r){return r.json();})
    .then(function(j){
  a.style.opacity="";
  if(!j.init_point){alert(j.error||"No se pudo iniciar el pago.");return;}
  if(window.top===window){
    location.href=j.init_point;
  }else{
    window.open(j.init_point,"_blank");
  }
})
    .catch(function(){a.style.opacity="";alert("Error de conexión.");});
  },true);
}
const _b4=buildSite;
buildSite=function(s){
  let h=_b4(s);
  try{
    if(s.mpCheckout&&typeof cloudStoreId!=="undefined"&&cloudStoreId){
      const num=(s.wa||"").replace(/\D/g,"");
      s.productos.forEach((p,i)=>{if(p.link)return;
        const u='href="https://wa.me/'+num+"?text="+encodeURIComponent("Hola! Quiero consultar por: "+p.n)+'"';
        h=h.replace(u,()=>'href="#" data-mp="'+i+'"');});
      h=h.replace("</body>",()=>"<script>("+__mp.toString()+")("+JSON.stringify({fn:MP_CHECKOUT,s:cloudStoreId})+")<\/script></body>");
    }
  }catch(e){console.error(e);}
  return h;
};

const q=new URLSearchParams(location.search),r=q.get("mp");
if(r){
  tab="pagos";history.replaceState(null,"",location.pathname);
  let n=0;const iv=setInterval(()=>{if(cloudReady){clearInterval(iv);renderTabs();mpRefresh();
    if(r==="ok"){MPSuccessScreen();MPToast();}
    else{UIToast("No se pudo conectar Mercado Pago. Probá de nuevo.","err",6000);}
  }else if(++n>60)clearInterval(iv);},500);
}
renderTabs();renderPanel();renderPrev();
}catch(err){console.error(err);alert("V4: "+err.message);}
})();

/* ============================================================
   9) V6 · publicar en GitHub Pages con un click
   ============================================================ */
(function(){
if(typeof buildSite!=="function"||typeof TABS==="undefined"||typeof prepareCloudConfig!=="function"){document.write('<body style="font:16px system-ui;padding:30px"><h3>Este archivo no se abre solo</h3><p>Es un parche: pegalo antes del último &lt;/body&gt; de tu WebHub PRO.</p></body>');return;}
try{
const PUB={msg:"",err:"",busy:false};

const old={...TABS};Object.keys(TABS).forEach(k=>delete TABS[k]);
Object.keys(old).forEach(k=>{if(k==="avanzado")TABS.publicar="Publicar";TABS[k]=old[k];});
if(!TABS.publicar)TABS.publicar="Publicar";
TAB_ICONS.publicar="🚀";
const bp=document.createElement("button");bp.className="b pri";bp.id="bPub";bp.textContent="🚀 Publicar";
$("bExport").className="b";$("bExport").before(bp);

const st=document.createElement("style");
st.textContent=`.pbc{display:flex;align-items:center;gap:12px;border:1px solid var(--ln2);border-radius:14px;padding:14px;background:var(--bg)}
.pbc .dot{width:12px;height:12px;border-radius:50%;background:var(--mut);flex-shrink:0}.pbc.on .dot{background:var(--ac);box-shadow:0 0 12px var(--ac)}
.pbc a{color:var(--ac);font-weight:700}.pbg{padding:15px!important;font-size:16px!important;width:100%}`;
document.head.appendChild(st);

function drawPub(){
  const s=S();if(!s)return;const p=s.pub;
  $("panel").innerHTML=`<section class="ac open"><div class="ach" style="cursor:default"><span>Tu sitio en internet</span><em>${p?"publicado":"sin publicar"}</em></div><div class="acb">
<div class="pbc ${p?"on":""}"><span class="dot"></span><div style="flex:1;min-width:0"><b>${p?"Tu web está online":"Todavía no publicaste"}</b><div class="small" style="overflow-wrap:anywhere">${p?`<a href="${esc(p.url)}" target="_blank" rel="noopener">${esc(p.url)}</a><br>Última vez: ${new Date(p.at).toLocaleString("es-AR")}`:"Con un click queda online, con link propio y HTTPS."}</div></div></div>
<button class="b pri pbg" data-pub="go" ${PUB.busy?"disabled":""}>${PUB.busy?"Publicando…":p?"🚀 Actualizar sitio":"🚀 Publicar sitio"}</button>
${PUB.msg?`<p class="small">${esc(PUB.msg)}</p>`:""}${PUB.err?`<p class="small" style="color:var(--dng)">${esc(PUB.err)}</p>`:""}
${p?`<div class="seg"><button data-pub="copy">Copiar link</button><button data-pub="open">Abrir</button><button data-pub="off" style="color:var(--dng)">Despublicar</button></div>`:""}
<p class="small">Los cambios tardan 1 a 2 minutos en verse online. Las fotos se suben a la nube y el HTML queda liviano.</p></div></section>`;
}
const _rp6=renderPanel;
renderPanel=function(){if(tab==="publicar")return drawPub();return _rp6();};

async function errOf(error){let m=error.message||"Error";try{const j=await error.context.json();if(j&&j.error)m=j.error;}catch(e){}return m;}
function step(m){PUB.msg=m;if(tab==="publicar")drawPub();}

async function publish(){
  if(PUB.busy)return;
  if(typeof cloudReady==="undefined"||!cloudReady){UIToast("Iniciá sesión primero para publicar.","err");return;}
  const s=S();PUB.busy=true;PUB.err="";
  try{
    step("Subiendo imágenes…");
    const cfg=await prepareCloudConfig(JSON.parse(JSON.stringify(s)));

if(!cfg.backUrl && s.pub?.url){
  cfg.backUrl=s.pub.url;
}

step("Generando la página…");
let html=buildSite(normalize(cfg));
html=html.split("${SUPABASE_URL}").join(SUPABASE_URL);
    if(html.length>4.5e6)throw new Error("La página pesa "+(html.length/1e6).toFixed(1)+" MB. Reducí fotos de la galería o del producto.");
    step("Publicando en GitHub…");
    const {data,error}=await supabaseClient.functions.invoke("publish-site",{
  body:{
    store_id:cloudStoreId,
    html,
    store_name:String(s.name || "").trim()
  }
});
    if(error)throw new Error(await errOf(error));
    if(!data||!data.url)throw new Error("Respuesta inesperada del servidor.");
    if(!s.backUrl){
  s.backUrl=data.url;
}
s.pub={url:data.url,at:new Date().toISOString()};commit(false);
    PUB.msg="¡Listo! En 1 o 2 minutos ya se ve online.";
    UIToast("¡Sitio publicado! En 1-2 min ya se ve online.","ok",6000);
  }catch(e){PUB.err=e.message||String(e);PUB.msg="";console.error("publish:",e);UIToast("Error al publicar: "+(e.message||e),"err",7000);}
  PUB.busy=false;if(tab==="publicar")drawPub();
}
async function unpublish(){
  const ok=await UIConfirm({
    title:"Despublicar sitio",
    message:"¿Sacar la web de internet? Podés volver a publicarla cuando quieras.",
    confirmText:"Despublicar",
    danger:true
  });

  if(!ok)return;

  PUB.busy=true;
  PUB.err="";
  PUB.msg="";
  step("Despublicando…");

  try{
    const {error}=await supabaseClient.functions.invoke(
      "publish-site",
      {
        body:{
          store_id:cloudStoreId,
          action:"unpublish"
        }
      }
    );

    if(error)throw new Error(await errOf(error));

    const s=S();
    s.pub=null;
    commit(false);

    PUB.msg="La web ya no está online.";
    UIToast("Sitio despublicado","ok");

  }catch(e){
    PUB.err=e.message||String(e);
    PUB.msg="";
    UIToast("No se pudo despublicar: "+PUB.err,"err",7000);

  }finally{
    PUB.busy=false;
    if(tab==="publicar")drawPub();
  }
}

document.addEventListener("click",async ev=>{
  const t=ev.target.closest("[data-pub],#bPub");if(!t)return;
  const a=t.id==="bPub"?"go":t.dataset.pub,s=S();
  if(t.id==="bPub"){tab="publicar";document.body.classList.remove("show-prev");renderTabs();renderPanel();}
  if(a==="go")return publish();
  if(a==="off")return unpublish();
  if(a==="open"&&s.pub)return void window.open(s.pub.url,"_blank");
  if(a==="copy"&&s.pub){try{await navigator.clipboard.writeText(s.pub.url);UIToast("Link copiado","ok");}catch(e){prompt("Copiá el link:",s.pub.url);}}
});

renderTabs();renderPanel();
}catch(err){console.error(err);alert("V6: "+err.message);}
})();

/* ============================================================
   10) V7 · UI unificada · 4 pasos · fuego azul
   ============================================================ */
(function(){
if(typeof renderPanel!=="function"||typeof TABS==="undefined"||typeof S!=="function"){document.write('<body style="font:16px system-ui;padding:30px"><h3>Este archivo no se abre solo</h3><p>Es un parche: pegalo antes del último &lt;/body&gt; de tu WebHub PRO.</p></body>');return;}
try{
const lk=document.createElement("link");lk.rel="stylesheet";lk.href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,700;12..96,800&display=swap";document.head.appendChild(lk);

const FIRE="linear-gradient(135deg,#1747ff 0%,#2f8cff 55%,#5ee7ff 100%)";
const FLAME=`<svg class="flm" viewBox="0 0 24 28" aria-hidden="true"><defs><linearGradient id="fg" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#1747ff"/><stop offset=".6" stop-color="#2f8cff"/><stop offset="1" stop-color="#8cf3ff"/></linearGradient></defs><path d="M12 1c.8 5 7.5 8 7.5 15.2A7.5 7.5 0 0 1 12 27a7.5 7.5 0 0 1-7.500-10.800C5.700 13 8 12 9 8.500c1.200 1.200 2 2.600 2 4.500C12.600 10.500 13 5.500 12 1z" fill="url(#fg)"/><path d="M12 14c.4 2.500 3 3.600 3 6.600a3 3 0 0 1-6 0c0-1.600 1.200-2.200 1.800-3.600.5.600 1 1.200 1 2.200.3-1.200.4-3.200.2-5.200z" fill="#eaffff" opacity=".85"/></svg>`;

const st=document.createElement("style");
st.textContent=`
:root{--bg:#05070d;--bg2:#080b14;--bg3:#0d121e;--panel:#070a12;--ln:#141b2b;--ln2:#1e283d;--tx:#eef3ff;--tx2:#9aa9c4;--mut:#5f6e8a;--ac:#3d8bff;--ac-ink:#fff;--ac-soft:#0c1c3d;--fire:${FIRE};--r:12px;--r-lg:16px}
body{font-family:"Bricolage Grotesque",system-ui,sans-serif!important;font-size:15px!important;letter-spacing:-.005em;background:var(--bg)}
.top{padding:10px 16px!important;gap:10px!important;background:var(--bg)!important;border-bottom:0!important;position:relative}
.top::after{content:"";position:absolute;left:0;right:0;bottom:0;height:1px;background:linear-gradient(90deg,transparent,#2f8cff 30%,#5ee7ff 50%,#2f8cff 70%,transparent);opacity:.55}
.logo{font-size:19px!important;font-weight:800;letter-spacing:-.02em;color:var(--tx)!important;gap:8px!important}
.logo small{display:none}.flm{width:22px;height:26px;filter:drop-shadow(0 0 8px #2f8cff);animation:flick 3.2s ease-in-out infinite;transform-origin:50% 100%}
@keyframes flick{0%,100%{transform:scaleY(1) scaleX(1)}45%{transform:scaleY(1.07) scaleX(.95)}70%{transform:scaleY(.96) scaleX(1.03)}}
.top select{background:var(--bg3)!important;border:1px solid var(--ln2)!important;border-radius:99px!important;padding:8px 14px!important;font-weight:700}
.b{border-radius:var(--r)!important;background:var(--bg3);border-color:var(--ln2)}
.b.pri,#bPub{background:var(--fire)!important;border:0!important;color:#fff!important;font-weight:800!important;box-shadow:0 6px 24px -6px #2f8cff,inset 0 1px 0 rgba(255,255,255,.3)}
.b.pri:hover,#bPub:hover{filter:brightness(1.12)}
#bPub{padding:10px 20px!important;border-radius:99px!important}
.status{border-radius:99px}.status.ok{color:#7fd0ff!important;border-color:#17335f!important}
#mnuWrap{position:relative}#mnu{position:absolute;right:0;top:calc(100% + 8px);width:230px;background:var(--bg2);border:1px solid var(--ln2);border-radius:16px;padding:6px;display:none;flex-direction:column;z-index:60;box-shadow:0 24px 60px rgba(0,0,0,.7)}
#mnu.show{display:flex}#mnu .b{border:0!important;background:transparent!important;text-align:left;padding:10px 12px!important;border-radius:10px!important;font-weight:600;width:100%;display:block}
#mnu .b:hover{background:var(--ac-soft)!important}#mnu hr{border:0;border-top:1px solid var(--ln);margin:4px 6px}
@media(min-width:901px){.main{grid-template-columns:520px 1fr!important}}
.pane-edit{flex-direction:row!important;background:var(--panel)!important;border-right:1px solid var(--ln)!important}
.tabs{width:92px!important;flex-direction:column!important;padding:14px 8px!important;gap:6px!important;border-right:1px solid var(--ln)!important;background:var(--bg)!important}
.tabs button{border-radius:16px!important;padding:14px 4px!important;font-size:13px!important;font-weight:700!important;position:relative;color:var(--mut)!important}
.tabs button i{font-size:22px!important;filter:grayscale(1) brightness(1.6);transition:.2s}
.tabs button.on{background:var(--ac-soft)!important;color:#fff!important}
.tabs button.on i{filter:none}
.tabs button.on::before{content:"";position:absolute;left:-8px;top:18%;bottom:18%;width:4px;border-radius:0 4px 4px 0;background:var(--fire);box-shadow:0 0 14px #2f8cff}
#panel{padding:18px!important;gap:12px!important}
.grp{border:1px solid var(--ln);border-radius:var(--r-lg);background:var(--bg2);overflow:hidden;flex-shrink:0}
.grp>summary{list-style:none;cursor:pointer;display:flex;align-items:center;gap:10px;padding:16px 18px;font-weight:800;font-size:17px;letter-spacing:-.02em}
.grp>summary::-webkit-details-marker{display:none}
.grp>summary small{margin-left:auto;font-weight:500;font-size:13px;color:var(--mut)}
.grp>summary::after{content:"";width:8px;height:8px;border-right:2px solid var(--mut);border-bottom:2px solid var(--mut);transform:rotate(-45deg);transition:.2s;margin-left:6px}
.grp[open]>summary::after{transform:rotate(45deg);border-color:#5ee7ff}
.grp[open]{border-color:var(--ln2)}
.grp>.gb{padding:0 14px 16px;display:flex;flex-direction:column;gap:10px}
.gb .ac{background:var(--bg)!important;border-color:var(--ln)!important}
.gb .q4{top:-4px!important;background:var(--bg2)!important}
.gb .h{font-size:12px!important;letter-spacing:0!important;text-transform:none!important;color:#7fd0ff!important}
.gb .acb{padding:2px 12px 14px}
.sc,.mc{border-radius:16px!important}
.sc:hover{box-shadow:0 14px 34px -10px var(--a)!important}
.seg button.on,.ptab.on{background:var(--fire)!important;border-color:transparent!important;color:#fff!important}
.f input:focus,.f textarea:focus,.f select:focus{border-color:#3d8bff!important;box-shadow:0 0 0 3px #3d8bff33!important}
input[type=range],.tog input{accent-color:#3d8bff!important}
.f .v{color:#7fd0ff!important}
.lz{border:1px solid var(--ln2);border-radius:var(--r-lg);padding:18px;background:radial-gradient(120% 140% at 0% 0%,#0d1f4d,var(--bg2) 60%)}
.lz h3{font-size:20px;letter-spacing:-.02em;margin-bottom:4px}.lz p{color:var(--tx2);font-size:14px;margin-bottom:14px}
.lzb{height:8px;border-radius:9px;background:var(--bg);overflow:hidden;margin-bottom:14px}.lzb i{display:block;height:100%;background:var(--fire);box-shadow:0 0 16px #2f8cff;transition:width .5s cubic-bezier(.2,.8,.2,1)}
.lzi{display:flex;align-items:center;gap:10px;width:100%;text-align:left;background:transparent;border:0;border-top:1px solid var(--ln);padding:12px 2px;color:var(--tx);cursor:pointer;font-size:15px}
.lzi u{width:20px;height:20px;border-radius:50%;border:2px solid var(--ln2);display:grid;place-items:center;font-size:11px;text-decoration:none;flex-shrink:0;color:#fff}
.lzi.ok u{background:var(--fire);border-color:transparent}.lzi.ok{color:var(--mut)}.lzi em{margin-left:auto;font-style:normal;font-size:12px;color:#7fd0ff}
.pane-prev{background:radial-gradient(70% 50% at 50% 105%,#0d2a6b55,transparent 70%),radial-gradient(#141c2e 1px,transparent 1px) 0 0/22px 22px,#04060b!important}
.pbar{background:transparent!important;border:0!important;padding:14px 16px 0!important;justify-content:center}.pbar .sp{display:none}
.devgroup{border-radius:99px!important;padding:3px!important}.devgroup .b{border-radius:99px!important}.devgroup .b.on{background:var(--fire)!important;color:#fff!important}
#frame{border:0!important;border-radius:22px!important;box-shadow:0 0 0 1px #1e283d,0 30px 80px -20px #000,0 0 90px -30px #2f8cff!important}
.pwrap.full #frame{border-radius:0!important}
#authGate{background:radial-gradient(80% 60% at 50% 110%,#123a9a88,transparent 65%),#04060b!important}
.authCard{border-radius:26px!important;border-color:var(--ln2)!important}.authCard h2{background:var(--fire);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;font-size:30px!important;letter-spacing:-.03em!important}
.toast{border-left-color:#3d8bff}.top .vsep{display:none}
@media(max-width:900px){
.pane-edit{flex-direction:column-reverse!important}
.tabs{width:100%!important;flex-direction:row!important;border-right:0!important;border-top:1px solid var(--ln);padding:6px!important;justify-content:space-around}
.tabs button{flex:1;padding:8px 2px!important;font-size:11px!important}.tabs button i{font-size:19px!important}.tabs button.on::before{left:25%;right:25%;top:-6px;bottom:auto;width:auto;height:3px;border-radius:0 0 4px 4px}
#panel{padding:12px!important}.top select{max-width:120px}.status{display:none}}
@media(prefers-reduced-motion:reduce){.flm{animation:none}}`;
document.head.appendChild(st);

const mnu=document.getElementById("mnu");
[["bDup","Duplicar proyecto"],["bDel","Borrar proyecto"],"-",["bExport","Descargar web (.html)"],["bTab","Abrir en pestaña nueva"],"-",["bJson","Guardar proyecto (.json)"],["bOpen","Abrir proyecto (.json)"],["bBackup","Backup de todo"]].forEach(x=>{
  if(x==="-"){mnu.appendChild(document.createElement("hr"));return;}
  const b=document.getElementById(x[0]);if(!b)return;b.textContent=x[1];b.classList.remove("pri","ghost");mnu.appendChild(b);});
document.getElementById("bNew").textContent="+";document.getElementById("bNew").title="Nuevo proyecto";
document.getElementById("bMore").onclick=e=>{e.stopPropagation();mnu.classList.toggle("show");};
document.addEventListener("click",e=>{if(!e.target.closest("#mnuWrap")||e.target.closest("#mnu .b"))mnu.classList.remove("show");});

const GR={
 look:{t:"Diseño",ic:"🎨",g:[["estilos","Estilos y plantillas","",1],["diseno","Ajustes finos","",0]]},
 content:{t:"Contenido",ic:"✏️",g:[["marca","Marca e imágenes","",1],["textos","Textos","",0],["secciones","Secciones y orden","",0],["extras","Galería, opiniones y preguntas","",0]]},
 store:{t:"Tienda",ic:"🛍️",g:[["productos","Productos","",1],["pagos","Cobros con Mercado Pago","",0],["contacto","Contacto y redes","",0]]},
 launch:{t:"Lanzar",ic:"🚀",g:[["publicar","Publicar en internet","",1],["avanzado","Avanzado (SEO, código, anuncio)","",0]]}
};
Object.keys(TABS).forEach(k=>delete TABS[k]);
Object.keys(GR).forEach(k=>{TABS[k]=GR[k].t;TAB_ICONS[k]=GR[k].ic;});
tab="look";
const OPEN={};

const _old=renderPanel;
function grab(k){tab=k;_old();return $("panel").innerHTML;}
function checks(s){return[
 ["Logo o foto de portada",!!(s.logo||s.hero),"content"],
 ["WhatsApp para recibir consultas",!!s.wa,"store"],
 ["Productos con foto y precio",s.productos.length>0&&s.productos.every(p=>p.img&&p.p),"store"],
 ["Cobros activados",!!(s.mpCheckout||s.mp),"store"]];}
let poked=false;
function poke(){ /* pide a V4 el estado de Mercado Pago sin duplicar su lógica */
 if(poked||typeof cloudReady==="undefined"||!cloudReady)return;poked=true;
 const b=document.createElement("button");b.dataset.tab="pagos";b.hidden=true;document.body.appendChild(b);b.click();b.remove();
 tab="store";renderTabs();setTimeout(renderPanel,1200);}
renderPanel=function(){
 const s=S();if(!s)return;
 if(!GR[tab])tab=tab==="pagos"?"store":"look";
 const cur=tab,sc=$("panel").scrollTop;let html="";
 if(cur==="launch"){const c=checks(s),n=c.filter(x=>x[1]).length;
  html+=`<div class="lz"><h3>${n===c.length?"Todo listo para lanzar":"Falta poco para lanzar"}</h3><p>${n} de ${c.length} pasos completos. Podés publicar igual: lo que falta se puede sumar después.</p><div class="lzb"><i style="width:${n/c.length*100}%"></i></div>${c.map(x=>`<button class="lzi ${x[1]?"ok":""}" data-go="${x[2]}"><u>${x[1]?"✓":""}</u>${x[0]}${x[1]?"":"<em>Completar</em>"}</button>`).join("")}</div>`;}
 GR[cur].g.forEach(([k,t,sub,def])=>{
  let inner=grab(k);
  if(k==="estilos"){const d=document.createElement("div");d.innerHTML=inner;const q=d.querySelector(".ac");if(q)q.remove();inner=`<div class="seg"><button data-act="shuffle">🎲 Sorprendeme</button></div>`+d.innerHTML;}
  const op=OPEN[cur+k]===undefined?!!def:OPEN[cur+k];
  html+=`<details class="grp" data-g="${cur+k}" ${op?"open":""}><summary>${t}<small>${sub}</small></summary><div class="gb">${inner}</div></details>`;});
 tab=cur;$("panel").innerHTML=html;$("panel").scrollTop=sc;
 if(cur==="store")poke();
};
document.addEventListener("toggle",e=>{const d=e.target;if(d.dataset&&d.dataset.g)OPEN[d.dataset.g]=d.open;},true);
document.addEventListener("click",e=>{const t=e.target.closest("[data-go]");if(!t)return;tab=t.dataset.go;renderTabs();renderPanel();});
renderTabs();renderPanel();renderProj();
}catch(err){console.error(err);alert("V7: "+err.message);}
})();


/* =========================================================================
   AUTH REVAMP · slug check + email split + confirm pw + eye + forgot
   Pega al final de script.js
   ========================================================================= */
(function(){
if(typeof authAction === "undefined"){ console.error("Auth revamp: base no lista"); return; }

let authMode = "login";
let authBusy = false;
const slugCache = {};

const EYE_ON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>';
const EYE_OFF = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>';

function byId(id){ return document.getElementById(id); }
function composeEmail(){ return (byId("authEmail")?.value || "").trim().toLowerCase(); }

function serverSlug(t){
  return (t || "").toLowerCase()
    .normalize("NFD").replace(/[\u0300-\u036f]/g,"")
    .replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")
    .slice(0,42).replace(/-+$/g,"") || "";
}

/* --- Modo + Live Password Match --- */
function setAuthMode(mode){
  authMode = mode;

  byId("bLogin")?.classList.toggle("on", mode === "login");
  byId("bSignup")?.classList.toggle("on", mode === "signup");

  document.querySelectorAll("#authGate .signup-only").forEach(el=>{
    el.style.display = mode === "signup" ? "" : "none";
  });

  const sub = byId("bSubmit");
  if(sub){
    sub.textContent = mode === "signup" ? "Crear cuenta" : "Iniciar sesión";
    sub.disabled = false;
  }

  const fp = byId("bForgot");
  if(fp) fp.style.display = mode === "login" ? "" : "none";

  if(mode === "login"){
    const st = byId("slugStatus");
    if(st){
      st.textContent = "";
      st.className = "slug-status";
    }
  }

  const pw1 = byId("authPassword");
  const pw2 = byId("authPassword2");
  const match = byId("pwMatchStatus");

  if(pw1 && pw2 && match){
    const updateMatch = ()=>{
      const first = pw1.value;
      const second = pw2.value;

      if(mode !== "signup" || !second){
        match.style.display = "none";
        match.textContent = "";
        return;
      }

      match.style.display = "block";

      if(first === second){
        match.textContent = "✓ Las contraseñas coinciden";
        match.style.color = "#16c784";
      }else{
        match.textContent = "✕ Las contraseñas no coinciden";
        match.style.color = "#ff5252";
      }
    };

    pw1.oninput = updateMatch;
    pw2.oninput = updateMatch;
    updateMatch();
  }

  setTimeout(()=>{
    if(mode === "signup") byId("storeName")?.focus();
    else byId("authEmail")?.focus(); // 🔥 Ahora apunta al campo completo
  }, 50);
}

/* --- Disponibilidad del slug --- */
async function checkSlugAvailability(slug){
  if(!slug || slug.length < 2) return "idle";
  if(slug in slugCache) return slugCache[slug];
  if(typeof supabaseClient === "undefined" || !supabaseClient) return "idle";
  try{
    const { data, error } = await supabaseClient.rpc("wb_check_slug", { p_slug: slug });
if(error){ slugCache[slug] = "unknown"; return "unknown"; }
const r = data ? "available" : "taken";
    slugCache[slug] = r;
    return r;
  }catch(e){
    slugCache[slug] = "unknown";
    return "unknown";
  }
}

let slugTimer = null;
function scheduleSlugCheck(){ clearTimeout(slugTimer); slugTimer = setTimeout(updateSlugStatus, 420); }

async function updateSlugStatus(){
  const status = byId("slugStatus");
  const submitBtn = byId("bSubmit");
  const row = document.querySelector("#authGate .slug-row");
  const raw = byId("storeName")?.value.trim() || "";
  if(!status) return;

  if(row){ row.classList.remove("available","taken"); }

  if(!raw || raw.length < 2){
    status.textContent = "";
    status.className = "slug-status";
    if(submitBtn) submitBtn.disabled = false;
    return;
  }
  const slug = serverSlug(raw);
  if(!slug){
    status.textContent = "Usá solo letras, números y guiones";
    status.className = "slug-status err";
    if(row) row.classList.add("taken");
    if(submitBtn) submitBtn.disabled = true;
    return;
  }
  status.textContent = "Verificando…";
  status.className = "slug-status checking";
  const r = await checkSlugAvailability(slug);
  if(serverSlug(byId("storeName")?.value.trim() || "") !== slug) return;

  if(r === "taken"){
    status.textContent = `"${slug}.tiendaonline.site" ya está en uso`;
    status.className = "slug-status err";
    if(row) row.classList.add("taken");
    if(submitBtn) submitBtn.disabled = true;
  } else if(r === "available"){
    status.textContent = `${slug}.tiendaonline.site está libre ✓`;
    status.className = "slug-status ok";
    if(row) row.classList.add("available");
    if(submitBtn) submitBtn.disabled = false;
  } else {
    status.textContent = "";
    status.className = "slug-status";
    if(submitBtn) submitBtn.disabled = false;
  }
}

/* --- Eye toggles --- */
function bindEye(btnId, inputId){
  const btn = byId(btnId), inp = byId(inputId);
  if(!btn || !inp) return;
  btn.innerHTML = EYE_ON;
  btn.onclick = ()=>{
    const show = inp.type === "password";
    inp.type = show ? "text" : "password";
    btn.innerHTML = show ? EYE_OFF : EYE_ON;
    btn.setAttribute("aria-label", show ? "Ocultar contraseña" : "Mostrar contraseña");
  };
}

/* --- Recuperar contraseña --- */
async function forgotPassword(){
  const email = composeEmail();
  if(!email){ setAuthMessage("Ingresá tu email primero.", true); return; }
  if(!supabaseClient){ setAuthMessage("Esperando conexión con el servidor…", true); return; }
  try{
    const { error } = await supabaseClient.auth.resetPasswordForEmail(email, {
      redirectTo: window.location.origin + window.location.pathname
    });
    if(error) throw error;
    setAuthMessage("Te enviamos un link a " + email + ". Revisá tu bandeja (y spam).");
  }catch(e){
    setAuthMessage("No se pudo enviar el email: " + (e.message || e), true);
  }
}

/* --- Override authAction --- */
authAction = async function(){
  if(authBusy) return;
  const email = composeEmail();
  const password = byId("authPassword")?.value || "";

  if(!email){ setAuthMessage("Completá tu email.", true); byId("authEmail")?.focus(); return; }
  if(password.length < 6){ setAuthMessage("La contraseña debe tener al menos 6 caracteres.", true); byId("authPassword")?.focus(); return; }

  let pendingStoreName = "";

   if(authMode === "signup"){
    const raw = byId("storeName")?.value.trim() || "";
    if(raw.length < 2){ setAuthMessage("Poné un nombre para tu tienda (mínimo 2 letras).", true); byId("storeName")?.focus(); return; }
    const slug = serverSlug(raw);
    if(!slug){ setAuthMessage("Ese nombre no es válido. Usá letras y números.", true); return; }

    // 🔥 ACÁ VALIDA LA CONTRASEÑA ANTES DE CUALQUIER OTRA COSA
    const password2 = byId("authPassword2")?.value || "";
    if(password !== password2){ 
      setAuthMessage("Las contraseñas no coinciden. Revisalas.", true); 
      byId("authPassword2")?.focus(); 
      return; 
    }

    // Si pasan las contraseñas, chequea el slug
    const avail = await checkSlugAvailability(slug);
    if(avail === "taken"){ setAuthMessage(`El nombre "${slug}.tiendaonline.site" ya está en uso. Probá otro.`, true); return; }

    // Chequea el email
    authBusy = true;
    setAuthMessage("Verificando email...");
    try {
      const { data: exists, error: rpcError } = await supabaseClient.rpc('check_email_exists', { p_email: email });
      if (!rpcError && exists === true) {
        setAuthMessage("Ese email ya tiene una cuenta. Iniciá sesión o recuperá tu contraseña.", true);
        setTimeout(()=>setAuthMode("login"), 2000);
        authBusy = false;
        return;
      }
      authBusy = false;
    } catch (e) {
      authBusy = false;
    }

    pendingStoreName = raw;
  }

  authBusy = true;
  setAuthMessage(authMode === "signup" ? "Creando tu cuenta…" : "Iniciando sesión…");

  try{
    if(pendingStoreName){
      try{ const cur = S(); if(cur) cur.name = pendingStoreName; }catch(e){}
      try{ sessionStorage.setItem("__pending_store_name", pendingStoreName); }catch(e){}
    }

    const result = authMode === "signup"
      ? await supabaseClient.auth.signUp({ 
          email, 
          password, 
          options: { emailRedirectTo: window.location.origin + window.location.pathname }
        })
      : await supabaseClient.auth.signInWithPassword({ email, password });

    if(result.error){ 
      const msg = result.error.message || "";
      if(/already registered|already exists|user already|duplicate/i.test(msg)){
        setAuthMessage("Ese email ya tiene una cuenta. Iniciá sesión o recuperá tu contraseña.", true);
        if(authMode === "signup") setTimeout(()=>setAuthMode("login"), 1500);
      } else {
        setAuthMessage(msg, true);
      }
      return; 
    }

    // 🔥 Plan B: Supabase enmascara los emails duplicados devolviendo identities vacío []
    if(authMode === "signup"){
      const user = result.data?.user;
      const session = result.data?.session;
      const identities = user?.identities;
      
      if(!session && identities && Array.isArray(identities) && identities.length === 0){
        setAuthMessage("Ese email ya tiene una cuenta. Iniciá sesión o recuperá tu contraseña.", true);
        setTimeout(()=>setAuthMode("login"), 1500);
        authBusy = false;
        return;
      }
    }

    if(authMode === "signup" && !result.data.session){
      setAuthMessage("¡Cuenta creada! Revisá tu email para confirmar, después iniciá sesión.");
      return;
    }
    
    if(result.data.session) await finishCloudLogin(result.data.session);
  }catch(e){
    setAuthMessage("Error: " + (e.message || e), true);
  }finally{
    authBusy = false;
  }
};

/* --- Monkey-patch loadOrCreateCloudStore para usar el nombre pendiente --- */
if(typeof loadOrCreateCloudStore === "function"){
  const _origLoad = loadOrCreateCloudStore;
  loadOrCreateCloudStore = async function(user){
    try{
      const pending = sessionStorage.getItem("__pending_store_name");
      if(pending){
        const cur = S(); if(cur) cur.name = pending;
        sessionStorage.removeItem("__pending_store_name");
      }
    }catch(e){}
    return _origLoad(user);
  };
}

/* --- Bind UI --- */
function bindAuthUI(){
  const bLogin = byId("bLogin");
  const bSignup = byId("bSignup");
  const bSubmit = byId("bSubmit");
  const bForgot = byId("bForgot");
  const storeName = byId("storeName");

  if(bLogin) bLogin.onclick = ()=> setAuthMode("login");
  if(bSignup) bSignup.onclick = ()=> setAuthMode("signup");
  if(bSubmit) bSubmit.onclick = ()=> authAction();
  if(bForgot) bForgot.onclick = ()=> forgotPassword();

  if(storeName){
    storeName.addEventListener("input", scheduleSlugCheck);
    storeName.addEventListener("blur", updateSlugStatus);
  }

  bindEye("togglePw", "authPassword");
  bindEye("togglePw2", "authPassword2");

  const gate = byId("authGate");
  if(gate){
    gate.addEventListener("keydown", (e)=>{
      if(e.key !== "Enter") return;
      const t = e.target;
      if(!t || (t.tagName !== "INPUT" && t.tagName !== "SELECT")) return;
      if(t.id === "storeName") return;
      e.preventDefault();
      authAction();
    });
  }

  setAuthMode("login");
}

if(document.readyState === "loading"){
  document.addEventListener("DOMContentLoaded", bindAuthUI);
} else {
  bindAuthUI();
}

})();

/* ============================================================
   ADMIN DASHBOARD · Solo para evidenceweb3@gmail.com
   ============================================================ */
(function(){
  // 1. Inyectar la pestaña visualmente si es admin
  const _origRenderTabs = renderTabs;
  renderTabs = function() {
    _origRenderTabs(); // Dibuja las pestañas normales (V7)
    
    if (window.IS_GLOBAL_ADMIN) {
      const tabsContainer = document.getElementById('tabs');
      if (tabsContainer && !tabsContainer.querySelector('[data-tab="admin"]')) {
        const btn = document.createElement('button');
        btn.setAttribute('data-tab', 'admin');
        btn.className = (typeof tab !== 'undefined' && tab === 'admin') ? 'on' : '';
        btn.innerHTML = `<i>👑</i>Admin`;
        tabsContainer.appendChild(btn);
      }
    }
  };

  // 2. Interceptar el panel para mostrar las métricas
  const _origRenderPanel = renderPanel;
  renderPanel = async function() {
    if (typeof tab !== 'undefined' && tab === 'admin') {
      const panel = document.getElementById('panel');
      panel.innerHTML = `<div class="lz"><h3>Cargando métricas globales...</h3><p>Consultando base de datos segura...</p></div>`;
      
      try {
        // Llama a la función SQL que creaste
        const { data: stores, error } = await supabaseClient.rpc('admin_get_all_stores');
        if (error) throw error;
        
        const totalStores = stores ? stores.length : 0;
        const published = stores ? stores.filter(s => s.status === 'published').length : 0;
        
        panel.innerHTML = `
          <div class="lz" style="background:linear-gradient(135deg, #1e3a8a, #0f172a);">
            <h3>👑 Panel de Administración Global</h3>
            <p>Bienvenido, Admin. Tenés el control total.</p>
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px; margin-top:15px;">
              <div style="background:rgba(255,255,255,0.1); padding:15px; border-radius:12px;">
                <h4 style="margin:0; font-size:24px;">${totalStores}</h4>
                <span style="font-size:12px; opacity:0.8;">Tiendas Totales</span>
              </div>
              <div style="background:rgba(255,255,255,0.1); padding:15px; border-radius:12px;">
                <h4 style="margin:0; font-size:24px;">${published}</h4>
                <span style="font-size:12px; opacity:0.8;">Publicadas Online</span>
              </div>
            </div>
          </div>

          <div class="h" style="margin-top:20px;">Listado de Clientes</div>
          <div style="display:flex; flex-direction:column; gap:10px; padding-bottom:30px;">
            ${(stores || []).map(s => `
              <div style="background:var(--bg3); padding:15px; border-radius:12px; border:1px solid var(--ln); display:flex; justify-content:space-between; align-items:center;">
                <div>
                  <b style="display:block; font-size:15px; color:var(--tx);">${s.name || 'Sin nombre'}</b>
                  <span style="font-size:12px; color:var(--mut);">${s.slug || 'sin-slug'} • ${new Date(s.created_at).toLocaleDateString()}</span>
                </div>
                <div>
                  <span style="font-size:11px; padding:4px 8px; border-radius:99px; background:${s.status === 'published' ? '#16c78422' : '#ffb02022'}; color:${s.status === 'published' ? '#16c784' : '#ffb020'}; font-weight:800;">
                    ${s.status === 'published' ? 'Online' : 'Borrador'}
                  </span>
                </div>
              </div>
            `).join('')}
          </div>
        `;
      } catch (e) {
        panel.innerHTML = `<div class="lz" style="border-color:#ff5252;"><h3 style="color:#ff5252;">Error de acceso</h3><p>${e.message}</p></div>`;
      }
      return;
    }
    
    // Si no es la pestaña admin, usar el render normal (V7)
    return _origRenderPanel();
  };

  // 3. Forzar redibujo si ya estaba logueado al cargar la página
  if (typeof supabaseClient !== 'undefined' && supabaseClient) {
    supabaseClient.auth.getSession().then(({data}) => {
      if (data?.session?.user) {
        window.IS_GLOBAL_ADMIN = data.session.user.email === 'evidenceweb3@gmail.com';
        if(window.IS_GLOBAL_ADMIN) renderTabs();
      }
    });
  }
})();
