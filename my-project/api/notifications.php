<?php
header("Content-Type: application/json");
require_once __DIR__ . '/../inc/db.php';
$pdo = getPDO();
$data = $pdo->query("SELECT * FROM notifications ORDER BY id DESC")->fetchAll(PDO::FETCH_ASSOC);
echo json_encode($data);
