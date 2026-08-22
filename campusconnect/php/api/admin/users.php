<?php
/**
 * /php/api/admin/users.php
 * GET    (list, supports ?search=)      -> all users
 * PUT    ?id=1&action=suspend|activate  -> toggle account status
 * PUT    ?id=1&action=promote|demote    -> toggle admin role
 * DELETE ?id=1                          -> remove a user (cannot delete self)
 */
require_once __DIR__ . '/../../config.php';
$adminId = require_admin();

$pdo    = get_db_connection();
$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $search = trim($_GET['search'] ?? '');
    $sql = 'SELECT id, full_name, email, student_id, department, phone, is_admin, status, created_at FROM users WHERE 1=1';
    $params = [];
    if ($search !== '') {
        $sql .= ' AND (full_name LIKE :search OR email LIKE :search OR student_id LIKE :search)';
        $params['search'] = "%$search%";
    }
    $sql .= ' ORDER BY created_at DESC';
    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);
    json_response(true, '', ['users' => $stmt->fetchAll()]);
}

if ($method === 'PUT') {
    $id     = (int) ($_GET['id'] ?? 0);
    $action = $_GET['action'] ?? '';

    if ($id === $adminId && in_array($action, ['suspend', 'demote'], true)) {
        json_response(false, 'You cannot suspend or demote your own admin account.', [], 400);
    }

    $stmt = $pdo->prepare('SELECT id FROM users WHERE id = :id');
    $stmt->execute(['id' => $id]);
    if (!$stmt->fetch()) json_response(false, 'User not found.', [], 404);

    switch ($action) {
        case 'suspend':
            $pdo->prepare("UPDATE users SET status='Suspended' WHERE id=:id")->execute(['id' => $id]);
            json_response(true, 'User suspended.');
        case 'activate':
            $pdo->prepare("UPDATE users SET status='Active' WHERE id=:id")->execute(['id' => $id]);
            json_response(true, 'User reactivated.');
        case 'promote':
            $pdo->prepare('UPDATE users SET is_admin=1 WHERE id=:id')->execute(['id' => $id]);
            json_response(true, 'User promoted to admin.');
        case 'demote':
            $pdo->prepare('UPDATE users SET is_admin=0 WHERE id=:id')->execute(['id' => $id]);
            json_response(true, 'Admin access removed.');
        default:
            json_response(false, 'Unknown action.', [], 422);
    }
}

if ($method === 'DELETE') {
    $id = (int) ($_GET['id'] ?? 0);
    if ($id === $adminId) json_response(false, 'You cannot delete your own account.', [], 400);

    $stmt = $pdo->prepare('SELECT id FROM users WHERE id = :id');
    $stmt->execute(['id' => $id]);
    if (!$stmt->fetch()) json_response(false, 'User not found.', [], 404);

    $pdo->prepare('DELETE FROM users WHERE id = :id')->execute(['id' => $id]);
    json_response(true, 'User removed.');
}

json_response(false, 'Method not allowed.', [], 405);
