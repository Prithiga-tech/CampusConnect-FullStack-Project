<?php
/**
 * /php/api/marketplace.php
 * GET    ?id=1                 -> single item
 * GET    (no id)                -> list, supports ?search=&category=
 * POST                           -> create item (login required)
 * PUT    ?id=1                  -> update item (owner only)
 * DELETE ?id=1                  -> delete item (owner only)
 */
require_once __DIR__ . '/../config.php';

$pdo    = get_db_connection();
$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {

    case 'GET':
        if (!empty($_GET['id'])) {
            $stmt = $pdo->prepare(
                'SELECT m.*, u.full_name AS seller_name, u.email AS seller_email, u.phone AS seller_phone
                 FROM marketplace_items m JOIN users u ON u.id = m.user_id
                 WHERE m.id = :id'
            );
            $stmt->execute(['id' => (int) $_GET['id']]);
            $item = $stmt->fetch();
            $item ? json_response(true, '', ['item' => $item]) : json_response(false, 'Item not found.', [], 404);
        }

        $search   = trim($_GET['search'] ?? '');
        $category = trim($_GET['category'] ?? '');

        $sql = 'SELECT m.*, u.full_name AS seller_name FROM marketplace_items m
                JOIN users u ON u.id = m.user_id WHERE 1=1';
        $params = [];

        if ($search !== '') {
            $sql .= ' AND (m.title LIKE :search OR m.description LIKE :search)';
            $params['search'] = "%$search%";
        }
        if ($category !== '' && $category !== 'All') {
            $sql .= ' AND m.category = :category';
            $params['category'] = $category;
        }
        $sql .= ' ORDER BY m.created_at DESC';

        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);
        json_response(true, '', ['items' => $stmt->fetchAll()]);
        break;

    case 'POST':
        $userId = require_login();
        $input  = json_decode(file_get_contents('php://input'), true) ?? $_POST;

        $title = clean($input['title'] ?? '');
        $price = (float) ($input['price'] ?? 0);
        if ($title === '' || $price < 0) {
            json_response(false, 'Title and a valid price are required.', [], 422);
        }

        $stmt = $pdo->prepare(
            'INSERT INTO marketplace_items (user_id, title, description, category, price, condition_type, image_url)
             VALUES (:user_id, :title, :description, :category, :price, :condition_type, :image_url)'
        );
        $stmt->execute([
            'user_id'        => $userId,
            'title'          => $title,
            'description'    => clean($input['description'] ?? ''),
            'category'       => clean($input['category'] ?? 'Other'),
            'price'          => $price,
            'condition_type' => clean($input['condition'] ?? 'Good'),
            'image_url'      => clean($input['image_url'] ?? ''),
        ]);

        json_response(true, 'Item listed successfully!', ['id' => (int) $pdo->lastInsertId()], 201);
        break;

    case 'PUT':
        $userId = require_login();
        $id     = (int) ($_GET['id'] ?? 0);
        $input  = json_decode(file_get_contents('php://input'), true) ?? [];

        $stmt = $pdo->prepare('SELECT user_id FROM marketplace_items WHERE id = :id');
        $stmt->execute(['id' => $id]);
        $owner = $stmt->fetchColumn();
        if (!$owner) json_response(false, 'Item not found.', [], 404);
        if ((int) $owner !== $userId && empty($_SESSION['is_admin'])) json_response(false, 'You can only edit your own listings.', [], 403);

        $stmt = $pdo->prepare(
            'UPDATE marketplace_items SET title=:title, description=:description, category=:category,
             price=:price, condition_type=:condition_type, status=:status, image_url=:image_url WHERE id=:id'
        );
        $stmt->execute([
            'title'          => clean($input['title'] ?? ''),
            'description'    => clean($input['description'] ?? ''),
            'category'       => clean($input['category'] ?? 'Other'),
            'price'          => (float) ($input['price'] ?? 0),
            'condition_type' => clean($input['condition'] ?? 'Good'),
            'status'         => clean($input['status'] ?? 'Available'),
            'image_url'      => clean($input['image_url'] ?? ''),
            'id'             => $id,
        ]);
        json_response(true, 'Item updated successfully.');
        break;

    case 'DELETE':
        $userId = require_login();
        $id     = (int) ($_GET['id'] ?? 0);

        $stmt = $pdo->prepare('SELECT user_id FROM marketplace_items WHERE id = :id');
        $stmt->execute(['id' => $id]);
        $owner = $stmt->fetchColumn();
        if (!$owner) json_response(false, 'Item not found.', [], 404);
        if ((int) $owner !== $userId && empty($_SESSION['is_admin'])) json_response(false, 'You can only delete your own listings.', [], 403);

        $pdo->prepare('DELETE FROM marketplace_items WHERE id = :id')->execute(['id' => $id]);
        json_response(true, 'Item removed.');
        break;

    default:
        json_response(false, 'Method not allowed.', [], 405);
}
