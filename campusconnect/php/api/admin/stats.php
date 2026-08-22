<?php
/**
 * GET /php/api/admin/stats.php
 * Returns platform-wide counts and recent activity for the admin overview.
 */
require_once __DIR__ . '/../../config.php';
require_admin();

$pdo = get_db_connection();

$counts = [
    'users'       => (int) $pdo->query('SELECT COUNT(*) FROM users')->fetchColumn(),
    'marketplace' => (int) $pdo->query('SELECT COUNT(*) FROM marketplace_items')->fetchColumn(),
    'rentals'     => (int) $pdo->query('SELECT COUNT(*) FROM rental_items')->fetchColumn(),
    'bookings'    => (int) $pdo->query("SELECT COUNT(*) FROM rental_bookings WHERE status='Active'")->fetchColumn(),
    'lost_found'  => (int) $pdo->query('SELECT COUNT(*) FROM lost_found_items')->fetchColumn(),
    'open_reports' => (int) $pdo->query("SELECT COUNT(*) FROM lost_found_items WHERE status='Open'")->fetchColumn(),
    'messages'    => (int) $pdo->query('SELECT COUNT(*) FROM contact_messages')->fetchColumn(),
    'new_messages' => (int) $pdo->query("SELECT COUNT(*) FROM contact_messages WHERE status='New'")->fetchColumn(),
];

$recentUsers = $pdo->query(
    'SELECT id, full_name, email, department, created_at FROM users ORDER BY created_at DESC LIMIT 5'
)->fetchAll();

$recentMessages = $pdo->query(
    'SELECT id, name, email, subject, status, created_at FROM contact_messages ORDER BY created_at DESC LIMIT 5'
)->fetchAll();

// Simple 6-month signup trend for a chart
$signupTrend = $pdo->query(
    "SELECT DATE_FORMAT(created_at, '%Y-%m') AS month, COUNT(*) AS total
     FROM users GROUP BY month ORDER BY month DESC LIMIT 6"
)->fetchAll();

json_response(true, '', [
    'counts'          => $counts,
    'recent_users'    => $recentUsers,
    'recent_messages' => $recentMessages,
    'signup_trend'    => array_reverse($signupTrend),
]);
