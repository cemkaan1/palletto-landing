import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {createHandlers} from '../server/demo-service.js';
const origin='https://preview.example';
const input=(over={})=>({requestId:randomUUID(),email:'qa@example.invalid',firstName:'QA',lastName:'Test',company:'Testbetrieb',phone:'',useCase:'Spedition & Transport',drivers:'1–5',locations:'1',message:'Testnachricht',privacy:true,website:'',...over});
function setup(opts={}){
 const calls=[];const env={PALLETTO_RESEND_API_KEY:'fake-for-test-only',...opts.env};
 const h=createHandlers({env,fetchFn:async(url,init)=>{calls.push({url,headers:init.headers,body:JSON.parse(init.body)});return opts.mailFails?Response.json({error:'x'},{status:500}):Response.json({id:'simuliert'});}});
 let n=0;const submit=(data,extra={})=>h.submit(new Request(origin+'/api/demo',{method:'POST',headers:{Origin:origin,'Content-Type':'application/json','x-forwarded-for':extra.ip||('10.0.0.'+(++n)+(opts.tag||'')),...extra.headers},body:JSON.stringify(data)}));
 return {calls,submit,h};
}
test('gültige Anfrage: eine Mail an info@, Reply-To = Absender, alle Angaben drin',async()=>{const s=setup();const d=input({company:'Muster Spedition',message:'Bitte Demo'});const r=await s.submit(d);assert.equal(r.status,201);assert.equal((await r.json()).ok,true);assert.equal(s.calls.length,1);const m=s.calls[0].body;assert.deepEqual(m.to,['info@palletto.de']);assert.equal(m.reply_to,d.email);assert.ok(m.text.includes('Muster Spedition')&&m.text.includes('Bitte Demo')&&m.text.includes(d.requestId));assert.equal(s.calls[0].headers['Idempotency-Key'],'palletto-demo/'+d.requestId);});
test('Doppelt absenden nutzt denselben Idempotency-Key',async()=>{const s=setup();const d=input();await s.submit(d);await s.submit(d);assert.equal(s.calls[0].headers['Idempotency-Key'],s.calls[1].headers['Idempotency-Key']);});
test('Mailfehler meldet nie Erfolg',async()=>{const s=setup({mailFails:true});assert.equal((await s.submit(input())).status,502);});
test('ohne Schlüssel: 503, kein Versand',async()=>{const s=setup({env:{PALLETTO_RESEND_API_KEY:''}});assert.equal((await s.submit(input())).status,503);assert.equal(s.calls.length,0);});
for(const [label,over] of Object.entries({'ungültige E-Mail':{email:'bad'},'Zeilenumbruch in E-Mail':{email:'a@b.de\nBcc: x@y.de'},'ohne Datenschutz':{privacy:false},'Honeypot':{website:'bot'},'ungültige ID':{requestId:'abc'},'ohne Firma':{company:''},'falsche Fahrerzahl':{drivers:'lots'},'zu lange Nachricht':{message:'x'.repeat(2001)}}))test(label,async()=>{const s=setup();assert.equal((await s.submit(input(over))).status,400);assert.equal(s.calls.length,0);});
test('fremde Herkunft abgelehnt',async()=>{const s=setup();assert.equal((await s.submit(input(),{headers:{Origin:'https://other.invalid'}})).status,403);});
test('GET abgelehnt',async()=>{const s=setup();assert.equal((await s.h.submit(new Request(origin+'/api/demo'))).status,405);});
test('mehr als 5 Anfragen je Stunde von einer Adresse: 429',async()=>{const s=setup();let last;for(let i=0;i<6;i++)last=await s.submit(input(),{ip:'192.0.2.77'});assert.equal(last.status,429);assert.equal(s.calls.length,5);});
