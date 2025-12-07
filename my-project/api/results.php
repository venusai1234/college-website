<?php
// api/results.php
header('Content-Type: application/json; charset=utf-8');
require_once __DIR__ . '/../inc/db.php';

try {
    $pdo = getPDO();

    // Accept studentId via GET (or POST).
    $studentId = isset($_GET['studentId']) ? trim($_GET['studentId']) : '';

    if ($studentId === '') {
        // return all results (no grade column)
        $stmt = $pdo->query("SELECT id, studentId, subject, marks FROM results ORDER BY id DESC");
        $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);
        echo json_encode($rows);
        exit;
    }

    // prepared statement for a specific student
    $stmt = $pdo->prepare("SELECT id, studentId, subject, marks FROM results WHERE studentId = ? ORDER BY id DESC");
    $stmt->execute([$studentId]);
    $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);
    echo json_encode($rows);

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['error' => $e->getMessage()]);
}
