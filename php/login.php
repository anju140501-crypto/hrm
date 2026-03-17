<?php
// ─── HRConnect Pro · Login API ───────────────────────────────────────────────
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, X-CSRF-Token');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(204); exit; }

session_start();

require_once 'db.php';

// CSRF Token generation
function generateCSRF(): string {
    if (empty($_SESSION['csrf_token'])) {
        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
    }
    return $_SESSION['csrf_token'];
}

function validateCSRF(string $token): bool {
    return isset($_SESSION['csrf_token']) && hash_equals($_SESSION['csrf_token'], $token);
}

function jsonResponse(array $data, int $status = 200): void {
    http_response_code($status);
    echo json_encode($data);
    exit;
}

// GET: Return CSRF token
if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    jsonResponse(['csrf_token' => generateCSRF()]);
}

// POST: Login
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);

    // Validate CSRF
    $csrf = $input['csrf_token'] ?? $_SERVER['HTTP_X_CSRF_TOKEN'] ?? '';
    if (!validateCSRF($csrf)) {
        jsonResponse(['success' => false, 'message' => 'Invalid CSRF token'], 403);
    }

    $role = filter_var($input['role'] ?? '', FILTER_SANITIZE_STRING);
    $identifier = htmlspecialchars($input['identifier'] ?? '', ENT_QUOTES, 'UTF-8');
    $password = $input['password'] ?? '';

    if (empty($identifier) || empty($password)) {
        jsonResponse(['success' => false, 'message' => 'Identifier and password are required'], 400);
    }

    // Rate limiting: max 3 failed attempts per 30 seconds
    $attemptsKey = 'login_attempts_' . md5($identifier . $_SERVER['REMOTE_ADDR']);
    $attempts = $_SESSION[$attemptsKey] ?? ['count' => 0, 'last' => 0];
    if ($attempts['count'] >= 3 && (time() - $attempts['last']) < 30) {
        $wait = 30 - (time() - $attempts['last']);
        jsonResponse(['success' => false, 'message' => "Too many attempts. Try again in {$wait} seconds.", 'locked' => true], 429);
    }

    try {
        if ($role === 'admin') {
            $stmt = $pdo->prepare("SELECT * FROM users WHERE email = ? AND role = 'admin' AND is_active = 1");
            $stmt->execute([$identifier]);
            $user = $stmt->fetch(PDO::FETCH_ASSOC);

            if ($user && password_verify($password, $user['password_hash'])) {
                $_SESSION['user_id'] = $user['id'];
                $_SESSION['role'] = 'admin';
                $_SESSION['name'] = $user['name'];
                $_SESSION['login_time'] = time();
                $_SESSION[$attemptsKey] = ['count' => 0, 'last' => 0];
                // Regenerate session ID for security
                session_regenerate_id(true);
                jsonResponse(['success' => true, 'role' => 'admin', 'redirect' => '/admin/dashboard.html', 'name' => $user['name']]);
            }
        } elseif ($role === 'employee') {
            $stmt = $pdo->prepare("SELECT e.*, u.password_hash FROM employees e JOIN users u ON e.user_id = u.id WHERE e.employee_id = ? AND e.status != 'deleted'");
            $stmt->execute([$identifier]);
            $emp = $stmt->fetch(PDO::FETCH_ASSOC);
            // Employee password = Date of Birth (YYYY-MM-DD)
            if ($emp && password_verify($password, $emp['password_hash'])) {
                $_SESSION['user_id'] = $emp['user_id'];
                $_SESSION['emp_id'] = $emp['id'];
                $_SESSION['employee_id'] = $emp['employee_id'];
                $_SESSION['role'] = 'employee';
                $_SESSION['name'] = $emp['first_name'] . ' ' . $emp['last_name'];
                $_SESSION['login_time'] = time();
                $_SESSION[$attemptsKey] = ['count' => 0, 'last' => 0];
                session_regenerate_id(true);
                jsonResponse(['success' => true, 'role' => 'employee', 'redirect' => '/employee/dashboard.html', 'name' => $_SESSION['name'], 'employee_id' => $emp['employee_id']]);
            }
        }

        // Failed login
        $attempts['count']++;
        $attempts['last'] = time();
        $_SESSION[$attemptsKey] = $attempts;
        $remaining = 3 - $attempts['count'];
        jsonResponse(['success' => false, 'message' => "Invalid credentials. {$remaining} attempt(s) remaining."], 401);

    } catch (PDOException $e) {
        error_log("Login error: " . $e->getMessage());
        jsonResponse(['success' => false, 'message' => 'Database error. Please try again.'], 500);
    }
}

// POST: Logout
if (isset($input['action']) && $input['action'] === 'logout') {
    session_destroy();
    jsonResponse(['success' => true, 'message' => 'Logged out']);
}
