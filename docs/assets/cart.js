'use strict';
(() => {
 const whatsappNumber = '50688661947'; // E.164 sin el signo +. Añadir solo el número comercial autorizado.
 const products = Object.freeze({
  UTi120Mobile:'Cámara termográfica Android',UT521:'Telurómetro',UT501A:'Megóhmetro',
  UTi721M:'Cámara termográfica Android',UTi120MS:'Cámara termográfica Lightning',UTi740MS:'Cámara termográfica de alta resolución',
  LM576LD:'Nivel láser',UT216C:'Pinza amperimétrica',
  UT25A:'Localizador de breakers',UT18E:'Probador bipolar de tensión',UT251A:'Pinza de corriente de fuga'
 });
 const key='utilia-cart-v1', valid=code=>Object.hasOwn(products,code), cart={};
 try {const data=JSON.parse(localStorage.getItem(key)||'{}');for (const [code,amount] of Object.entries(data||{})) if(valid(code)&&Number.isInteger(amount)&&amount>0)cart[code]=Math.min(amount,99);} catch {}
 const el=id=>document.getElementById(id), container=el('cart-items'), preview=el('order-preview'), field=el('order-text');
 const digits=whatsappNumber.replace(/\D/g,''), ready=/^[1-9]\d{7,14}$/.test(digits);
 el('cart-contact').textContent=ready?'WhatsApp abre un borrador. Vos decidís si lo enviás.':'El número comercial todavía no está configurado. Podés revisar y copiar el pedido.';
 function button(label, aria, fn, extra=''){const b=document.createElement('button');b.type='button';b.textContent=label;b.setAttribute('aria-label',aria);b.className=extra;b.addEventListener('click',fn);return b;}
 function draft(data){return 'Hola, UTILIA. Quiero consultar por este pedido:\n\n'+Object.entries(data).map(([code,n])=>n+' × '+products[code]+' UNI-T '+code).join('\n')+'\n\n¿Me pueden confirmar precio final, disponibilidad y entrega? Gracias.';}
 function render(){const items=Object.entries(cart);container.replaceChildren();let total=0;
  for(const [code,quantity] of items){total+=quantity;const row=document.createElement('div');row.className='cart-line';const name=document.createElement('span'),model=document.createElement('small');name.textContent=products[code];model.textContent=code;name.append(model);const controls=document.createElement('div');controls.className='qty';const q=document.createElement('span');q.textContent=quantity;controls.append(button('−','Restar '+code,()=>change(code,-1,'minus'),'minus'),q,button('+','Sumar '+code,()=>change(code,1,'plus'),'plus'),button('Quitar','Quitar '+code,()=>change(code,-quantity),'remove'));row.append(name,controls);row.dataset.code=code;container.append(row);}
  if(!total){const p=document.createElement('p');p.textContent='Todavía no agregaste equipos.';container.append(p)}
  el('cart-count').textContent=total;el('send-cart').disabled=!total;el('copy-cart').disabled=!total;
 }
 function change(code,delta,focus){if(!valid(code))return;const n=Math.min(99,Math.max(0,(cart[code]||0)+delta));if(n)cart[code]=n;else delete cart[code];try{localStorage.setItem(key,JSON.stringify(cart))}catch{};preview.hidden=true;render();if(focus){(container.querySelector('[data-code="'+code+'"] .'+focus)||el('cart-link')).focus()}
  el('cart-status').textContent=code+': '+n+' en el carrito.';
 }
 function show(data){field.value=draft(data);preview.hidden=false;return field.value;}
 function open(data){const text=draft(data);if(ready){window.open('https://wa.me/'+digits+'?text='+encodeURIComponent(text),'_blank','noopener,noreferrer');return}
  show(data);el('carrito').scrollIntoView();field.focus();el('cart-status').textContent='Vista preliminar: WhatsApp todavía no está conectado.';
 }
 document.querySelectorAll('[data-add]').forEach(b=>b.addEventListener('click',()=>change(b.dataset.add,1)));
 document.querySelectorAll('[data-buy]').forEach(b=>b.addEventListener('click',()=>open({[b.dataset.buy]:1})));
 el('send-cart').addEventListener('click',()=>{if(Object.keys(cart).length)open(cart)});
 el('copy-cart').addEventListener('click',async()=>{if(!Object.keys(cart).length)return;const text=show(cart);try{await navigator.clipboard.writeText(text);el('cart-status').textContent='Pedido copiado.';el('cart-contact').textContent='Pedido copiado. No se envió ningún mensaje.'}catch{field.focus();field.select();el('cart-contact').textContent='Texto seleccionado, listo para copiar.'}});
 render();
})();
