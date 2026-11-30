<?php
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    http_response_code(200);
    exit;
}

$host = "fdb1028.awardspace.net";
$user = "4804889_weeeb";
$pass = "Calceto123";
$db   = "4804889_weeeb";

$conexion = new mysqli($host, $user, $pass, $db);
$conexion->set_charset("utf8mb4");

if ($conexion->connect_error) {
    http_response_code(500);
    echo json_encode(["error" => "Error de conexión a MySQL"]);
    exit;
}
?>