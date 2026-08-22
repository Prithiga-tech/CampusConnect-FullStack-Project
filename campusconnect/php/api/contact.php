<?php
require_once __DIR__ . '/../config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_response(false, 'Invalid request method.', [], 405);
}

$input = json_decode(file_get_contents('php://input'), true) ?? $_POST;

$name    = clean($input['name'] ?? '');
$email   = filter_var(trim($input['email'] ?? ''), FILTER_VALIDATE_EMAIL);
$subject = clean($input['subject'] ?? '');
$message = clean($input['message'] ?? '');

if (strlen($name) < 2 || !$email || strlen($message) < 5) {
    json_response(false, 'Please fill in your name, a valid email, and a message.', [], 422);
}

$pdo = get_db_connection();
$stmt = $pdo->prepare(
    'INSERT INTO contact_messages (name, email, subject, message) VALUES (:name, :email, :subject, :message)'
);
$stmt->execute(compact('name', 'email', 'subject', 'message'));

json_response(true, 'Thanks for reaching out! We\'ll get back to you within 24 hours.', [], 201);
