<?php
function getPDO() {
    static $pdo = null;
    if ($pdo) return $pdo;
    $dbFile = __DIR__ . '/../db.sqlite';
    $dsn = "sqlite:" . $dbFile;
    try {
        $pdo = new PDO($dsn);
        $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
        return $pdo;
    } catch (PDOException $e) {
        die("DB error: " . $e->getMessage());
    }
}
