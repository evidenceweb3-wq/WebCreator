/* TiendaOnline · editor-firma.js
   Cargar DESPUÉS de editor-v9.js.
   Agrega "Creado con TiendaOnline" (con logo, fondo negro) al final de cada tienda. */
(function(){
"use strict";
if(typeof buildSite!=="function"){console.error("editor-firma: cargalo despues de editor-v9.js");return;}

/* Toma el logo del header del editor; si no puede, usa un carrito dibujado */
function logo(){
  const el=document.querySelector(".top .logo .cart");
  if(el){
    const tag=el.tagName.toLowerCase();
    if(tag==="img"&&el.src)return '<img src="'+el.src.replace(/&/g,"&amp;").replace(/"/g,"&quot;")+'" alt="">';
    if(tag==="svg"){
      const c=el.cloneNode(true);
      ["class","id","style","width","height"].forEach(a=>c.removeAttribute(a));
      c.setAttribute("aria-hidden","true");
      return c.outerHTML;
    }
  }
  return '<svg viewBox="0 0 24 24" fill="none" stroke="#1ea0ff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2 3h3l2.7 12.4a1 1 0 0 0 1 .8h8.9a1 1 0 0 0 1-.8L20 7H6"/></svg>';
}

const CSS='<style>.t9made{display:flex;justify-content:center;background:#000;padding:16px 16px calc(16px + env(safe-area-inset-bottom,0px))}.t9made a{display:inline-flex;align-items:center;gap:10px;color:#fff;text-decoration:none;font:500 14px system-ui,sans-serif;cursor:pointer}.t9made a b{font-weight:800}.t9made a i{font-style:normal;color:#1ea0ff!important}.t9made img,.t9made svg{height:26px;width:auto;max-width:60px;color:#1ea0ff;flex:none}</style>';

const base=buildSite;
buildSite=function(s){
  const h=base(s);
  const firma=CSS+'<div class="t9made"><a href="https://tiendaonline.site" target="_blank" rel="noopener">'+logo()+'<span>Creado con <b>Tienda<i>Online</i></b></span></a></div>';
  const i=h.lastIndexOf("</body>");
  return i>-1?h.slice(0,i)+firma+h.slice(i):h+firma;
};

if(typeof renderPrev==="function")renderPrev();
})();
