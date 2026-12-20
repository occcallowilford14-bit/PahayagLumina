<?php

header("Content-Type: application/json; charset=UTF-8");

// ==========================================
// CORS CONFIGURATION
// ==========================================

$allowedOrigins = [
    "http://localhost:5173",
    "http://localhost:5174",
    "http://localhost:5175"
];

$origin = $_SERVER["HTTP_ORIGIN"] ?? "";

if (in_array($origin, $allowedOrigins, true)) {
    header("Access-Control-Allow-Origin: " . $origin);
    header("Vary: Origin");
}

header("Access-Control-Allow-Credentials: true");
header("Access-Control-Allow-Methods: GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

// HANDLE OPTIONS REQUEST
if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    http_response_code(204);
    exit;
}

// ==========================================
// SESSION AUTHENTICATION
// ==========================================

session_start();

// GET REQUEST ONLY
if ($_SERVER["REQUEST_METHOD"] !== "GET") {
    http_response_code(405);

    echo json_encode([
        "success" => false,
        "message" => "Method not allowed. GET request required."
    ]);

    exit;
}

// VERIFY WRITER ACCOUNT
if (
    !isset($_SESSION["user_id"]) ||
    ($_SESSION["role"] ?? "") !== "writer"
) {
    http_response_code(401);

    echo json_encode([
        "success" => false,
        "message" => "Unauthorized access. Please log in using a Writer account."
    ]);

    exit;
}

// ==========================================
// DATABASE CONNECTION
// ==========================================

require_once __DIR__ . "/db.php";

try {

    // ==========================================
    // RETRIEVE THIS WRITER'S APPROVED AND PUBLISHED ARTICLES
    // ==========================================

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
        WHERE a.user_id = :user_id
        AND a.status IN ('Approved', 'Published')
        ORDER BY (a.status = 'Approved') DESC, a.updated_at DESC, a.id DESC
    ";

    $stmt = $pdo->prepare($sql);

    $stmt->execute([
        ":user_id" => $_SESSION["user_id"]
    ]);

    $articles = $stmt->fetchAll(PDO::FETCH_ASSOC);

    // ==========================================
    // SUCCESS RESPONSE
    // ==========================================

    echo json_encode([
        "success" => true,
        "message" => "Your approved and published articles were retrieved successfully.",
        "total" => count($articles),
        "articles" => $articles
    ]);

    exit;

} catch (Throwable $e) {

    // LOG SERVER ERROR
    error_log(
        "Writer Published Articles Error: " . $e->getMessage()
    );

    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => "Unable to retrieve your published articles. Please try again later."
    ]);

    exit;
}

?>
