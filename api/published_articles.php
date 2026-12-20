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

require_once __DIR__ . "/db.php";

try {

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
        LEFT JOIN sections s
            ON a.section_id = s.id
        LEFT JOIN users u
            ON a.user_id = u.id
        WHERE a.status = 'Published'
        ORDER BY a.created_at DESC
    ";

    $stmt = $pdo->prepare($sql);
    $stmt->execute();

    $articles = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode([
        "success" => true,
        "articles" => $articles
    ]);

} catch (Throwable $e) {

    error_log("Published Articles Error: " . $e->getMessage());

    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => "Unable to retrieve published articles."
    ]);
}

?>
