import * as React from "react"
import { useState, useEffect, useRef } from "react"
import { addPropertyControls, ControlType } from "framer"

const CSS = `
.gx{--bg:#FAF9F6;--card:#fff;--ink:#111827;--mut:#4B5563;--line:#E7E2DA;--green:#047857;--gsoft:#ECFDF5;--red:#B91C1C;--rsoft:#FEF2F2;--note:#FEF9C3;background:var(--bg);color:var(--ink);font:16px/1.55 Inter,-apple-system,BlinkMacSystemFont,sans-serif;width:100%;overflow-x:clip}
.gx *{box-sizing:border-box;min-width:0}
.gx h1,.gx h2,.gx h3{line-height:1.12;margin:0;text-wrap:balance}
.gx h2{font-size:clamp(25px,4vw,36px);font-weight:800}
.gx .wrap{max-width:1180px;margin:0 auto}
.gx .band{padding:clamp(36px,5vw,72px) max(5vw,16px)}
.gx .center{text-align:center}.gx .lead{color:var(--mut);max-width:640px;margin:10px auto 0}
.gx .note{display:inline-block;background:var(--note);color:#713f12;font-size:12px;font-weight:600;border-radius:6px;padding:2px 7px;margin:4px 0}
.gx .top{background:var(--red);color:#fff;text-align:center;font-weight:700;font-size:14px;padding:9px 12px}
.gx header{display:flex;justify-content:space-between;align-items:center;padding:14px max(5vw,16px);border-bottom:1px solid var(--line);background:var(--card)}
.gx .logo{font-weight:800;letter-spacing:.04em;font-size:19px}
.gx .pill{border:1px solid var(--line);background:none;color:var(--ink);border-radius:999px;padding:9px 14px;font:600 14px Inter,sans-serif;cursor:pointer;min-height:44px}
.gx .buy{display:grid;grid-template-columns:minmax(0,1.05fr) minmax(0,1fr);gap:clamp(20px,4vw,48px);max-width:1180px;margin:0 auto;padding:clamp(18px,3vw,40px) max(5vw,16px)}
.gx .gal{position:relative;border-radius:20px;overflow:hidden;background:var(--card);border:1px solid var(--line);aspect-ratio:1/1}
.gx .gal img,.gx .gal svg{width:100%;height:100%;object-fit:cover;display:block}
.gx .track{display:flex;width:100%;height:100%;overflow-x:auto;overflow-y:hidden;scroll-snap-type:x mandatory;scrollbar-width:none;-webkit-overflow-scrolling:touch;overscroll-behavior-x:contain;touch-action:pan-x pan-y}
.gx .track::-webkit-scrollbar{display:none}
.gx .track img{flex:0 0 100%;width:100%;height:100%;object-fit:cover;scroll-snap-align:center;scroll-snap-stop:always;user-select:none;-webkit-user-drag:none}
.gx .nav{position:absolute;top:50%;transform:translateY(-50%);z-index:2;width:42px;height:42px;border-radius:50%;border:0;background:rgba(255,255,255,.92);color:#111827;font:700 22px/1 Inter,sans-serif;box-shadow:0 2px 10px rgba(0,0,0,.18);cursor:pointer;display:flex;align-items:center;justify-content:center}
.gx .nav.prev{left:10px}.gx .nav.next{right:10px}
.gx .count{position:absolute;bottom:12px;right:12px;z-index:2;background:rgba(17,24,39,.6);color:#fff;font:600 13px Inter,sans-serif;border-radius:999px;padding:4px 10px;pointer-events:none}
.gx .badge{position:absolute;z-index:2;top:14px;left:14px;pointer-events:none;background:var(--red);color:#fff;font-weight:800;border-radius:12px;padding:8px 12px;font-size:14px;line-height:1.1;text-align:center}
.gx .thumbs{display:flex;gap:8px;margin-top:10px;overflow-x:auto;scrollbar-width:thin;padding-bottom:4px}.gx .thumbs button{flex:0 0 calc((100% - 40px)/6)}
.gx .thumbs button{aspect-ratio:1;border:2px solid var(--line);border-radius:10px;background:var(--card);padding:0;overflow:hidden;cursor:pointer}
.gx .thumbs button[aria-pressed=true]{border-color:var(--green)}
.gx .thumbs img{width:100%;height:100%;object-fit:cover;display:block}
.gx .stars{color:#F59E0B;letter-spacing:1px}
.gx .rate{display:flex;flex-wrap:wrap;gap:6px 10px;align-items:center;font-size:14px;margin:10px 0 6px}
.gx .demand{font-size:13px;font-weight:700;color:var(--red);background:var(--rsoft);border-radius:999px;padding:4px 10px}
.gx .price{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap;margin:14px 0 4px}
.gx .now{font-size:34px;font-weight:800;white-space:nowrap}
.gx .price s{color:var(--mut);font-size:18px;white-space:nowrap}
.gx .off{background:var(--red);color:#fff;font-weight:800;border-radius:8px;padding:3px 8px;font-size:14px}
.gx .ben{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin:16px 0}
.gx .ben div{display:flex;gap:10px;align-items:center;font-size:14px;font-weight:600;background:var(--card);border:1px solid var(--line);border-radius:12px;padding:10px}
.gx .ben svg{flex:none;width:26px;height:26px;color:var(--green)}
.gx .v2{border:2px solid var(--green);border-radius:14px;padding:12px 14px;background:var(--gsoft);margin:6px 0 14px;display:flex;gap:12px;align-items:center;cursor:pointer}
.gx .v2 input{width:22px;height:22px;accent-color:var(--green)}
.gx .bf{border-radius:14px;background:var(--rsoft);padding:12px 14px;display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;font-size:14px;margin-bottom:12px}
.gx .bf b{color:var(--red)}
.gx .line>span:last-child{white-space:nowrap;padding-left:10px}.gx .colors{display:grid;gap:10px;margin:12px 0 10px}.gx .crow{display:grid;gap:6px}.gx .clab{font-size:14px;color:var(--mut)}.gx .clab b{color:var(--ink)}.gx .sw{display:flex;flex-wrap:wrap;gap:clamp(6px,2vw,10px)}.gx .sw button{width:clamp(28px,8.4vw,34px);height:clamp(28px,8.4vw,34px);flex:none;border-radius:50%;border:1px solid rgba(0,0,0,.18);padding:0;cursor:pointer;box-shadow:0 0 0 2px #fff inset;transition:box-shadow .15s}.gx .sw button[aria-checked=true]{box-shadow:0 0 0 2px #fff inset,0 0 0 3px var(--green)}
.gx .offers{display:grid;gap:12px}
.gx .offer{position:relative;display:flex;justify-content:space-between;align-items:center;gap:12px;border:2px solid var(--line);border-radius:14px;padding:14px;background:var(--card);cursor:pointer;min-height:64px;text-align:left;color:var(--ink);font:inherit;width:100%}
.gx .offer[aria-pressed=true]{border-color:var(--green);box-shadow:0 0 0 3px var(--gsoft)}
.gx .offer .t{font-weight:700}.gx .offer .s{font-size:13px;color:var(--mut)}
.gx .offer .p{text-align:right;white-space:nowrap;font-weight:800}.gx .offer .p s{display:block;font-weight:500;color:var(--mut);font-size:13px}
.gx .tag{position:absolute;top:-11px;right:14px;background:var(--green);color:#fff;font-size:12px;font-weight:800;border-radius:999px;padding:3px 10px}
.gx .who{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:12px 0}
.gx .who button{min-height:44px;border-radius:10px;border:1px solid var(--line);background:var(--card);color:var(--ink);font:600 14px Inter,sans-serif;cursor:pointer}
.gx .who button[aria-pressed=true]{background:var(--ink);color:#fff}
.gx .cta{width:100%;min-height:58px;border:0;border-radius:14px;background:var(--green);color:#fff;font:800 17px Inter,sans-serif;cursor:pointer;margin-top:6px}
.gx button:focus-visible{outline:3px solid #D97706;outline-offset:3px}
.gx .small{font-size:13px;color:var(--mut);text-align:center;margin:8px 0 0}
.gx details{border-top:1px solid var(--line);padding:12px 2px}
.gx summary{font-weight:700;cursor:pointer;list-style:none;display:flex;justify-content:space-between}.gx summary::-webkit-details-marker{display:none}
.gx summary::after{content:"+";font-weight:800}.gx details[open] summary::after{content:"–"}
.gx details p,.gx details li{color:var(--mut);font-size:15px}
.gx .strip{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;background:var(--ink);color:#fff;padding:18px max(5vw,16px);text-align:center;font-weight:700}
.gx .rev{display:flex;gap:14px;overflow-x:auto;scroll-snap-type:x mandatory;padding:6px 2px 14px}
.gx .rev article{flex:0 0 min(84%,320px);scroll-snap-align:start;background:var(--card);border:1px dashed var(--line);border-radius:16px;padding:18px;min-height:180px}
.gx .fig{background:var(--card);border:1px solid var(--line);border-radius:20px;margin-top:24px;padding:10px}
.gx .fig svg{width:100%;height:auto;display:block}
.gx .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:14px;margin-top:26px}
.gx .card{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:18px}
.gx .card h3{font-size:17px;margin-bottom:6px}.gx .card p{margin:0;color:var(--mut);font-size:15px}
.gx .tl,.gx .steps{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;margin-top:24px}
.gx .tl .n{font-size:13px;font-weight:800;color:var(--green)}
.gx .meter{height:10px;border-radius:99px;background:var(--line);overflow:hidden;margin:10px 0}.gx .meter i{display:block;height:100%;background:var(--green)}
.gx table{width:100%;border-collapse:collapse;background:var(--card);border-radius:16px;overflow:hidden;margin-top:24px}
.gx th,.gx td{padding:14px;border-bottom:1px solid var(--line);text-align:left;font-size:15px}
.gx td.y{color:var(--green);font-weight:700}.gx td.n{color:var(--red);font-weight:700}
.gx .k{width:38px;height:38px;border-radius:50%;background:var(--ink);color:#fff;display:grid;place-items:center;font-weight:800;margin-bottom:10px}
.gx .tabs{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin:22px 0 10px}
.gx .tabs button{min-height:44px;padding:0 16px;border-radius:999px;border:1px solid var(--line);background:var(--card);color:var(--ink);font:600 14px Inter,sans-serif;cursor:pointer}
.gx .tabs button[aria-selected=true]{background:var(--ink);color:#fff}
.gx .faq{max-width:760px;margin:0 auto}
.gx footer{background:var(--ink);color:#fff;padding:40px max(5vw,16px) 96px}
.gx .trust{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px;max-width:1180px;margin:0 auto 24px}
.gx .trust b{display:block}.gx .trust span{font-size:14px;opacity:.75;overflow-wrap:anywhere}
.gx .sticky{position:fixed;left:0;right:0;bottom:0;background:var(--card);border-top:1px solid var(--line);padding:10px 14px;display:none;gap:12px;align-items:center;z-index:50}
.gx .sticky .cta{margin:0;min-height:48px;font-size:15px;flex:1 1 auto}
.gx .sticky>div{flex:0 0 auto;white-space:nowrap;line-height:1.25}
.gx .drawer{position:fixed;inset:0;background:rgba(0,0,0,.45);display:flex;justify-content:flex-end;z-index:60}
.gx .panel{width:min(420px,100%);background:var(--bg);height:100%;display:flex;flex-direction:column}
.gx .panel .pb{flex:1 1 auto;overflow:auto;padding:20px 20px 12px;-webkit-overflow-scrolling:touch}
.gx .panel .pf{flex:0 0 auto;border-top:1px solid var(--line);background:var(--card);padding:12px 20px calc(12px + env(safe-area-inset-bottom));box-shadow:0 -6px 18px rgba(0,0,0,.06)}
.gx .panel .pf .tot{display:flex;justify-content:space-between;align-items:baseline;font-weight:800;font-size:18px}
.gx .tb{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:12px 0 4px}
.gx .tb>div{display:flex;gap:8px;align-items:flex-start;border:1px solid var(--line);background:var(--card);border-radius:10px;padding:9px 10px;font-size:13px;line-height:1.35}
.gx .tb svg{flex:0 0 20px;width:20px;height:20px;color:var(--green);margin-top:1px}
.gx .tb b{display:block;font-weight:700}
.gx .tb small{color:var(--mut);font-size:12px}
.gx .pay{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin:10px 0 4px}
.gx .pay span{font:700 11px/1 Inter,sans-serif;letter-spacing:.02em;border:1px solid #D1D5DB;background:#fff;color:#111827;border-radius:6px;padding:5px 8px}
.gx .tbn{text-align:center;font-size:12px;color:var(--mut);margin:4px 0 0}
.gx .ptot{font-size:15px;margin:2px 0 6px;color:var(--ink)}
.gx .ptot b{color:var(--green)}
@keyframes aepulse{0%{transform:scale(1)}40%{transform:scale(1.08)}100%{transform:scale(1)}}
.gx .bump{display:inline-block;animation:aepulse .35s ease}
.gx .line{display:flex;justify-content:space-between;gap:10px;padding:10px 12px;border-radius:10px;border:1px solid var(--line);margin:6px 0;font-size:14px;background:var(--card)}
.gx .line.on{border-color:var(--green);background:var(--gsoft);font-weight:700}
@media(max-width:860px){.gx .buy{grid-template-columns:minmax(0,1fr)}.gx .tl,.gx .steps{grid-template-columns:minmax(0,1fr)}.gx .trust{grid-template-columns:repeat(2,minmax(0,1fr))}.gx .sticky{display:flex}}
@media(max-width:600px){.gx .ben{grid-template-columns:minmax(0,1fr)}.gx .strip{grid-template-columns:minmax(0,1fr);gap:6px}.gx th,.gx td{padding:10px 8px;font-size:13px}}
`

