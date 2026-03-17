// ─── HRConnect Pro · Data Store ───────────────────────────────────────────────
const HRData = {
  employees: [
    { id:"EMP-2024-0001", name:"Arjun Sharma", email:"arjun.sharma@hrconnect.pro", personal_email:"arjun.s@gmail.com", dob:"1992-04-15", gender:"Male", phone:"9876543210", department:"Engineering", designation:"Senior Developer", manager:"Priya Nair", location:"Chennai", type:"Full-time", joining:"2022-03-01", salary:85000, status:"active", photo:"AS" },
    { id:"EMP-2024-0002", name:"Priya Nair", email:"priya.nair@hrconnect.pro", personal_email:"priya.n@gmail.com", dob:"1988-08-22", gender:"Female", phone:"9876543211", department:"Engineering", designation:"Engineering Manager", manager:"Admin", location:"Chennai", type:"Full-time", joining:"2020-01-15", salary:120000, status:"active", photo:"PN" },
    { id:"EMP-2024-0003", name:"Ravi Kumar", email:"ravi.kumar@hrconnect.pro", personal_email:"ravi.k@gmail.com", dob:"1995-12-05", gender:"Male", phone:"9876543212", department:"Marketing", designation:"Marketing Analyst", manager:"Sneha Roy", location:"Mumbai", type:"Full-time", joining:"2023-06-01", salary:55000, status:"active", photo:"RK" },
    { id:"EMP-2024-0004", name:"Sneha Roy", email:"sneha.roy@hrconnect.pro", personal_email:"sneha.r@gmail.com", dob:"1990-03-18", gender:"Female", phone:"9876543213", department:"Marketing", designation:"Marketing Head", manager:"Admin", location:"Mumbai", type:"Full-time", joining:"2019-09-10", salary:110000, status:"active", photo:"SR" },
    { id:"EMP-2024-0005", name:"Mohammed Ali", email:"mohammed.ali@hrconnect.pro", personal_email:"m.ali@gmail.com", dob:"1993-07-30", gender:"Male", phone:"9876543214", department:"Finance", designation:"Finance Analyst", manager:"Deepa Menon", location:"Hyderabad", type:"Full-time", joining:"2021-11-20", salary:70000, status:"active", photo:"MA" },
    { id:"EMP-2024-0006", name:"Deepa Menon", email:"deepa.menon@hrconnect.pro", personal_email:"deepa.m@gmail.com", dob:"1985-05-12", gender:"Female", phone:"9876543215", department:"Finance", designation:"Finance Manager", manager:"Admin", location:"Hyderabad", type:"Full-time", joining:"2018-07-01", salary:115000, status:"active", photo:"DM" },
    { id:"EMP-2024-0007", name:"Karthik Raj", email:"karthik.raj@hrconnect.pro", personal_email:"karthik.r@gmail.com", dob:"1997-09-25", gender:"Male", phone:"9876543216", department:"HR", designation:"HR Executive", manager:"Admin", location:"Chennai", type:"Full-time", joining:"2023-01-10", salary:45000, status:"active", photo:"KR" },
    { id:"EMP-2024-0008", name:"Ananya Patel", email:"ananya.patel@hrconnect.pro", personal_email:"ananya.p@gmail.com", dob:"1994-11-08", gender:"Female", phone:"9876543217", department:"Engineering", designation:"Frontend Developer", manager:"Priya Nair", location:"Bangalore", type:"Full-time", joining:"2022-08-15", salary:72000, status:"leave", photo:"AP" },
    { id:"EMP-2024-0009", name:"Vikram Singh", email:"vikram.singh@hrconnect.pro", personal_email:"vikram.s@gmail.com", dob:"1991-02-14", gender:"Male", phone:"9876543218", department:"Marketing", designation:"Digital Marketing Exec", manager:"Sneha Roy", location:"Delhi", type:"Contract", joining:"2024-01-05", salary:48000, status:"active", photo:"VS" },
    { id:"EMP-2024-0010", name:"Lakshmi Iyer", email:"lakshmi.iyer@hrconnect.pro", personal_email:"lakshmi.i@gmail.com", dob:"1996-06-20", gender:"Female", phone:"9876543219", department:"Finance", designation:"Accountant", manager:"Deepa Menon", location:"Chennai", type:"Full-time", joining:"2023-09-01", salary:50000, status:"inactive", photo:"LI" }
  ],
  departments: ["Engineering","Marketing","Finance","HR","Operations","Sales"],
  leaveTypes: [
    { id:"AL", name:"Annual Leave", days:18, color:"blue" },
    { id:"SL", name:"Sick Leave", days:12, color:"red" },
    { id:"CL", name:"Casual Leave", days:6, color:"green" },
    { id:"ML", name:"Maternity Leave", days:180, color:"purple" },
    { id:"PL", name:"Paternity Leave", days:15, color:"amber" },
    { id:"CO", name:"Comp Off", days:0, color:"gray" },
    { id:"LOP", name:"Loss of Pay", days:999, color:"red" }
  ],
  holidays: [
    { date:"2024-01-26", name:"Republic Day" },
    { date:"2024-03-25", name:"Holi" },
    { date:"2024-04-14", name:"Tamil New Year" },
    { date:"2024-08-15", name:"Independence Day" },
    { date:"2024-10-02", name:"Gandhi Jayanti" },
    { date:"2024-10-12", name:"Dussehra" },
    { date:"2024-11-01", name:"Diwali" },
    { date:"2024-12-25", name:"Christmas" }
  ],
  leaveApplications: [
    { id:"LA001", empId:"EMP-2024-0003", empName:"Ravi Kumar", type:"SL", from:"2024-12-18", to:"2024-12-19", days:2, reason:"Fever and cold", status:"pending", appliedOn:"2024-12-15" },
    { id:"LA002", empId:"EMP-2024-0008", empName:"Ananya Patel", type:"AL", from:"2024-12-20", to:"2024-12-27", days:6, reason:"Family vacation", status:"approved", appliedOn:"2024-12-10" },
    { id:"LA003", empId:"EMP-2024-0005", empName:"Mohammed Ali", type:"CL", from:"2024-12-23", to:"2024-12-23", days:1, reason:"Personal work", status:"pending", appliedOn:"2024-12-16" },
    { id:"LA004", empId:"EMP-2024-0007", empName:"Karthik Raj", type:"SL", from:"2024-12-12", to:"2024-12-12", days:1, reason:"Doctor appointment", status:"rejected", appliedOn:"2024-12-11" }
  ],
  attendance: generateAttendanceData(),
  jobs: [
    { id:"JOB001", title:"Senior React Developer", dept:"Engineering", location:"Chennai", type:"Full-time", experience:"3-5 years", skills:["React","JavaScript","Node.js","TypeScript"], salary:"8-12 LPA", deadline:"2025-01-31", status:"active", applicants:24, description:"We are looking for a Senior React Developer to join our growing engineering team." },
    { id:"JOB002", title:"Digital Marketing Manager", dept:"Marketing", location:"Mumbai", type:"Full-time", experience:"5-7 years", skills:["SEO","SEM","Social Media","Analytics","Content"], salary:"10-14 LPA", deadline:"2025-01-15", status:"active", applicants:18, description:"Lead digital marketing initiatives and grow our online presence." },
    { id:"JOB003", title:"Financial Analyst", dept:"Finance", location:"Hyderabad", type:"Full-time", experience:"2-4 years", skills:["Excel","SAP","Financial Modeling","Accounting"], salary:"6-9 LPA", deadline:"2025-02-15", status:"active", applicants:31, description:"Analyze financial data and prepare reports for management." }
  ],
  candidates: [
    { id:"C001", name:"Aditya Verma", jobId:"JOB001", score:88, skills:["React","JavaScript","TypeScript","Node.js"], stage:"interview", email:"aditya@email.com", phone:"9988776655", experience:"4 years", education:"B.Tech CSE" },
    { id:"C002", name:"Preethi Suresh", jobId:"JOB001", score:72, skills:["React","JavaScript","CSS"], stage:"screening", email:"preethi@email.com", phone:"9988776656", experience:"3 years", education:"MCA" },
    { id:"C003", name:"Rahul Gupta", jobId:"JOB001", score:55, skills:["JavaScript","HTML","CSS"], stage:"applied", email:"rahul@email.com", phone:"9988776657", experience:"2 years", education:"B.Sc IT" },
    { id:"C004", name:"Divya Krishnan", jobId:"JOB002", score:91, skills:["SEO","SEM","Analytics","Content"], stage:"offer", email:"divya@email.com", phone:"9988776658", experience:"6 years", education:"MBA Marketing" },
    { id:"C005", name:"Suresh Babu", jobId:"JOB002", score:67, skills:["SEO","Social Media","Content"], stage:"applied", email:"suresh@email.com", phone:"9988776659", experience:"4 years", education:"B.Com" }
  ]
};

