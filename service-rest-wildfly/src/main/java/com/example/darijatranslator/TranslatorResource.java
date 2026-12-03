package com.example.darijatranslator;

import jakarta.json.Json;
import jakarta.json.JsonObject;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;

import java.io.StringReader;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;

@Path("/translator")
public class TranslatorResource {

    // Adresse de Gemini (la même que dans Postman)
    private static final String GEMINI_URL =
            "https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-lite-latest:generateContent";

    // Client HTTP : HTTP/1.1 + 20 s maximum pour se connecter
    private static final HttpClient CLIENT = HttpClient.newBuilder()
            .version(HttpClient.Version.HTTP_1_1)
            .connectTimeout(Duration.ofSeconds(20))
            .build();

    // URI : POST http://localhost:8080/darija-translator-1.0-SNAPSHOT/api/translator/translate
    @POST
    @Path("/translate")
    @Consumes(MediaType.TEXT_PLAIN)
    @Produces(MediaType.TEXT_PLAIN + ";charset=UTF-8")
    public Response translate(String text) {
        System.out.println(">>> 1. Requete recue : " + text);

        // 1. Vérifier le texte reçu
        if (text == null || text.trim().isEmpty()) {
            return Response.status(Response.Status.BAD_REQUEST)
                    .entity("Le texte à traduire est vide").build();
        }

        // 2. Lire la clé Gemini (variable d'environnement)
        String apiKey = System.getenv("GEMINI_API_KEY");
        if (apiKey == null || apiKey.trim().isEmpty()) {
            System.out.println(">>> ERREUR : cle GEMINI_API_KEY introuvable");
            return Response.serverError()
                    .entity("Clé Gemini manquante (variable GEMINI_API_KEY)").build();
        }
        System.out.println(">>> 2. Cle trouvee");

        try {
            // 3. Préparer la consigne (prompt)
            String prompt = "Translate the following text to Moroccan Arabic Dialect (Darija). "
                    + "Answer only with the translation:\n" + text;

            // 4. Construire le JSON (le même que dans le Body de Postman)
            JsonObject body = Json.createObjectBuilder()
                    .add("contents", Json.createArrayBuilder()
                            .add(Json.createObjectBuilder()
                                    .add("parts", Json.createArrayBuilder()
                                            .add(Json.createObjectBuilder().add("text", prompt)))))
                    .build();

            // 5. Envoyer la requête POST à Gemini (60 s maximum)
            HttpRequest requete = HttpRequest.newBuilder(URI.create(GEMINI_URL))
                    .timeout(Duration.ofSeconds(60))
                    .header("Content-Type", "application/json")
                    .header("x-goog-api-key", apiKey.trim())
                    .POST(HttpRequest.BodyPublishers.ofString(body.toString()))
                    .build();

            System.out.println(">>> 3. Envoi a Gemini...");
            HttpResponse<String> reponse = CLIENT.send(requete, HttpResponse.BodyHandlers.ofString());
            System.out.println(">>> 4. Reponse de Gemini : code " + reponse.statusCode());

            if (reponse.statusCode() != 200) {
                return Response.status(Response.Status.BAD_GATEWAY)
                        .entity("Erreur Gemini " + reponse.statusCode() + " : " + reponse.body()).build();
            }

            // 6. Extraire la traduction : candidates[0].content.parts[0].text
            JsonObject json = Json.createReader(new StringReader(reponse.body())).readObject();
            String traduction = json.getJsonArray("candidates").getJsonObject(0)
                    .getJsonObject("content")
                    .getJsonArray("parts").getJsonObject(0)
                    .getString("text");

            // 7. Renvoyer la traduction au client
            System.out.println(">>> 5. Traduction : " + traduction);
            return Response.ok(traduction.trim()).build();

        } catch (Exception e) {
            System.out.println(">>> ERREUR : " + e);
            return Response.serverError().entity("Erreur : " + e).build();
        }
    }
}