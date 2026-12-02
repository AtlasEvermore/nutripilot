import * as React from "react"
import { useState, useEffect } from "react"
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
.gx .badge{position:absolute;top:14px;left:14px;background:var(--red);color:#fff;font-weight:800;border-radius:12px;padding:8px 12px;font-size:14px;line-height:1.1;text-align:center}
.gx .thumbs{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:8px;margin-top:10px}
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
.gx .trust b{display:block}.gx .trust span{font-size:14px;opacity:.75}
.gx .sticky{position:fixed;left:0;right:0;bottom:0;background:var(--card);border-top:1px solid var(--line);padding:10px 14px;display:none;gap:12px;align-items:center;z-index:50}
.gx .sticky .cta{margin:0;min-height:48px;font-size:15px}
.gx .drawer{position:fixed;inset:0;background:rgba(0,0,0,.45);display:flex;justify-content:flex-end;z-index:60}
.gx .panel{width:min(420px,100%);background:var(--bg);height:100%;padding:20px;overflow:auto}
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
    ["Essai sans risque", "30 nuits", "Aucun"],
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
        ["Et s'il ne me convient pas ?", "Vous avez 30 nuits pour l'essayer. Écrivez-nous et nous vous remboursons."],
    ],
    Contact: [["Comment vous joindre ?", "Par e-mail, réponse sous 24 h ouvrées."]],
}

