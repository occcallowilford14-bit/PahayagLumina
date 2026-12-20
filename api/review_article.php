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
    ($_SESSION["role"] ?? "") !== "editor"
) {
    http_response_code(401);
    echo json_encode([
        "success" => false,
        "message" => "Editor login required."
    ]);
    exit;
}

require_once __DIR__ . "/db.php";

try {

    $input = json_decode(file_get_contents("php://input"), true);

    $articleId = $input["article_id"] ?? null;
    $status = $input["status"] ?? "";
    $feedback = $input["feedback"] ?? "";
    if (!is_string($feedback) || strlen($feedback) > 65535) {
        http_response_code(400);
        echo json_encode(["success" => false, "message" => "Invalid or oversized feedback."]);
        exit;
    }
    $feedback = trim($feedback);

    if (
        !$articleId ||
        !filter_var($articleId, FILTER_VALIDATE_INT)
    ) {
        http_response_code(400);
        echo json_encode([
            "success" => false,
            "message" => "Invalid article ID."
        ]);
        exit;
    }

    if (!in_array($status, ["Approved", "For Revision"], true)) {
        http_response_code(400);
        echo json_encode([
            "success" => false,
            "message" => "Invalid article status."
        ]);
        exit;
    }

    if ($status === "For Revision" && $feedback === "") {
        http_response_code(400);
        echo json_encode([
            "success" => false,
            "message" => "Please provide editor feedback."
        ]);
        exit;
    }

    $pdo->beginTransaction();
    $stmt = $pdo->prepare("
        UPDATE articles
        SET status = :status
        WHERE id = :id
        AND status = 'For Review'
    ");

    $stmt->execute([
        ":status" => $status,
        ":id" => $articleId
    ]);

    if ($stmt->rowCount() === 0) {
        $pdo->rollBack();
        http_response_code(404);
        echo json_encode([
            "success" => false,
            "message" => "Article not found or already reviewed."
        ]);
        exit;
    }

    if ($feedback !== "") {
        $note = $pdo->prepare("
            INSERT INTO review_notes (article_id, editor_id, comment)
            VALUES (?, ?, ?)
        ");
        $note->execute([$articleId, $_SESSION["user_id"], $feedback]);
    }
    $pdo->commit();

    echo json_encode([
        "success" => true,
        "message" => $status === "Approved"
            ? "Article approved. It will stay private until an editor publishes it from Approved Articles."
            : "Article returned for revision successfully!"
    ]);

} catch (Throwable $e) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }

    error_log("Review Article Error: " . $e->getMessage());

    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => "Unable to update article."
    ]);
}

?>
