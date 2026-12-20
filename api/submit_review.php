<?php

header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Origin: http://localhost:5174");
header("Access-Control-Allow-Credentials: true");
header("Access-Control-Allow-Methods: GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    http_response_code(204);
    exit;
}

session_start();

if ($_SERVER["REQUEST_METHOD"] !== "GET") {
    http_response_code(405);
    echo json_encode([
        "success" => false,
        "message" => "GET method required."
    ]);
    exit;
}

if (
    !isset($_SESSION["user_id"]) ||
    ($_SESSION["role"] ?? "") !== "editor"
) {
    http_response_code(401);
    echo json_encode([
        "success" => false,
        "message" => "Editor login required."
    ]);
    exit;
}

require_once __DIR__ . "/db.php";

try {

    $articleId = $_GET["article_id"] ?? null;

    if (
        !$articleId ||
        !filter_var($articleId, FILTER_VALIDATE_INT)
    ) {
        http_response_code(400);
        echo json_encode([
            "success" => false,
            "message" => "Invalid article ID."
        ]);
        exit;
    }

    $sql = "
        SELECT
            a.id,
            a.title,
            a.content,
            a.status,
            a.created_at,
            s.section_name,
            u.name AS author_name
        FROM articles a
        LEFT JOIN sections s ON a.section_id = s.id
        LEFT JOIN users u ON a.user_id = u.id
        WHERE a.id = :id
        AND a.status = 'For Review'
        LIMIT 1
    ";

    $stmt = $pdo->prepare($sql);
    $stmt->execute([
        ":id" => $articleId
    ]);

    $article = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$article) {
        http_response_code(404);
        echo json_encode([
            "success" => false,
            "message" => "Article not found or no longer awaiting review."
        ]);
        exit;
    }

    echo json_encode([
        "success" => true,
        "article" => $article
    ]);

} catch (Throwable $e) {

    error_log("Submit Review Error: " . $e->getMessage());

    http_response_code(500);
    echo json_encode([
        "success" => false,
        "message" => "Unable to retrieve article."
    ]);
}

?>
