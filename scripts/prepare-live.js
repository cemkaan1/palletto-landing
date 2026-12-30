// Run only after the owner has approved live release and ALL checks in HANDOFF.md have passed.
import fs from 'node:fs';
if(!process.argv.includes('--owner-approved'))throw Error('Live-Freigabe des Inhabers erforderlich.');
const root=new URL('../public/',import.meta.url),privatePages=new Set(['demo-eingang.html']);
for(const p of fs.readdirSync(root,{recursive:true}).map(String).filter(p=>p.endsWith('.html'))){
 if(privatePages.has(p))continue;
 const f=new URL(p,root);let html=fs.readFileSync(f,'utf8').replace(/<meta name="robots" content="noindex,nofollow">/gi,'<meta name="robots" content="index,follow">');
 if(p==='demo.html')html=html.replace('Private Vorschau: Bitte nur Testdaten verwenden. Beim Absenden geht deine Anfrage per E-Mail an unser Team.','Beim Absenden geht deine Anfrage per E-Mail an unser Team.');
 fs.writeFileSync(f,html);
}
fs.writeFileSync(new URL('robots.txt',root),'User-agent: *\nAllow: /\nDisallow: /api/\nSitemap: https://www.palletto.de/sitemap.xml\n');
const config=new URL('../vercel.json',import.meta.url),v=JSON.parse(fs.readFileSync(config,'utf8'));
for(const h of v.headers)if(h.source==='/(.*)')h.headers=h.headers.filter(x=>x.key.toLowerCase()!=='x-robots-tag');
fs.writeFileSync(config,JSON.stringify(v,null,2)+'\n');console.log('Public SEO configuration prepared locally; no deployment. Verify canonical domain and redirects.');
