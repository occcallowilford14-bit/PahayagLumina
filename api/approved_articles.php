<?php

header("Content-Type: application/json; charset=UTF-8");

// CORS CONFIGURATION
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
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

// HANDLE PREFLIGHT REQUEST
if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    http_response_code(204);
    exit;
}

// START SESSION
session_start();

// CHECK EDITOR AUTHENTICATION
if (
    !isset($_SESSION["user_id"]) ||
    ($_SESSION["role"] ?? "") !== "editor"
) {
    http_response_code(401);

    echo json_encode([
        "success" => false,
        "message" => "Unauthorized access. Please log in using an Editor account."
    ]);

    exit;
}

// CONNECT DATABASE
require_once __DIR__ . "/db.php";

try {

    // ==========================================
    // GET: LIST APPROVED ARTICLES
    // ==========================================

    if ($_SERVER["REQUEST_METHOD"] === "GET") {

        $sql = "
            SELECT
                a.id,
                a.title,
                a.content,
                a.status,
                a.created_at,
                s.section_name,
                u.name AS author_name,
                u.email AS author_email
            FROM articles a
            LEFT JOIN sections s
                ON a.section_id = s.id
            LEFT JOIN users u
                ON a.user_id = u.id
            WHERE a.status = 'Approved'
            ORDER BY a.created_at DESC
        ";

        $stmt = $pdo->prepare($sql);
        $stmt->execute();

        $articles = $stmt->fetchAll(PDO::FETCH_ASSOC);

        echo json_encode([
            "success" => true,
            "message" => "Articles awaiting publication retrieved successfully.",
            "total" => count($articles),
            "articles" => $articles
        ]);

        exit;
    }


    // ==========================================
    // POST: PUBLISH APPROVED ARTICLE
    // ==========================================

    if ($_SERVER["REQUEST_METHOD"] === "POST") {

        // READ JSON INPUT
        $input = json_decode(file_get_contents("php://input"), true);

        if (!is_array($input)) {
            http_response_code(400);

            echo json_encode([
                "success" => false,
                "message" => "Invalid request data. JSON input is required."
            ]);

            exit;
        }

        $articleId = filter_var(
            $input["article_id"] ?? null,
            FILTER_VALIDATE_INT,
            ["options" => ["min_range" => 1]]
        );

        if ($articleId === false || $articleId === null) {
            http_response_code(400);

            echo json_encode([
                "success" => false,
                "message" => "Please provide a valid article ID."
            ]);

            exit;
        }

        // CHECK WHETHER ARTICLE EXISTS
        $checkSql = "
            SELECT id, title, status
            FROM articles
            WHERE id = :id
            LIMIT 1
        ";

        $checkStmt = $pdo->prepare($checkSql);

        $checkStmt->execute([
            ":id" => $articleId
        ]);

        $article = $checkStmt->fetch(PDO::FETCH_ASSOC);

        if (!$article) {
            http_response_code(404);

            echo json_encode([
                "success" => false,
                "message" => "Article not found."
            ]);

            exit;
        }

        // REQUIRE PRIOR APPROVAL
        if ($article["status"] !== "Approved") {
            http_response_code(409);

            echo json_encode([
                "success" => false,
                "message" => "This article is not awaiting publication.",
                "current_status" => $article["status"]
            ]);

            exit;
        }

        // CHECK APPROVAL AGAIN DURING UPDATE
        $updateSql = "
            UPDATE articles
            SET status = 'Published'
            WHERE id = :id
            AND status = 'Approved'
        ";

        $updateStmt = $pdo->prepare($updateSql);

        $updateStmt->execute([
            ":id" => $articleId
        ]);

        if ($updateStmt->rowCount() !== 1) {
            http_response_code(409);

            echo json_encode([
                "success" => false,
                "message" => "The article could not be published. It may have already been processed."
            ]);

            exit;
        }

        // SUCCESS RESPONSE
        echo json_encode([
            "success" => true,
            "message" => "Article published successfully!",
            "article" => [
                "id" => $articleId,
                "title" => $article["title"],
                "previous_status" => "Approved",
                "new_status" => "Published"
            ]
        ]);

        exit;
    }


    // ==========================================
    // INVALID REQUEST METHOD
    // ==========================================

    http_response_code(405);

    echo json_encode([
        "success" => false,
        "message" => "Method not allowed. Use GET or POST."
    ]);

} catch (Throwable $e) {

    // LOG TECHNICAL ERROR
    error_log(
        "Approve Articles Error: " . $e->getMessage()
    );

    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => "A server error occurred while processing the article."
    ]);
}

?>
