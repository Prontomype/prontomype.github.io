"use strict";
const byId=id=>document.getElementById(id);
const form=byId("book"), fields=form.elements, send=byId("send");
let busy=false, requestId=crypto.randomUUID(), lastSubmission="", receipt;
function toggleGuardian(){
  byId("guardian").hidden=!fields.minor.checked;
  fields.guardian.required=fields.minor.checked;
  if(!fields.minor.checked) fields.guardian.value="";
}
function documentFormat(){
  const n={DNI:8,RUC:11}[fields.kind.value];
  fields.doc.pattern=n?"[0-9]{"+n+"}":"[A-Za-z0-9\\-]{3,20}";
  fields.doc.title=n?"Ingresa los "+n+" dígitos de tu "+fields.kind.value:"Usa de 3 a 20 letras, números o guiones";
  fields.doc.inputMode=n?"numeric":"text";
}
function matchEmail(){
  fields.repeat.setCustomValidity(fields.repeat.value===fields.email.value?"":"Los correos no coinciden.");
}
fields.kind.onchange=documentFormat;
fields.minor.onchange=toggleGuardian;
fields.repeat.oninput=fields.email.oninput=matchEmail;
form.oninput=e=>{if(e.target!==fields.repeat&&e.target!==fields.email)e.target.setCustomValidity("")};
toggleGuardian();documentFormat();
const messages={doc:"Verifica el documento.",email:"Revisa tu correo electrónico.",phone:"Usa entre 6 y 24 caracteres, con números, espacios, paréntesis o guiones.",amount:"Ingresa el monto con hasta dos decimales."};
form.onsubmit=async e=>{
  e.preventDefault();
  if(busy)return;
  matchEmail();
  if(!form.reportValidity())return;
  const data=Object.fromEntries(new FormData(form));
  delete data.repeat;
  data.minor=fields.minor.checked;
  data.confirm=fields.confirm.checked;
  data.amount=data.amount.replace(",",".");
  const encoded=JSON.stringify(data);
  if(lastSubmission&&encoded!==lastSubmission)requestId=crypto.randomUUID();
  lastSubmission=encoded;
  busy=true;
  byId("all").disabled=true;
  byId("status").textContent="Registrando tu solicitud…";
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),45000);
  try{
    const response=await fetch(form.action,{method:"POST",headers:{"Content-Type":"application/json"},
      body:JSON.stringify({...data,id:requestId}),credentials:"omit",signal:controller.signal});
    const result=await response.json();
    if(response.status===422&&fields.namedItem(result.field)){
      const input=fields.namedItem(result.field);
      byId("all").disabled=false;
      input.setCustomValidity(messages[result.field]||"Revisa este campo.");
      input.reportValidity();
      byId("status").textContent="Revisa los datos indicados y vuelve a enviar.";
      return;
    }
    if(response.status===429){
      byId("status").textContent="Se alcanzó el límite temporal de envíos. Intenta más tarde o contacta a checkai.app@gmail.com.";
      return;
    }
    if(!response.ok||result.mode!=="registered"||!result.id||!result.copy)throw Error();
    receipt=result;
    displayPDF(result.pdf);
    byId("copy").textContent=receipt.copy;
    byId("summary").textContent=receipt.id+" · "+new Date(receipt.date).toLocaleString("es-PE",{timeZone:"America/Lima"})+" (Lima)";
    form.reset();lastSubmission="";
    form.hidden=true;byId("receipt").hidden=false;
    byId("success").focus();byId("receipt").scrollIntoView();
    if(pdfUrl){
      byId("download-help").hidden=false;
      try{downloadPDF()}catch{ /* El registro ya está confirmado. Se puede reintentar la descarga. */ }
    }
  }catch{
    byId("status").textContent="No pudimos confirmar el registro. Reintenta sin modificar los datos ni recargar la página para evitar duplicados. Si el problema continúa, escribe a checkai.app@gmail.com.";
  }finally{clearTimeout(timer);busy=false;byId("all").disabled=false}
};
let pdfUrl;
function displayPDF(base64){
  try{
    if(!base64 || !base64.startsWith("JVBERi0"))throw Error();
    const bytes=Uint8Array.from(atob(base64),c=>c.charCodeAt(0));
    pdfUrl=URL.createObjectURL(new Blob([bytes],{type:"application/pdf"}));
    if(navigator.pdfViewerEnabled && window.innerWidth>=850){
      const frame=document.createElement("iframe");
      frame.title="Constancia de reclamación en PDF";
      frame.src=pdfUrl+"#toolbar=0&view=FitH";
      frame.style.cssText="width:100%;aspect-ratio:595/860;border:0;margin:20px 0";
      byId("preview").append(frame);
    }
  }catch{
    // An older API response must not make a confirmed submission appear to have failed.
    byId("save").hidden=true;
    byId("print").textContent="Imprimir constancia";
    byId("copy").parentElement.open=true;
  }
}
function downloadPDF(){
  const link=document.createElement("a");
  link.href=pdfUrl;
  link.download=receipt.id+".pdf";
  document.body.append(link);
  try{link.click()}finally{link.remove()}
}
byId("save").onclick=downloadPDF;
byId("print").onclick=()=>{
  if(pdfUrl)window.open(pdfUrl,"_blank","noopener,noreferrer");
  else window.print();
};
send.disabled=false;