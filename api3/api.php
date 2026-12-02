<?php
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    http_response_code(200);
    exit;
}

$host = "fdb1028.awardspace.net";
$db   = "4804889_weeeb";
$user = "4804889_weeeb";
$pass = "Calceto123";

try {
    $pdo = new PDO(
        "mysql:host=$host;dbname=$db;charset=utf8mb4",
        $user,
        $pass,
        [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]
    );
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["error" => "Error de conexión con PDO"]);
    exit;
}

$accion = $_GET["accion"] ?? "listar";
$input = json_decode(file_get_contents("php://input"), true) ?? [];

try {
    switch ($accion) {
        case "listar":
            $stmt = $pdo->query("SELECT id, nombre, precio FROM productos ORDER BY id DESC");
            echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
            break;

        case "obtener":
            $id = intval($_GET["id"] ?? 0);
            $stmt = $pdo->prepare("SELECT id, nombre, precio FROM productos WHERE id = :id");
            $stmt->execute([":id" => $id]);
            $fila = $stmt->fetch(PDO::FETCH_ASSOC);
            if (!$fila) {
                http_response_code(404);
                echo json_encode(["error" => "Registro no encontrado"]);
                exit;
            }
            echo json_encode($fila);
            break;

        case "agregar":
            $nombre = trim($input["nombre"] ?? "");
            $precio = $input["precio"] ?? null;
            if ($nombre === "" || $precio === null) {
                http_response_code(400);
                echo json_encode(["error" => "Nombre y precio son obligatorios"]);
                exit;
            }
            $stmt = $pdo->prepare("INSERT INTO productos (nombre, precio) VALUES (:nombre, :precio)");
            $stmt->execute([
                ":nombre" => $nombre,
                ":precio" => floatval($precio)
            ]);
            echo json_encode(["mensaje" => "Producto agregado correctamente (v3.0 Axios + PDO)"]);
            break;

        case "actualizar":
            $id = intval($input["id"] ?? 0);
            $nombre = trim($input["nombre"] ?? "");
            $precio = $input["precio"] ?? null;
            if ($id <= 0 || $nombre === "" || $precio === null) {
                http_response_code(400);
                echo json_encode(["error" => "Datos inválidos para actualizar"]);
                exit;
            }
            $stmt = $pdo->prepare("UPDATE productos SET nombre = :nombre, precio = :precio WHERE id = :id");
            $stmt->execute([
                ":id"     => $id,
                ":nombre" => $nombre,
                ":precio" => floatval($precio)
            ]);
            echo json_encode(["mensaje" => "Producto actualizado correctamente (v3.0 Axios + PDO)"]);
            break;

        case "eliminar":
            $id = intval($_GET["id"] ?? 0);
            if ($id <= 0) {
                http_response_code(400);
                echo json_encode(["error" => "ID inválido"]);
                exit;
            }
            $stmt = $pdo->prepare("DELETE FROM productos WHERE id = :id");
            $stmt->execute([":id" => $id]);
            echo json_encode(["mensaje" => "Producto eliminado correctamente (v3.0 Axios + PDO)"]);
            break;

        default:
            http_response_code(400);
            echo json_encode(["error" => "Acción no válida"]);
            break;
    }
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["error" => "Error en la consulta: " . $e->getMessage()]);
}