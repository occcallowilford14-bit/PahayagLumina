<?php

header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Origin: http://localhost:5174");
header("Access-Control-Allow-Credentials: true");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    http_response_code(204);
    exit;
}

session_start();

require_once __DIR__ . "/db.php";

// Only POST requests are allowed
if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    http_response_code(405);
    echo json_encode([
        "success" => false,
        "message" => "POST method required."
    ]);
    exit;
}

// Check login
if (!isset($_SESSION["user_id"]) || $_SESSION["role"] !== "writer") {
    http_response_code(401);
    echo json_encode([
        "success" => false,
        "message" => "Unauthorized. Writer login required."
    ]);
    exit;
}

// Get JSON data
$data = json_decode(file_get_contents("php://input"), true);

if (!$data) {
    http_response_code(400);
    echo json_encode([
        "success" => false,
        "message" => "Invalid request data."
    ]);
    exit;
}

$articleId = intval($data["article_id"] ?? 0);
$title = trim($data["title"] ?? "");
$content = trim($data["content"] ?? "");
$sectionId = intval($data["section_id"] ?? 0);

$userId = $_SESSION["user_id"];

// Validate fields
if ($articleId <= 0 || $title === "" || $content === "" || $sectionId <= 0) {
    http_response_code(400);
    echo json_encode([
        "success" => false,
        "message" => "Please complete all article fields."
    ]);
    exit;
}

try {

    // Check article ownership and status
    $check = $pdo->prepare("
        SELECT id, status
        FROM articles
        WHERE id = :id
        AND user_id = :user_id
        LIMIT 1
    ");

    $check->execute([
        ":id" => $articleId,
        ":user_id" => $userId
    ]);

    $article = $check->fetch(PDO::FETCH_ASSOC);

    if (!$article) {
        http_response_code(404);
        echo json_encode([
            "success" => false,
            "message" => "Article not found or you do not own this article."
        ]);
        exit;
    }

    // Only Draft and For Revision articles can be edited
    if (!in_array($article["status"], ["Draft", "For Revision"], true)) {
        http_response_code(403);
        echo json_encode([
            "success" => false,
            "message" => "This article cannot be edited in its current status."
        ]);
        exit;
    }

    // Check whether section exists
    $sectionCheck = $pdo->prepare("
        SELECT id FROM sections WHERE id = :section_id
    ");

    $sectionCheck->execute([
        ":section_id" => $sectionId
    ]);

    if (!$sectionCheck->fetch()) {
        http_response_code(400);
        echo json_encode([
            "success" => false,
            "message" => "Invalid article section."
        ]);
        exit;
    }

    // Update article and return it to Draft
    $update = $pdo->prepare("
        UPDATE articles
        SET
            title = :title,
            content = :content,
            section_id = :section_id,
            status = 'Draft',
            updated_at = NOW()
        WHERE id = :id
        AND user_id = :user_id
    ");

    $update->execute([
        ":title" => $title,
        ":content" => $content,
        ":section_id" => $sectionId,
        ":id" => $articleId,
        ":user_id" => $userId
    ]);

    echo json_encode([
        "success" => true,
        "message" => "Article changes saved successfully. Status is now Draft.",
        "status" => "Draft",
        "article_id" => $articleId
    ]);

} catch (PDOException $e) {

    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => "Database error while updating article."
    ]);

}