function generateAttendanceData() {
  const data = {};
  const empIds = ["EMP-2024-0001","EMP-2024-0002","EMP-2024-0003","EMP-2024-0004","EMP-2024-0005"];
  const statuses = ["present","present","present","present","absent","leave","present","halfday"];
  empIds.forEach(id => {
    data[id] = {};
    for (let d = 1; d <= 17; d++) {
      const date = `2024-12-${String(d).padStart(2,'0')}`;
      const day = new Date(date).getDay();
      if (day === 0 || day === 6) continue;
      const st = statuses[Math.floor(Math.random() * statuses.length)];
      data[id][date] = { status: st, checkin: st === 'present' ? `09:${Math.floor(Math.random()*30).toString().padStart(2,'0')}` : null, checkout: st === 'present' ? `18:${Math.floor(Math.random()*30).toString().padStart(2,'0')}` : null };
    }
  });
  return data;
}

// Initialize data in localStorage if not exists
function initData() {
  if (!localStorage.getItem('hr_employees')) localStorage.setItem('hr_employees', JSON.stringify(HRData.employees));
  if (!localStorage.getItem('hr_jobs')) localStorage.setItem('hr_jobs', JSON.stringify(HRData.jobs));
  if (!localStorage.getItem('hr_candidates')) localStorage.setItem('hr_candidates', JSON.stringify(HRData.candidates));
  if (!localStorage.getItem('hr_leaves')) localStorage.setItem('hr_leaves', JSON.stringify(HRData.leaveApplications));
  if (!localStorage.getItem('hr_attendance')) localStorage.setItem('hr_attendance', JSON.stringify(HRData.attendance));
  if (!localStorage.getItem('hr_holidays')) localStorage.setItem('hr_holidays', JSON.stringify(HRData.holidays));
}

