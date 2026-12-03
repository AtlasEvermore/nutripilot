window.__buildLegal=async function(){
const m=await fetch('https://framerusercontent.com/sites/5WxjI6Io7WnymTFgSsTKnv/LuneaLegal.BSGnoDJ6.mjs.map').then(r=>r.json());
let s=m.sourcesContent[0];
const blk=await fetch('https://raw.githubusercontent.com/AtlasEvermore/nutripilot/87e52af3b016b8b1b34e1fade62446b5bf841e41/site/genou/legal/pages_fr.js').then(r=>r.text());
const a=s.indexOf('const PAGES={'), b=s.indexOf('function mountVideo(){}'); if(a<0||b<0) throw 'markers';
s=s.slice(0,a)+blk.trim()+s.slice(b);
const reps=[['hours:"Montag bis Freitag, 9–18 Uhr (MEZ)"','hours:"du lundi au vendredi, 9 h – 18 h"'],['lastUpdate:"24. November 2026"','lastUpdate:"3 décembre 2026"'],['MARKENDATEN','DONNÉES DE LA MARQUE'],['" \\xb7 Verifizierter Kauf"','" \\xb7 Achat vérifié"'],['id:"bestellung",name:"Bestellung Atlas Evermore"','id:"commande",name:"Commande Atlas Evermore"'],['" – Bestellung "','" – Commande "']];
const miss=[]; for(const [x,y] of reps){ if(!s.includes(x)) miss.push(x); s=s.split(x).join(y); }
const bi=s.indexOf("b.innerHTML='<p>Wir verwenden"); const be=s.indexOf("</div>';",bi);
if(bi<0||be<0) miss.push('banner'); else s=s.slice(0,bi)+"b.innerHTML='<p>Nous utilisons des cookies de mesure d\\'audience et publicitaires pour améliorer nos offres. Vous pouvez les accepter ou les refuser. <a href=\"/privacy\">En savoir plus</a></p><div><button type=\"button\" class=\"lc-no\">Refuser</button><button type=\"button\" class=\"lc-yes\">Tout accepter</button></div>"+s.slice(be);
const ti=s.indexOf('const TITLES={'), te=s.indexOf('};',ti); if(ti<0) miss.push('titles'); else s=s.slice(0,ti)+'const TITLES={disclaimer:"Mentions légales",terms:"CGV, livraison et retours",privacy:"Politique de confidentialité",contact:"Contact et service client","thank-you":"Merci pour votre commande","payment-pending":"Paiement en cours",access:"Espace client"'+s.slice(te);
s=s.replace(/\nexport const __FramerMetadata__[\s\S]*$/,'\n');
window.__newsrc=s; return [miss,s.length];
};
