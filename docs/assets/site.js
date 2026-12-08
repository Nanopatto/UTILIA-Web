'use strict';
const $=s=>document.querySelector(s), section=$('#demo'), stage=$('.stage'), canvas=$('#scene'), mq=matchMedia('(prefers-reduced-motion: reduce)');
const ctx=canvas.getContext('2d',{alpha:false});
const targets=[...document.querySelectorAll('[data-go]')], playButton=$('#play');
const copyLabels=[['CÁMARA TERMOGRÁFICA','Pequeña por fuera.','Deslizá para ver cómo el módulo se conecta al teléfono.'],['CONEXIÓN USB-C','Del módulo al celular.','La cámara se acopla a un teléfono Android compatible.'],['VISIÓN TÉRMICA','Un punto caliente a la vista.','La escena térmica ilustra lo que el ojo no distingue.']];
let frame=0,timer=0,last=-1,w=0,h=0,d=0,current=0;
const clamp=x=>Math.max(0,Math.min(1,x)), span=()=>Math.max(1,section.offsetHeight-stage.offsetHeight), scrollToPhase=p=>scrollTo(0,scrollY+section.getBoundingClientRect().top+p*span());
function update(){frame=0;current=clamp(-section.getBoundingClientRect().top/span());
 const part=current<.40?0:current<.73?1:2;
 const val=mq.matches?[.10,.695,1][part]:current, W=stage.clientWidth,H=stage.clientHeight;
 if(ctx&&window.UtiliaScene&&W&&H){document.body.classList.add('has-scene');
 const D=Math.min(devicePixelRatio||1,2.5,Math.sqrt(4800000/(W*H)));
 if(w!==W||h!==H||d!==D){w=W;h=H;d=D;canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);ctx.setTransform(d,0,0,d,0,0)}
 window.UtiliaScene.draw(ctx,w,h,val);stage.dataset.dark=val>.925;}
 $('#bar').style.transform='scaleX('+current+')';
 if(part!==last){['#phase','#scene-title','#scene-desc'].forEach((s,i)=>{$(s).textContent=copyLabels[part][i]});targets.forEach((b,i)=>b.setAttribute('aria-pressed',String(part===i)));last=part}
}
function queue(){if(!frame)frame=requestAnimationFrame(update)}
function stop(){if(timer)cancelAnimationFrame(timer);timer=0;playButton.textContent='Reproducir'}
targets.forEach(button=>{button.addEventListener('click',()=>{stop();scrollToPhase(Number(button.dataset.go))})});
playButton.addEventListener('click',()=>{if(timer){stop();return} if(mq.matches){scrollToPhase(current>.8?.10:.99);return}const origin=current>.97?0:current,t=performance.now();playButton.textContent='Pausar';function step(n){const p=clamp((n-t)/(7200*(1-origin)));scrollToPhase(origin+(1-origin)*p);if(p<1)timer=requestAnimationFrame(step);else stop()}timer=requestAnimationFrame(step)});
addEventListener('scroll',queue,{passive:true});addEventListener('resize',queue);addEventListener('wheel',stop,{passive:true});addEventListener('touchstart',e=>{if(!e.target.closest('button'))stop()},{passive:true});mq.addEventListener('change',queue);queue();
