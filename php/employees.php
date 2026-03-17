<?php
// ─── HRConnect Pro · Employees API ───────────────────────────────────────────
header('Content-Type: application/json');
session_start();
require_once 'db.php';

function requireAdmin(): void {
    if (!isset($_SESSION['role']) || $_SESSION['role'] !== 'admin') {
        http_response_code(403);
        echo json_encode(['success' => false, 'message' => 'Admin access required']);
        exit;
    }
}

function generateEmployeeId(PDO $pdo): string {
    $year = date('Y');
    $stmt = $pdo->query("SELECT COUNT(*) FROM employees WHERE YEAR(created_at) = $year");
    $count = (int)$stmt->fetchColumn() + 1;
    return "EMP-{$year}-" . str_pad($count, 4, '0', STR_PAD_LEFT);
}

function generateWorkEmail(string $firstName, string $lastName): string {
    $fn = strtolower(preg_replace('/[^a-zA-Z]/', '', $firstName));
    $ln = strtolower(preg_replace('/[^a-zA-Z]/', '', $lastName));
    return "{$fn}.{$ln}@hrconnect.pro";
}

function calculateProratedLeave(string $joiningDate, PDO $pdo): array {
    $joining = new DateTime($joiningDate);
    $yearEnd = new DateTime($joining->format('Y') . '-12-31');
    $monthsRemaining = (int)$joining->diff($yearEnd)->m + 1;
    $prorate = $monthsRemaining / 12;

    $stmt = $pdo->query("SELECT * FROM leave_types WHERE is_active = 1");
    $leaveTypes = $stmt->fetchAll(PDO::FETCH_ASSOC);
    $balances = [];

    foreach ($leaveTypes as $lt) {
        $days = $lt['is_prorated'] ? round($lt['days_per_year'] * $prorate) : $lt['days_per_year'];
        $balances[] = ['leave_type_id' => $lt['id'], 'allocated' => $days, 'used' => 0, 'available' => $days];
    }
    return $balances;
}

$method = $_SERVER['REQUEST_METHOD'];
$input = json_decode(file_get_contents('php://input'), true) ?? [];

