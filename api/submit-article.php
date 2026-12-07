
<?php

header("Content-Type: application/json");
header("Access-Control-Allow-Origin: http://localhost:5173");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Access-Control-Allow-Credentials: true");

if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    http_response_code(204);
    exit;
}

session_start();

require __DIR__ . "/db.php";

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    http_response_code(405);
    echo json_encode([
        "success" => false,
        "message" => "POST method required."
    ]);
    exit;
}

// Check if the user is logged in as a writer.
if (
    !isset($_SESSION["user_id"]) ||
    !isset($_SESSION["user_role"]) ||
    $_SESSION["user_role"] !== "writer"
) {
    http_response_code(401);
    echo json_encode([
        "success" => false,
        "message" => "Please log in as a writer first."
    ]);
    exit;
}

$data = json_decode(file_get_contents("php://input"), true);

$title = trim($data["title"] ?? "");
$category = trim($data["category"] ?? "");
$content = trim($data["content"] ?? "");

if ($title === "" || $category === "" || $content === "") {
    http_response_code(400);
    echo json_encode([
        "success" => false,
        "message" => "All fields are required."
    ]);
    exit;
}

try {
    $pdo = db();

    // Find the category ID from the sections table.
    $sectionStmt = $pdo->prepare(
        "SELECT id FROM sections WHERE section_name = ?"
    );

    $sectionStmt->execute([$category]);
    $section = $sectionStmt->fetch();

    if (!$section) {
        http_response_code(400);
        echo json_encode([
            "success" => false,
            "message" => "Invalid article category."
        ]);
        exit;
    }

    // Save the article under the logged-in writer.
    $stmt = $pdo->prepare(
        "INSERT INTO articles
        (user_id, section_id, title, content, status, created_at, updated_at)
        VALUES (?, ?, ?, ?, 'Pending', NOW(), NOW())"
    );

    $stmt->execute([
        $_SESSION["user_id"],
        $section["id"],
        $title,
        $content
    ]);

    echo json_encode([
        "success" => true,
        "message" => "Article submitted successfully.",
        "article_id" => $pdo->lastInsertId()
    ]);

} catch (PDOException $e) {
    error_log($e->getMessage());

    http_response_code(500);
    echo json_encode([
        "success" => false,
        "message" => "Unable to submit article. Please try again."
    ]);
}
