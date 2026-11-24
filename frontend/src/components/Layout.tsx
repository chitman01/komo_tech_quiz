import { NavLink, Outlet } from 'react-router-dom';
import { setCurrentUserId } from '../api/client';
import type { AppUser } from '../types';

interface Props {
  users: AppUser[];
  userId: number;
  onUserChange: (id: number) => void;
}

export function Layout({ users, userId, onUserChange }: Props) {
  function handleChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const id = Number(e.target.value);
    setCurrentUserId(id);
    onUserChange(id);
  }

  const currentUser = users.find((u) => u.id === userId);

  return (
    <div className="app-shell">
      <header className="app-header">
        <span className="app-title">ระบบขอเลื่อนกำหนดตรวจสอบอุปกรณ์</span>
        <div className="header-right">
          <span className="user-label">ผู้ใช้งาน</span>
          <select value={userId} onChange={handleChange}>
            {users.map((u) => (
              <option key={u.id} value={u.id}>
                {u.fullName} ({u.role.nameTh})
              </option>
            ))}
          </select>
          {currentUser && (
            <span className="user-role-badge">{currentUser.role.nameTh}</span>
          )}
        </div>
      </header>
      <div className="app-body">
        <aside className="app-sidebar">
          <nav className="sidebar-nav">
            <NavLink to="/" end className={({ isActive }) => isActive ? 'active' : ''}>
              อุปกรณ์
            </NavLink>
            <NavLink to="/requests" className={({ isActive }) => isActive ? 'active' : ''}>
              คำขอเลื่อนกำหนด
            </NavLink>
          </nav>
        </aside>
        <main className="app-main">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
