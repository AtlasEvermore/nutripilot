import * as React from "react"
import { useState, useEffect } from "react"
import { addPropertyControls, ControlType } from "framer"

type Opt = { label: string; sub?: string; key: string }
type Step = { badge: string; q: string; sub: string; opts: Opt[] }

const STEPS: Step[] = [
    {
        badge: "QUESTION 1 SUR 4 · POSITION",
        q: "Dans quelle position dormez-vous le plus souvent ?",
        sub: "C'est la position de la nuit qui décide de l'état de votre dos au réveil.",
        opts: [
            { key: "cote", label: "Sur le côté", sub: "Gauche, droite ou les deux" },
            { key: "change", label: "Je change toute la nuit", sub: "Je me retourne sans arrêt" },
            { key: "dos", label: "Sur le dos" },
            { key: "ventre", label: "Sur le ventre" },
        ],
    },
    {
        badge: "QUESTION 2 SUR 4 · DOULEUR",
        q: "Où avez-vous le plus mal le matin ?",
        sub: "Choisissez la douleur qui vous gâche le plus vos journées.",
        opts: [
            { key: "dos", label: "Bas du dos / lombaires", sub: "Le dos « bloqué » en sortant du lit" },
            { key: "hanche", label: "Hanches", sub: "La hanche qui lance quand on est couché dessus" },
            { key: "sciatique", label: "Sciatique", sub: "Douleur qui descend dans la fesse ou la jambe" },
            { key: "genoux", label: "Genoux", sub: "Genoux douloureux ou qui frottent" },
            { key: "plusieurs", label: "Plusieurs à la fois" },
        ],
    },
    {
        badge: "QUESTION 3 SUR 4 · NUITS",
        q: "Combien de fois la douleur vous réveille-t-elle par nuit ?",
        sub: "Les micro-réveils empêchent le corps de récupérer.",
        opts: [
            { key: "rare", label: "Rarement" },
            { key: "1-2", label: "1 à 2 fois" },
            { key: "3+", label: "3 fois ou plus" },
            { key: "compte", label: "Je ne compte plus" },
        ],
    },
    {
        badge: "QUESTION 4 SUR 4 · DURÉE",
        q: "Depuis combien de temps cela dure-t-il ?",
        sub: "Plus la mauvaise posture s'installe, plus le corps la garde.",
        opts: [
            { key: "semaines", label: "Quelques semaines" },
            { key: "mois", label: "Plusieurs mois" },
            { key: "an", label: "Plus d'un an" },
            { key: "annees", label: "Des années" },
        ],
    },
]

const PAIN_TXT: Record<string, string> = {
    dos: "le bas du dos",
    hanche: "les hanches",
    sciatique: "le nerf sciatique",
    genoux: "les genoux",
    plusieurs: "le dos, les hanches et les genoux",
}

const ANALYSIS = [
    "Analyse de votre position de sommeil…",
    "Repérage des zones sous tension pendant la nuit…",
    "Recherche de la solution adaptée à votre profil…",
    "Votre profil est prêt.",
]

/**
 * @framerSupportedLayoutWidth any-prefer-fixed
 * @framerSupportedLayoutHeight any
 */
