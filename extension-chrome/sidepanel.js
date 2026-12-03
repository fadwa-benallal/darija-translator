// ===== Configuration : notre service REST sécurisé =====
const URL_SERVICE = "http://localhost:8080/darija-translator-1.0-SNAPSHOT/api/translator/translate";
const USER = "fadwa";
const PASSWORD = "fadwa123";

// Les éléments de la page sidepanel.html
const zoneTexte    = document.getElementById("texte");
const zoneResultat = document.getElementById("resultat");
const zoneStatut   = document.getElementById("statut");

// ===== 1. Appeler le service REST (comme Postman : POST + Basic Auth) =====
async function traduire() {
    const texte = zoneTexte.value.trim();
    if (!texte) {
        zoneStatut.textContent = "Écrivez ou sélectionnez un texte d'abord.";
        return;
    }

    zoneStatut.textContent = "Traduction en cours…";
    zoneResultat.textContent = "";

    try {
        const reponse = await fetch(URL_SERVICE, {
            method: "POST",
            headers: {
                "Content-Type": "text/plain; charset=UTF-8",
                // Basic Auth = "Basic " + base64("utilisateur:motdepasse")
                "Authorization": "Basic " + btoa(USER + ":" + PASSWORD)
            },
            body: texte
        });

        const resultat = await reponse.text();

        if (reponse.ok) {
            zoneResultat.textContent = resultat;                 // la traduction en darija
            zoneStatut.textContent = "Code HTTP " + reponse.status;
        } else {
            zoneStatut.textContent = "Erreur HTTP " + reponse.status + " : " + resultat;
        }
    } catch (e) {
        zoneStatut.textContent = "Serveur injoignable. WildFly est-il démarré ? (" + e.message + ")";
    }
}

// ===== 2. Copier-coller automatique du texte sélectionné =====
let derniereDate = 0;   // pour ne pas traduire deux fois la même sélection

function afficherSelection(donnees) {
    if (donnees && donnees.texteSelectionne && donnees.date !== derniereDate) {
        derniereDate = donnees.date;
        zoneTexte.value = donnees.texteSelectionne;   // "coller" le texte dans la zone
        traduire();                                    // et traduire tout de suite
    }
}

// a) à l'ouverture du panneau : récupérer le texte gardé par background.js
chrome.storage.session.get(["texteSelectionne", "date"]).then(afficherSelection);

// b) si on fait un nouveau clic droit alors que le panneau est déjà ouvert
chrome.storage.session.onChanged.addListener(() => {
    chrome.storage.session.get(["texteSelectionne", "date"]).then(afficherSelection);
});

// ===== 3. Bouton "Traduire" (après avoir modifié le texte à la main) =====
document.getElementById("btnTraduire").addEventListener("click", traduire);

// ===== 4. Bonus : lecture à voix haute (text-to-speech) =====
document.getElementById("btnEcouter").addEventListener("click", () => {
    const texte = zoneResultat.textContent;
    if (!texte) return;
    const voix = new SpeechSynthesisUtterance(texte);
    // écriture arabe → voix arabe marocaine, sinon voix française
    voix.lang = /[\u0600-\u06FF]/.test(texte) ? "ar-MA" : "fr-FR";
    speechSynthesis.cancel();
    speechSynthesis.speak(voix);
});