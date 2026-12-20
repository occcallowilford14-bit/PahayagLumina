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
        "message" => "Please log in using an Editor account."
    ]);
    exit;
}

try {

    require_once __DIR__ . "/db.php";

    // Use the PDO connection created by db.php.

    $sql = "
        SELECT
            articles.id,
            articles.title,
            articles.content,
            articles.status,
            articles.created_at,
            sections.section_name,
            users.name AS author_name
        FROM articles
        LEFT JOIN sections
            ON articles.section_id = sections.id
        LEFT JOIN users
            ON articles.user_id = users.id
        WHERE articles.status = 'For Review'
        ORDER BY articles.created_at DESC
    ";

    $stmt = $pdo->prepare($sql);
    $stmt->execute();

    echo json_encode([
        "success" => true,
        "articles" => $stmt->fetchAll(PDO::FETCH_ASSOC)
    ]);

} catch (Throwable $e) {

    error_log("Review Articles Error: " . $e->getMessage());

    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => "Unable to retrieve articles for review."
    ]);
}

?>
