<?php
// show_schema.php -- prints schema for 'results' table
$dbFile = __DIR__ . '/db.sqlite';
if (!file_exists($dbFile)) { echo "db.sqlite not found at $dbFile\n"; exit(1); }
try {
    $pdo = new PDO('sqlite:' . $dbFile);
    $stmt = $pdo->query("PRAGMA table_info(results)");
    $cols = $stmt->fetchAll(PDO::FETCH_ASSOC);
    echo "PRAGMA table_info(results):\n";
    foreach ($cols as $c) {
        echo "{$c['cid']}: name={$c['name']} type={$c['type']} notnull={$c['notnull']} dflt_value={$c['dflt_value']} pk={$c['pk']}\n";
    }
} catch (Exception $e) {
    echo "ERROR: " . $e->getMessage() . "\n";
    exit(1);
}
