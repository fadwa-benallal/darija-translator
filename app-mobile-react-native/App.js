import { useState } from "react";
import { StyleSheet, Text, TextInput, TouchableOpacity, View, ActivityIndicator, ScrollView } from "react-native";
import * as Speech from "expo-speech";

// ⚠️ Sur le téléphone, on utilise l'adresse IP du PC (ipconfig), PAS localhost
const URL_SERVICE = "http://192.168.1.2:8080/darija-translator-1.0-SNAPSHOT/api/translator/translate";
const USER = "fadwa";
const PASSWORD = "fadwa123";

export default function App() {
  // Les "états" de l'écran : ce qui change quand on utilise l'app
  const [texte, setTexte] = useState("");
  const [traduction, setTraduction] = useState("");
  const [statut, setStatut] = useState("");
  const [enCours, setEnCours] = useState(false);

  // 1. Appeler le service REST (même requête que Postman : POST + Basic Auth)
  async function traduire() {
    if (!texte.trim()) {
      setStatut("Écrivez un texte d'abord.");
      return;
    }
    setEnCours(true);
    setStatut("Traduction en cours…");
    setTraduction("");
    try {
      const reponse = await fetch(URL_SERVICE, {
        method: "POST",
        headers: {
          "Content-Type": "text/plain; charset=UTF-8",
          Authorization: "Basic " + btoa(USER + ":" + PASSWORD),
        },
        body: texte,
      });
      const resultat = await reponse.text();
      if (reponse.ok) {
        setTraduction(resultat);
        setStatut("Code HTTP " + reponse.status);
      } else {
        setStatut("Erreur HTTP " + reponse.status + " : " + resultat);
      }
    } catch (e) {
      setStatut("Serveur injoignable : même Wi-Fi ? WildFly démarré ? (" + e.message + ")");
    } finally {
      setEnCours(false);
    }
  }

  // 2. Bonus : lire la traduction à voix haute
  function ecouter() {
    if (!traduction) return;
    const arabe = /[\u0600-\u06FF]/.test(traduction);   // écriture arabe ?
    Speech.stop();
    Speech.speak(traduction, { language: arabe ? "ar" : "fr-FR" });
  }

  // 3. Ce qu'on voit à l'écran
  return (
      <ScrollView contentContainerStyle={styles.page}>
        <Text style={styles.titre}>Traducteur Darija 🇲🇦</Text>

        <TextInput
            style={styles.zone}
            multiline
            placeholder="Texte à traduire (anglais, français…)"
            value={texte}
            onChangeText={setTexte}
        />

        <View style={styles.boutons}>
          <TouchableOpacity style={styles.bouton} onPress={traduire} disabled={enCours}>
            <Text style={styles.texteBouton}>Traduire</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.bouton, styles.boutonVert]} onPress={ecouter}>
            <Text style={styles.texteBouton}>🔊 Écouter</Text>
          </TouchableOpacity>
        </View>

        {enCours && <ActivityIndicator size="large" color="#c1272d" />}
        {traduction !== "" && <Text style={styles.resultat}>{traduction}</Text>}
        <Text style={styles.statut}>{statut}</Text>
      </ScrollView>
  );
}

// 4. Le style (comme le CSS de sidepanel.html)
const styles = StyleSheet.create({
  page: { padding: 24, paddingTop: 64, backgroundColor: "#fff", flexGrow: 1 },
  titre: { fontSize: 26, fontWeight: "bold", color: "#c1272d", marginBottom: 16 },
  zone: { borderWidth: 1, borderColor: "#ccc", borderRadius: 8, padding: 12,
    minHeight: 120, fontSize: 16, textAlignVertical: "top" },
  boutons: { flexDirection: "row", gap: 12, marginVertical: 16 },
  bouton: { backgroundColor: "#c1272d", paddingVertical: 12, paddingHorizontal: 20, borderRadius: 8 },
  boutonVert: { backgroundColor: "#006233" },
  texteBouton: { color: "#fff", fontSize: 16, fontWeight: "bold" },
  resultat: { fontSize: 20, padding: 16, backgroundColor: "#f2f7f2",
    borderLeftWidth: 4, borderLeftColor: "#006233", marginTop: 8 },
  statut: { marginTop: 12, color: "#666" },
});