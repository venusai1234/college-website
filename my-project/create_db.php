<?php
/**
 * create_db.php
 *
 * Creates an SQLite database (db.sqlite) and sets up tables:
 *  - notifications
 *  - results
 *
 * Run once from the project root:
 *   C:\xampp\php\php.exe create_db.php
 */

$dbFile = __DIR__ . '/db.sqlite';

try {
    // open (or create) SQLite database
    $pdo = new PDO('sqlite:' . $dbFile);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    echo "Database opened/created: $dbFile\n";

    // Create notifications table
    $pdo->exec(
        "CREATE TABLE IF NOT EXISTS notifications (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            message TEXT NOT NULL,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        );"
    );
    echo "Table 'notifications' ready.\n";

    // Create results table
    $pdo->exec(
        "CREATE TABLE IF NOT EXISTS results (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            studentId TEXT NOT NULL,
            subject TEXT NOT NULL,
            marks INTEGER NOT NULL
        );"
    );
    echo "Table 'results' ready.\n";

    echo "\nSUCCESS! Database and tables created.\n";

} catch (Exception $e) {
    echo "ERROR: " . $e->getMessage();
}
