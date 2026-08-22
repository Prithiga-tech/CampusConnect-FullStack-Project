<?php
/**
 * /php/api/profile.php
 * GET   -> current user's profile + posted items + rental history + lost&found history
 * PUT   -> update profile fields
 */
require_once __DIR__ . '/../config.php';

$pdo    = get_db_connection();
$userId = require_login();

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $stmt = $pdo->prepare('SELECT id, full_name, email, student_id, department, phone, profile_image, bio, created_at FROM users WHERE id = :id');
    $stmt->execute(['id' => $userId]);
    $user = $stmt->fetch();
    if (!$user) json_response(false, 'User not found.', [], 404);

    $marketplace = $pdo->prepare('SELECT * FROM marketplace_items WHERE user_id = :id ORDER BY created_at DESC');
    $marketplace->execute(['id' => $userId]);

    $rentals = $pdo->prepare(
        'SELECT b.*, r.title FROM rental_bookings b JOIN rental_items r ON r.id = b.rental_item_id
         WHERE b.renter_id = :id ORDER BY b.created_at DESC'
    );
    $rentals->execute(['id' => $userId]);

    $lostFound = $pdo->prepare('SELECT * FROM lost_found_items WHERE user_id = :id ORDER BY created_at DESC');
    $lostFound->execute(['id' => $userId]);

    json_response(true, '', [
        'user'          => $user,
        'marketplace'   => $marketplace->fetchAll(),
        'rental_history' => $rentals->fetchAll(),
        'lost_found'    => $lostFound->fetchAll(),
    ]);
}

if ($_SERVER['REQUEST_METHOD'] === 'PUT') {
    $input = json_decode(file_get_contents('php://input'), true) ?? [];

    $stmt = $pdo->prepare(
        'UPDATE users SET full_name=:full_name, department=:department, phone=:phone, bio=:bio, profile_image=:profile_image WHERE id=:id'
    );
    $stmt->execute([
        'full_name'     => clean($input['full_name'] ?? ''),
        'department'    => clean($input['department'] ?? ''),
        'phone'         => clean($input['phone'] ?? ''),
        'bio'           => clean($input['bio'] ?? ''),
        'profile_image' => clean($input['profile_image'] ?? ''),
        'id'            => $userId,
    ]);
    $_SESSION['user_name'] = clean($input['full_name'] ?? $_SESSION['user_name']);
    json_response(true, 'Profile updated successfully.');
}

json_response(false, 'Method not allowed.', [], 405);