export default function QuizGenoux(props) {
    const {
        brandName = "ATLAS EVERMORE",
        accent = "#047857",
        accentLight = "#ECFDF5",
        productUrl = "/coussin-genoux",
        style,
    } = props

    const [step, setStep] = useState(0)
    const [ans, setAns] = useState<Record<number, Opt>>({})
    const [analyzing, setAnalyzing] = useState(false)
    const [stage, setStage] = useState(0)
    const [progress, setProgress] = useState(0)
    const [done, setDone] = useState(false)

    const track = (name: string, data: any = {}) => {
        try {
            const w = window as any
            if (typeof w.fbq === "function") w.fbq("trackCustom", name, data)
            if (typeof w.gtag === "function") w.gtag("event", name, data)
        } catch (e) {}
    }

    useEffect(() => {
        track("quiz_start")
    }, [])

    const choose = (o: Opt) => {
        const next = { ...ans, [step]: o }
        setAns(next)
        track("quiz_answer", { step: step + 1, answer: o.key })
        if (step < STEPS.length - 1) setStep(step + 1)
        else setAnalyzing(true)
    }

    useEffect(() => {
        if (!analyzing) return
        const t = [
            setTimeout(() => { setProgress(34); setStage(1) }, 400),
            setTimeout(() => { setProgress(71); setStage(2) }, 1200),
            setTimeout(() => { setProgress(100); setStage(3) }, 2000),
            setTimeout(() => {
                setAnalyzing(false)
                setDone(true)
                track("quiz_complete", {
                    position: ans[0]?.key,
                    douleur: ans[1]?.key,
                    reveils: ans[2]?.key,
                    duree: ans[3]?.key,
                })
            }, 2600),
        ]
        return () => t.forEach(clearTimeout)
    }, [analyzing])

    const dest = () => {
        if (typeof window === "undefined") return productUrl
        try {
            const target = new URL(productUrl, window.location.origin)
            new URLSearchParams(window.location.search).forEach((v, k) => {
                if (!target.searchParams.has(k)) target.searchParams.set(k, v)
            })
            target.searchParams.set("profil", `${ans[0]?.key || ""}-${ans[1]?.key || ""}`)
            return target.toString()
        } catch (e) {
            return productUrl
        }
    }

    const side = ans[0]?.key === "cote" || ans[0]?.key === "change"
    const pain = PAIN_TXT[ans[1]?.key] || "le dos"
    const pct = Math.round(((step + 1) / STEPS.length) * 100)
    const card = {
        width: "100%",
        maxWidth: "600px",
        background: "#FFFFFF",
        borderRadius: "18px",
        boxShadow: "0 12px 30px -8px rgba(15,23,42,.08)",
        padding: "30px 22px",
        margin: "22px 0 30px",
        boxSizing: "border-box" as const,
        border: "1px solid #E7E2DA",
    }

    return (
        <div
            style={{
                width: "100%",
                minHeight: "100%",
                background: "#FAF9F6",
                fontFamily: "Inter, -apple-system, BlinkMacSystemFont, sans-serif",
                color: "#111827",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                padding: "0 16px 32px",
                boxSizing: "border-box",
                ...style,
            }}
        >
            <div style={{ width: "100%", maxWidth: "760px", display: "flex", justifyContent: "space-between", alignItems: "center", padding: "18px 0", borderBottom: "1px solid #E7E2DA", gap: "10px", flexWrap: "wrap" }}>
                <div style={{ fontWeight: 800, fontSize: "19px", letterSpacing: "0.06em" }}>{brandName}</div>
                <div style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "12px", fontWeight: 600, background: "#FFF", border: "1px solid #E7E2DA", padding: "5px 12px", borderRadius: "999px" }}>
                    <span style={{ width: 7, height: 7, borderRadius: "50%", background: "#10B981", display: "inline-block" }} />
                    Test gratuit · 30 secondes
                </div>
            </div>

            {!analyzing && !done && (
                <div style={{ width: "100%", maxWidth: "620px", textAlign: "center", marginTop: "26px" }}>
                    <h1 style={{ fontSize: "clamp(23px,5vw,28px)", fontWeight: 800, lineHeight: 1.2, margin: "0 0 8px" }}>
                        Vous vous réveillez avec mal au dos ou aux hanches ? Découvrez pourquoi en 30 secondes.
                    </h1>
                    <p style={{ fontSize: "15px", lineHeight: 1.55, color: "#4B5563", margin: 0 }}>
                        4 questions pour comprendre ce qui se passe dans votre corps pendant la nuit, et la solution adaptée à votre profil.
                    </p>
                </div>
            )}

            <div style={card}>
                {!analyzing && !done && (
                    <div>
                        <div style={{ marginBottom: "22px" }}>
                            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "12px", fontWeight: 700, color: accent, marginBottom: "8px", gap: "8px" }}>
                                <span>{STEPS[step].badge}</span>
                                <span>{pct} %</span>
                            </div>
                            <div style={{ height: 8, background: "#E5E7EB", borderRadius: 999, overflow: "hidden" }}>
                                <div style={{ width: `${pct}%`, height: "100%", background: accent, transition: "width .3s ease" }} />
                            </div>
                        </div>
                        <h2 style={{ fontSize: "21px", fontWeight: 800, lineHeight: 1.3, margin: "0 0 6px" }}>{STEPS[step].q}</h2>
                        <p style={{ fontSize: "14px", color: "#4B5563", margin: "0 0 20px", lineHeight: 1.5 }}>{STEPS[step].sub}</p>
                        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                            {STEPS[step].opts.map((o) => {
                                const sel = ans[step]?.key === o.key
                                return (
                                    <button
                                        key={o.key}
                                        type="button"
                                        onClick={() => choose(o)}
                                        style={{
                                            width: "100%",
                                            textAlign: "left",
                                            padding: "16px 18px",
                                            minHeight: 56,
                                            borderRadius: 12,
                                            border: sel ? `2px solid ${accent}` : "1px solid #CBD5E1",
                                            background: sel ? accentLight : "#FFF",
                                            color: "#111827",
                                            cursor: "pointer",
                                            display: "flex",
                                            justifyContent: "space-between",
                                            alignItems: "center",
                                            gap: 12,
                                            fontFamily: "inherit",
                                        }}
                                    >
                                        <span>
                                            <span style={{ display: "block", fontSize: 16, fontWeight: 700 }}>{o.label}</span>
                                            {o.sub && <span style={{ display: "block", fontSize: 13, color: "#64748B", marginTop: 3 }}>{o.sub}</span>}
                                        </span>
                                        <span style={{ color: accent, fontWeight: 800, fontSize: 18 }}>→</span>
                                    </button>
                                )
                            })}
                        </div>
                        <div style={{ marginTop: 20, paddingTop: 14, borderTop: "1px solid #F1F5F9", display: "flex", justifyContent: "space-between", fontSize: 12, color: "#64748B", gap: 10, flexWrap: "wrap" }}>
                            {step > 0 ? (
                                <button type="button" onClick={() => setStep(step - 1)} style={{ background: "none", border: "none", color: "#475569", fontSize: 13, fontWeight: 600, cursor: "pointer", padding: 0, fontFamily: "inherit" }}>
                                    ← Question précédente
                                </button>
                            ) : (
                                <span>Sans e-mail · résultat immédiat</span>
                            )}
                            <span>100 % anonyme</span>
                        </div>
                    </div>
                )}

                {analyzing && (
                    <div style={{ textAlign: "center", padding: "34px 6px" }}>
                        <div style={{ display: "inline-block", fontSize: 12, fontWeight: 700, color: accent, background: accentLight, padding: "5px 12px", borderRadius: 999, marginBottom: 14 }}>
                            ANALYSE EN COURS
                        </div>
                        <h3 style={{ fontSize: 22, fontWeight: 800, margin: "0 0 10px" }}>Nous analysons vos réponses…</h3>
                        <p style={{ fontSize: 14, color: "#4B5563", margin: "0 0 22px", minHeight: 20 }}>{ANALYSIS[stage]}</p>
                        <div style={{ height: 10, background: "#E5E7EB", borderRadius: 999, overflow: "hidden", marginBottom: 10 }}>
                            <div style={{ width: `${progress}%`, height: "100%", background: accent, transition: "width .4s ease" }} />
                        </div>
                        <div style={{ fontSize: 13, fontWeight: 700, color: accent }}>{progress} %</div>
                    </div>
                )}

                {done && (
                    <div style={{ textAlign: "center" }}>
                        <div style={{ display: "inline-block", background: "#DCFCE7", color: "#15803D", fontWeight: 700, fontSize: 12, padding: "6px 14px", borderRadius: 999, marginBottom: 14 }}>
                            ✓ VOTRE PROFIL EST PRÊT
                        </div>
                        <h2 style={{ fontSize: "clamp(22px,5vw,26px)", fontWeight: 800, lineHeight: 1.25, margin: "0 0 12px" }}>
                            {side
                                ? `Votre douleur vient très probablement de votre position de sommeil, pas de votre âge.`
                                : `Votre position de sommeil met ${pain} sous tension chaque nuit.`}
                        </h2>
                        <p style={{ fontSize: 15, color: "#4B5563", lineHeight: 1.6, margin: "0 0 18px" }}>
                            {side
                                ? `Couché sur le côté sans soutien, le genou du dessus tombe vers le matelas. Le bassin pivote, la colonne se tord, et ${pain} restent sous tension pendant des heures. C'est ce qui vous réveille et vous bloque le matin. La solution ne coûte pas un nouveau matelas : il suffit de garder les genoux séparés et le bassin dans l'axe toute la nuit.`
                                : `Même si vous ne dormez pas surtout sur le côté, la plupart des gens se retrouvent sur le côté une partie de la nuit, et c'est souvent là que la tension s'installe. Garder les genoux séparés et le bassin dans l'axe soulage ${pain} pendant ces heures-là.`}
                        </p>
                        <div style={{ background: "#F8FAFC", border: "1px solid #E2E8F0", borderRadius: 12, padding: "14px 16px", marginBottom: 22, textAlign: "left", fontSize: 13, color: "#334155", display: "flex", flexDirection: "column", gap: 6 }}>
                            <div><strong>Position :</strong> {ans[0]?.label}</div>
                            <div><strong>Douleur principale :</strong> {ans[1]?.label}</div>
                            <div><strong>Réveils :</strong> {ans[2]?.label}</div>
                            <div><strong>Depuis :</strong> {ans[3]?.label}</div>
                            <div style={{ color: accent, fontWeight: 700 }}>Solution recommandée : le coussin genoux à sangle Atlas Evermore</div>
                        </div>
                        <a
                            href={dest()}
                            onClick={() => track("quiz_cta_click")}
                            style={{ display: "block", width: "100%", background: accent, color: "#FFF", fontWeight: 800, fontSize: 17, padding: "18px 22px", borderRadius: 12, textDecoration: "none", boxSizing: "border-box" }}
                        >
                            Voir la solution adaptée à mon profil →
                        </a>
                        <div style={{ marginTop: 12, fontSize: 12, color: "#64748B" }}>Offre du moment : 1 acheté = 1 offert · 30 nuits pour essayer</div>
                    </div>
                )}
            </div>

            <div style={{ width: "100%", maxWidth: 680, textAlign: "center", fontSize: 12, color: "#64748B", lineHeight: 1.6, borderTop: "1px solid #E7E2DA", paddingTop: 18 }}>
                <p style={{ margin: "0 0 6px", fontWeight: 700, color: "#334155" }}>{brandName}</p>
                <p style={{ margin: 0 }}>
                    Ce test est informatif et ne remplace pas un avis médical. En cas de douleur persistante ou intense, consultez un professionnel de santé.
                </p>
            </div>
        </div>
    )
}

addPropertyControls(QuizGenoux, {
    brandName: { type: ControlType.String, title: "Marque", defaultValue: "ATLAS EVERMORE" },
    productUrl: { type: ControlType.String, title: "Page produit", defaultValue: "/coussin-genoux" },
    accent: { type: ControlType.Color, title: "Couleur", defaultValue: "#047857" },
    accentLight: { type: ControlType.Color, title: "Teinte", defaultValue: "#ECFDF5" },
})
