<?php
// Adresse de notre service REST TranslatorResource
$url = "http://localhost:8080/darija-translator-1.0-SNAPSHOT/api/translator/translate";

// Identifiants BASIC (l'utilisateur créé avec add-user.bat)
$user = "fadwa";
$password = "fadwa123";

echo "Texte a traduire en darija : ";
$texte = trim(fgets(STDIN));

// Préparer la requête POST (comme Postman)
$options = [
    "http" => [
        "method"  => "POST",
        "header"  => "Content-Type: text/plain; charset=UTF-8\r\n" .
                     "Authorization: Basic " . base64_encode("$user:$password") . "\r\n",
        "content" => $texte,
        "ignore_errors" => true,   // pour lire aussi les réponses 401, 502...
        "timeout" => 90
    ]
];

// Envoyer la requête et lire la réponse
$reponse = file_get_contents($url, false, stream_context_create($options));

// Première ligne des en-têtes = le code HTTP (ex : HTTP/1.1 200 OK)
$entetes = function_exists('http_get_last_response_headers')
    ? http_get_last_response_headers()
    : $http_response_header;

echo "Statut : " . $entetes[0] . PHP_EOL;
echo "Traduction : " . $reponse . PHP_EOL;