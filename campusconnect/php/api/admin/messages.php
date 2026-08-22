<?php
/**
 * /php/api/admin/messages.php
 * GET    -> all contact messages
 * PUT    ?id=1 -> mark as read
 * DELETE ?id=1 -> remove a message
 */
require_once __DIR__ . '/../../config.php';
require_admin();

$pdo    = get_db_connection();
$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $stmt = $pdo->query('SELECT * FROM contact_messages ORDER BY created_at DESC');
    json_response(true, '', ['messages' => $stmt->fetchAll()]);
}

if ($method === 'PUT') {
    $id = (int) ($_GET['id'] ?? 0);
    $pdo->prepare("UPDATE contact_messages SET status='Read' WHERE id=:id")->execute(['id' => $id]);
    json_response(true, 'Marked as read.');
}

if ($method === 'DELETE') {
    $id = (int) ($_GET['id'] ?? 0);
    $pdo->prepare('DELETE FROM contact_messages WHERE id = :id')->execute(['id' => $id]);
    json_response(true, 'Message deleted.');
}

json_response(false, 'Method not allowed.', [], 405);
