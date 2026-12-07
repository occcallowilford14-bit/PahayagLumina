


<?php

header("Content-Type: application/json");

require_once "db.php";

echo json_encode([
    "success" => true,
    "message" => "PahayagLumina database connected successfully!"
]);

?>