const PAINS = [
    ["Mal de dos", "Garde la colonne alignée pour que le dos se relâche enfin la nuit."],
    ["Sciatique", "Limite la pression sur le nerf quand la jambe du dessus ne tombe plus."],
    ["Tensions lombaires", "Le bassin ne pivote plus : les lombaires restent dans leur axe."],
    ["Douleurs de hanche", "Moins de pression sur la hanche du dessous, moins de réveils."],
    ["Genoux fragiles", "Les genoux ne frottent plus l'un contre l'autre."],
]
const TL = [
    ["Nuits 1-2", "Adaptation", "Sensation de nouveauté : vos muscles réapprennent la bonne position.", 30],
    ["Nuits 3-4", "Amélioration", "Les tensions diminuent, le sommeil devient plus continu.", 65],
    ["Après 7 nuits", "Soulagement", "Le nouvel alignement devient naturel. Le réveil change.", 100],
]
const CMP = [
    ["Reste en place", "Sangle réglable", "Glisse pendant la nuit"],
    ["Ne s'aplatit pas", "Mousse haute densité", "S'écrase en quelques semaines"],
    ["Bassin aligné", "Écart calibré", "Trop fin ou trop épais"],
    ["Housse lavable", "Zippée, 40 °C", "Rarement"],
    ["Essai sans risque", "60 nuits", "Aucun"],
]
const FAQ: Record<string, string[][]> = {
    Produit: [
        ["Combien de temps pour s'habituer ?", "La plupart des gens se sentent à l'aise après 2 à 3 nuits : le corps reprend l'habitude d'un bassin aligné."],
        ["Dois-je l'utiliser toutes les nuits ?", "Oui, c'est la régularité qui fait la différence sur le dos et les hanches."],
        ["Est-il trop ferme ?", "Il est ferme pour ne pas s'écraser, mais la housse reste douce contre la peau."],
        ["Reste-t-il vraiment en place ?", "Oui, la sangle réglable le garde entre vos genoux même quand vous vous retournez."],
    ],
    "Paiement et commande": [["Le paiement est-il sécurisé ?", "Oui, il passe par Stripe : carte bancaire, Visa, Mastercard, Apple Pay, Google Pay."]],
    "Livraison et retours": [
        ["Quels délais ?", "Livraison suivie offerte en France. Le délai estimé s'affiche avant le paiement."],
        ["Et s'il ne me convient pas ?", "Vous avez 60 nuits pour l'essayer. Écrivez-nous et nous vous remboursons."],
    ],
    Contact: [["Comment vous joindre ?", "Par e-mail, réponse sous 24 h ouvrées."]],
}

