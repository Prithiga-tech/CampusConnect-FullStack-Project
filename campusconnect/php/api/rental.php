<?php
/**
 * /php/api/rental.php
 * GET    ?id=1                    -> single item
 * GET    (no id)                   -> list, supports ?search=&category=
 * POST                              -> create rental listing (login required)
 * POST   ?action=book&id=1         -> book a rental item {start_date,end_date}
 * POST   ?action=return&booking_id=1 -> mark booking returned
 * DELETE ?id=1                     -> delete listing (owner only)
 */
require_once __DIR__ . '/../config.php';

$pdo    = get_db_connection();
$method = $_SERVER['REQUEST_METHOD'];
$action = $_GET['action'] ?? '';

if ($method === 'GET') {
    if (!empty($_GET['id'])) {
        $stmt = $pdo->prepare(
            'SELECT r.*, u.full_name AS owner_name FROM rental_items r
             JOIN users u ON u.id = r.user_id WHERE r.id = :id'
        );
        $stmt->execute(['id' => (int) $_GET['id']]);
        $item = $stmt->fetch();
        $item ? json_response(true, '', ['item' => $item]) : json_response(false, 'Item not found.', [], 404);
    }

    $search   = trim($_GET['search'] ?? '');
    $category = trim($_GET['category'] ?? '');
    $sql = 'SELECT r.*, u.full_name AS owner_name FROM rental_items r JOIN users u ON u.id=r.user_id WHERE 1=1';
    $params = [];
    if ($search !== '') { $sql .= ' AND (r.title LIKE :search OR r.description LIKE :search)'; $params['search'] = "%$search%"; }
    if ($category !== '' && $category !== 'All') { $sql .= ' AND r.category = :category'; $params['category'] = $category; }
    $sql .= ' ORDER BY r.created_at DESC';
    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);
    json_response(true, '', ['items' => $stmt->fetchAll()]);
}

if ($method === 'POST' && $action === 'book') {
    $userId = require_login();
    $itemId = (int) ($_GET['id'] ?? 0);
    $input  = json_decode(file_get_contents('php://input'), true) ?? [];

    $start = $input['start_date'] ?? '';
    $end   = $input['end_date'] ?? '';
    if (!$start || !$end || strtotime($end) <= strtotime($start)) {
        json_response(false, 'Please choose a valid date range.', [], 422);
    }

    $stmt = $pdo->prepare('SELECT rate_per_day, availability FROM rental_items WHERE id = :id');
    $stmt->execute(['id' => $itemId]);
    $item = $stmt->fetch();
    if (!$item) json_response(false, 'Item not found.', [], 404);
    if ($item['availability'] !== 'Available') json_response(false, 'This item is not currently available.', [], 409);

    $days = (strtotime($end) - strtotime($start)) / 86400;
    $total = round($days * (float) $item['rate_per_day'], 2);

    $pdo->beginTransaction();
    $pdo->prepare(
        'INSERT INTO rental_bookings (rental_item_id, renter_id, start_date, end_date, total_cost)
         VALUES (:item_id, :renter_id, :start, :end, :total)'
    )->execute(['item_id' => $itemId, 'renter_id' => $userId, 'start' => $start, 'end' => $end, 'total' => $total]);
    $pdo->prepare("UPDATE rental_items SET availability='Rented' WHERE id=:id")->execute(['id' => $itemId]);
    $pdo->commit();

    json_response(true, 'Rental booked successfully!', ['total_cost' => $total], 201);
}

if ($method === 'POST' && $action === 'return') {
    $userId    = require_login();
    $bookingId = (int) ($_GET['booking_id'] ?? 0);

    $stmt = $pdo->prepare('SELECT rental_item_id, renter_id FROM rental_bookings WHERE id = :id');
    $stmt->execute(['id' => $bookingId]);
    $booking = $stmt->fetch();
    if (!$booking) json_response(false, 'Booking not found.', [], 404);
    if ((int) $booking['renter_id'] !== $userId) json_response(false, 'Not your booking.', [], 403);

    $pdo->beginTransaction();
    $pdo->prepare("UPDATE rental_bookings SET status='Returned' WHERE id=:id")->execute(['id' => $bookingId]);
    $pdo->prepare("UPDATE rental_items SET availability='Available' WHERE id=:id")->execute(['id' => $booking['rental_item_id']]);
    $pdo->commit();

    json_response(true, 'Item marked as returned. Thanks!');
}

if ($method === 'POST' && $action === '') {
    $userId = require_login();
    $input  = json_decode(file_get_contents('php://input'), true) ?? $_POST;

    $title = clean($input['title'] ?? '');
    $rate  = (float) ($input['rate_per_day'] ?? 0);
    if ($title === '' || $rate <= 0) json_response(false, 'Title and a valid daily rate are required.', [], 422);

    $stmt = $pdo->prepare(
        'INSERT INTO rental_items (user_id, title, description, category, rate_per_day, image_url)
         VALUES (:user_id, :title, :description, :category, :rate, :image_url)'
    );
    $stmt->execute([
        'user_id'     => $userId,
        'title'       => $title,
        'description' => clean($input['description'] ?? ''),
        'category'    => clean($input['category'] ?? 'Other'),
        'rate'        => $rate,
        'image_url'   => clean($input['image_url'] ?? ''),
    ]);
    json_response(true, 'Rental listing created!', ['id' => (int) $pdo->lastInsertId()], 201);
}

if ($method === 'DELETE') {
    $userId = require_login();
    $id     = (int) ($_GET['id'] ?? 0);
    $stmt = $pdo->prepare('SELECT user_id FROM rental_items WHERE id = :id');
    $stmt->execute(['id' => $id]);
    $owner = $stmt->fetchColumn();
    if (!$owner) json_response(false, 'Item not found.', [], 404);
    if ((int) $owner !== $userId && empty($_SESSION['is_admin'])) json_response(false, 'You can only delete your own listings.', [], 403);
    $pdo->prepare('DELETE FROM rental_items WHERE id = :id')->execute(['id' => $id]);
    json_response(true, 'Listing removed.');
}

json_response(false, 'Method not allowed.', [], 405);
