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
