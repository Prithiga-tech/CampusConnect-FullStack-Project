<?php
/**
 * POST /php/api/register.php
 * Body (JSON or form): full_name, email, password, student_id, department, phone
 */
require_once __DIR__ . '/../config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_response(false, 'Invalid request method.', [], 405);
}

$input = json_decode(file_get_contents('php://input'), true) ?? $_POST;

$fullName  = clean($input['full_name']  ?? '');
$email     = filter_var(trim($input['email'] ?? ''), FILTER_VALIDATE_EMAIL);
$password  = (string) ($input['password'] ?? '');
$studentId = clean($input['student_id'] ?? '');
$department = clean($input['department'] ?? '');
$phone     = clean($input['phone'] ?? '');

// ---- Validation ----
$errors = [];
if (strlen($fullName) < 2)               $errors[] = 'Full name is required.';
if (!$email)                              $errors[] = 'A valid email address is required.';
if (strlen($password) < 8)                $errors[] = 'Password must be at least 8 characters.';
if (!preg_match('/[A-Z]/', $password))    $errors[] = 'Password must contain an uppercase letter.';
if (!preg_match('/[0-9]/', $password))    $errors[] = 'Password must contain a number.';

if ($errors) {
    json_response(false, implode(' ', $errors), [], 422);
}

$pdo = get_db_connection();

// ---- Duplicate email check ----
$stmt = $pdo->prepare('SELECT id FROM users WHERE email = :email');
$stmt->execute(['email' => $email]);
if ($stmt->fetch()) {
    json_response(false, 'An account with this email already exists.', [], 409);
}

// ---- Create user ----
$hash = password_hash($password, PASSWORD_BCRYPT);

$stmt = $pdo->prepare(
    'INSERT INTO users (full_name, email, password_hash, student_id, department, phone)
     VALUES (:full_name, :email, :password_hash, :student_id, :department, :phone)'
);
$stmt->execute([
    'full_name'     => $fullName,
    'email'         => $email,
    'password_hash' => $hash,
    'student_id'    => $studentId ?: null,
    'department'    => $department ?: null,
    'phone'         => $phone ?: null,
]);

$userId = (int) $pdo->lastInsertId();
$_SESSION['user_id']   = $userId;
$_SESSION['user_name'] = $fullName;

json_response(true, 'Registration successful! Welcome to CampusConnect.', [
    'user' => ['id' => $userId, 'full_name' => $fullName, 'email' => $email],
], 201);
