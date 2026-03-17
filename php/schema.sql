-- ─────────────────────────────────────────────────────────────────────────────
-- HRConnect Pro — MySQL Database Schema
-- ─────────────────────────────────────────────────────────────────────────────
CREATE DATABASE IF NOT EXISTS hrconnect_pro DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE hrconnect_pro;

-- Users (Auth)
CREATE TABLE IF NOT EXISTS users (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  email         VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role          ENUM('admin','employee','manager') DEFAULT 'employee',
  name          VARCHAR(200) NOT NULL,
  is_active     TINYINT(1) DEFAULT 1,
  last_login    DATETIME,
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_email (email), INDEX idx_role (role)
);

-- Departments
CREATE TABLE IF NOT EXISTS departments (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(100) UNIQUE NOT NULL,
  head_id     INT,
  description TEXT,
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Employees
CREATE TABLE IF NOT EXISTS employees (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  user_id         INT NOT NULL,
  employee_id     VARCHAR(20) UNIQUE NOT NULL,
  first_name      VARCHAR(100) NOT NULL,
  last_name       VARCHAR(100) NOT NULL,
  dob             DATE NOT NULL,
  gender          ENUM('Male','Female','Other','Prefer not to say') NOT NULL,
  phone           VARCHAR(15),
  personal_email  VARCHAR(255),
  work_email      VARCHAR(255) UNIQUE,
  department_id   INT,
  designation     VARCHAR(150),
  manager_id      INT,
  location        VARCHAR(100) DEFAULT 'Chennai',
  employee_type   ENUM('Full-time','Part-time','Contract','Intern') DEFAULT 'Full-time',
  joining_date    DATE,
  probation_end   DATE,
  salary_grade    VARCHAR(10),
  salary_basic    DECIMAL(10,2) DEFAULT 0.00,
  salary_hra      DECIMAL(10,2) DEFAULT 0.00,
  bank_account    VARCHAR(30),
  bank_ifsc       VARCHAR(15),
  bank_name       VARCHAR(100),
  pan_number      VARCHAR(15),
  pf_number       VARCHAR(30),
  uan_number      VARCHAR(20),
  address         TEXT,
  emergency_name  VARCHAR(200),
  emergency_phone VARCHAR(15),
  status          ENUM('active','inactive','on_leave','deleted') DEFAULT 'active',
  photo_url       VARCHAR(500),
  created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE SET NULL,
  FOREIGN KEY (manager_id) REFERENCES employees(id) ON DELETE SET NULL,
  INDEX idx_employee_id (employee_id),
  INDEX idx_department (department_id),
  INDEX idx_status (status)
);

-- Attendance
CREATE TABLE IF NOT EXISTS attendance (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  employee_id     INT NOT NULL,
  attendance_date DATE NOT NULL,
  check_in        DATETIME,
  check_out       DATETIME,
  hours_worked    DECIMAL(4,2),
  status          ENUM('present','absent','half_day','leave','holiday','weekend') DEFAULT 'absent',
  source          ENUM('teams','manual','regularized') DEFAULT 'manual',
  shift           ENUM('morning','general','evening') DEFAULT 'general',
  is_late         TINYINT(1) DEFAULT 0,
  late_minutes    INT DEFAULT 0,
  overtime_hours  DECIMAL(4,2) DEFAULT 0.00,
  remarks         TEXT,
  approved_by     INT,
  created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY unique_emp_date (employee_id, attendance_date),
  FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE,
  INDEX idx_date (attendance_date), INDEX idx_status (status)
);

-- Attendance Regularization
CREATE TABLE IF NOT EXISTS attendance_regularization (
  id                  INT AUTO_INCREMENT PRIMARY KEY,
  attendance_id       INT NOT NULL,
  employee_id         INT NOT NULL,
  requested_check_in  DATETIME,
  requested_check_out DATETIME,
  reason              TEXT,
  status              ENUM('pending','approved','rejected') DEFAULT 'pending',
  approved_by         INT,
  approved_at         DATETIME,
  created_at          TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (attendance_id) REFERENCES attendance(id),
  FOREIGN KEY (employee_id) REFERENCES employees(id)
);

-- Leave Types
CREATE TABLE IF NOT EXISTS leave_types (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  code            VARCHAR(10) UNIQUE NOT NULL,
  name            VARCHAR(100) NOT NULL,
  days_per_year   INT NOT NULL,
  is_paid         TINYINT(1) DEFAULT 1,
  is_prorated     TINYINT(1) DEFAULT 1,
  requires_doc    TINYINT(1) DEFAULT 0,
  carry_forward   TINYINT(1) DEFAULT 0,
  max_carry_days  INT DEFAULT 0,
  gender_specific ENUM('all','male','female') DEFAULT 'all',
  description     TEXT,
  is_active       TINYINT(1) DEFAULT 1,
  created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Leave Balances
CREATE TABLE IF NOT EXISTS leave_balances (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  employee_id     INT NOT NULL,
  leave_type_id   INT NOT NULL,
  year            YEAR NOT NULL,
  allocated       DECIMAL(6,2) DEFAULT 0,
  used            DECIMAL(6,2) DEFAULT 0,
  available       DECIMAL(6,2) DEFAULT 0,
  carry_forward   DECIMAL(6,2) DEFAULT 0,
  updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY unique_emp_type_year (employee_id, leave_type_id, year),
  FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE,
  FOREIGN KEY (leave_type_id) REFERENCES leave_types(id)
);

-- Leave Applications
CREATE TABLE IF NOT EXISTS leaves (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  employee_id     INT NOT NULL,
  leave_type_id   INT NOT NULL,
  from_date       DATE NOT NULL,
  to_date         DATE NOT NULL,
  days_count      DECIMAL(4,1) NOT NULL,
  reason          TEXT,
  document_url    VARCHAR(500),
  status          ENUM('pending','approved','rejected','cancelled') DEFAULT 'pending',
  applied_on      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  reviewed_by     INT,
  reviewed_at     DATETIME,
  reviewer_comment TEXT,
  FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE,
  FOREIGN KEY (leave_type_id) REFERENCES leave_types(id),
  FOREIGN KEY (reviewed_by) REFERENCES employees(id),
  INDEX idx_employee (employee_id), INDEX idx_status (status), INDEX idx_dates (from_date, to_date)
);

-- Holidays
CREATE TABLE IF NOT EXISTS holidays (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(200) NOT NULL,
  date        DATE UNIQUE NOT NULL,
  type        ENUM('national','restricted','company') DEFAULT 'national',
  is_active   TINYINT(1) DEFAULT 1,
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Jobs / Positions
CREATE TABLE IF NOT EXISTS jobs (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  job_code        VARCHAR(20) UNIQUE,
  title           VARCHAR(200) NOT NULL,
  department_id   INT,
  location        VARCHAR(100),
  job_type        ENUM('Full-time','Part-time','Contract','Internship') DEFAULT 'Full-time',
  experience_min  INT DEFAULT 0,
  experience_max  INT DEFAULT 5,
  skills_required JSON,
  description     LONGTEXT,
  salary_min      DECIMAL(10,2),
  salary_max      DECIMAL(10,2),
  deadline        DATE,
  status          ENUM('draft','active','closed','cancelled') DEFAULT 'draft',
  created_by      INT,
  created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (department_id) REFERENCES departments(id),
  INDEX idx_status (status)
);

-- Candidates
CREATE TABLE IF NOT EXISTS candidates (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  job_id          INT NOT NULL,
  name            VARCHAR(200) NOT NULL,
  email           VARCHAR(255),
  phone           VARCHAR(15),
  resume_url      VARCHAR(500),
  experience      DECIMAL(4,1) DEFAULT 0,
  education       VARCHAR(200),
  skills          JSON,
  ats_score       INT DEFAULT 0,
  matched_skills  JSON,
  missing_skills  JSON,
  stage           ENUM('applied','screening','interview','offer','hired','rejected') DEFAULT 'applied',
  interview_date  DATETIME,
  notes           TEXT,
  created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (job_id) REFERENCES jobs(id) ON DELETE CASCADE,
  INDEX idx_job (job_id), INDEX idx_stage (stage), INDEX idx_score (ats_score)
);

-- Onboarding Tasks
CREATE TABLE IF NOT EXISTS onboarding_tasks (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  employee_id     INT NOT NULL,
  task_name       VARCHAR(300) NOT NULL,
  description     TEXT,
  assigned_team   VARCHAR(50),
  assigned_to     INT,
  status          ENUM('pending','in_progress','done') DEFAULT 'pending',
  due_date        DATE,
  completed_at    DATETIME,
  notes           TEXT,
  created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE
);

-- Job Descriptions
CREATE TABLE IF NOT EXISTS job_descriptions (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  title       VARCHAR(200) NOT NULL,
  department_id INT,
  location    VARCHAR(100),
  job_type    VARCHAR(50),
  salary_range VARCHAR(100),
  content     LONGTEXT,
  status      ENUM('draft','published') DEFAULT 'draft',
  visibility  ENUM('internal','public') DEFAULT 'internal',
  created_by  INT,
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ─── SEED DATA ────────────────────────────────────────────────────────────────

-- Admin user (password: Admin@123)
INSERT IGNORE INTO users (email, password_hash, role, name) VALUES
('admin@hrportal.com', '$2y$12$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin', 'Admin User');

-- Departments
INSERT IGNORE INTO departments (name) VALUES ('Engineering'),('Marketing'),('Finance'),('HR'),('Operations'),('Sales');

-- Leave Types
INSERT IGNORE INTO leave_types (code, name, days_per_year, is_paid, is_prorated, requires_doc, carry_forward, max_carry_days, gender_specific) VALUES
('AL','Annual Leave',18,1,1,0,1,5,'all'),
('SL','Sick Leave',12,1,1,1,0,0,'all'),
('CL','Casual Leave',6,1,1,0,0,0,'all'),
('ML','Maternity Leave',180,1,0,1,0,0,'female'),
('PL','Paternity Leave',15,1,0,0,0,0,'male'),
('CO','Compensatory Off',0,1,0,0,1,30,'all'),
('LOP','Loss of Pay',999,0,0,0,0,0,'all');

-- Holidays 2024
INSERT IGNORE INTO holidays (name, date, type) VALUES
('Republic Day','2024-01-26','national'),
('Holi','2024-03-25','national'),
('Tamil New Year','2024-04-14','company'),
('Independence Day','2024-08-15','national'),
('Gandhi Jayanti','2024-10-02','national'),
('Dussehra','2024-10-12','national'),
('Diwali','2024-11-01','national'),
('Christmas','2024-12-25','national');

COMMIT;
