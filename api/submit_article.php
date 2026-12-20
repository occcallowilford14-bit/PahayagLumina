<?php

// ========================================
// 1. RESPONSE HEADERS AND CORS
// ========================================

header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Origin: http://localhost:5174");
header("Access-Control-Allow-Credentials: true");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

// Handle browser preflight request
if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    http_response_code(204);
    exit;
}

// ========================================
// 2. START SESSION AND DATABASE
// ========================================

session_start();

require_once __DIR__ . "/db.php";

// ========================================
// 3. CHECK REQUEST METHOD
// ========================================

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    http_response_code(405);

    echo json_encode([
        "success" => false,
        "message" => "POST method required."
    ]);

    exit;
}

// ========================================
// 4. CHECK WRITER LOGIN
// ========================================

if (
    !isset($_SESSION["user_id"]) ||
    !isset($_SESSION["role"]) ||
    $_SESSION["role"] !== "writer"
) {
    http_response_code(401);

    echo json_encode([
        "success" => false,
        "message" => "Please log in using a Writer account."
    ]);

    exit;
}

// ========================================
// 5. READ JSON DATA
// ========================================

$input = file_get_contents("php://input");
$data = json_decode($input, true);

if (!is_array($data)) {
    http_response_code(400);

    echo json_encode([
        "success" => false,
        "message" => "Invalid request data."
    ]);

    exit;
}

$title = trim($data["title"] ?? "");
$content = trim($data["content"] ?? "");
$section_id = intval($data["section_id"] ?? 0);
$status = $data["status"] ?? "Draft";

// ========================================
// 6. VALIDATE ARTICLE FIELDS
// ========================================

if ($title === "" || $content === "" || $section_id <= 0) {
    http_response_code(400);

    echo json_encode([
        "success" => false,
        "message" => "Please complete all article fields."
    ]);

    exit;
}

// ========================================
// 7. VALIDATE ARTICLE STATUS
// ========================================

$allowed_status = ["Draft", "For Review"];

if (!in_array($status, $allowed_status, true)) {
    http_response_code(400);

    echo json_encode([
        "success" => false,
        "message" => "Invalid article status."
    ]);

    exit;
}

// ========================================
// 8. CHECK DATABASE SECTION
// ========================================

try {

    $sectionQuery = $pdo->prepare(
        "SELECT id FROM sections WHERE id = ?"
    );

    $sectionQuery->execute([$section_id]);

    $section = $sectionQuery->fetch();

    if (!$section) {
        http_response_code(400);

        echo json_encode([
            "success" => false,
            "message" => "The selected article section does not exist."
        ]);

        exit;
    }

    // ========================================
    // 9. INSERT ARTICLE INTO DATABASE
    // ========================================

    $insertQuery = $pdo->prepare(
        "INSERT INTO articles
        (user_id, section_id, title, content, status)
        VALUES (?, ?, ?, ?, ?)"
    );

    $insertQuery->execute([
        $_SESSION["user_id"],
        $section_id,
        $title,
        $content,
        $status
    ]);

    // ========================================
    // 10. SUCCESS RESPONSE
    // ========================================

    echo json_encode([
        "success" => true,
        "message" => $status === "Draft"
            ? "Article saved as draft successfully!"
            : "Article submitted for review successfully!",
        "article_id" => $pdo->lastInsertId()
    ]);

} catch (PDOException $e) {

    error_log("Article submission database error: " . $e->getMessage());

    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => "Database error while saving the article. Check your PHP error log."
    ]);
}
