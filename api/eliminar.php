<?php
require "conexion.php";

$id = isset($_GET["id"]) ? intval($_GET["id"]) : 0;
if ($id <= 0) {
    http_response_code(400);
    echo json_encode(["error" => "ID no válido"]);
    exit;
}

$stmt = $conexion->prepare("DELETE FROM productos WHERE id = ?");
$stmt->bind_param("i", $id);

if ($stmt->execute()) {
    echo json_encode(["mensaje" => "Registro eliminado"]);
} else {
    http_response_code(500);
    echo json_encode(["error" => "Error al eliminar"]);
}

$stmt->close();
$conexion->close();