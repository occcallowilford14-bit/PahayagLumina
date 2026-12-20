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
    ($_SESSION["role"] ?? "") !== "writer"
) {
    http_response_code(401);
    echo json_encode([
        "success" => false,
        "message" => "Please log in using a Writer account."
    ]);
    exit;
}

try {
    require_once __DIR__ . "/db.php";

    $writer_id = $_SESSION["user_id"];

    $sql = "
        SELECT
            a.id,
            a.title,
            a.content,
            a.status,
            a.created_at,
            a.updated_at,
            s.section_name
        FROM articles a
        LEFT JOIN sections s ON a.section_id = s.id
        WHERE a.user_id = :writer_id
        ORDER BY a.created_at DESC
    ";

    $stmt = $pdo->prepare($sql);
    $stmt->execute([
        ":writer_id" => $writer_id
    ]);

    $articles = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode([
        "success" => true,
        "articles" => $articles
    ]);

} catch (Throwable $e) {
    error_log("My Submissions Error: " . $e->getMessage());

    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => "Unable to retrieve your submissions."
    ]);
}

?>
