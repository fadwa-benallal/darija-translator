import sys
import requests

# Pour afficher correctement les accents et l'arabe dans le terminal Windows
sys.stdout.reconfigure(encoding="utf-8")

# Adresse de notre service REST TranslatorResource
URL = "http://localhost:8080/darija-translator-1.0-SNAPSHOT/api/translator/translate"

# Identifiants BASIC (l'utilisateur créé avec add-user.bat)
USER = "fadwa"
PASSWORD = "fadwa123"

texte = input("Texte à traduire en darija : ")

# POST : on envoie le texte dans le corps de la requête (text/plain)
reponse = requests.post(
    URL,
    data=texte.encode("utf-8"),
    headers={"Content-Type": "text/plain; charset=UTF-8"},
    auth=(USER, PASSWORD),   # <- authentification BASIC
)
reponse.encoding = "utf-8"

print("Code HTTP :", reponse.status_code)
print("Traduction :", reponse.text)