const DEFAULT_IMGS = [
    "https://cdn.jsdelivr.net/gh/AtlasEvermore/nutripilot@597f23c7f04f/site/genou/img/atlas/01-coussin.jpg",
    "https://cdn.jsdelivr.net/gh/AtlasEvermore/nutripilot@597f23c7f04f/site/genou/img/atlas/02-sans-avec.jpg",
    "https://cdn.jsdelivr.net/gh/AtlasEvermore/nutripilot@597f23c7f04f/site/genou/img/atlas/03-avant-apres.jpg",
    "https://cdn.jsdelivr.net/gh/AtlasEvermore/nutripilot@597f23c7f04f/site/genou/img/atlas/04-sangle.jpg",
    "https://cdn.jsdelivr.net/gh/AtlasEvermore/nutripilot@597f23c7f04f/site/genou/img/atlas/05-pour-qui.jpg",
    "https://cdn.jsdelivr.net/gh/AtlasEvermore/nutripilot@597f23c7f04f/site/genou/img/atlas/06-matin.jpg",
    "https://cdn.jsdelivr.net/gh/AtlasEvermore/nutripilot@597f23c7f04f/site/genou/img/atlas/07-comparaison.jpg",
    "https://cdn.jsdelivr.net/gh/AtlasEvermore/nutripilot@597f23c7f04f/site/genou/img/atlas/08-respirer.jpg",
    "https://cdn.jsdelivr.net/gh/AtlasEvermore/nutripilot@597f23c7f04f/site/genou/img/atlas/09-entretien.jpg",
    "https://cdn.jsdelivr.net/gh/AtlasEvermore/nutripilot@597f23c7f04f/site/genou/img/atlas/13-60-nuits.jpg",
    "https://cdn.jsdelivr.net/gh/AtlasEvermore/nutripilot@597f23c7f04f/site/genou/img/atlas/14-jambes.jpg",
]
const LINK3 = "https://buy.stripe.com/28E00igR0fJ58ua1Pi0sU1k"
const COLORS = [
    { k: "violet", n: "Violet", c: "#B8A4E3" },
    { k: "noir", n: "Noir", c: "#1F1F22" },
    { k: "blanc", n: "Blanc", c: "#F6F5F1" },
    { k: "beige", n: "Beige", c: "#D9C6A5" },
    { k: "marron", n: "Marron", c: "#7A5236" },
    { k: "gris", n: "Gris", c: "#9CA1A8" },
    { k: "rouge", n: "Rouge", c: "#B3262E" },
]
const colorName = (k: string) => (COLORS.find((x) => x.k === k) || COLORS[0]).n
const LINK1 = "https://buy.stripe.com/5kQbJ06cm2Wjh0GbpS0sU0G"
const LINK2 = "https://buy.stripe.com/bJedR89oy7czbGm65y0sU1E"

const COMBO: Record<string, string> = {
    "1_1_0_0": "https://buy.stripe.com/7sY4gyeIS68veSy9hK0sU0I",
    "1_0_1_0": "https://buy.stripe.com/fZufZg1W69kHaCi51u0sU0J",
    "1_0_2_0": "https://buy.stripe.com/00w00i0S268vbGm65y0sU0K",
    "1_0_0_1": "https://buy.stripe.com/4gM00i0S2bsP5hY51u0sU0L",
    "1_1_1_0": "https://buy.stripe.com/9B6dR89oydAXcKq51u0sU0M",
    "1_1_2_0": "https://buy.stripe.com/7sY5kCasC8gD4dUdy00sU0N",
    "1_1_0_1": "https://buy.stripe.com/5kQ4gyeISfJ5h0GeC40sU0O",
    "1_0_1_1": "https://buy.stripe.com/dRm7sK1W6dAXfWC51u0sU0P",
    "1_0_2_1": "https://buy.stripe.com/5kQbJ00S2aoLeSyfG80sU0Q",
    "1_1_1_1": "https://buy.stripe.com/fZufZgasCaoLfWCdy00sU0R",
    "1_1_2_1": "https://buy.stripe.com/fZubJ0cAK1SfeSy0Le0sU0S",
    "2_1_0_0": "https://buy.stripe.com/6oU14m8kufJ511IgKc0sU1O",
    "2_0_1_0": "https://buy.stripe.com/bJe28qasCdAX11I9hK0sU1G",
    "2_0_2_0": "https://buy.stripe.com/8x2fZgcAK7czh0G9hK0sU1I",
    "2_0_0_1": "https://buy.stripe.com/14A7sK0S27cz5hYeC40sU1F",
    "2_1_1_0": "https://buy.stripe.com/3cI3cugR0fJ54dUfG80sU1Q",
    "2_1_2_0": "https://buy.stripe.com/eVq9ASbwG40neSy65y0sU1S",
    "2_1_0_1": "https://buy.stripe.com/3cIbJ0cAK8gD39Q0Le0sU1P",
    "2_0_1_1": "https://buy.stripe.com/6oU4gyfMW40nfWCbpS0sU1H",
    "2_0_2_1": "https://buy.stripe.com/5kQcN430absP8ua8dG0sU1J",
    "2_1_1_1": "https://buy.stripe.com/5kQdR89oyaoL7q6gKc0sU1R",
    "2_1_2_1": "https://buy.stripe.com/fZubJ058i54r6m265y0sU1T",
    "1_0_3_0": "https://buy.stripe.com/28E9AS9oy40nbGmctW0sU14",
    "1_0_4_0": "https://buy.stripe.com/6oU00i0S2eF139QfG80sU15",
    "1_0_3_1": "https://buy.stripe.com/aFa3cu1W6dAX9yefG80sU16",
    "1_0_4_1": "https://buy.stripe.com/00w7sKbwGfJ525M8dG0sU17",
    "1_1_3_0": "https://buy.stripe.com/4gMaEW1W668v4dU9hK0sU18",
    "1_1_4_0": "https://buy.stripe.com/3cI8wO1W654r7q6gKc0sU19",
    "1_1_3_1": "https://buy.stripe.com/cNicN46cm40nh0G1Pi0sU1a",
    "1_1_4_1": "https://buy.stripe.com/aFa8wObwGbsPdOuctW0sU1b",
    "2_0_3_0": "https://buy.stripe.com/7sY00i58i9kH8uafG80sU1K",
    "2_0_4_0": "https://buy.stripe.com/4gMcN46cmcwTfWCeC40sU1M",
    "2_0_3_1": "https://buy.stripe.com/bJe9AS0S27cz9ye65y0sU1L",
    "2_0_4_1": "https://buy.stripe.com/9B628q8ku7cz4dUalO0sU1N",
    "2_1_3_0": "https://buy.stripe.com/aFafZg9oyeF1bGm79C0sU1U",
    "2_1_4_0": "https://buy.stripe.com/6oU7sKdEOcwT4dUeC40sU1W",
    "2_1_3_1": "https://buy.stripe.com/fZu14m0S2eF125M8dG0sU1V",
    "2_1_4_1": "https://buy.stripe.com/fZu8wOeISfJ539QeC40sU1X",
    "3_0_0_1": "https://buy.stripe.com/8x2cN4cAK8gDdOu1Pi0sU1l",
    "3_0_1_0": "https://buy.stripe.com/aFadR830acwTcKqctW0sU1m",
    "3_0_1_1": "https://buy.stripe.com/fZu28qcAKgN98ua9hK0sU1n",
    "3_0_2_0": "https://buy.stripe.com/aFaaEW58i1SfaCigKc0sU1o",
    "3_0_2_1": "https://buy.stripe.com/6oUdR89oy54r7q62Tm0sU1p",
    "3_0_3_0": "https://buy.stripe.com/6oUfZg1W60Ob7q6gKc0sU1q",
    "3_0_3_1": "https://buy.stripe.com/14A6oG30absP25M51u0sU1r",
    "3_0_4_0": "https://buy.stripe.com/3cIfZg44egN94dUctW0sU1s",
    "3_0_4_1": "https://buy.stripe.com/4gMfZg44ecwT9ye0Le0sU1t",
    "3_1_0_0": "https://buy.stripe.com/3cI6oGcAK8gDh0GbpS0sU1u",
    "3_1_0_1": "https://buy.stripe.com/5kQ3cu9oygN9fWC0Le0sU1v",
    "3_1_1_0": "https://buy.stripe.com/9B6eVcfMWeF125MalO0sU1w",
    "3_1_1_1": "https://buy.stripe.com/14A3cu44e2WjbGm51u0sU1x",
    "3_1_2_0": "https://buy.stripe.com/9B6eVcgR068v25MalO0sU1y",
    "3_1_2_1": "https://buy.stripe.com/bJeaEW44ebsPfWC8dG0sU1z",
    "3_1_3_0": "https://buy.stripe.com/00w4gy8ku7cz5hY65y0sU1A",
    "3_1_3_1": "https://buy.stripe.com/eVqcN444e9kH4dU9hK0sU1B",
    "3_1_4_0": "https://buy.stripe.com/cNi7sK0S254reSy0Le0sU1C",
    "3_1_4_1": "https://buy.stripe.com/cNi14masC2WjaCibpS0sU1D",
}
const MASK_PRICE = 19
const MASK_WAS = 39
const HOUSSE_PRICE = 49
const SAC_PRICE = 29

