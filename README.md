# Traducteur Darija — Service REST propulsé par un LLM

Mini-projet 2 du module **Échange de données / Services Web** (Pr. El Habib Nfaoui), FSDM – USMBA.

Ce projet implémente un **service web RESTful** qui traduit un texte (par exemple en anglais) vers le **dialecte arabe marocain (darija)**. La traduction est réalisée par un **LLM : Google Gemini**. Le service est **sécurisé par authentification BASIC** et utilisé par cinq clients : Postman, Python, PHP, une extension Chrome et une application mobile React Native.

> Exemple : `where is my phone` → **فين تيليفوني**

## Architecture

![Diagramme de déploiement](uml/diagramme_deploiement.png)

1. Le client envoie le texte en `POST`, avec l'en-tête `Authorization: Basic …`.
2. WildFly vérifie l'utilisateur (rôle `admin`) : sans mot de passe valide, il répond **401 Unauthorized**.
3. `TranslatorResource` envoie une consigne (prompt) à l'API Gemini en HTTPS.
4. Gemini renvoie la traduction, et le service la retourne au client en `text/plain`.

| Diagramme | Fichier |
|---|---|
| Diagramme de classes | [uml/diagramme_classes.png](uml/diagramme_classes.png) |
| Diagramme de déploiement | [uml/diagramme_deploiement.png](uml/diagramme_deploiement.png) |
| Diagramme de séquence (extension Chrome) | [uml/diagramme_sequence.png](uml/diagramme_sequence.png) |

## Structure du dépôt

```
service-rest-wildfly/      Service REST Jakarta EE (Maven, WildFly 41)
extension-chrome/          Extension Chrome Manifest V3 (clic droit + side panel)
app-mobile-react-native/   Application mobile (Expo / React Native)
client-python/             Client Python (requests)
client-php/                Client PHP
uml/                       Diagrammes UML
```

## Technologies

| Partie | Technologies |
|---|---|
| Service REST | Java 17, Jakarta EE 11 (JAX-RS, JSON-P), WildFly 41.0.1, Maven |
| IA | Google Gemini (`gemini-flash-lite-latest`) via l'API REST de Google AI Studio |
| Sécurité | Jakarta Authentication, BASIC (`web.xml` + `jboss-web.xml`, realm `ApplicationRealm`) |
| Extension | Chrome Manifest V3, `contextMenus`, `sidePanel`, `storage` |
| Mobile | React Native, Expo, `expo-speech` |
| Clients | Python 3 (`requests`), PHP (`file_get_contents`) |

## 1. Service REST

```
POST http://localhost:8080/darija-translator-1.0-SNAPSHOT/api/translator/translate
Content-Type: text/plain; charset=UTF-8
Authorization: Basic <base64(utilisateur:motdepasse)>

Hello, how are you?
```

Codes de réponse : `200` traduction · `400` texte vide · `401` non authentifié · `502` erreur de Gemini.

**Lancer le service**
1. Créer une clé API gratuite sur Google AI Studio.
2. Ne jamais écrire la clé dans le code : la définir comme variable d'environnement `GEMINI_API_KEY` pour WildFly (IntelliJ : Run Configuration → Startup/Connection → Environment variables).
3. Créer un utilisateur applicatif du groupe `admin` avec `add-user.bat` (dans `<WILDFLY_HOME>\bin`).
4. Déployer `darija-translator:war` sur WildFly 41.
5. Pour l'application mobile : ajouter `-Djboss.bind.address=0.0.0.0` dans les VM options de WildFly.

## 2. Extension Chrome

1. Ouvrir `chrome://extensions` et activer le Mode développeur.
2. Cliquer sur **Charger l'extension non empaquetée** et choisir le dossier `extension-chrome`.
3. Sélectionner un texte sur une page → **clic droit → Traduire en darija**.
4. Le panneau latéral s'ouvre : le texte est copié automatiquement et traduit. Le bouton 🔊 lit la traduction.

## 3. Application mobile

```
cd app-mobile-react-native
npm install
npx expo start
```

Scanner le QR code avec **Expo Go**. Le téléphone et le PC doivent être sur le même Wi-Fi. Dans `App.js`, mettre l'adresse IP du PC (`ipconfig`).

## 4. Clients Python et PHP

```
cd client-python
pip install requests
python client_darija.py
```

```
cd client-php
php client_darija.php
```

## Bonus

- 🔊 Lecture à voix haute de la traduction : extension Chrome (`speechSynthesis`) et application mobile (`expo-speech`).
- 📱 Application mobile testée sur un vrai téléphone Android, via le réseau local.

## Sécurité

- La clé Gemini n'est **pas** dans le dépôt : elle est lue avec `System.getenv("GEMINI_API_KEY")`.
- Les identifiants BASIC des clients servent uniquement à la démonstration en local.

**Auteure** : Fadwa Benallal — FSDM, USMBA