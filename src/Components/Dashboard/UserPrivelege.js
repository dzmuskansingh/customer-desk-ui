import React, { useMemo, useState, useEffect } from 'react';
import DashboardLayout from './DashboardLayout';

const API_BASE_URL = 'http://localhost:8080/api/userPrivelege';

const UserPrivilege = () => {
    const userRole = localStorage.getItem('userRole') || 'Administrative User';
    const isAdmin = userRole === 'Administrative User';

    const [filter, setFilter] = useState('');
    const [pageSize, setPageSize] = useState(10);
    const [pageIndex, setPageIndex] = useState(0);
    const [emailSortDirection, setEmailSortDirection] = useState('asc');
    const [showAddRow, setShowAddRow] = useState(false);
    const [newUser, setNewUser] = useState({
        email: '',
        access: 'Standard User',
        viewCustomerDashboard: false,
    });
    const [newUserError, setNewUserError] = useState('');
    const [rows, setRows] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [totalPages, setTotalPages] = useState(0);
    const [totalRows, setTotalRows] = useState(0);

    const filteredSortedRows = useMemo(() => {
        const query = filter.trim().toLowerCase();
        const filtered = query ? rows.filter((r) => r.email.toLowerCase().includes(query)) : rows;
        const sorted = [...filtered].sort((a, b) => {
            const cmp = a.email.localeCompare(b.email, undefined, { sensitivity: 'base' });
            return emailSortDirection === 'asc' ? cmp : -cmp;
        });
        return sorted;
    }, [emailSortDirection, filter, rows]);

    const filteredTotalRows = filteredSortedRows.length;
    const filteredTotalPages = Math.max(1, Math.ceil(filteredTotalRows / pageSize));
    const safePageIndex = Math.min(pageIndex, filteredTotalPages - 1);
    const startIndex = safePageIndex * pageSize;
    const endIndexExclusive = Math.min(startIndex + pageSize, filteredTotalRows);

    const paginatedRows = useMemo(() => {
        return filteredSortedRows.slice(startIndex, endIndexExclusive);
    }, [endIndexExclusive, filteredSortedRows, startIndex]);

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    const [deleteTarget, setDeleteTarget] = useState(null);
    const [snackbarMessage, setSnackbarMessage] = useState('');
    const [snackbarType, setSnackbarType] = useState('success'); // 'success' or 'error'

    const [editingRowId, setEditingRowId] = useState(null);
    const [editDraft, setEditDraft] = useState({ access: 'Standard User', viewCustomerDashboard: false });

    // API Functions
    const fetchUsers = async () => {
        try {
            setLoading(true);
            setError('');
            const response = await fetch(`${API_BASE_URL}/users?page=${pageIndex}&size=${pageSize}`);
            if (!response.ok) throw new Error('Failed to fetch users');
            const data = await response.json();
            setRows(data.content || []);
            setTotalPages(data.totalPages || 0);
            setTotalRows(data.totalElements || 0);
        } catch (err) {
            setSnackbarMessage(err.message);
            setSnackbarType('error');
            setTimeout(() => setSnackbarMessage(''), 3000);
        } finally {
            setLoading(false);
        }
    };

    const createUser = async (userData) => {
        try {
            setLoading(true);
            setError('');
            const response = await fetch(`${API_BASE_URL}/addDashbordUser`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(userData),
            });
            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                const errorMessage = errorData.message || errorData.error || response.statusText || 'Failed to create user';
                throw new Error(errorMessage);
            }
            await fetchUsers();
            return true;
        } catch (err) {
            setSnackbarMessage(err.message);
            setSnackbarType('error');
            setTimeout(() => setSnackbarMessage(''), 3000);
            return false;
        } finally {
            setLoading(false);
        }
    };

    const updateUser = async (email, userData) => {
        try {
            setLoading(true);
            setError('');
            const response = await fetch(`${API_BASE_URL}/user?email=${encodeURIComponent(email)}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(userData),
            });
            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                const errorMessage = errorData.message || errorData.error || response.statusText || 'Failed to update user';
                throw new Error(errorMessage);
            }
            await fetchUsers();
            return true;
        } catch (err) {
            setSnackbarMessage(err.message);
            setSnackbarType('error');
            setTimeout(() => setSnackbarMessage(''), 3000);
            return false;
        } finally {
            setLoading(false);
        }
    };

    const deleteUser = async (email) => {
        try {
            setLoading(true);
            setError('');
            const response = await fetch(`${API_BASE_URL}/user?email=${encodeURIComponent(email)}`, {
                method: 'DELETE',
            });
            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                const errorMessage = errorData.message || errorData.error || response.statusText || 'Failed to delete user';
                throw new Error(errorMessage);
            }
            await fetchUsers();
            return true;
        } catch (err) {
            setSnackbarMessage(err.message);
            setSnackbarType('error');
            setTimeout(() => setSnackbarMessage(''), 3000);
            return false;
        } finally {
            setLoading(false);
        }
    };

    // Load users on component mount and when page/size changes
    useEffect(() => {
        fetchUsers();
    }, [pageIndex, pageSize]);

    const updateRow = (id, patch) => {
        if (!isAdmin) return;
        setRows((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)));
    };

    const removeRow = (id) => {
        if (!isAdmin) return;
        setRows((prev) => prev.filter((r) => r.id !== id));
    };

    const startEdit = (row) => {
        if (!isAdmin) return;
        setEditingRowId(row.id);
        setEditDraft({
            access: row.accessType || 'Standard User',
            viewCustomerDashboard: row.customerDashboardAccess === 'Y',
        });
    };

    const cancelEdit = () => {
        setEditingRowId(null);
    };

    const saveEdit = async () => {
        if (!isAdmin) return;
        if (!editingRowId) return;
        
        const editingRow = rows.find(r => r.id === editingRowId);
        if (!editingRow) return;
        
        const userData = {
            email: editingRow.email,
            accessType: editDraft.access || 'Standard User',
            customerDashboardAccess: editDraft.viewCustomerDashboard ? 'Y' : 'N',
        };
        
        const success = await updateUser(editingRow.email, userData);
        if (success) {
            setEditingRowId(null);
            setSnackbarMessage('User updated successfully');
            setSnackbarType('success');
            setTimeout(() => setSnackbarMessage(''), 3000);
        }
    };

    const requestDelete = (row) => {
        if (!isAdmin) return;
        setDeleteTarget({ id: row.id, email: row.email });
    };

    const cancelDelete = () => {
        setDeleteTarget(null);
    };

    const confirmDelete = async () => {
        if (!deleteTarget) return;
        
        const success = await deleteUser(deleteTarget.email);
        if (success) {
            setDeleteTarget(null);
            setSnackbarMessage('User deleted successfully');
            setSnackbarType('success');
            setTimeout(() => setSnackbarMessage(''), 3000);
        }
    };

    const resetNewUser = () => {
        setNewUser({ email: '', access: 'Standard User', viewCustomerDashboard: false });
        setNewUserError('');
    };

    const handleAddDashboardUser = async () => {
        if (!isAdmin) return;
        const email = newUser.email.trim();
        if (!email) return;

        if (!emailRegex.test(email)) {
            setNewUserError('Invalid email');
            return;
        }

        const userData = {
            email: email,
            accessType: newUser.access || 'Standard User',
            customerDashboardAccess: newUser.viewCustomerDashboard ? 'Y' : 'N',
        };

        const success = await createUser(userData);
        if (success) {
            setShowAddRow(false);
            resetNewUser();
            setSnackbarMessage('User created successfully');
            setSnackbarType('success');
            setTimeout(() => setSnackbarMessage(''), 3000);
        }
    };

    const handleChangeFilter = (value) => {
        setFilter(value);
        setPageIndex(0);
    };

    const handleChangePageSize = (value) => {
        setPageSize(value);
        setPageIndex(0);
    };

    const toggleEmailSort = () => {
        setEmailSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
        setPageIndex(0);
    };

    return (
        <DashboardLayout pageTitle="User Privileges">
            <div className="privileges-page">
                <div className="menu-card privileges-card">
                    <div className="card-header">
                        <h2>User Privileges</h2>
                    </div>
                    <div className="page-description">test description</div>
                    {loading && (
                        <div className="loading-message" style={{ padding: '10px', marginBottom: '10px', backgroundColor: '#e3f2fd', border: '1px solid #2196f3', borderRadius: '4px' }}>
                            Loading...
                        </div>
                    )}
                    <div className="card-content">
                        <div className="privileges-toolbar">
                            <div className="privileges-filter">
                                <label className="privileges-filter-label">Filter:</label>
                                <input
                                    className="privileges-filter-input"
                                    type="text"
                                    value={filter}
                                    onChange={(e) => handleChangeFilter(e.target.value)}
                                />
                            </div>
                        </div>

                        <div className="privileges-grid">
                            <table className="privileges-table">
                                <thead>
                                    <tr>
                                        <th className="col-email sortable" onClick={toggleEmailSort}>
                                            Email Address
                                            <span className="sort-indicator">{emailSortDirection === 'asc' ? '▲' : '▼'}</span>
                                        </th>
                                        <th className="col-access">Access</th>
                                        <th className="col-receive">View customer dashboard</th>
                                        <th className="col-edit"></th>
                                        <th className="col-action"></th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {isAdmin && showAddRow && (
                                        <tr className="privileges-add-row">
                                            <td>
                                                <input
                                                    className="privileges-input"
                                                    type="text"
                                                    value={newUser.email}
                                                    onChange={(e) => {
                                                        setNewUser((p) => ({ ...p, email: e.target.value }));
                                                        setNewUserError('');
                                                    }}
                                                />
                                                {newUserError && <div className="privileges-error">{newUserError}</div>}
                                            </td>
                                            <td>
                                                <select
                                                    className="privileges-select"
                                                    value={newUser.access}
                                                    onChange={(e) => setNewUser((p) => ({ ...p, access: e.target.value }))}
                                                >
                                                    <option value="Standard User">Standard User</option>
                                                    <option value="Administrative User">Administrative User</option>
                                                    <option value="Support User">Support User</option>
                                                </select>
                                            </td>
                                            <td className="cell-center">
                                                <input
                                                    type="checkbox"
                                                    checked={newUser.viewCustomerDashboard}
                                                    onChange={(e) =>
                                                        setNewUser((p) => ({ ...p, viewCustomerDashboard: e.target.checked }))
                                                    }
                                                />
                                            </td>
                                            <td className="cell-edit"></td>
                                            <td className="cell-action">
                                                <div className="privileges-add-actions">
                                                    <button
                                                        type="button"
                                                        className="privileges-add-btn"
                                                        onClick={handleAddDashboardUser}
                                                        disabled={!newUser.email.trim()}
                                                    >
                                                        Add
                                                    </button>
                                                    <button
                                                        type="button"
                                                        className="privileges-cancel-btn"
                                                        onClick={() => {
                                                            setShowAddRow(false);
                                                            resetNewUser();
                                                        }}
                                                    >
                                                        Cancel
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    )}
                                    {paginatedRows.map((row) => (
                                        <tr key={row.id}>
                                            <td className="cell-email">{row.email}</td>
                                            <td>
                                                <select
                                                    className="privileges-select"
                                                    value={editingRowId === row.id ? editDraft.access : row.accessType || 'Standard User'}
                                                    onChange={(e) => {
                                                        if (editingRowId !== row.id) return;
                                                        setEditDraft((p) => ({ ...p, access: e.target.value || 'Standard User' }));
                                                    }}
                                                    disabled={!isAdmin || editingRowId !== row.id}
                                                >
                                                    <option value="Standard User">Standard User</option>
                                                    <option value="Administrative User">Administrative User</option>
                                                    <option value="Support User">Support User</option>
                                                </select>
                                            </td>
                                            <td className="cell-center">
                                                <input
                                                    type="checkbox"
                                                    checked={editingRowId === row.id ? editDraft.viewCustomerDashboard : row.customerDashboardAccess === 'Y'}
                                                    onChange={(e) => {
                                                        if (editingRowId !== row.id) return;
                                                        setEditDraft((p) => ({ ...p, viewCustomerDashboard: e.target.checked }));
                                                    }}
                                                    disabled={!isAdmin || editingRowId !== row.id}
                                                />
                                            </td>
                                            <td className="cell-edit">
                                                {isAdmin && editingRowId === row.id ? (
                                                    <div className="privileges-edit-actions">
                                                        <button
                                                            type="button"
                                                            className="privileges-save-btn"
                                                            onClick={saveEdit}
                                                        >
                                                            Save
                                                        </button>
                                                        <button
                                                            type="button"
                                                            className="privileges-cancel-inline"
                                                            onClick={cancelEdit}
                                                        >
                                                            Cancel
                                                        </button>
                                                    </div>
                                                ) : (
                                                    <button
                                                        type="button"
                                                        className="privileges-edit-btn"
                                                        onClick={() => startEdit(row)}
                                                        disabled={!isAdmin || editingRowId !== null}
                                                    >
                                                        Edit
                                                    </button>
                                                )}
                                            </td>
                                            <td className="cell-action">
                                                <button
                                                    type="button"
                                                    className="privileges-delete"
                                                    onClick={() => requestDelete(row)}
                                                    aria-label="Remove"
                                                    disabled={!isAdmin || editingRowId === row.id}
                                                >
                                                    ×
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        <div className="privileges-footer">
                            {isAdmin ? (
                                <button
                                    type="button"
                                    className="privileges-footer-link"
                                    onClick={() => {
                                        setShowAddRow(true);
                                    }}
                                >
                                    Add Dashboard User
                                </button>
                            ) : (
                                <div></div>
                            )}

                            <div className="privileges-footer-right">
                                <span className="privileges-footer-text">Rows per page:</span>
                                <select
                                    className="privileges-rows-select"
                                    value={String(pageSize)}
                                    onChange={(e) => handleChangePageSize(Number(e.target.value))}
                                >
                                    <option value="10">10</option>
                                    <option value="20">20</option>
                                    <option value="50">50</option>
                                    <option value="100">100</option>
                                </select>
                                <span className="privileges-footer-text">
                                    {totalRows === 0 ? '0–0' : `${startIndex + 1}–${endIndexExclusive}`} of {totalRows}
                                </span>
                                <button
                                    type="button"
                                    className="privileges-page-btn"
                                    disabled={safePageIndex <= 0}
                                    onClick={() => setPageIndex((p) => Math.max(0, p - 1))}
                                >
                                    ‹
                                </button>
                                <button
                                    type="button"
                                    className="privileges-page-btn"
                                    disabled={safePageIndex >= totalPages - 1}
                                    onClick={() => setPageIndex((p) => Math.min(totalPages - 1, p + 1))}
                                >
                                    ›
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {deleteTarget && (
                <div className="pp-modal-overlay" onClick={cancelDelete}>
                    <div className="pp-modal" onClick={(e) => e.stopPropagation()}>
                        <div className="pp-modal-header">
                            <h3 className="pp-modal-title">Remove Email Address</h3>
                            <button type="button" className="pp-modal-close" onClick={cancelDelete} aria-label="Close">
                                ×
                            </button>
                        </div>
                        <div className="pp-modal-body">Remove {deleteTarget.email}?</div>
                        <div className="pp-modal-actions">
                            <button type="button" className="pp-modal-cancel" onClick={cancelDelete}>
                                Cancel
                            </button>
                            <button type="button" className="pp-modal-remove" onClick={confirmDelete}>
                                Remove
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {snackbarMessage && (
                <div className={`pp-snackbar ${snackbarType === 'error' ? 'error' : 'success'}`}>
                    {snackbarMessage}
                </div>
            )}
        </DashboardLayout>
    );
};

export default UserPrivilege;