// ─── HRConnect Pro · Auth System ───────────────────────────────────────────────

const Auth = {
  login(role, user) {
    sessionStorage.setItem('hr_session', JSON.stringify({ role, user, loginTime: Date.now() }));
  },
  logout() {
    sessionStorage.removeItem('hr_session');
    window.location.href = '../index.html';
  },
  getSession() {
    const s = sessionStorage.getItem('hr_session');
    return s ? JSON.parse(s) : null;
  },
  requireAdmin() {
    const s = this.getSession();
    if (!s || s.role !== 'admin') { window.location.href = '../index.html'; return null; }
    return s;
  },
  requireEmployee() {
    const s = this.getSession();
    if (!s || s.role !== 'employee') { window.location.href = '../index.html'; return null; }
    return s;
  },
  checkAutoLogout() {
    const s = this.getSession();
    if (s && Date.now() - s.loginTime > 30 * 60 * 1000) { this.logout(); }
  }
};

// Auto-logout check every minute
setInterval(() => { if (Auth.getSession()) Auth.checkAutoLogout(); }, 60000);

// Render sidebar user info
function renderUserInfo() {
  const s = Auth.getSession();
  if (!s) return;
  document.querySelectorAll('.sidebar-user-name').forEach(el => el.textContent = s.user.name || 'Admin');
  document.querySelectorAll('.sidebar-user-role').forEach(el => el.textContent = s.role === 'admin' ? 'Administrator' : s.user.designation || 'Employee');
  document.querySelectorAll('.sidebar-user-avatar').forEach(el => el.textContent = getInitials(s.user.name || 'Admin'));
  document.querySelectorAll('.header-user-name').forEach(el => el.textContent = s.user.name || 'Admin');
  document.querySelectorAll('.header-user-role').forEach(el => el.textContent = s.role === 'admin' ? 'Administrator' : s.user.designation || 'Employee');
  document.querySelectorAll('.header-user-avatar').forEach(el => el.textContent = getInitials(s.user.name || 'Admin'));
}

// Toast notifications
function showToast(msg, type = 'success') {
  const existing = document.querySelector('.toast-container');
  if (existing) existing.remove();
  const container = document.createElement('div');
  container.className = 'toast-container';
  container.style.cssText = 'position:fixed;bottom:24px;right:24px;z-index:9999;display:flex;flex-direction:column;gap:8px;';
  const colors = { success:'#00D084', error:'#FF5733', warning:'#F0AB00', info:'#0A6ED1' };
  const icons = { success:'fa-check-circle', error:'fa-times-circle', warning:'fa-exclamation-triangle', info:'fa-info-circle' };
  const toast = document.createElement('div');
  toast.style.cssText = `background:white;border-left:4px solid ${colors[type]};border-radius:8px;padding:12px 16px;display:flex;align-items:center;gap:10px;box-shadow:0 4px 16px rgba(0,0,0,0.15);min-width:280px;font-family:'IBM Plex Sans',sans-serif;font-size:13px;animation:slideInRight 0.3s ease;`;
  toast.innerHTML = `<i class="fas ${icons[type]}" style="color:${colors[type]};font-size:16px;"></i><span>${msg}</span>`;
  container.appendChild(toast);
  document.body.appendChild(container);
  setTimeout(() => { toast.style.opacity = '0'; toast.style.transform = 'translateX(20px)'; toast.style.transition = 'all 0.3s'; setTimeout(() => container.remove(), 300); }, 3000);
}

// Confirm dialog
function showConfirm(msg, onConfirm) {
  const overlay = document.createElement('div');
  overlay.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.5);z-index:2000;display:flex;align-items:center;justify-content:center;';
  overlay.innerHTML = `
    <div style="background:white;border-radius:12px;padding:28px;max-width:380px;width:90%;box-shadow:0 8px 32px rgba(0,0,0,0.2);font-family:'IBM Plex Sans',sans-serif;">
      <div style="font-size:16px;font-weight:700;margin-bottom:12px;">Confirm Action</div>
      <div style="font-size:13px;color:#6b7280;margin-bottom:24px;">${msg}</div>
      <div style="display:flex;gap:8px;justify-content:flex-end;">
        <button onclick="this.closest('[style]').remove()" style="padding:8px 16px;border:1px solid #e5e7eb;border-radius:6px;background:white;cursor:pointer;font-size:13px;font-family:'IBM Plex Sans',sans-serif;">Cancel</button>
        <button id="confirm-yes" style="padding:8px 16px;border:none;border-radius:6px;background:#FF5733;color:white;cursor:pointer;font-size:13px;font-weight:600;font-family:'IBM Plex Sans',sans-serif;">Confirm</button>
      </div>
    </div>`;
  document.body.appendChild(overlay);
  overlay.querySelector('#confirm-yes').onclick = () => { overlay.remove(); onConfirm(); };
}