function getEmployees() { return JSON.parse(localStorage.getItem('hr_employees') || '[]'); }
function getJobs() { return JSON.parse(localStorage.getItem('hr_jobs') || '[]'); }
function getCandidates() { return JSON.parse(localStorage.getItem('hr_candidates') || '[]'); }
function getLeaves() { return JSON.parse(localStorage.getItem('hr_leaves') || '[]'); }
function getAttendance() { return JSON.parse(localStorage.getItem('hr_attendance') || '{}'); }

function saveEmployees(data) { localStorage.setItem('hr_employees', JSON.stringify(data)); }
function saveLeaves(data) { localStorage.setItem('hr_leaves', JSON.stringify(data)); }
function saveCandidates(data) { localStorage.setItem('hr_candidates', JSON.stringify(data)); }
function saveJobs(data) { localStorage.setItem('hr_jobs', JSON.stringify(data)); }

function getLeaveBalance(empId) {
  const emp = getEmployees().find(e => e.id === empId);
  if (!emp) return {};
  const joiningDate = new Date(emp.joining);
  const yearStart = new Date(joiningDate.getFullYear(), 0, 1);
  const monthsRemaining = 12 - joiningDate.getMonth();
  const prorate = monthsRemaining / 12;
  const leaves = getLeaves().filter(l => l.empId === empId && l.status === 'approved');
  const used = {};
  leaves.forEach(l => { used[l.type] = (used[l.type] || 0) + l.days; });
  return {
    AL: { total: Math.round(18 * prorate), used: used['AL'] || 0 },
    SL: { total: Math.round(12 * prorate), used: used['SL'] || 0 },
    CL: { total: Math.round(6 * prorate), used: used['CL'] || 0 },
    ML: { total: 180, used: used['ML'] || 0 },
    PL: { total: 15, used: used['PL'] || 0 },
    CO: { total: 5, used: used['CO'] || 0 }
  };
}

function generateEmpId() {
  const emps = getEmployees();
  const year = new Date().getFullYear();
  const next = String(emps.length + 1).padStart(4, '0');
  return `EMP-${year}-${next}`;
}

function getInitials(name) { return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0,2); }

function formatDate(d) { if (!d) return '-'; const dt = new Date(d); return dt.toLocaleDateString('en-IN', { day:'2-digit', month:'short', year:'numeric' }); }

function scoreResume(filename, jobSkills) {
  const knownSkills = ["react","javascript","typescript","node","python","java","css","html","sql","excel","sap","seo","sem","analytics","marketing","finance","accounting","management","leadership","communication","agile","git","aws","cloud"];
  const fname = filename.toLowerCase();
  let matched = 0;
  let matchedList = [];
  jobSkills.forEach(skill => {
    if (fname.includes(skill.toLowerCase()) || Math.random() > 0.4) { matched++; matchedList.push(skill); }
  });
  const baseScore = Math.floor(Math.random() * 30) + 45;
  const skillScore = Math.min(40, Math.floor((matched / Math.max(jobSkills.length,1)) * 40));
  return Math.min(99, baseScore + skillScore);
}

initData();
