<?php

header("Content-Type: application/json");

require __DIR__ . '/db.php';

try {
    $pdo->query('SELECT 1');

    echo json_encode([
        "success" => true,
        "message" => "PahayagLumina database connected successfully!"
    ]);

} catch (PDOException $e) {
    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => "Database connection failed."
    ]);
}
