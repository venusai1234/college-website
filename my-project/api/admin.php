<?php
// api/admin.php
// Very small admin UI for adding/deleting notifications & results.
// Not for production — change credentials and secure before public use.

$ADMIN_USER = 'admin';
$ADMIN_PASS = 'secret123';

// Basic HTTP auth
if (!isset($_SERVER['PHP_AUTH_USER'])) {
    header('WWW-Authenticate: Basic realm="Admin Area"');
    header('HTTP/1.0 401 Unauthorized');
    echo 'Authentication required.';
    exit;
} else {
    if ($_SERVER['PHP_AUTH_USER'] !== $ADMIN_USER || $_SERVER['PHP_AUTH_PW'] !== $ADMIN_PASS) {
        header('WWW-Authenticate: Basic realm="Admin Area"');
        header('HTTP/1.0 401 Unauthorized');
        echo 'Invalid credentials.';
        exit;
    }
}

require_once __DIR__ . '/../inc/db.php';
$pdo = getPDO();

// Handle POST actions
$msg = '';
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    // Add notification
    if (isset($_POST['action']) && $_POST['action'] === 'add_notification') {
        $title = trim($_POST['title'] ?? '');
        $message = trim($_POST['message'] ?? '');
        if ($title !== '' && $message !== '') {
            $stmt = $pdo->prepare("INSERT INTO notifications (title, message, created_at) VALUES (?, ?, datetime('now'))");
            $stmt->execute([$title, $message]);
            $msg = "Notification added.";
        } else {
            $msg = "Title and message required.";
        }
    }

    // Delete notification
    if (isset($_POST['action']) && $_POST['action'] === 'delete_notification' && isset($_POST['nid'])) {
        $nid = (int)$_POST['nid'];
        $stmt = $pdo->prepare("DELETE FROM notifications WHERE id = ?");
        $stmt->execute([$nid]);
        $msg = "Notification deleted.";
    }

    // Add result
    if (isset($_POST['action']) && $_POST['action'] === 'add_result') {
        $studentId = trim($_POST['studentId'] ?? '');
        $subject = trim($_POST['subject'] ?? '');
        $marks = (int)($_POST['marks'] ?? 0);
        if ($studentId !== '' && $subject !== '') {
            $stmt = $pdo->prepare("INSERT INTO results (studentId, subject, marks) VALUES (?, ?, ?)");
            $stmt->execute([$studentId, $subject, $marks]);
            $msg = "Result added.";
        } else {
            $msg = "Student ID and subject required.";
        }
    }

    // Delete result
    if (isset($_POST['action']) && $_POST['action'] === 'delete_result' && isset($_POST['rid'])) {
        $rid = (int)$_POST['rid'];
        $stmt = $pdo->prepare("DELETE FROM results WHERE id = ?");
        $stmt->execute([$rid]);
        $msg = "Result deleted.";
    }

    // redirect to avoid resubmit on refresh
    header("Location: " . $_SERVER['PHP_SELF']);
    exit;
}

// Fetch current data
$notifications = $pdo->query("SELECT id, title, message, created_at FROM notifications ORDER BY id DESC")->fetchAll();
$results = $pdo->query("SELECT id, studentId, subject, marks FROM results ORDER BY id DESC")->fetchAll();
?>
<!doctype html>
<html>
<head>
  <meta charset="utf-8">
  <title>Admin - College Site</title>
  <style>
    body{font-family:Arial, sans-serif; padding:18px; background:#f5f7f8; color:#0b2f3a;}
    h1{margin-bottom:6px}
    .box{background:#fff;padding:12px;border-radius:8px;margin-bottom:12px;border:1px solid rgba(11,47,58,0.06)}
    form{display:flex;gap:8px;flex-wrap:wrap}
    input, textarea{padding:8px;border-radius:6px;border:1px solid rgba(11,47,58,0.08)}
    table{width:100%;border-collapse:collapse;margin-top:8px}
    th,td{padding:8px;border:1px solid rgba(11,47,58,0.06);text-align:left}
    .danger{background:#ffecec}
  </style>
</head>
<body>
  <h1>Admin Panel</h1>
  <p>Logged in as <strong><?php echo htmlspecialchars($_SERVER['PHP_AUTH_USER']); ?></strong></p>

  <div class="box">
    <h3>Add notification</h3>
    <form method="post">
      <input type="hidden" name="action" value="add_notification">
      <input name="title" placeholder="Title" style="flex:1">
      <input name="message" placeholder="Message" style="flex:2">
      <button type="submit">Add</button>
    </form>
  </div>

  <div class="box">
    <h3>Existing notifications</h3>
    <table>
      <thead><tr><th>ID</th><th>Title</th><th>Message</th><th>Created</th><th></th></tr></thead>
      <tbody>
        <?php foreach($notifications as $n): ?>
          <tr>
            <td><?php echo $n['id']; ?></td>
            <td><?php echo htmlspecialchars($n['title']); ?></td>
            <td><?php echo htmlspecialchars($n['message']); ?></td>
            <td><?php echo $n['created_at']; ?></td>
            <td>
              <form method="post" style="display:inline">
                <input type="hidden" name="action" value="delete_notification">
                <input type="hidden" name="nid" value="<?php echo $n['id']; ?>">
                <button type="submit" class="danger" onclick="return confirm('Delete notification?')">Delete</button>
              </form>
            </td>
          </tr>
        <?php endforeach; ?>
      </tbody>
    </table>
  </div>

  <div class="box">
    <h3>Add result</h3>
    <form method="post">
      <input type="hidden" name="action" value="add_result">
      <input name="studentId" placeholder="Student ID">
      <input name="subject" placeholder="Subject">
      <input name="marks" placeholder="Marks" type="number" style="width:120px">
      <button type="submit">Add</button>
    </form>
  </div>

  <div class="box">
    <h3>Existing results</h3>
    <table>
      <thead><tr><th>ID</th><th>Student</th><th>Subject</th><th>Marks</th><th></th></tr></thead>
      <tbody>
        <?php foreach($results as $r): ?>
          <tr>
            <td><?php echo $r['id']; ?></td>
            <td><?php echo htmlspecialchars($r['studentId']); ?></td>
            <td><?php echo htmlspecialchars($r['subject']); ?></td>
            <td><?php echo $r['marks']; ?></td>
            <td>
              <form method="post" style="display:inline">
                <input type="hidden" name="action" value="delete_result">
                <input type="hidden" name="rid" value="<?php echo $r['id']; ?>">
                <button type="submit" class="danger" onclick="return confirm('Delete result?')">Delete</button>
              </form>
            </td>
          </tr>
        <?php endforeach; ?>
      </tbody>
    </table>
  </div>

</body>
</html>
