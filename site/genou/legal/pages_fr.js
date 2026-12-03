const PAGES={disclaimer:{kicker:"Informations légales",title:"Mentions légales",body:()=>`
<p class="updated">Mise à jour : ${C.lastUpdate}</p>
<section class="block"><h2>Éditeur du site</h2>
<p>${C.brand} – boutique en ligne du Coussin Atlas Evermore™, accessible à l'adresse atlasevermore.com. Les commandes et le service client sont gérés exclusivement en ligne.</p>
${f(C.legalName)?`<p>Raison sociale : ${f(C.legalName)}${f(C.legalForm)?" · "+f(C.legalForm):""}${f(C.capital)?" · capital "+f(C.capital):""}</p>`:""}
${f(C.address)?`<p>Siège : ${f(C.address)}</p>`:""}
${f(C.registry)?`<p>Immatriculation : ${f(C.registry)}</p>`:""}
${f(C.vat)?`<p>N° de TVA : ${f(C.vat)}</p>`:""}
${f(C.director)?`<p>Directeur de la publication : ${f(C.director)}</p>`:""}
<p>Contact : ${mail()}${C.phone?" · "+C.phone:""}</p></section>
<section class="block"><h2>Hébergement</h2>
<p>Ce site est hébergé par Framer B.V., Rozengracht 207B, 1016 LZ Amsterdam, Pays-Bas – framer.com.</p></section>
<section class="block"><h2>Propriété intellectuelle</h2>
<p>Les textes, visuels, logos et la marque ${C.brand} présents sur ce site sont protégés. Toute reproduction ou utilisation sans autorisation écrite préalable est interdite.</p></section>
<section class="block"><h2>Responsabilité</h2>
<p>Nous apportons le plus grand soin aux informations publiées sur ce site, sans pouvoir garantir leur exhaustivité. Le Coussin Atlas Evermore™ est un accessoire de confort et ne remplace pas l'avis d'un professionnel de santé.</p></section>
<section class="block"><h2>Données personnelles</h2>
<p>Pour savoir comment vos données sont traitées, consultez notre <a href="/privacy">politique de confidentialité</a>.</p></section>`},terms:{kicker:"Informations légales",title:"CGV, livraison et retours",body:()=>`
<p class="updated">Mise à jour : ${C.lastUpdate}</p>
<p class="intro">Les présentes conditions générales de vente s'appliquent à toutes les commandes passées par des consommateurs sur la boutique ${C.brand} (atlasevermore.com).</p>
<section class="block"><h2>1. Produits</h2>
<p>Nous vendons le Coussin Atlas Evermore™, un coussin ergonomique en mousse à mémoire de forme à placer entre les genoux, avec sangle réglable et housse zippée lavable, ainsi que ses accessoires (housse de rechange, masque de sommeil, sac de transport). Les caractéristiques essentielles, les couleurs et les quantités choisies sont indiquées sur la page produit et dans le panier. Les photos sont non contractuelles et peuvent légèrement différer du produit livré.</p></section>
<section class="block"><h2>2. Prix</h2>
<p>Les prix sont indiqués en euros, toutes taxes comprises. Le montant total, accessoires compris, est affiché dans le panier et sur la page de paiement avant validation. Les offres promotionnelles sont valables pendant la durée indiquée sur le site.</p></section>
<section class="block"><h2>3. Commande et paiement</h2>
<p>La commande est ferme après confirmation du paiement. Le paiement est sécurisé et traité par ${C.paymentProviders} ; les moyens de paiement disponibles sont affichés sur la page de paiement. Nous n'avons jamais accès à vos données bancaires complètes.</p></section>
<section class="block"><h2>4. Livraison</h2>
<p>La livraison suivie est offerte en France, en Belgique, au Luxembourg, en Suisse et à Monaco. Le délai indicatif est de 5 à 8 jours ouvrés après confirmation du paiement. Vous recevez votre numéro de suivi par e-mail dès l'expédition de votre colis. Pour toute question sur la livraison : ${mail()}.</p></section>
<section class="block"><h2>5. Essai de 60 nuits et droit de rétractation</h2>
<p>Vous disposez de 60 nuits à compter de la réception pour essayer votre coussin. S'il ne vous convient pas, écrivez-nous à ${mail()} : nous vous indiquons la marche à suivre et vous remboursons. Ce délai s'ajoute au droit légal de rétractation de 14 jours prévu par le Code de la consommation. ${f(C.returnAddress)?"Adresse de retour : "+f(C.returnAddress)+".":"Merci de ne rien renvoyer sans nous avoir contactés : nous vous transmettons l'adresse et les instructions de retour."} Le remboursement est effectué sur le moyen de paiement utilisé, au plus tard 14 jours après réception du retour.</p></section>
<section class="block"><h2>6. Garanties</h2>
<p>Vous bénéficiez de la garantie légale de conformité (2 ans) et de la garantie contre les vices cachés. Si votre colis arrive endommagé ou incomplet, envoyez-nous une photo à ${mail()} : nous vous renvoyons le produit ou vous remboursons.</p></section>
<section class="block"><h2>7. Service client et médiation</h2>
<p>Notre équipe répond en général sous 24 h les jours ouvrés : ${mail()}${C.phone?" · "+C.phone:""} (${C.hours}).</p>
${f(C.mediator)?`<p>Médiateur de la consommation : ${f(C.mediator)}.</p>`:`<p>En cas de litige, contactez-nous d'abord : nous cherchons toujours une solution amiable. Vous pouvez également utiliser la plateforme européenne de règlement en ligne des litiges.</p>`}</section>
<section class="block"><h2>8. Droit applicable</h2>
<p>Les présentes CGV sont soumises au droit français, sans préjudice des dispositions impératives plus protectrices du pays de résidence du consommateur.</p></section>`},privacy:{kicker:"Informations légales",title:"Politique de confidentialité",body:()=>`
<p class="updated">Mise à jour : ${C.lastUpdate}</p>
<p class="intro">La protection de vos données est importante pour nous. Voici quelles données nous traitons, pourquoi, et quels sont vos droits selon le RGPD.</p>
<section class="block"><h2>Responsable du traitement</h2>
<p>Pour toute question relative à vos données sur la boutique ${C.brand} : ${mail()}.</p>${f(C.legalName)?`<p>Responsable : ${f(C.legalName)}${f(C.address)?" – "+f(C.address):""}.</p>`:""}</section>
<section class="block"><h2>Données traitées</h2>
<ul><li>Commande : nom, adresse de livraison, e-mail, éventuellement téléphone</li>
<li>Achat : produits, couleurs et quantités choisis, montants, échanges avec le service client</li>
<li>Paiement : traité directement par Stripe ; nous ne voyons jamais vos données bancaires complètes</li>
<li>Navigation : pages consultées, appareil, mesure d'audience et publicitaire</li></ul></section>
<section class="block"><h2>Finalités et bases légales</h2>
<ul><li>Traitement, expédition et suivi de votre commande, essai de 60 nuits et garanties (exécution du contrat)</li>
<li>Réponse à vos demandes (intérêt légitime)</li>
<li>Mesure d'audience et publicité via Meta Pixel, Google Analytics 4 et outils de suivi de campagnes (consentement, que vous pouvez retirer à tout moment)</li>
<li>Respect de nos obligations légales et comptables (obligation légale)</li></ul></section>
<section class="block"><h2>Destinataires</h2>
<p>Vos données sont transmises uniquement aux prestataires nécessaires à la boutique : hébergement du site (Framer), paiement (Stripe), logistique et transporteurs, et pour la mesure d'audience Meta Platforms et Google. Certains prestataires sont situés hors de l'Union européenne ; les transferts sont encadrés par des garanties appropriées (clauses contractuelles types, EU-U.S. Data Privacy Framework).</p></section>
<section class="block"><h2>Durées de conservation</h2>
<ul><li>Données de commande et de facturation : selon les durées légales (jusqu'à 10 ans)</li>
<li>Échanges avec le service client : 3 ans après le dernier contact</li>
<li>Cookies de mesure et publicitaires : 13 mois maximum</li></ul></section>
<section class="block"><h2>Vos droits</h2>
<p>Vous disposez d'un droit d'accès, de rectification, d'effacement, de limitation, de portabilité et d'opposition, ainsi que du droit de retirer votre consentement. Écrivez-nous à ${mail()}. Vous pouvez aussi introduire une réclamation auprès de la CNIL (cnil.fr).</p></section>
<section class="block"><h2>Cookies</h2>
<p>Les traceurs strictement nécessaires fonctionnent sans consentement. Les cookies de mesure d'audience et publicitaires respectent votre choix, que vous pouvez modifier à tout moment.</p><button type="button" class="cookie-reset" id="cookieReset">Modifier mes choix de cookies</button></section>`},contact:{kicker:"Service client",title:"Contact",body:()=>`
<p class="intro">Une question sur votre Coussin Atlas Evermore™, votre commande ou la livraison ? Une vraie personne de notre service client vous répond en général sous 24 h les jours ouvrés.</p>
<div class="grid">
<div class="card"><b>E-mail</b>${mail()}</div>
${C.phone?`<div class="card"><b>Téléphone</b>${C.phone}</div>`:""}
<div class="card"><b>Disponibilité</b>${C.hours}</div></div>
<section class="block"><h2>Écrivez-nous</h2>
<form id="cform">
<div class="row2"><label>Prénom<input name="name" required></label><label>E-mail<input name="email" type="email" required></label></div>
<label>Numéro de commande (si disponible)<input name="order"></label>
<label>Sujet<select name="subject"><option>Question sur le coussin</option><option>Suivi de ma commande</option><option>Essai 60 nuits / retour</option><option>Colis endommagé</option><option>Autre</option></select></label>
<label>Message<textarea name="msg" required></textarea></label>
<button class="btn orange" type="submit">Envoyer le message</button>
<p class="note">Le bouton ouvre votre messagerie avec votre message pré-rempli.</p>
</form></section>
<section class="block"><h2>Questions fréquentes</h2>
<p><b>Où est ma commande ?</b> Dès l'expédition, vous recevez votre numéro de suivi par e-mail. Comptez 5 à 8 jours ouvrés.</p>
<p><b>Le coussin ne me convient pas.</b> Vous avez 60 nuits pour l'essayer. Écrivez-nous et nous vous remboursons. Détails dans nos <a href="/terms">CGV</a>.</p>
<p><b>Comment laver la housse ?</b> Dézippez-la et lavez-la en machine à 40 °C, séchage à l'air libre.</p>
<p><b>Mon colis est arrivé endommagé.</b> Envoyez-nous une photo : nous vous renvoyons le produit ou vous remboursons.</p></section>`},"thank-you":{kicker:"Commande confirmée",title:"",body:()=>`
<div class="hero-ok"><div class="ico">✓</div>
<h1>Merci pour votre commande chez Atlas Evermore</h1>
<p class="intro">Votre commande est confirmée dès que le paiement est validé. Pour toute question, écrivez-nous depuis l'adresse e-mail utilisée lors du paiement.</p></div>
<section class="block"><h2>Et maintenant ?</h2>
<ol class="steps">
<li><b>Confirmation.</b> Vous recevez votre confirmation de commande par e-mail.</li>
<li><b>Préparation.</b> Votre Coussin Atlas Evermore™ est préparé avec soin, dans les couleurs choisies.</li>
<li><b>Expédition suivie.</b> Dès l'envoi, vous recevez votre numéro de suivi par e-mail (5 à 8 jours ouvrés).</li>
<li><b>60 nuits pour l'essayer.</b> S'il ne vous soulage pas, nous vous remboursons.</li></ol></section>
<div class="card"><b>Une question ?</b> ${mail()}${C.phone?" · "+C.phone:""} – réponse en général sous 24 h les jours ouvrés.</div>
<p style="text-align:center;margin-top:20px"><a class="btn" href="/">Retour à la boutique</a></p>`},"payment-pending":{kicker:"Paiement",title:"",body:()=>`
<div class="hero-ok"><div class="ico wait"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg></div>
<h1>Votre paiement est en cours de validation</h1>
<p class="intro">Votre banque peut demander une vérification supplémentaire avant la confirmation. Merci de ne pas payer une deuxième fois avant d'avoir vérifié le statut.</p></div>
<section class="block"><h2>La suite</h2>
<ol class="steps">
<li>Dès la validation, vous recevez votre confirmation de commande par e-mail.</li>
<li>Nous préparons ensuite votre Coussin Atlas Evermore™.</li>
<li>Si le paiement est refusé, vous êtes informé par e-mail et aucun montant n'est débité.</li></ol></section>
<div class="card"><b>Pas d'e-mail après 24 h ?</b> Écrivez-nous à ${mail()} avec votre nom et l'adresse e-mail de votre commande.</div>
<p style="text-align:center;margin-top:20px"><a class="btn" href="/">Retour à la boutique</a></p>`},access:{kicker:"Espace client",title:"Votre espace Atlas Evermore",body:()=>`
<p class="intro">Tout ce qu'il vous faut pour votre commande et votre Coussin Atlas Evermore™.</p>
<div class="grid">
<div class="card"><b>Suivre ma commande</b><p>Utilisez le lien de suivi reçu dans l'e-mail d'expédition.</p><a href="/contact">Aide sur le suivi →</a></div>
<div class="card"><b>Essai 60 nuits</b><p>Pas convaincu ? Écrivez-nous, nous vous remboursons.</p><a href="/contact">Faire une demande →</a></div>
<div class="card"><b>Colis endommagé</b><p>Envoyez-nous une photo, nous trouvons une solution.</p><a href="/contact">Contacter le service client →</a></div></div>
<section class="block"><h2>Bien utiliser votre Coussin Atlas Evermore™</h2>
<ul><li>Placez le coussin entre vos genoux et ajustez la sangle autour de la jambe pour qu'il reste en place toute la nuit.</li>
<li>Laissez à la mousse quelques nuits pour prendre la forme de vos jambes.</li>
<li>Lavez la housse zippée en machine à 40 °C et séchez-la à l'air libre ; ne lavez pas la mousse.</li>
<li>Aérez la mousse régulièrement, à l'abri du soleil direct.</li></ul></section>`}};const KEYS={Auto:"",Impressum:"disclaimer",AGB:"terms",Datenschutz:"privacy",Kontakt:"contact",Danke:"thank-you","Zahlung ausstehend":"payment-pending",Kundenbereich:"access","Mentions légales":"disclaimer",CGV:"terms",Confidentialité:"privacy",Contact:"contact",Merci:"thank-you","Paiement en cours":"payment-pending","Espace client":"access"};function pageKey(choice){if(KEYS[choice])return KEYS[choice];const p=(typeof window!=="undefined"?window.location.pathname:"/").replace(/\/+$/,"").split("/").pop();return PAGES[p]?p:"";}function render(key){const pg=PAGES[key];const head=`
<div class="announce">Livraison suivie <b>offerte</b> · 60 nuits pour essayer · Paiement 100 % sécurisé</div>
<header><div class="nav"><a class="logo" href="/" aria-label="Atlas Evermore – Accueil"><b>ATLAS <span>EVERMORE</span></b><small>LE SOMMEIL SANS DOULEUR</small></a><a class="back" href="/">Voir le coussin →</a></div></header>`;const foot=`
<div class="trust"><span>Paiement sécurisé par Stripe</span><span>Livraison suivie offerte</span><span>60 nuits pour essayer</span><span>Satisfait ou remboursé</span><span>Service client sous 24 h</span></div>
<footer><nav><a href="/">Boutique</a><a href="/disclaimer">Mentions légales</a><a href="/terms">CGV · Livraison &amp; retours</a><a href="/privacy">Confidentialité</a><a href="/contact">Contact</a></nav>
<p>Coussin Atlas Evermore™ · Le sommeil sans douleur. © ${new Date().getFullYear()} ${C.brand}</p></footer>`;let main;if(!pg){main=`<span class="kicker">Atlas Evermore</span><h1>Informations</h1><div class="index">
<a href="/disclaimer">Mentions légales</a><a href="/terms">CGV, livraison et retours</a><a href="/privacy">Politique de confidentialité</a>
<a href="/contact">Contact</a><a href="/thank-you">Merci</a><a href="/payment-pending">Paiement en cours</a><a href="/access">Espace client</a></div>`;}else{main=(pg.title?`<span class="kicker">${pg.kicker}</span><h1>${pg.title}</h1>`:"")+pg.body();}return`<div class="page">${head}<main><div class="sheet">${main}</div></main>${foot}</div>`;}
