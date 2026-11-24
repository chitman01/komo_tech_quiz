import { NavLink, Outlet } from 'react-router-dom';
import { setCurrentUserId } from '../api/client';

const USERS = [
  { id: 1, label: 'Somchai Thongdee (requester)' },
  { id: 2, label: 'Nattaya Pornsawan (requester)' },
  { id: 3, label: 'Wichai Kaewsri (supervisor)' },
  { id: 4, label: 'Pensri Maneerat (supervisor)' },
  { id: 5, label: 'Anan Siriwat (dept. manager)' },
];

interface Props {
  userId: number;
  onUserChange: (id: number) => void;
}

export function Layout({ userId, onUserChange }: Props) {
  function handleChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const id = Number(e.target.value);
    setCurrentUserId(id);
    onUserChange(id);
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <span className="app-title">Equipment Inspection Deferral</span>
        <div className="header-right">
          <span className="user-label">ผู้ใช้งาน</span>
          <select value={userId} onChange={handleChange}>
            {USERS.map((u) => (
              <option key={u.id} value={u.id}>{u.label}</option>
            ))}
          </select>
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