switch ($method) {
    case 'GET':
        requireAdmin();
        $dept = isset($_GET['department']) ? htmlspecialchars($_GET['department']) : null;
        $status = isset($_GET['status']) ? htmlspecialchars($_GET['status']) : null;
        $search = isset($_GET['search']) ? htmlspecialchars($_GET['search']) : null;

        $sql = "SELECT e.*, d.name as dept_name FROM employees e LEFT JOIN departments d ON e.department_id = d.id WHERE e.status != 'deleted'";
        $params = [];

        if ($dept) { $sql .= " AND d.name = ?"; $params[] = $dept; }
        if ($status) { $sql .= " AND e.status = ?"; $params[] = $status; }
        if ($search) { $sql .= " AND (e.first_name LIKE ? OR e.last_name LIKE ? OR e.employee_id LIKE ?)"; $s = "%{$search}%"; $params = array_merge($params, [$s, $s, $s]); }

        $sql .= " ORDER BY e.created_at DESC";
        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);
        echo json_encode(['success' => true, 'data' => $stmt->fetchAll(PDO::FETCH_ASSOC)]);
        break;

    case 'POST':
        requireAdmin();
        $required = ['first_name','last_name','dob','gender','phone','department_id','designation','joining_date','employee_type','salary'];
        foreach ($required as $f) {
            if (empty($input[$f])) { http_response_code(400); echo json_encode(['success'=>false,'message'=>"$f is required"]); exit; }
        }

        try {
            $pdo->beginTransaction();

            $empId = generateEmployeeId($pdo);
            $workEmail = generateWorkEmail($input['first_name'], $input['last_name']);
            $dobHash = password_hash($input['dob'], PASSWORD_BCRYPT);

            // Create user account
            $stmt = $pdo->prepare("INSERT INTO users (email, password_hash, role, name) VALUES (?, ?, 'employee', ?)");
            $stmt->execute([$workEmail, $dobHash, $input['first_name'].' '.$input['last_name']]);
            $userId = $pdo->lastInsertId();

            // Insert employee
            $stmt = $pdo->prepare("INSERT INTO employees (user_id, employee_id, first_name, last_name, dob, gender, phone, personal_email, work_email, department_id, designation, manager_id, location, employee_type, joining_date, salary_basic, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active')");
            $stmt->execute([
                $userId, $empId,
                htmlspecialchars($input['first_name']), htmlspecialchars($input['last_name']),
                $input['dob'], $input['gender'],
                htmlspecialchars($input['phone']),
                filter_var($input['personal_email'] ?? '', FILTER_SANITIZE_EMAIL),
                $workEmail,
                (int)$input['department_id'],
                htmlspecialchars($input['designation']),
                $input['manager_id'] ?? null,
                htmlspecialchars($input['location'] ?? 'Chennai'),
                $input['employee_type'],
                $input['joining_date'],
                (float)$input['salary']
            ]);
            $employeeDbId = $pdo->lastInsertId();

            // Auto-generate prorated leave balances
            $balances = calculateProratedLeave($input['joining_date'], $pdo);
            $stmt = $pdo->prepare("INSERT INTO leave_balances (employee_id, leave_type_id, year, allocated, used, available) VALUES (?, ?, YEAR(CURDATE()), ?, 0, ?)");
            foreach ($balances as $b) {
                $stmt->execute([$employeeDbId, $b['leave_type_id'], $b['allocated'], $b['allocated']]);
            }

            // Auto-generate onboarding checklist
            $tasks = ['Send Welcome Email','Create Work Email Account','Set up Laptop & Equipment','Assign Buddy/Mentor','Schedule Orientation','Add to Teams & Slack','Complete Policy Documents Signing','IT Access & Systems Setup','ID Card Generation','Payroll & Benefits Enrollment'];
            $teams = ['HR','IT','IT','HR','HR','IT','HR','IT','Admin','Finance'];
            $stmt = $pdo->prepare("INSERT INTO onboarding_tasks (employee_id, task_name, assigned_team, status) VALUES (?, ?, ?, 'pending')");
            foreach ($tasks as $i => $task) {
                $stmt->execute([$employeeDbId, $task, $teams[$i]]);
            }

            $pdo->commit();
            echo json_encode(['success' => true, 'employee_id' => $empId, 'work_email' => $workEmail, 'message' => 'Employee created with leave balances and onboarding checklist']);
        } catch (PDOException $e) {
            $pdo->rollBack();
            error_log($e->getMessage());
            http_response_code(500);
            echo json_encode(['success' => false, 'message' => 'Error creating employee']);
        }
        break;

    case 'PUT':
        requireAdmin();
        $id = (int)($input['id'] ?? 0);
        if (!$id) { http_response_code(400); echo json_encode(['success'=>false,'message'=>'Employee ID required']); exit; }

        $allowed = ['designation','phone','location','status','manager_id','salary_basic'];
        $sets = []; $params = [];
        foreach ($allowed as $f) {
            if (isset($input[$f])) { $sets[] = "$f = ?"; $params[] = htmlspecialchars((string)$input[$f]); }
        }
        if (empty($sets)) { http_response_code(400); echo json_encode(['success'=>false,'message'=>'No fields to update']); exit; }

        $params[] = $id;
        $stmt = $pdo->prepare("UPDATE employees SET " . implode(', ', $sets) . " WHERE id = ?");
        $stmt->execute($params);
        echo json_encode(['success' => true, 'message' => 'Employee updated']);
        break;

    case 'DELETE':
        requireAdmin();
        $id = (int)($input['id'] ?? 0);
        if (!$id) { http_response_code(400); echo json_encode(['success'=>false,'message'=>'Employee ID required']); exit; }

        $stmt = $pdo->prepare("UPDATE employees SET status = 'inactive' WHERE id = ?");
        $stmt->execute([$id]);
        echo json_encode(['success' => true, 'message' => 'Employee deactivated (soft delete)']);
        break;

    default:
        http_response_code(405);
        echo json_encode(['success' => false, 'message' => 'Method not allowed']);
}
