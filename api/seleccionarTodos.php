<?php
require "conexion.php";

$sql = "SELECT id, nombre, precio FROM productos ORDER BY id DESC";
$resultado = $conexion->query($sql);

$filas = [];
if ($resultado) {
    while ($fila = $resultado->fetch_assoc()) {
        $filas[] = $fila;
    }
}

echo json_encode($filas);
$conexion->close();