<?php
require "conexion.php";

$id = isset($_GET["id"]) ? intval($_GET["id"]) : 0;
if ($id <= 0) {
    http_response_code(400);
    echo json_encode(["error" => "ID no válido"]);
    exit;
}

$stmt = $conexion->prepare("SELECT id, nombre, precio FROM productos WHERE id = ?");
$stmt->bind_param("i", $id);
$stmt->execute();
$resultado = $stmt->get_result();
$fila = $resultado->fetch_assoc();

if (!$fila) {
    http_response_code(404);
    echo json_encode(["error" => "Registro no encontrado"]);
    exit;
}

echo json_encode($fila);
$stmt->close();
$conexion->close();