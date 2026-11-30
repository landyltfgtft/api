<?php
require "conexion.php";

$data = json_decode(file_get_contents("php://input"), true);
$nombre = trim($data["nombre"] ?? "");
$precio = isset($data["precio"]) ? floatval($data["precio"]) : -1;

if ($nombre === "" || $precio < 0) {
    http_response_code(400);
    echo json_encode(["error" => "Completa nombre y un precio válido"]);
    exit;
}

$stmt = $conexion->prepare("INSERT INTO productos (nombre, precio) VALUES (?, ?)");
$stmt->bind_param("sd", $nombre, $precio);

if ($stmt->execute()) {
    http_response_code(201);
    echo json_encode(["mensaje" => "Registro agregado", "id" => $stmt->insert_id]);
} else {
    http_response_code(500);
    echo json_encode(["error" => "Error al insertar"]);
}

$stmt->close();
$conexion->close();