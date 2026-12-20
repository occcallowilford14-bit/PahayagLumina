<?php
header("Content-Type: application/json");
header("Access-Control-Allow-Origin: http://localhost:5174");
header("Access-Control-Allow-Methods: GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    http_response_code(200);
    exit;
}

session_start();
if (!isset($_SESSION["user_id"]) || ($_SESSION["role"] ?? "") !== "editor") {
    http_response_code(403);
    echo json_encode(["success" => false, "message" => "Editor login required."]);
    exit;
}

require_once __DIR__ . "/db.php";


try {
    $sql = "
        SELECT
            articles.id,
            articles.title,
            articles.content,
            articles.status,
            articles.created_at,
            users.name AS author,
            sections.section_name AS category
        FROM articles
        LEFT JOIN users
            ON articles.user_id = users.id
        LEFT JOIN sections
            ON articles.section_id = sections.id
        WHERE articles.status IN ('For Review', 'Approved', 'Published')
        ORDER BY articles.created_at DESC
    ";

    $stmt = $pdo->query($sql);
    $articles = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode([
        "success" => true,
        "articles" => $articles
    ]);

} catch (PDOException $e) {
    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => "Unable to retrieve articles."
    ]);
}
?>
