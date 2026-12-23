import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API_URL from './api';
const API = `${API_URL}/employees`;

function Dashboard() {
  const navigate = useNavigate();
  const token = localStorage.getItem('token');

  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('user') || 'null');
    } catch {
      return null;
    }
  });
  const [employees, setEmployees] = useState([]);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const emptyForm = {
    name: '',
    employeeId: '',
    department: '',
    salary: '',
    email: ''
  };
  const [form, setForm] = useState(emptyForm);

  const handleUnauthorized = useCallback(() => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login', { replace: true });
  }, [navigate]);

  const apiRequest = useCallback(async (url, options = {}) => {
    const response = await fetch(url, {
      ...options,
      headers: {
        ...(options.headers || {}),
        Authorization: `Bearer ${token}`
      }
    });

    if (response.status === 401 || response.status === 403) {
      handleUnauthorized();
      throw new Error('Your session has expired. Please log in again.');
    }

    const result = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(result.message || 'Something went wrong.');
    }
    return result;
  }, [token, handleUnauthorized]);

  const getEmployees = useCallback(async () => {
    if (!token) {
      handleUnauthorized();
      return;
    }

    setLoading(true);
    setError('');
    try {
      const result = await apiRequest(API);
      setEmployees(Array.isArray(result) ? result : (result.data || []));
    } catch (err) {
      setError(err.message || 'Unable to load employees.');
    } finally {
      setLoading(false);
    }
  }, [apiRequest, handleUnauthorized, token]);

  useEffect(() => {
    getEmployees();
  }, [getEmployees]);

  const handleChange = (e) => {
    setForm((current) => ({
      ...current,
      [e.target.name]: e.target.value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    const method = editingId ? 'PUT' : 'POST';
    const url = editingId ? `${API}/${editingId}` : API;

    try {
      const result = await apiRequest(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          employeeId: Number(form.employeeId),
          salary: Number(form.salary)
        })
      });

      window.alert(result.message || 'Employee saved successfully.');
      setShowForm(false);
      setEditingId(null);
      setForm(emptyForm);
      await getEmployees();
    } catch (err) {
      window.alert(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (employee) => {
    setForm({
      name: employee.name || '',
      employeeId: employee.employeeId ?? '',
      department: employee.department || '',
      salary: employee.salary ?? '',
      email: employee.email || ''
    });
    setEditingId(employee._id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this employee?')) return;

    try {
      const result = await apiRequest(`${API}/${id}`, { method: 'DELETE' });
      window.alert(result.message || 'Employee deleted successfully.');
      await getEmployees();
    } catch (err) {
      window.alert(err.message);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    navigate('/login', { replace: true });
  };

  const openAddForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setForm(emptyForm);
  };

  const filteredEmployees = useMemo(() => employees.filter((employee) =>
    `${employee.name || ''} ${employee.employeeId || ''} ${employee.department || ''} ${employee.email || ''}`
      .toLowerCase()
      .includes(search.toLowerCase())
  ), [employees, search]);

  const totalSalary = employees.reduce(
    (total, employee) => total + Number(employee.salary || 0), 0
  );
  const totalDepartments = new Set(
    employees.map((employee) => employee.department).filter(Boolean)
  ).size;
  const initials = (user?.name || 'User')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');

  return (
    <div className="dashboard">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">E</div>
          <span>Employ<span className="brand-light">X</span></span>
        </div>

        <p className="menu-heading">MAIN MENU</p>
        <div className="menu-item active"><span>▦</span> Dashboard</div>
        <div className="menu-item"><span>♙</span> Employees</div>
        <div className="menu-item"><span>▤</span> Reports</div>

        <div className="sidebar-bottom">
          <div className="profile">
            <div className="avatar">{initials}</div>
            <div className="profile-copy">
              <strong>{user?.name || 'User'}</strong>
              <small>{user?.role || 'Employee'}</small>
            </div>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <p className="breadcrumb">Pages / Dashboard</p>
            <h2>Employee Dashboard</h2>
          </div>
          <div className="topbar-right">
            <div className="date-label"><span className="online-dot" /> System Online</div>
            <div className="top-avatar">{initials}</div>
            <button className="logout-btn" onClick={handleLogout}>Logout</button>
          </div>
        </header>

        <section className="welcome-section">
          <div>
            <h1>Welcome back, {user?.name || 'User'}! 👋</h1>
            <p>Here's what's happening with your organization today.</p>
          </div>
          <button className="primary-btn" onClick={openAddForm}>+ Add Employee</button>
        </section>

        <section className="stats-grid">
          <div className="stat-card">
            <div className="stat-top"><span>Total Employees</span><div className="stat-icon purple">♙</div></div>
            <h2>{employees.length}</h2>
            <p>Registered employees</p>
          </div>
          <div className="stat-card">
            <div className="stat-top"><span>Total Departments</span><div className="stat-icon blue">▦</div></div>
            <h2>{totalDepartments}</h2>
            <p>Active departments in records</p>
          </div>
          <div className="stat-card">
            <div className="stat-top"><span>Total Payroll</span><div className="stat-icon green">₹</div></div>
            <h2>₹{totalSalary.toLocaleString('en-IN')}</h2>
            <p>Combined employee salaries</p>
          </div>
        </section>

        <section className="table-section">
          <div className="table-header">
            <div>
              <h2>Employee Directory</h2>
              <p>Manage and monitor your employees.</p>
            </div>
            <div className="search-box">
              <span>⌕</span>
              <input
                type="text"
                placeholder="Search employees..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          {error && <div className="error-banner">{error}</div>}

          <div className="table-responsive">
            <table>
              <thead>
                <tr>
                  <th>EMPLOYEE</th>
                  <th>EMPLOYEE ID</th>
                  <th>DEPARTMENT</th>
                  <th>SALARY</th>
                  <th>EMAIL ADDRESS</th>
                  <th>ACTIONS</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan="6" className="empty-state">Loading employees...</td></tr>
                ) : filteredEmployees.length === 0 ? (
                  <tr><td colSpan="6" className="empty-state">No employees found.</td></tr>
                ) : (
                  filteredEmployees.map((employee) => (
                    <tr key={employee._id}>
                      <td>
                        <div className="employee-info">
                          <div className="employee-avatar">{employee.name?.charAt(0).toUpperCase()}</div>
                          <strong>{employee.name}</strong>
                        </div>
                      </td>
                      <td>EMP-{employee.employeeId}</td>
                      <td><span className="department-tag">{employee.department}</span></td>
                      <td className="salary">₹{Number(employee.salary || 0).toLocaleString('en-IN')}</td>
                      <td>{employee.email}</td>
                      <td>
                        <div className="action-buttons">
                          <button className="edit-btn" onClick={() => handleEdit(employee)} title="Edit employee" aria-label="Edit employee">✎</button>
                          <button className="delete-btn" onClick={() => handleDelete(employee._id)} title="Delete employee" aria-label="Delete employee">✕</button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          <div className="table-footer">Showing {filteredEmployees.length} of {employees.length} employees</div>
        </section>

        <footer className="footer">© 2026 EmployX. Employee Management System.</footer>
      </main>

      {showForm && (
        <div className="modal-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) closeForm(); }}>
          <div className="modal">
            <div className="modal-header">
              <div>
                <h2>{editingId ? 'Edit Employee' : 'Add New Employee'}</h2>
                <p>Enter the employee information below.</p>
              </div>
              <button type="button" className="close-btn" onClick={closeForm} aria-label="Close">✕</button>
            </div>

            <form onSubmit={handleSubmit}>
              <label htmlFor="employee-name">Full Name</label>
              <input id="employee-name" name="name" placeholder="Enter employee name" value={form.name} onChange={handleChange} required />

              <label htmlFor="employee-id">Employee ID</label>
              <input id="employee-id" name="employeeId" type="number" placeholder="Enter employee ID" value={form.employeeId} onChange={handleChange} required />

              <label htmlFor="employee-department">Department</label>
              <input id="employee-department" name="department" placeholder="Enter department" value={form.department} onChange={handleChange} required />

              <label htmlFor="employee-salary">Salary (₹)</label>
              <input id="employee-salary" name="salary" type="number" min="0" placeholder="Enter salary" value={form.salary} onChange={handleChange} required />

              <label htmlFor="employee-email">Email Address</label>
              <input id="employee-email" name="email" type="email" placeholder="Enter email address" value={form.email} onChange={handleChange} required />

              <div className="modal-actions">
                <button type="button" className="cancel-btn" onClick={closeForm}>Cancel</button>
                <button type="submit" className="primary-btn" disabled={saving}>
                  {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Add Employee'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Dashboard;
