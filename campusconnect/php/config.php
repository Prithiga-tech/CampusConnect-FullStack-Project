<?php
/**
 * CampusConnect - Database configuration
 * Update these credentials to match your local / hosting environment.
 */
define('DB_HOST', 'localhost');
define('DB_NAME', 'campusconnect');
define('DB_USER', 'root');
define('DB_PASS', '');

function get_db_connection(): PDO {
    static $pdo = null;
    if ($pdo === null) {
        $dsn = 'mysql:host=' . DB_HOST . ';dbname=' . DB_NAME . ';charset=utf8mb4';
        $options = [
            PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES   => false,
        ];
        try {
            $pdo = new PDO($dsn, DB_USER, DB_PASS, $options);
        } catch (PDOException $e) {
            http_response_code(500);
            die(json_encode(['success' => false, 'message' => 'Database connection failed.']));
        }
    }
    return $pdo;
}

// Start session for every request that includes this file
if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

header('Content-Type: application/json; charset=utf-8');

/** Send a JSON response and stop execution */
function json_response(bool $success, string $message = '', array $data = [], int $code = 200): void {
    http_response_code($code);
    echo json_encode(array_merge(['success' => $success, 'message' => $message], $data));
    exit;
}

/** Require the user to be logged in, otherwise halt with 401 */
function require_login(): int {
    if (empty($_SESSION['user_id'])) {
        json_response(false, 'You must be logged in to perform this action.', [], 401);
    }
    return (int) $_SESSION['user_id'];
}

/** Require the logged-in user to be an admin, otherwise halt with 401/403 */
function require_admin(): int {
    $userId = require_login();
    if (empty($_SESSION['is_admin'])) {
        json_response(false, 'Admin access required.', [], 403);
    }
    return $userId;
}

/** Basic sanitizer for plain text fields */
function clean(string $value): string {
    return htmlspecialchars(trim($value), ENT_QUOTES, 'UTF-8');
}
