import fs from 'node:fs';import path from 'node:path';import assert from 'node:assert/strict';
const root=new URL('../public/',import.meta.url);
const files=fs.readdirSync(root,{recursive:true}).map(String).filter(p=>fs.statSync(new URL(p,root)).isFile());
const htmls=files.filter(p=>p.endsWith('.html'));const paths=new Set(files.map(p=>'/'+p));
const routes=new Map();const data=new Map();
function clean(p){if(p==='/index.html')return '/';if(p==='/blog/index.html')return '/blog';return p.replace(/\.html$/,'').replace(/\/$/,'')||'/';}
for(const p of htmls){const text=fs.readFileSync(new URL(p,root),'utf8');const route=clean('/'+p);routes.set(route,p);data.set(p,text);assert.equal((text.match(/<h1(?:\s|>)/gi)||[]).length,1,p+' h1');assert.equal((text.match(/<title>/gi)||[]).length,1,p+' title');if(p!=='demo-eingang.html'){const canonical=`<link rel="canonical" href="https://www.palletto.de${route}">`;assert.ok(text.includes(canonical),p+' canonical');}}
let links=0,assets=0;const failures=[];
for(const [p,text] of data){for(const m of text.matchAll(/\s(href|src|action)="([^"\n]+)"/gi)){
 const uri=m[2];if(/^(mailto:|tel:|data:|javascript:)/i.test(uri))continue;
 const u=new URL(uri,'https://www.palletto.de/'+p);if(u.origin!=='https://www.palletto.de')continue;
 const t=routes.get(clean(u.pathname));
 if(t){links++;if(u.hash&&!data.get(t).includes('id="'+decodeURIComponent(u.hash.slice(1))+'"')&&!data.get(t).includes("id='"+decodeURIComponent(u.hash.slice(1))+"'"))failures.push(p+' → '+uri+' (anchor)');}
 else if(paths.has(u.pathname)){assets++;}
 else if(['/preise','/danke'].includes(clean(u.pathname)))links++;
 else failures.push(p+' → '+uri);
}}
assert.deepEqual(failures,[], 'Broken internal references');
for(const p of htmls)for(const m of data.get(p).matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi))JSON.parse(m[1]);
console.log(`Checked ${htmls.length} HTML pages, ${links} internal links, ${assets} local asset references, JSON-LD syntax, H1/title/canonical.`);
