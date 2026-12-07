
<?php

header("Content-Type: application/json");
header("Access-Control-Allow-Origin: http://localhost:5173");
header("Access-Control-Allow-Methods: GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Access-Control-Allow-Credentials: true");

if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    http_response_code(204);
    exit;
}

if ($_SERVER["REQUEST_METHOD"] !== "GET") {
    http_response_code(405);
    echo json_encode([
        "success" => false,
        "message" => "GET method required."
    ]);
    exit;
}

require __DIR__ . "/db.php";

try {
    $stmt = db()->prepare(
        "SELECT
            articles.id,
            articles.title,
            articles.content,
            articles.status,
            articles.created_at,
            sections.section_name AS category,
            users.name AS author
         FROM articles
         INNER JOIN sections
            ON articles.section_id = sections.id
         INNER JOIN users
            ON articles.user_id = users.id
         WHERE articles.status = ?
         ORDER BY articles.created_at DESC"
    );

    $stmt->execute(["Published"]);
    $articles = $stmt->fetchAll();

    echo json_encode([
        "success" => true,
        "articles" => $articles
    ]);

} catch (PDOException $e) {
    error_log($e->getMessage());

    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => "Unable to retrieve articles."
    ]);
}
