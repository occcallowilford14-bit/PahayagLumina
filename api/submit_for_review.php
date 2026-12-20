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

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    http_response_code(405);
    echo json_encode([
        "success" => false,
        "message" => "POST method required."
    ]);
    exit;
}

if (
    !isset($_SESSION["user_id"]) ||
    !isset($_SESSION["role"]) ||
    $_SESSION["role"] !== "writer"
) {
    http_response_code(401);
    echo json_encode([
        "success" => false,
        "message" => "Please log in as a writer."
    ]);
    exit;
}

require_once __DIR__ . "/db.php";

$data = json_decode(file_get_contents("php://input"), true);

if (!is_array($data)) {
    http_response_code(400);
    echo json_encode([
        "success" => false,
        "message" => "Invalid request data."
    ]);
    exit;
}

$article_id = filter_var(
    $data["article_id"] ?? null,
    FILTER_VALIDATE_INT
);

$user_id = $_SESSION["user_id"];

if (!$article_id || $article_id <= 0) {
    http_response_code(400);
    echo json_encode([
        "success" => false,
        "message" => "Invalid article ID."
    ]);
    exit;
}

try {

    $check = $pdo->prepare("
        SELECT id, status
        FROM articles
        WHERE id = :id AND user_id = :user_id
        LIMIT 1
    ");

    $check->execute([
        ":id" => $article_id,
        ":user_id" => $user_id
    ]);

    $article = $check->fetch(PDO::FETCH_ASSOC);

    if (!$article) {
        http_response_code(404);
        echo json_encode([
            "success" => false,
            "message" => "Article not found."
        ]);
        exit;
    }

    if (!in_array(
        $article["status"],
        ["Draft", "For Revision"],
        true
    )) {
        http_response_code(400);
        echo json_encode([
            "success" => false,
            "message" => "Only draft or returned articles can be submitted."
        ]);
        exit;
    }

    $update = $pdo->prepare("
        UPDATE articles
        SET status = 'For Review'
        WHERE id = :id
        AND user_id = :user_id
        AND status IN ('Draft', 'For Revision')
    ");

    $update->execute([
        ":id" => $article_id,
        ":user_id" => $user_id
    ]);

    if ($update->rowCount() !== 1) {
        http_response_code(409);
        echo json_encode([
            "success" => false,
            "message" => "Article status changed. Please refresh and try again."
        ]);
        exit;
    }

    echo json_encode([
        "success" => true,
        "message" => "Article submitted for review successfully.",
        "article_id" => $article_id,
        "status" => "For Review"
    ]);

} catch (PDOException $e) {

    error_log("Submit for Review Error: " . $e->getMessage());

    http_response_code(500);
    echo json_encode([
        "success" => false,
        "message" => "Database error while submitting article."
    ]);
}
