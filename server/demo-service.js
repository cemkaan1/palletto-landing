// Demo-Anfrage der Website: Prüfen und als E-Mail an info@palletto.de senden (Resend).
// Keine Datenbank. Einziger Schlüssel: PALLETTO_RESEND_API_KEY (nur serverseitig, in Vercel).
const ID=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const CASES=new Set(['Spedition & Transport','Depot & Logistikzentrum','Lager & Umschlag','Handel & Industrie','Sonstiges']);
const DRIVERS=new Set(['','Keine Fahrer','1–5','6–14','15–49','50 oder mehr']);
const LOCATIONS=new Set(['','1','2–5','6–10','Mehr als 10']);
const respond=(body,status=200,extra={})=>Response.json(body,{status,headers:{'Cache-Control':'no-store','X-Robots-Tag':'noindex, nofollow','X-Content-Type-Options':'nosniff',...extra}});
const error=(msg,status)=>respond({error:msg},status);
const FAIL='Deine Anfrage konnte gerade nicht gesendet werden. Bitte versuche es erneut oder schreibe an info@palletto.de.';
const hasOrigin=req=>req.headers.get('origin')===new URL(req.url).origin && req.headers.get('sec-fetch-site')!=='cross-site';
async function parse(req,limit){
 if(!req.headers.get('content-type')?.toLowerCase().includes('application/json'))return {error:'Ungültiges Format.',code:415};
 if(Number(req.headers.get('content-length'))>limit)return {error:'Die Anfrage ist zu lang.',code:413};
 try{
  const raw=await req.text();if(Buffer.byteLength(raw)>limit)return {error:'Die Anfrage ist zu lang.',code:413};
  const data=JSON.parse(raw);if(!data||typeof data!=='object'||Array.isArray(data))return {error:'Ungültige Eingaben.',code:400};
  return {data};
 }catch{return {error:'Ungültiges Format.',code:400};}
}
export function validLead(d){
 const field=(k,max,required=false)=>{
  if(typeof d[k]!=='string')return required?null:'';
  const v=d[k].trim();return v.length>max||(required&&!v)?null:v;
 };
 const id=field('requestId',36,true),email=field('email',254,true),first=field('firstName',80,true),last=field('lastName',80,true),company=field('company',160,true),phone=field('phone',40),useCase=field('useCase',80,true),drivers=field('drivers',40),locations=field('locations',40),message=field('message',2000),trap=field('website',120);
 if(trap!==''||!id||!ID.test(id)||!email||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||/[\r\n]/.test(email)||!first||!last||!company||!CASES.has(useCase)||!DRIVERS.has(drivers)||!LOCATIONS.has(locations)||phone===null||message===null||d.privacy!==true)return null;
 return {id,email,first,last,company,phone,useCase,drivers,locations,message};
}
export function mailText(l){
 return ['Neue Demo-Anfrage über palletto.de','',
  'Firma:        '+l.company,'Name:         '+l.first+' '+l.last,'E-Mail:       '+l.email,'Telefon:      '+(l.phone||'–'),
  'Einsatz:      '+l.useCase,'Fahrer:       '+(l.drivers||'–'),'Standorte:    '+(l.locations||'–'),'','Nachricht:',(l.message||'–'),'',
  'Anfrage-ID: '+l.id,'Antworten geht direkt an den Absender (Reply-To).'].join('\n');
}
// Einfache Bremse je Server-Instanz (best effort), zusätzlich zur Vercel-Firewall. Keine IP wird gespeichert.
const fenster=new Map();
function gebremst(ip,jetzt=Date.now()){
 const k=ip||'unbekannt',liste=(fenster.get(k)||[]).filter(t=>jetzt-t<3600e3);
 if(liste.length>=5){fenster.set(k,liste);return true}
 liste.push(jetzt);fenster.set(k,liste);if(fenster.size>5000)fenster.clear();return false;
}
export function createHandlers({env=process.env,fetchFn=fetch}={}){
 async function submit(req){
  if(req.method!=='POST')return respond({error:'Nur POST erlaubt.'},405,{Allow:'POST'});
  if(!hasOrigin(req))return error('Ungültige Herkunft.',403);
  const parsed=await parse(req,10000);if(parsed.error)return error(parsed.error,parsed.code);
  const lead=validLead(parsed.data);if(!lead)return error('Bitte prüfe deine Eingaben und die Datenschutzhinweise.',400);
  const ip=(req.headers.get('x-vercel-forwarded-for')||req.headers.get('x-forwarded-for')||'').split(',')[0].trim();
  if(gebremst(ip))return respond({error:'Zu viele Anfragen. Bitte versuche es später erneut oder schreibe an info@palletto.de.'},429,{'Retry-After':'3600'});
  if(!env.PALLETTO_RESEND_API_KEY)return error(FAIL,503);
  try{
   const r=await fetchFn('https://api.resend.com/emails',{method:'POST',headers:{Authorization:'Bearer '+env.PALLETTO_RESEND_API_KEY,'Content-Type':'application/json','Idempotency-Key':'palletto-demo/'+lead.id},
    body:JSON.stringify({from:'Palletto Website <noreply@palletto.de>',to:['info@palletto.de'],reply_to:lead.email,subject:'Demo-Anfrage: '+lead.company.slice(0,80),text:mailText(lead)}),signal:AbortSignal.timeout(8000)});
   const result=await r.json().catch(()=>({}));
   if(!r.ok||typeof result.id!=='string')return error(FAIL,502);
   return respond({ok:true,id:lead.id},201);
  }catch{return error(FAIL,502);} // keine Personendaten ins Log
 }
 return {submit};
}
