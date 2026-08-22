<?php
/**
 * /php/api/lostfound.php
 * GET    ?id=1                          -> single item
 * GET    (no id)                         -> list, supports ?search=&category=&type=Lost|Found
 * POST                                    -> report lost/found item (login required)
 * PUT    ?id=1&action=resolve            -> mark resolved (owner only)
 * DELETE ?id=1                           -> delete report (owner only)
 */
require_once __DIR__ . '/../config.php';

$pdo    = get_db_connection();
$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {
    case 'GET':
        if (!empty($_GET['id'])) {
            $stmt = $pdo->prepare(
                'SELECT l.*, u.full_name AS reporter_name, u.email AS reporter_email, u.phone AS reporter_phone
                 FROM lost_found_items l JOIN users u ON u.id = l.user_id WHERE l.id = :id'
            );
            $stmt->execute(['id' => (int) $_GET['id']]);
            $item = $stmt->fetch();
            $item ? json_response(true, '', ['item' => $item]) : json_response(false, 'Report not found.', [], 404);
        }

        $search   = trim($_GET['search'] ?? '');
        $category = trim($_GET['category'] ?? '');
        $type     = trim($_GET['type'] ?? '');

        $sql = 'SELECT l.*, u.full_name AS reporter_name FROM lost_found_items l
                JOIN users u ON u.id = l.user_id WHERE 1=1';
        $params = [];
        if ($search !== '') { $sql .= ' AND (l.title LIKE :search OR l.description LIKE :search OR l.location LIKE :search)'; $params['search'] = "%$search%"; }
        if ($category !== '' && $category !== 'All') { $sql .= ' AND l.category = :category'; $params['category'] = $category; }
        if ($type === 'Lost' || $type === 'Found') { $sql .= ' AND l.type = :type'; $params['type'] = $type; }
        $sql .= ' ORDER BY l.created_at DESC';

        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);
        json_response(true, '', ['items' => $stmt->fetchAll()]);
        break;

    case 'POST':
        $userId = require_login();
        $input  = json_decode(file_get_contents('php://input'), true) ?? $_POST;

        $type  = ($input['type'] ?? '') === 'Found' ? 'Found' : 'Lost';
        $title = clean($input['title'] ?? '');
        if ($title === '') json_response(false, 'Please describe the item.', [], 422);

        $stmt = $pdo->prepare(
            'INSERT INTO lost_found_items (user_id, type, title, description, category, location, date_occurred, image_url)
             VALUES (:user_id, :type, :title, :description, :category, :location, :date_occurred, :image_url)'
        );
        $stmt->execute([
            'user_id'       => $userId,
            'type'          => $type,
            'title'         => $title,
            'description'   => clean($input['description'] ?? ''),
            'category'      => clean($input['category'] ?? 'Other'),
            'location'      => clean($input['location'] ?? ''),
            'date_occurred' => $input['date_occurred'] ?? date('Y-m-d'),
            'image_url'     => clean($input['image_url'] ?? ''),
        ]);
        json_response(true, ucfirst($type) . ' item report submitted!', ['id' => (int) $pdo->lastInsertId()], 201);
        break;

    case 'PUT':
        $userId = require_login();
        $id     = (int) ($_GET['id'] ?? 0);

        $stmt = $pdo->prepare('SELECT user_id FROM lost_found_items WHERE id = :id');
        $stmt->execute(['id' => $id]);
        $owner = $stmt->fetchColumn();
        if (!$owner) json_response(false, 'Report not found.', [], 404);
        if ((int) $owner !== $userId && empty($_SESSION['is_admin'])) json_response(false, 'You can only update your own reports.', [], 403);

        $pdo->prepare("UPDATE lost_found_items SET status='Resolved' WHERE id=:id")->execute(['id' => $id]);
        json_response(true, 'Marked as resolved. Thanks for the update!');
        break;

    case 'DELETE':
        $userId = require_login();
        $id     = (int) ($_GET['id'] ?? 0);
        $stmt = $pdo->prepare('SELECT user_id FROM lost_found_items WHERE id = :id');
        $stmt->execute(['id' => $id]);
        $owner = $stmt->fetchColumn();
        if (!$owner) json_response(false, 'Report not found.', [], 404);
        if ((int) $owner !== $userId && empty($_SESSION['is_admin'])) json_response(false, 'You can only delete your own reports.', [], 403);
        $pdo->prepare('DELETE FROM lost_found_items WHERE id = :id')->execute(['id' => $id]);
        json_response(true, 'Report removed.');
        break;

    default:
        json_response(false, 'Method not allowed.', [], 405);
}
