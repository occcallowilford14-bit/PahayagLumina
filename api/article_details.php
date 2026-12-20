<?php

// ========================================
// 1. RESPONSE HEADERS AND CORS
// ========================================

header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Origin: http://localhost:5174");
header("Access-Control-Allow-Credentials: true");
header("Access-Control-Allow-Methods: GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    http_response_code(204);
    exit;
}

// ========================================
// 2. SESSION AND DATABASE
// ========================================

session_start();

require_once __DIR__ . "/db.php";

// ========================================
// 3. CHECK REQUEST METHOD
// ========================================

if ($_SERVER["REQUEST_METHOD"] !== "GET") {
    http_response_code(405);

    echo json_encode([
        "success" => false,
        "message" => "GET method required."
    ]);
    exit;
}

// ========================================
// 4. CHECK WRITER LOGIN
// ========================================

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

// ========================================
// 5. VALIDATE ARTICLE ID
// ========================================

$id = $_GET["id"] ?? null;

if (
    !$id ||
    !filter_var($id, FILTER_VALIDATE_INT) ||
    intval($id) <= 0
) {
    http_response_code(400);

    echo json_encode([
        "success" => false,
        "message" => "Invalid article ID."
    ]);
    exit;
}

// ========================================
// 6. FETCH ARTICLE DETAILS
// ========================================

try {

    $sql = "
        SELECT
            a.id,
            a.user_id,
            a.section_id,
            a.title,
            a.content,
            a.status,
            a.created_at,
            a.updated_at,
            s.section_name,
            u.name AS author_name

        FROM articles a

        LEFT JOIN sections s
            ON a.section_id = s.id

        LEFT JOIN users u
            ON a.user_id = u.id

        WHERE a.id = :id
        AND a.user_id = :user_id

        LIMIT 1
    ";

    $stmt = $pdo->prepare($sql);

    $stmt->execute([
        ":id" => intval($id),
        ":user_id" => $_SESSION["user_id"]
    ]);

    $article = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$article) {
        http_response_code(404);

        echo json_encode([
            "success" => false,
            "message" => "Article not found."
        ]);
        exit;
    }

    $notes = $pdo->prepare("
        SELECT comment, created_at FROM review_notes
        WHERE article_id = ? ORDER BY id DESC
    ");
    $notes->execute([$article["id"]]);
    $article["feedback"] = $notes->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode([
        "success" => true,
        "article" => $article
    ]);

} catch (Throwable $e) {

    error_log(
        "Article Details Error: " . $e->getMessage()
    );

    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => "Unable to retrieve article details."
    ]);
}

?>
