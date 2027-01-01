const menu=document.querySelector('#menu'),button=document.querySelector('#toggle');
function show(open){
 menu.classList.toggle('open',open);
 button.setAttribute('aria-expanded',String(open));
 button.textContent=open?'×':'☰';
}
button.onclick=()=>show(!menu.classList.contains('open'));
document.addEventListener('click',e=>{if(!button.contains(e.target))show(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.classList.contains('open')){show(false);button.focus()}});
document.querySelector('#year').textContent=new Date().getFullYear();
const cover=document.querySelector('.cover');
const panel=cover.querySelector('.panel');
function fitPanel(){
  const scale=cover.getBoundingClientRect().width/1100;
  panel.style.transform='scale('+scale+') matrix3d(.890023,-.019544,0,-.000163249,-.05994,.961191,0,.000013077,0,0,1,0,0,0,0,1)';
}
fitPanel();
new ResizeObserver(fitPanel).observe(cover);