const src = (img: any) => (typeof img === "string" && img ? img : img && typeof img === "object" && img.src ? img.src : "")
const eur = (n: number) => n.toFixed(2).replace(".", ",") + " €"

/**
 * @framerSupportedLayoutWidth any-prefer-fixed
 * @framerSupportedLayoutHeight auto
 */
export default function CoussinGenoux(props) {
    const {
        brandName = "ATLAS EVERMORE",
        image1, image2, image3, image4, image5,
        
        link1 = "", link2 = "", link3 = "",
        showV2 = false, v2Price = 5,
        deliveryText = "Livraison suivie offerte · 5 à 8 jours ouvrés",
        supportEmail = "support@atlasevermore.com",
        promoEnd = "2026-12-24T23:59:00+01:00",
        promoLabel = "OFFRE DE NOËL",
        showNotes = true,
        style,
    } = props
    // Prix fixés ici pour rester identiques aux liens Stripe (ignorent les anciennes valeurs du panneau Framer)
    const productName = "Coussin Atlas Evermore™"
    const price1 = 39.9, was1 = 79.8, price2 = 59.85, was2 = 79.8, price3 = 79.8, was3 = 119.7

    const custom = [image1, image2, image3, image4, image5].map(src).filter(Boolean)
    const imgs = custom.length ? custom : DEFAULT_IMGS
    const OFFERS = [
        { id: "1", t: "1 coussin", s: "Housse zippée incluse", p: price1, w: was1, q: 1, link: link1 || LINK1 },
        { id: "2", t: "2 coussins · 2e à −50 %", s: `${eur(price2 / 2)} le coussin · un pour chaque côté du lit`, p: price2, w: was2, q: 2, link: link2 || LINK2, tag: "Meilleure offre" },
        { id: "3", t: "3 coussins · 2 achetés = 1 offert", s: `${eur(price3 / 3)} le coussin · pour toute la famille`, p: price3, w: was3, q: 3, link: link3 || LINK3 },
    ]
    const [sel, setSel] = useState("2")
    const [v2, setV2] = useState(false)
    const [img, setImg] = useState(0)
    const trackRef = useRef<HTMLDivElement>(null)
    const thumbsRef = useRef<HTMLDivElement>(null)
    // Galerie : glisser au doigt / à la souris (scroll-snap), flèches et miniatures synchronisées
    const go = (i: number) => {
        const n = imgs.length || 1
        const j = ((i % n) + n) % n
        setImg(j)
        const t = trackRef.current
        if (t) t.scrollTo({ left: j * t.clientWidth, behavior: "smooth" })
    }
    const onTrackScroll = () => {
        const t = trackRef.current
        if (!t || !t.clientWidth) return
        const i = Math.round(t.scrollLeft / t.clientWidth)
        if (i !== img && i >= 0 && i < imgs.length) setImg(i)
    }
    const drag = useRef<{ x: number; l: number; on: boolean; moved: boolean }>({ x: 0, l: 0, on: false, moved: false })
    const onDown = (e: any) => {
        const t = trackRef.current
        if (!t || e.pointerType !== "mouse") return
        drag.current = { x: e.clientX, l: t.scrollLeft, on: true, moved: false }
        t.style.scrollSnapType = "none"
    }
    const onMove = (e: any) => {
        const t = trackRef.current, d = drag.current
        if (!t || !d.on) return
        const dx = e.clientX - d.x
        if (Math.abs(dx) > 4) d.moved = true
        t.scrollLeft = d.l - dx
    }
    const onUp = () => {
        const t = trackRef.current, d = drag.current
        if (!t || !d.on) return
        d.on = false
        t.style.scrollSnapType = ""
        go(Math.round(t.scrollLeft / t.clientWidth))
    }
    useEffect(() => {
        const th = thumbsRef.current
        const b = th && (th.children[img] as HTMLElement)
        if (th && b) {
            const l = b.offsetLeft - th.offsetLeft, r = l + b.offsetWidth
            if (l < th.scrollLeft) th.scrollTo({ left: l - 8, behavior: "smooth" })
            else if (r > th.scrollLeft + th.clientWidth) th.scrollTo({ left: r - th.clientWidth + 8, behavior: "smooth" })
        }
    }, [img])
    const [cart, setCart] = useState<any>(null)
    const [open, setOpen] = useState(false)
    const [tab, setTab] = useState("Produit")
    const [left, setLeft] = useState("")
    const [err, setErr] = useState("")
    const [paid, setPaid] = useState(false)
    const [mask, setMask] = useState(false)
    const [housse, setHousse] = useState(0)
    const [sac, setSac] = useState(false)
    const [colors, setColors] = useState<string[]>(["violet", "violet", "violet"])
    const setColor = (i: number, k: string) => setColors((cs) => cs.map((c, j) => (j === i ? k : c)))
    const off = OFFERS.find((o) => o.id === sel) || OFFERS[0]
    const price = off.p + (showV2 && v2 ? v2Price * off.q : 0)

    const pageTotal = price + (mask ? MASK_PRICE : 0)
    const cartTotal = (c: any) => (c ? c.price + (c.mask ? MASK_PRICE : 0) + c.housse * HOUSSE_PRICE + (c.sac ? SAC_PRICE : 0) : 0)
    // Lignes du panier pour GA4 (rapports e-commerce) et Meta (contents)
    const cartItems = (c: any) => {
        if (!c) return []
        const it: any[] = [{ item_id: "coussin_" + c.id, item_name: productName + " — " + c.t, item_brand: "Atlas Evermore", item_category: "Sommeil", item_category2: "Coussin genoux", item_variant: (c.colors || []).join("/") || "violet", price: Number(c.price) || 0, quantity: 1 }]
        if (c.mask) it.push({ item_id: "masque", item_name: "Masque de Sommeil 100% Occultant", item_brand: "Atlas Evermore", item_category: "Sommeil", item_category2: "Accessoire", price: MASK_PRICE, quantity: 1 })
        if (c.housse) it.push({ item_id: "housse", item_name: "Housse de rechange", item_brand: "Atlas Evermore", item_category: "Sommeil", item_category2: "Accessoire", price: HOUSSE_PRICE, quantity: c.housse })
        if (c.sac) it.push({ item_id: "sac", item_name: "Sac de transport", item_brand: "Atlas Evermore", item_category: "Sommeil", item_category2: "Accessoire", price: SAC_PRICE, quantity: 1 })
        return it
    }
    const track = (ev: string, value: number, items: any[], ga?: string, extra: any = {}, done?: () => void) => {
        const w = window as any
        // Pixel UTMify actif : il envoie lui-même ViewContent et InitiateCheckout (navigateur + API de Conversions, même eventID).
        // On n'envoie le nôtre au Meta que s'il n'est pas parti (0,9 s pour IC, 20 s pour ViewContent), pour ne jamais compter deux fois.
        const utmWait = w.__aeUtmify ? (ev === "InitiateCheckout" ? 900 : ev === "ViewContent" ? 20000 : 0) : 0
        const utmIc = ev === "InitiateCheckout" && utmWait > 0
        let called = false, gaDone = !done, minDone = !utmIc
        const fin = () => { if (!called && gaDone && minDone) { called = true; done && done() } }
        try {
            const eid = extra.eventID || ev + "_" + Date.now() + "_" + Math.random().toString(36).slice(2, 8)
            const v = Math.round((Number(value) || 0) * 100) / 100
            const fb = () => { if (typeof w.fbq === "function") w.fbq("track", ev, { value: v, currency: "EUR", content_type: "product", content_name: productName, content_category: "Sommeil > Coussin genoux", content_ids: items.map((i) => i.item_id), contents: items.map((i) => ({ id: i.item_id, quantity: i.quantity, item_price: i.price })), num_items: items.reduce((n, i) => n + (i.quantity || 1), 0) }, { eventID: eid }) }
            if (utmWait) setTimeout(() => { try { if (!(w.__aeFbSent && w.__aeFbSent(ev))) fb() } catch (e) {} minDone = true; fin() }, utmWait)
            else fb()
            if (ga && typeof w.gtag === "function") {
                const p: any = { currency: "EUR", value: v, items, transport_type: "beacon" }
                if (extra.transaction_id) p.transaction_id = extra.transaction_id
                if (done) { p.event_callback = () => { gaDone = true; fin() }; p.event_timeout = 1500 }
                w.gtag("event", ga, p)
            } else gaDone = true
        } catch (e) { gaDone = true; minDone = true }
        if (done) setTimeout(() => { gaDone = true; minDone = true; fin() }, 2000)
    }

    useEffect(() => {
        // Mémorise l'origine (UTM / fbclid / gclid) pour la retrouver au paiement
        try {
            const q0 = new URLSearchParams(window.location.search)
            ;["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "utm_id", "fbclid", "gclid"].forEach((k) => { const v = q0.get(k); if (v) localStorage.setItem(k, v) })
        } catch (e) {}
        track("ViewContent", price2, cartItems({ ...OFFERS[1], price: price2, colors: ["violet", "violet"] }), "view_item")
        // Visiteur engagé (30 s sur la page ou 60 % de scroll) : signal pour audiences et optimisation
        let engaged = false
        const engage = () => {
            if (engaged) return
            engaged = true
            try { const w = window as any; if (typeof w.fbq === "function") w.fbq("trackCustom", "VisiteurEngage", { content_name: productName }); if (typeof w.gtag === "function") w.gtag("event", "visiteur_engage", { content: "coussin" }) } catch (e) {}
        }
        const et = setTimeout(engage, 30000)
        const onScroll = () => { const h = document.documentElement; if ((h.scrollTop + window.innerHeight) / h.scrollHeight > 0.6) engage() }
        window.addEventListener("scroll", onScroll, { passive: true })
        const end = new Date(promoEnd).getTime()
        const tick = () => {
            const d = end - Date.now()
            if (d <= 0) return setLeft("")
            const h = Math.floor(d / 36e5), m = Math.floor((d % 36e5) / 6e4), s = Math.floor((d % 6e4) / 1e3)
            setLeft(`${Math.floor(h / 24)} j ${h % 24} h ${String(m).padStart(2, "0")} min ${String(s).padStart(2, "0")} s`)
        }
        tick()
        try {
            const q = new URLSearchParams(window.location.search)
            const sid = q.get("session_id") || ""
            if (q.get("checkout") === "success" && sid) {
                setPaid(true)
                const done = localStorage.getItem("ae_genou_purchase_" + sid)
                if (!done) {
                    let last: any = {}
                    try { last = JSON.parse(localStorage.getItem("ae_genou_last") || "{}") } catch (e) {}
                    const value = Number(last.value) || price2
                    const items = last.items && last.items.length ? last.items : cartItems({ ...OFFERS[1], price: price2, colors: [] })
                    track("Purchase", value, items, "purchase", { eventID: sid, transaction_id: sid })
                    localStorage.setItem("ae_genou_purchase_" + sid, "1")
                }
            }
        } catch (e) {}
        const iv = setInterval(tick, 1000)
        return () => { clearInterval(iv); clearTimeout(et); window.removeEventListener("scroll", onScroll) }
    }, [])

    const add = () => {
        setErr("")
        const c = { ...off, price, v2: showV2 && v2, mask, housse, sac, colors: colors.slice(0, off.q) }
        setCart(c)
        setOpen(true)
        track("AddToCart", cartTotal(c), cartItems(c), "add_to_cart")
    }

    const checkout = () => {
        const key = `${cart?.id}_${cart?.mask ? 1 : 0}_${Math.min(4, cart?.housse || 0)}_${cart?.sac ? 1 : 0}`
        const target = key.endsWith("_0_0_0") ? cart?.link : COMBO[key]
        if (!target || !/^https:\/\//.test(target)) {
            setErr("Le paiement n'est pas encore configuré pour cette offre.")
            return
        }
        try {
            const u = new URL(target)
            const q = new URLSearchParams(window.location.search)
            // client_reference_id au format UTMify (source__medium__campaign__content__term, IDs après le dernier "|")
            // suivi de la commande (offre + couleurs) pour la préparation des colis
            const utm = (k: string) => { let v = q.get(k); if (!v) try { v = localStorage.getItem(k) } catch (e) {} return v || "" }
            const pick = (v: string) => { if (!v) return ""; const t = v.split("::")[0]; return (t.includes("|") ? t.substring(t.lastIndexOf("|") + 1) : t).replace(/[^A-Za-z0-9_-]/g, "") }
            const order = `ae-${key.replace(/_/g, "-")}-${(cart.colors || []).join("-")}`
            const parts = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"].map((k) => pick(utm(k)).slice(0, 34))
            const ref = parts.some((p) => p) ? `${parts.join("__").slice(0, 196 - order.length)}__${order}` : `atlas_genou_${key.replace(/_/g, "-")}_${(cart.colors || []).join("-")}`
            u.searchParams.set("client_reference_id", ref.slice(0, 200))
            ;["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "utm_id"].forEach((k) => {
                let v = q.get(k)
                if (!v) try { v = localStorage.getItem(k) } catch (e) {}
                if (v) u.searchParams.set(k, v.replace(/[^A-Za-z0-9_-]/g, "").slice(0, 150))
            })
            const items = cartItems(cart)
            try { localStorage.setItem("ae_genou_last", JSON.stringify({ id: cart.id, value: cartTotal(cart), colors: cart.colors, items, ts: Date.now() })) } catch (e) {}
            // Redirection dès que GA4 a reçu begin_checkout (max 1,6 s)
            track("InitiateCheckout", cartTotal(cart), items, "begin_checkout", {}, () => window.location.assign(u.toString()))
        } catch (e) {
            setErr("Lien de paiement invalide.")
        }
    }

    const Note = ({ children }) => null
    const promoTxt = left ? `${promoLabel} · 2e coussin à −50 % · fin dans ${left}` : "2e coussin à −50 %"

    return (
        <div className="gx" style={style}>
            <style>{CSS}</style>
            <div className="top">{promoTxt}</div>
            {paid && (
                <div style={{ background: "#ECFDF5", color: "#065F46", textAlign: "center", padding: "14px 16px", fontWeight: 700, borderBottom: "1px solid #A7F3D0" }}>
                    ✓ Merci ! Votre commande est confirmée. Vous recevrez un e-mail de confirmation, puis le suivi de votre colis.
                </div>
            )}
            <header>
                <div className="logo">{brandName}</div>
                <button className="pill" type="button" onClick={() => cart && setOpen(true)}>Panier ({cart ? cart.q : 0})</button>
            </header>

            <section className="buy" id="produit">
                <div>
                    <div className="gal">
                        <span className="badge">2e à<br />−50 %</span>
                        {imgs.length ? (
                            <>
                                <div className="track" ref={trackRef} onScroll={onTrackScroll} onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerLeave={onUp}>
                                    {imgs.map((s, i) => (
                                        <img key={i} src={s} alt={i === 0 ? productName : `${productName} — photo ${i + 1}`} loading={i < 2 ? "eager" : "lazy"} draggable={false} />
                                    ))}
                                </div>
                                {imgs.length > 1 && (
                                    <>
                                        <button type="button" className="nav prev" aria-label="Photo précédente" onClick={() => go(img - 1)}>‹</button>
                                        <button type="button" className="nav next" aria-label="Photo suivante" onClick={() => go(img + 1)}>›</button>
                                        <span className="count">{img + 1} / {imgs.length}</span>
                                    </>
                                )}
                            </>
                        ) : (
                            <svg viewBox="0 0 600 600" role="img" aria-label="Coussin entre les genoux d'une personne qui dort sur le côté">
                                <rect width="600" height="600" fill="#EEF2F6" />
                                <rect x="40" y="380" width="520" height="70" rx="22" fill="#e7e1d6" />
                                <ellipse cx="150" cy="330" rx="46" ry="40" fill="#e9c6a8" />
                                <path d="M190 330 C260 300 330 310 380 330 L470 330 C500 330 520 350 515 372 L200 372 C185 360 182 345 190 330Z" fill="#7a93ad" />
                                <path d="M380 330 L480 300 C505 294 520 312 510 330 L470 345Z" fill="#6b84a0" />
                                <rect x="395" y="318" width="70" height="44" rx="18" fill="#fff" stroke="#b8c0cb" strokeWidth="2" />
                                <rect x="396" y="336" width="68" height="8" rx="4" fill="#047857" />
                                <line x1="150" y1="352" x2="500" y2="352" stroke="#047857" strokeWidth="3" strokeDasharray="8 7" />
                                <text x="300" y="500" textAnchor="middle" fontFamily="Inter" fontSize="18" fill="#4B5563">Ajoutez les photos du fournisseur dans Framer</text>
                            </svg>
                        )}
                    </div>
                    {imgs.length > 1 && (
                        <div className="thumbs" ref={thumbsRef}>
                            {imgs.map((s, i) => (
                                <button key={i} type="button" aria-label={`Voir la photo ${i + 1}`} aria-pressed={i === img} onClick={() => go(i)}><img src={s} alt="" loading="lazy" /></button>
                            ))}
                        </div>
                    )}
                </div>

                <div>
                    <h1 style={{ fontSize: "clamp(27px,3.4vw,40px)", fontWeight: 800 }}>{productName}</h1>
                    <p style={{ margin: "6px 0 0", fontSize: 18, color: "var(--mut)" }}>Le geste simple qui met fin aux réveils douloureux quand on dort sur le côté.</p>
                    <div className="rate"><span className="stars">★★★★★</span><b>4,9/5</b><span style={{ color: "var(--mut)" }}>· 4.832 avis clients Atlas Evermore</span><span className="demand">Forte demande</span></div>
                    <Note>À valider : avis de la marque, pas encore du coussin genoux</Note>
                    <div className="price"><span className="now">{eur(price)}</span><s>{eur(off.w)}</s><span className="off">-{Math.round((1 - off.p / off.w) * 100)}%</span></div>
                    {mask && <div className="ptot">Total avec le masque : <b key={pageTotal} className="bump">{eur(pageTotal)}</b></div>}
                    <div className="ben">
                        <div><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 3v18M7 8h10M7 16h10" /></svg>Hanches et dos alignés</div>
                        <div><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="8" cy="12" r="4" /><circle cx="16" cy="12" r="4" /></svg>Genoux qui ne s'écrasent plus</div>
                        <div><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="4" y="9" width="16" height="7" rx="3" /><path d="M4 12h16" /></svg>Reste en place toute la nuit</div>
                        <div><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 18h16M6 14a6 6 0 0 1 12 0" /></svg>Réveil sans raideur</div>
                    </div>
                    {showV2 && (
                        <label className="v2"><input type="checkbox" checked={v2} onChange={(e) => setV2(e.target.checked)} /><span><b>Version Fraîcheur</b> · housse alvéolée respirante, zip renforcé, sangle améliorée<br /><small style={{ color: "var(--mut)" }}>+{eur(v2Price)} seulement</small></span></label>
                    )}
                    {left && <div className="bf"><span><b>{promoLabel} :</b> 2e coussin à −50 %</span><span>Temps restant : <b>{left}</b></span></div>}
                    <div className="offers">
                        {OFFERS.map((o) => (
                            <button key={o.id} type="button" className="offer" aria-pressed={o.id === sel} onClick={() => setSel(o.id)}>
                                {o.tag && <span className="tag">{o.tag}</span>}
                                <span><span className="t">{o.t}</span><br /><span className="s">{o.s}</span></span>
                                <span className="p">{eur(o.p + (showV2 && v2 ? v2Price * o.q : 0))}<s>{eur(o.w)}</s></span>
                            </button>
                        ))}
                    </div>
                    <div className="who" role="group" aria-label="Pour qui">
                        <button type="button" aria-pressed={sel === "1"} onClick={() => setSel("1")}>Pour moi</button>
                        <button type="button" aria-pressed={sel === "2"} onClick={() => setSel("2")}>Pour nous deux</button>
                    </div>
                    <div className="colors">
                        {Array.from({ length: off.q }).map((_, i) => (
                            <div key={i} className="crow">
                                <div className="clab">{off.q > 1 ? `Coussin ${i + 1} · ` : "Couleur : "}<b>{colorName(colors[i])}</b></div>
                                <div className="sw" role="radiogroup" aria-label={off.q > 1 ? `Couleur du coussin ${i + 1}` : "Couleur"}>
                                    {COLORS.map((c) => (
                                        <button key={c.k} type="button" role="radio" aria-checked={colors[i] === c.k} aria-label={c.n} title={c.n} onClick={() => setColor(i, c.k)} style={{ background: c.c }} />
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                    <label style={{ display: "flex", gap: 12, alignItems: "flex-start", border: "2px dashed #B91C1C", background: "#FEF2F2", borderRadius: 14, padding: "12px 14px", margin: "6px 0 10px", cursor: "pointer" }}>
                        <input type="checkbox" checked={mask} onChange={(e) => setMask(e.target.checked)} style={{ width: 22, height: 22, marginTop: 2, accentColor: "#B91C1C" }} />
                        <span><b>🎁 OUI ! Ajouter le Masque de Sommeil 100% Occultant (+{MASK_PRICE}€ au lieu de {MASK_WAS}€)</b><br /><span style={{ fontSize: 13, color: "var(--mut)" }}>Obscurité totale, zéro pression sur les yeux. Idéal pour un sommeil profond. Économisez {MASK_WAS - MASK_PRICE}€.</span></span>
                    </label>
                    <button className="cta" type="button" onClick={add}>AJOUTER AU PANIER · <span key={pageTotal} className="bump">{eur(pageTotal)}</span></button>
                    <div className="tb" aria-label="Garanties">
                        <div><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="4" y="11" width="16" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg><span><b>Paiement 100 % sécurisé</b><small>Crypté SSL · Stripe</small></span></div>
                        <div><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 7h11v9H3z" /><path d="M14 10h4l3 3v3h-7z" /><circle cx="7" cy="18" r="2" /><circle cx="17" cy="18" r="2" /></svg><span><b>Livraison suivie offerte</b><small>Numéro de suivi par e-mail</small></span></div>
                        <div><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" /></svg><span><b>60 nuits pour essayer</b><small>Satisfait ou remboursé</small></span></div>
                        <div><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 5h16v11H8l-4 4z" /></svg><span><b>Service client en français</b><small>Réponse sous 24 h</small></span></div>
                    </div>
                    <div className="pay" aria-label="Moyens de paiement"><span>CB</span><span>VISA</span><span>Mastercard</span><span>Apple Pay</span><span>Google Pay</span></div>
                    <p className="tbn">Droit de rétractation de 14 jours · Paiement traité par Stripe, vos données bancaires ne sont jamais stockées</p>
                    <p className="small">Satisfait ou remboursé · 60 nuits pour essayer</p>
                    <p className="small">{deliveryText}</p>
                    <Note>À valider : délai réel du fournisseur</Note>
                    <div style={{ marginTop: 14 }}>
                        <details><summary>Caractéristiques</summary><ul><li>Mousse haute densité qui ne s'écrase pas</li><li>Sangle réglable qui le garde entre les genoux</li><li>Housse zippée lavable à 40 °C</li></ul></details>
                        <details><summary>Dimensions et réglages</summary><p>La sangle s'ajuste à toutes les tailles de jambes.</p><Note>À compléter : dimensions de la fiche fournisseur</Note></details>
                        <details style={{ borderBottom: "1px solid var(--line)" }}><summary>Livraison et retours</summary><p>Livraison suivie offerte en France. 60 nuits pour l'essayer chez vous : s'il ne vous soulage pas, écrivez-nous et nous vous remboursons.</p></details>
                    </div>
                </div>
            </section>

            <div className="strip"><span>Nuits sans réveil douloureux</span><span>Colonne alignée toute la nuit</span><span>60 nuits pour essayer</span></div>



            <section className="band" style={{ background: "var(--card)" }}><div className="wrap">
                <h2 className="center">Ce n'est pas vous le problème. C'est la position dans laquelle vous dormez.</h2>
                <p className="lead center">Couché sur le côté sans rien entre les jambes, le genou du dessus tombe vers le matelas. Le bassin pivote, le bas du dos se tord, et vos muscles restent contractés toute la nuit. Au réveil : la hanche qui lance, le dos bloqué, la nuque raide.</p>
                <div className="fig">
                    <svg viewBox="0 0 800 300" role="img" aria-label="Sans coussin la colonne se tord, avec le coussin elle reste droite">
                        <line x1="400" y1="20" x2="400" y2="280" stroke="#E7E2DA" strokeWidth="2" />
                        <circle cx="50" cy="140" r="22" fill="#e9c6a8" />
                        <path d="M80 140 C150 110, 220 175, 300 185" stroke="#7a93ad" strokeWidth="32" fill="none" strokeLinecap="round" />
                        <path d="M80 140 C150 110, 220 175, 300 185" stroke="#B91C1C" strokeWidth="3" fill="none" strokeDasharray="7 6" />
                        <path d="M300 185 L350 225" stroke="#6b84a0" strokeWidth="24" fill="none" strokeLinecap="round" />
                        <text x="200" y="270" textAnchor="middle" fontFamily="Inter" fontWeight="700" fontSize="17" fill="#B91C1C">Sans : bassin qui pivote, dos tordu</text>
                        <circle cx="450" cy="140" r="22" fill="#e9c6a8" />
                        <path d="M480 140 L700 140" stroke="#7a93ad" strokeWidth="32" fill="none" strokeLinecap="round" />
                        <path d="M480 140 L700 140" stroke="#047857" strokeWidth="3" fill="none" strokeDasharray="7 6" />
                        <path d="M700 140 L760 136" stroke="#6b84a0" strokeWidth="24" fill="none" strokeLinecap="round" />
                        <rect x="683" y="124" width="38" height="32" rx="10" fill="#fff" stroke="#047857" strokeWidth="2" />
                        <text x="600" y="270" textAnchor="middle" fontFamily="Inter" fontWeight="700" fontSize="17" fill="#047857">Avec : colonne et bassin alignés</text>
                    </svg>
                </div>
            </div></section>

            <section className="band"><div className="wrap">
                <h2 className="center">Un soutien pour chaque douleur</h2>
                <p className="lead center">Des douleurs qu'on ne veut plus vivre au réveil.</p>
                <div className="grid">{PAINS.map((p) => <div className="card" key={p[0]}><h3>{p[0]}</h3><p>{p[1]}</p></div>)}</div>
            </div></section>

            <section className="band" style={{ background: "var(--card)" }}><div className="wrap">
                <h2 className="center">7 nuits pour sentir la différence</h2>
                <p className="lead center">Après des mois de mauvaise posture, votre corps réapprend l'alignement. C'est progressif, et c'est bon signe.</p>
                <div className="tl">{TL.map((t) => <div className="card" key={t[0] as string}><div className="n">{t[0]}</div><h3>{t[1]}</h3><div className="meter"><i style={{ width: `${t[3]}%` }} /></div><p>{t[2]}</p></div>)}</div>
            </div></section>

            <section className="band"><div className="wrap">
                <h2 className="center">Conçu pour rester efficace jusqu'au matin</h2>
                <div className="grid">
                    <div className="card"><h3>Écart calibré entre les genoux</h3><p>Garde vos cuisses dans l'axe des hanches : le bassin reste neutre au lieu de basculer.</p></div>
                    <div className="card"><h3>Mousse haute densité</h3><p>Ne s'aplatit pas sous le poids des jambes, nuit après nuit.</p></div>
                    <div className="card"><h3>Sangle réglable</h3><p>Vous vous retournez, il suit. Fini le coussin retrouvé par terre à 3h du matin.</p></div>
                </div>
                <p className="center"><Note>À valider : caractéristiques exactes du modèle fournisseur</Note></p>
            </div></section>

            <section className="band" style={{ background: "var(--card)" }}><div className="wrap">
                <h2 className="center">Mieux dormir dès ce soir</h2>
                <div className="steps">
                    <div className="card"><div className="k">1</div><h3>Détachez la sangle</h3><p>Un clip, rien d'autre.</p></div>
                    <div className="card"><div className="k">2</div><h3>Placez-le entre vos genoux</h3><p>Ajustez la sangle à votre jambe.</p></div>
                    <div className="card"><div className="k">3</div><h3>Dormez sur le côté</h3><p>Gauche ou droite : il reste en place.</p></div>
                </div>
            </div></section>

            <section className="band"><div className="wrap">
                <h2 className="center">Pourquoi les autres coussins échouent</h2>
                <p className="lead center">Un coussin entre les genoux ne sert à rien s'il glisse ou s'écrase pendant la nuit.</p>
                <table><thead><tr><th>Critère</th><th>{brandName === "ATLAS EVERMORE" ? "Atlas Evermore" : brandName}</th><th>Coussin classique</th></tr></thead>
                    <tbody>{CMP.map((r) => <tr key={r[0]}><td>{r[0]}</td><td className="y">✓ {r[1]}</td><td className="n">✕ {r[2]}</td></tr>)}</tbody></table>
            </div></section>

            <section className="band" style={{ background: "var(--card)" }}><div className="wrap">
                <h2 className="center">Une housse au lavage, l'autre sur votre coussin</h2>
                <p className="lead center">Il reste propre, et vous ne passez jamais une nuit sans lui.</p>
                <div className="steps">
                    <div className="card"><div className="k">1</div><h3>Dézippez</h3><p>La housse s'enlève en quelques secondes.</p></div>
                    <div className="card"><div className="k">2</div><h3>Lavez</h3><p>Machine à 40 °C, séchage à l'air libre.</p></div>
                    <div className="card"><div className="k">3</div><h3>Rezippez</h3><p>Prêt pour la nuit suivante.</p></div>
                </div>
            </div></section>

            <section className="band" id="faq"><div className="wrap">
                <h2 className="center">Tout ce que vous devez savoir</h2>
                <p className="lead center">Réglage, entretien, résultats : les réponses aux questions les plus fréquentes.</p>
                <div className="tabs" role="tablist">{Object.keys(FAQ).map((k) => <button key={k} type="button" role="tab" aria-selected={k === tab} onClick={() => setTab(k)}>{k}</button>)}</div>
                <div className="faq">{FAQ[tab].map((q) => <details key={q[0]}><summary>{q[0]}</summary><p>{tab === "Contact" ? `${q[1]} ${supportEmail}` : q[1]}</p></details>)}</div>
            </div></section>

            <footer>
                <div className="trust">
                    <div><b>Livraison suivie offerte</b><span>Partout en France</span></div>
                    <div><b>4,9/5</b><span>Note moyenne de nos clients</span></div>
                    <div><b>60 nuits pour essayer</b><span>Pas convaincu ? Remboursé</span></div>
                    <div><b>Service client</b><span>Réponse sous 24 h · {supportEmail}</span></div>
                </div>
                <p style={{ textAlign: "center", opacity: 0.6, fontSize: 13, margin: 0 }}>© 2026 Atlas Evermore</p>
            </footer>

            <div className="sticky"><div><b key={pageTotal} className="bump">{eur(pageTotal)}</b><div style={{ fontSize: 12, color: "var(--mut)" }}>{mask ? "masque inclus" : "2e à −50 %"}</div></div><button className="cta" type="button" onClick={add}>AJOUTER AU PANIER</button></div>

            {cart && open && (
                <div className="drawer" onClick={(e) => { if (e.target === e.currentTarget) setOpen(false) }}>
                    <div className="panel" role="dialog" aria-label="Panier">
                        <div className="pb">
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}><b style={{ fontSize: 20 }}>Votre panier</b><button className="pill" type="button" onClick={() => setOpen(false)}>Fermer</button></div>
                        <div className="line" style={{ marginTop: 16 }}><span>{cart.t}{cart.colors && cart.colors.length ? <><br /><small style={{ color: "var(--mut)" }}>Couleur : {cart.colors.map(colorName).join(", ")}</small></> : null}</span><span>{eur(cart.price)}</span></div>
                        {cart.mask && <div className="line"><span>Masque de Sommeil 100% Occultant</span><span>{eur(MASK_PRICE)}</span></div>}
                        {cart.housse > 0 && <div className="line"><span>Housse de rechange × {cart.housse}</span><span>{eur(cart.housse * HOUSSE_PRICE)}</span></div>}
                        {cart.sac && <div className="line"><span>Sac de transport</span><span>{eur(SAC_PRICE)}</span></div>}
                        <div className="line on"><span>Livraison suivie offerte</span><span>✓</span></div>
                        {!cart.mask && (
                            <div className="card" style={{ marginTop: 12 }}>
                                <b>🎁 Complétez votre commande : Masque de Sommeil</b>
                                <p>{MASK_PRICE}€ au lieu de {MASK_WAS}€ — économisez {MASK_WAS - MASK_PRICE}€</p>
                                <button className="pill" type="button" style={{ marginTop: 8 }} onClick={() => setCart({ ...cart, mask: true })}>Ajouter le masque — {MASK_PRICE}€</button>
                            </div>
                        )}
                        <div className="card" style={{ marginTop: 12 }}>
                            <b>✨ Ajouter une Housse de Rechange (+{HOUSSE_PRICE}€ / unité)</b>
                            <p>Gardez toujours une housse propre pendant que l'autre est au lavage.</p>
                            <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 8 }}>
                                <button className="pill" type="button" aria-label="Retirer une housse" onClick={() => setCart({ ...cart, housse: Math.max(0, cart.housse - 1) })}>−</button>
                                <b>{cart.housse}</b>
                                <button className="pill" type="button" aria-label="Ajouter une housse" onClick={() => setCart({ ...cart, housse: Math.min(4, cart.housse + 1) })}>+</button>
                            </div>
                        </div>
                        <div className="card" style={{ marginTop: 12 }}>
                            <b>🧳 Sac de Transport pour Coussin</b>
                            <p>Pour ranger et transporter plus facilement votre coussin Atlas Evermore.</p>
                            <button className="pill" type="button" style={{ marginTop: 8 }} onClick={() => setCart({ ...cart, sac: !cart.sac })}>{cart.sac ? "Retirer le sac" : `Ajouter le sac — ${SAC_PRICE}€`}</button>
                        </div>
                        </div>
                        <div className="pf">
                            <div className="tot"><span>Total TTC</span><span key={cartTotal(cart)} className="bump">{eur(cartTotal(cart))}</span></div>
                            <button className="cta" type="button" style={{ marginTop: 10 }} onClick={checkout}>PAIEMENT SÉCURISÉ · {eur(cartTotal(cart))} →</button>
                            {err && <p className="small" style={{ color: "var(--red)" }}>{err}</p>}
                            <div className="pay" style={{ margin: "8px 0 2px" }}><span>CB</span><span>VISA</span><span>Mastercard</span><span>Apple Pay</span><span>Google Pay</span></div>
                            <p className="tbn">🔒 Paiement 100 % sécurisé · Livraison suivie offerte · 60 nuits satisfait ou remboursé</p>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}

addPropertyControls(CoussinGenoux, {
    productName: { type: ControlType.String, title: "Nom produit", defaultValue: "Coussin Atlas Evermore™" },
    image1: { type: ControlType.ResponsiveImage, title: "Photo 1" },
    image2: { type: ControlType.ResponsiveImage, title: "Photo 2" },
    image3: { type: ControlType.ResponsiveImage, title: "Photo 3" },
    image4: { type: ControlType.ResponsiveImage, title: "Photo 4" },
    image5: { type: ControlType.ResponsiveImage, title: "Photo 5" },
    price1: { type: ControlType.Number, title: "Prix 1 coussin", defaultValue: 39.9, step: 0.1 },
    was1: { type: ControlType.Number, title: "Barré 1", defaultValue: 79.8, step: 0.1 },
    price2: { type: ControlType.Number, title: "Prix 2 coussins", defaultValue: 59.85, step: 0.1 },
    was2: { type: ControlType.Number, title: "Barré 2", defaultValue: 79.8, step: 0.1 },
    price3: { type: ControlType.Number, title: "Prix 3 coussins", defaultValue: 79.8, step: 0.1 },
    was3: { type: ControlType.Number, title: "Barré 3", defaultValue: 119.7, step: 0.1 },
    link1: { type: ControlType.String, title: "Stripe 1 coussin", defaultValue: "" },
    link2: { type: ControlType.String, title: "Stripe 2 coussins", defaultValue: "" },
    link3: { type: ControlType.String, title: "Stripe 3 coussins", defaultValue: "" },
    showV2: { type: ControlType.Boolean, title: "Version Fraîcheur", defaultValue: false },
    v2Price: { type: ControlType.Number, title: "Prix V2 (+)", defaultValue: 5, step: 0.1 },
    deliveryText: { type: ControlType.String, title: "Livraison", defaultValue: "Livraison suivie offerte · 5 à 8 jours ouvrés" },
    promoLabel: { type: ControlType.String, title: "Nom promo", defaultValue: "OFFRE DE NOËL" },
    promoEnd: { type: ControlType.String, title: "Fin promo (ISO)", defaultValue: "2026-12-24T23:59:00+01:00" },
    supportEmail: { type: ControlType.String, title: "E-mail support", defaultValue: "support@atlasevermore.com" },
    showNotes: { type: ControlType.Boolean, title: "Notes de revue", defaultValue: true },
})