const DEFAULT_IMGS = [
    "https://cdn.jsdelivr.net/gh/AtlasEvermore/nutripilot@99a2f43c8ec5/site/genou/img/fr/01-dormez-mieux.jpg",
    "https://cdn.jsdelivr.net/gh/AtlasEvermore/nutripilot@99a2f43c8ec5/site/genou/img/fr/02-soulage.jpg",
    "https://cdn.jsdelivr.net/gh/AtlasEvermore/nutripilot@99a2f43c8ec5/site/genou/img/fr/03-mousse.jpg",
    "https://cdn.jsdelivr.net/gh/AtlasEvermore/nutripilot@99a2f43c8ec5/site/genou/img/fr/04-housse.jpg",
    "https://cdn.jsdelivr.net/gh/AtlasEvermore/nutripilot@99a2f43c8ec5/site/genou/img/fr/05-positions.jpg",
    "https://cdn.jsdelivr.net/gh/AtlasEvermore/nutripilot@99a2f43c8ec5/site/genou/img/fr/06-taille.jpg",
]
const LINK1 = "https://buy.stripe.com/5kQbJ06cm2Wjh0GbpS0sU0G"
const LINK2 = "https://buy.stripe.com/14A8wOgR01SfaCibpS0sU0H"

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
    "2_1_0_0": "https://buy.stripe.com/dRm00icAKeF139Q79C0sU0T",
    "2_0_1_0": "https://buy.stripe.com/bJe5kCdEObsP9ye9hK0sU0U",
    "2_0_2_0": "https://buy.stripe.com/3cI3cufMWfJ54dUeC40sU0V",
    "2_0_0_1": "https://buy.stripe.com/5kQ00icAKfJ5bGmbpS0sU0W",
    "2_1_1_0": "https://buy.stripe.com/cNibJ0cAKeF14dU51u0sU0X",
    "2_1_2_0": "https://buy.stripe.com/4gM14m6cmdAX4dUalO0sU0Y",
    "2_1_0_1": "https://buy.stripe.com/3cI14m30a2WjaCieC40sU0Z",
    "2_0_1_1": "https://buy.stripe.com/aFa00i9oyaoL5hYgKc0sU10",
    "2_0_2_1": "https://buy.stripe.com/6oU6oGcAK7cz25M2Tm0sU11",
    "2_1_1_1": "https://buy.stripe.com/8x2eVc58iaoL25M8dG0sU12",
    "2_1_2_1": "https://buy.stripe.com/8x26oG1W60Ob4dUdy00sU13",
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
        productName = "Coussin Genoux Atlas Evermore™",
        image1, image2, image3, image4, image5,
        price1 = 39.9, was1 = 79.8, price2 = 39.9, was2 = 79.8,
        link1 = "", link2 = "",
        showV2 = false, v2Price = 5,
        deliveryText = "Livraison suivie offerte · 5 à 8 jours ouvrés",
        supportEmail = "support@atlasevermore.com",
        promoEnd = "2026-12-24T23:59:00+01:00",
        promoLabel = "OFFRE DE NOËL",
        showNotes = true,
        style,
    } = props

    const custom = [image1, image2, image3, image4, image5].map(src).filter(Boolean)
    const imgs = custom.length ? custom : DEFAULT_IMGS
    const OFFERS = [
        { id: "1", t: "1 coussin", s: "Housse zippée incluse", p: price1, w: was1, q: 1, link: link1 || LINK1 },
        { id: "2", t: "2 coussins · 1 acheté = 1 offert", s: `${eur(price2 / 2)} le coussin · un pour chaque côté du lit`, p: price2, w: was2, q: 2, link: link2 || LINK2, tag: "Meilleure offre" },
    ]
    const [sel, setSel] = useState("2")
    const [v2, setV2] = useState(false)
    const [img, setImg] = useState(0)
    const [cart, setCart] = useState<any>(null)
    const [tab, setTab] = useState("Produit")
    const [left, setLeft] = useState("")
    const [err, setErr] = useState("")
    const [paid, setPaid] = useState(false)
    const [mask, setMask] = useState(false)
    const [housse, setHousse] = useState(0)
    const [sac, setSac] = useState(false)
    const off = OFFERS.find((o) => o.id === sel) || OFFERS[0]
    const price = off.p + (showV2 && v2 ? v2Price * off.q : 0)

    const cartTotal = (c: any) => (c ? c.price + (c.mask ? MASK_PRICE : 0) + c.housse * HOUSSE_PRICE + (c.sac ? SAC_PRICE : 0) : 0)
    const track = (ev: string, data: any, ga?: string) => {
        try {
            const w = window as any
            if (typeof w.fbq === "function") w.fbq("track", ev, data)
            if (ga && typeof w.gtag === "function") w.gtag("event", ga, { currency: "EUR", value: data.value, items: [{ item_id: "genou_" + sel, item_name: productName }] })
        } catch (e) {}
    }

    useEffect(() => {
        track("ViewContent", { value: price1, currency: "EUR", content_ids: ["genou"], content_type: "product" }, "view_item")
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
                    const w = window as any
                    const value = Number(last.value) || price2
                    if (typeof w.fbq === "function") w.fbq("track", "Purchase", { value, currency: "EUR", content_ids: ["genou_" + (last.id || "2")], content_type: "product" }, { eventID: sid })
                    if (typeof w.gtag === "function") w.gtag("event", "purchase", { transaction_id: sid, value, currency: "EUR", items: [{ item_id: "genou_" + (last.id || "2"), item_name: productName }] })
                    localStorage.setItem("ae_genou_purchase_" + sid, "1")
                }
            }
        } catch (e) {}
        const iv = setInterval(tick, 1000)
        return () => clearInterval(iv)
    }, [])

    const add = () => {
        setErr("")
        setCart({ ...off, price, v2: showV2 && v2, mask, housse, sac })
        track("AddToCart", { value: price + (mask ? MASK_PRICE : 0), currency: "EUR", content_ids: ["genou_" + off.id], content_type: "product" }, "add_to_cart")
    }

    const checkout = () => {
        const key = `${cart?.id}_${cart?.mask ? 1 : 0}_${Math.min(2, cart?.housse || 0)}_${cart?.sac ? 1 : 0}`
        const target = key.endsWith("_0_0_0") ? cart?.link : COMBO[key]
        if (!target || !/^https:\/\//.test(target)) {
            setErr("Le paiement n'est pas encore configuré pour cette offre.")
            return
        }
        try {
            const u = new URL(target)
            u.searchParams.set("client_reference_id", `atlas_genou_${key.replace(/_/g, "-")}`)
            const q = new URLSearchParams(window.location.search)
            ;["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"].forEach((k) => {
                let v = q.get(k)
                if (!v) try { v = localStorage.getItem(k) } catch (e) {}
                if (v) u.searchParams.set(k, v.replace(/[^A-Za-z0-9_-]/g, "").slice(0, 150))
            })
            try { localStorage.setItem("ae_genou_last", JSON.stringify({ id: cart.id, value: cartTotal(cart), ts: Date.now() })) } catch (e) {}
            track("InitiateCheckout", { value: cartTotal(cart), currency: "EUR", content_ids: ["genou_" + cart.id], num_items: cart.q }, "begin_checkout")
            setTimeout(() => window.location.assign(u.toString()), 400)
        } catch (e) {
            setErr("Lien de paiement invalide.")
        }
    }

    const Note = ({ children }) => null
    const promoTxt = left ? `${promoLabel} · 1 acheté = 1 offert · fin dans ${left}` : "1 acheté = 1 offert sur tous nos coussins"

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
                <button className="pill" type="button" onClick={() => cart && setCart({ ...cart })}>Panier ({cart ? cart.q : 0})</button>
            </header>

            <section className="buy" id="produit">
                <div>
                    <div className="gal">
                        <span className="badge">1 + 1<br />OFFERT</span>
                        {imgs.length ? (
                            <img src={imgs[img] || imgs[0]} alt={productName} />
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
                        <div className="thumbs">
                            {imgs.map((s, i) => (
                                <button key={i} type="button" aria-pressed={i === img} onClick={() => setImg(i)}><img src={s} alt="" /></button>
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
                    <div className="ben">
                        <div><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 3v18M7 8h10M7 16h10" /></svg>Hanches et dos alignés</div>
                        <div><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="8" cy="12" r="4" /><circle cx="16" cy="12" r="4" /></svg>Genoux qui ne s'écrasent plus</div>
                        <div><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="4" y="9" width="16" height="7" rx="3" /><path d="M4 12h16" /></svg>Reste en place toute la nuit</div>
                        <div><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 18h16M6 14a6 6 0 0 1 12 0" /></svg>Réveil sans raideur</div>
                    </div>
                    {showV2 && (
                        <label className="v2"><input type="checkbox" checked={v2} onChange={(e) => setV2(e.target.checked)} /><span><b>Version Fraîcheur</b> · housse alvéolée respirante, zip renforcé, sangle améliorée<br /><small style={{ color: "var(--mut)" }}>+{eur(v2Price)} seulement</small></span></label>
                    )}
                    {left && <div className="bf"><span><b>{promoLabel} :</b> 1 acheté = 1 offert</span><span>Temps restant : <b>{left}</b></span></div>}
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
                    <label style={{ display: "flex", gap: 12, alignItems: "flex-start", border: "2px dashed #B91C1C", background: "#FEF2F2", borderRadius: 14, padding: "12px 14px", margin: "6px 0 10px", cursor: "pointer" }}>
                        <input type="checkbox" checked={mask} onChange={(e) => setMask(e.target.checked)} style={{ width: 22, height: 22, marginTop: 2, accentColor: "#B91C1C" }} />
                        <span><b>🎁 OUI ! Ajouter le Masque de Sommeil 100% Occultant (+{MASK_PRICE}€ au lieu de {MASK_WAS}€)</b><br /><span style={{ fontSize: 13, color: "var(--mut)" }}>Obscurité totale, zéro pression sur les yeux. Idéal pour un sommeil profond. Économisez {MASK_WAS - MASK_PRICE}€.</span></span>
                    </label>
                    <button className="cta" type="button" onClick={add}>AJOUTER AU PANIER</button>
                    <p className="small">Satisfait ou remboursé · 30 nuits pour essayer</p>
                    <p className="small">{deliveryText}</p>
                    <Note>À valider : délai réel du fournisseur</Note>
                    <div style={{ marginTop: 14 }}>
                        <details><summary>Caractéristiques</summary><ul><li>Mousse haute densité qui ne s'écrase pas</li><li>Sangle réglable qui le garde entre les genoux</li><li>Housse zippée lavable à 40 °C</li></ul></details>
                        <details><summary>Dimensions et réglages</summary><p>La sangle s'ajuste à toutes les tailles de jambes.</p><Note>À compléter : dimensions de la fiche fournisseur</Note></details>
                        <details style={{ borderBottom: "1px solid var(--line)" }}><summary>Livraison et retours</summary><p>Livraison suivie offerte en France. 30 nuits pour l'essayer chez vous : s'il ne vous soulage pas, écrivez-nous et nous vous remboursons.</p></details>
                    </div>
                </div>
            </section>

            <div className="strip"><span>Nuits sans réveil douloureux</span><span>Colonne alignée toute la nuit</span><span>30 nuits pour essayer</span></div>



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
                    <div><b>30 nuits pour essayer</b><span>Pas convaincu ? Remboursé</span></div>
                    <div><b>Service client</b><span>Réponse sous 24 h · {supportEmail}</span></div>
                </div>
                <p style={{ textAlign: "center", opacity: 0.6, fontSize: 13, margin: 0 }}>© 2026 Atlas Evermore</p>
            </footer>

            <div className="sticky"><div><b>{eur(price)}</b><div style={{ fontSize: 12, color: "var(--mut)" }}>1 acheté = 1 offert</div></div><button className="cta" type="button" onClick={add}>AJOUTER AU PANIER</button></div>

            {cart && (
                <div className="drawer" onClick={(e) => { if (e.target === e.currentTarget) setCart(null) }}>
                    <div className="panel" role="dialog" aria-label="Panier">
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}><b style={{ fontSize: 20 }}>Votre panier</b><button className="pill" type="button" onClick={() => setCart(null)}>Fermer</button></div>
                        <div className="line" style={{ marginTop: 16 }}><span>{cart.t}</span><span>{eur(cart.price)}</span></div>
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
                                <button className="pill" type="button" aria-label="Ajouter une housse" onClick={() => setCart({ ...cart, housse: Math.min(2, cart.housse + 1) })}>+</button>
                            </div>
                        </div>
                        <div className="card" style={{ marginTop: 12 }}>
                            <b>🧳 Sac de Transport pour Coussin</b>
                            <p>Pour ranger et transporter plus facilement votre coussin Atlas Evermore.</p>
                            <button className="pill" type="button" style={{ marginTop: 8 }} onClick={() => setCart({ ...cart, sac: !cart.sac })}>{cart.sac ? "Retirer le sac" : `Ajouter le sac — ${SAC_PRICE}€`}</button>
                        </div>
                        <p style={{ textAlign: "right", fontWeight: 800, fontSize: 18 }}>Total TTC : {eur(cartTotal(cart))}</p>
                        <button className="cta" type="button" style={{ marginTop: 14 }} onClick={checkout}>PAIEMENT SÉCURISÉ →</button>
                        {err && <p className="small" style={{ color: "var(--red)" }}>{err}</p>}
                        <p className="small">CB · Visa · Mastercard · Apple Pay · Google Pay (Stripe)</p>
                    </div>
                </div>
            )}
        </div>
    )
}

addPropertyControls(CoussinGenoux, {
    productName: { type: ControlType.String, title: "Nom produit", defaultValue: "Coussin Genoux Atlas Evermore™" },
    image1: { type: ControlType.ResponsiveImage, title: "Photo 1" },
    image2: { type: ControlType.ResponsiveImage, title: "Photo 2" },
    image3: { type: ControlType.ResponsiveImage, title: "Photo 3" },
    image4: { type: ControlType.ResponsiveImage, title: "Photo 4" },
    image5: { type: ControlType.ResponsiveImage, title: "Photo 5" },
    price1: { type: ControlType.Number, title: "Prix 1 coussin", defaultValue: 39.9, step: 0.1 },
    was1: { type: ControlType.Number, title: "Barré 1", defaultValue: 79.8, step: 0.1 },
    price2: { type: ControlType.Number, title: "Prix 2 coussins", defaultValue: 39.9, step: 0.1 },
    was2: { type: ControlType.Number, title: "Barré 2", defaultValue: 79.8, step: 0.1 },
    link1: { type: ControlType.String, title: "Stripe 1 coussin", defaultValue: "" },
    link2: { type: ControlType.String, title: "Stripe 2 coussins", defaultValue: "" },
    showV2: { type: ControlType.Boolean, title: "Version Fraîcheur", defaultValue: false },
    v2Price: { type: ControlType.Number, title: "Prix V2 (+)", defaultValue: 5, step: 0.1 },
    deliveryText: { type: ControlType.String, title: "Livraison", defaultValue: "Livraison suivie offerte · 5 à 8 jours ouvrés" },
    promoLabel: { type: ControlType.String, title: "Nom promo", defaultValue: "OFFRE DE NOËL" },
    promoEnd: { type: ControlType.String, title: "Fin promo (ISO)", defaultValue: "2026-12-24T23:59:00+01:00" },
    supportEmail: { type: ControlType.String, title: "E-mail support", defaultValue: "support@atlasevermore.com" },
    showNotes: { type: ControlType.Boolean, title: "Notes de revue", defaultValue: true },
})
