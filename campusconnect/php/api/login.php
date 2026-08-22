<?php
/**
 * POST /php/api/login.php
 * Body: email, password, remember (optional bool)
 */
require_once __DIR__ . '/../config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_response(false, 'Invalid request method.', [], 405);
}

$input = json_decode(file_get_contents('php://input'), true) ?? $_POST;

$email    = filter_var(trim($input['email'] ?? ''), FILTER_VALIDATE_EMAIL);
$password = (string) ($input['password'] ?? '');
$remember = !empty($input['remember']);

if (!$email || $password === '') {
    json_response(false, 'Please provide a valid email and password.', [], 422);
}

$pdo = get_db_connection();
$stmt = $pdo->prepare('SELECT id, full_name, password_hash, is_admin, status FROM users WHERE email = :email');
$stmt->execute(['email' => $email]);
$user = $stmt->fetch();

if (!$user || !password_verify($password, $user['password_hash'])) {
    json_response(false, 'Incorrect email or password.', [], 401);
}

if ($user['status'] === 'Suspended') {
    json_response(false, 'This account has been suspended. Please contact support.', [], 403);
}

$_SESSION['user_id']   = (int) $user['id'];
$_SESSION['user_name'] = $user['full_name'];
$_SESSION['is_admin']  = (bool) $user['is_admin'];

if ($remember) {
    // 30-day persistent cookie carrying the session id
    setcookie(session_name(), session_id(), time() + 60 * 60 * 24 * 30, '/');
}

json_response(true, 'Login successful. Redirecting...', [
    'user' => [
        'id'        => $user['id'],
        'full_name' => $user['full_name'],
        'is_admin'  => (bool) $user['is_admin'],
    ],
]);
