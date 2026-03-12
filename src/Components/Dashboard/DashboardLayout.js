import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import '../../css/dashboard.css';
import UserProfile from './UserProfile';

const DashboardLayout = ({ children, pageTitle }) => {
    const location = useLocation();
    const navigate = useNavigate();
    const pathname = location.pathname;

    const [expandedMenu, setExpandedMenu] = useState(() => {
        if (pathname === '/add-customer' || pathname === '/customers') return 'customer';
        return null;
    });
    const [sidebarExpanded, setSidebarExpanded] = useState(true);

    const isActive = (path) => pathname === path;
    const isCustomerSectionActive = pathname === '/add-customer' || pathname === '/customers';

    const toggleMenu = (menuName) => {
        setExpandedMenu(expandedMenu === menuName ? null : menuName);
    };

    const toggleSidebar = () => {
        setSidebarExpanded(!sidebarExpanded);
        if (!sidebarExpanded) {
            setExpandedMenu(null);
        }
    };

    return (
        <div className="dashboard-container">
            <header className="dashboard-header">
                <div className="header-left">
                    <div className="menu-icon">
                        <span></span>
                        <span></span>
                        <span></span>
                    </div>
                    <div className="logo">proofpoint</div>
                    <div className="app-title">INTERNAL CTS</div>
                </div>
                <div className="header-right">
                    <div className="search-bar">
                        <input type="text" placeholder="Type something..." />
                        <button className="search-btn">🔍</button>
                    </div>
                    <div className="customers-dropdown">
                        <select>
                            <option>Customers</option>
                        </select>
                    </div>
                    <UserProfile />
                </div>
            </header>

            <div className="dashboard-layout">
                <aside className={`sidebar ${sidebarExpanded ? 'expanded' : 'collapsed'}`}>
                    <nav className="sidebar-nav">
                        <div className={`nav-item ${isActive('/home') ? 'active' : ''}`} onClick={() => navigate('/home')}>
                            <span className="nav-icon">🏠</span>
                            {sidebarExpanded && <span>Home</span>}
                        </div>
                        <div
                            className={`nav-item expandable ${isCustomerSectionActive ? 'active' : ''}`}
                            onClick={() => sidebarExpanded && toggleMenu('customer')}
                        >
                            <span className="nav-icon">🏢</span>
                            {sidebarExpanded && <span>Customer Management</span>}
                            {sidebarExpanded && <span className="expand-icon">{expandedMenu === 'customer' ? '▲' : '▼'}</span>}
                        </div>
                        {sidebarExpanded && expandedMenu === 'customer' && (
                            <div className="submenu">
                                <div
                                    className={`submenu-item ${isActive('/customers') ? 'active' : ''}`}
                                    onClick={() => navigate('/customers')}
                                >
                                    List Customers
                                </div>
                                <div
                                    className={`submenu-item ${isActive('/add-customer') ? 'active' : ''}`}
                                    onClick={() => navigate('/add-customer')}
                                >
                                    Add New Customer
                                </div>
                            </div>
                        )}
                        <div className="nav-item expandable">
                            <span className="nav-icon">👥</span>
                            {sidebarExpanded && <span>User Management</span>}
                            {sidebarExpanded && <span className="expand-icon">▼</span>}
                        </div>

                        <div className="nav-item expandable">
                            <span className="nav-icon">📊</span>
                            {sidebarExpanded && <span>Reports</span>}
                            {sidebarExpanded && <span className="expand-icon">▼</span>}
                        </div>

                         <div className="nav-item expandable">
                            <span className="nav-icon">📊</span>
                            {sidebarExpanded && <span>License</span>}
                              {sidebarExpanded && <span className="expand-icon">{expandedMenu === 'license' ? '▲' : '▼'}</span>}
                        </div>
                         {sidebarExpanded && expandedMenu === 'license' && (
                            <div className="submenu">
                                <div
                                    className={`submenu-item ${isActive('/list-license') ? 'active' : ''}`}
                                    onClick={() => navigate('/list-license')}
                                >
                                    List License
                                </div>
                                <div
                                    className={`submenu-item ${isActive('/add-license') ? 'active' : ''}`}
                                    onClick={() => navigate('/add-license')}
                                >
                                    Add New License
                                </div>
                            </div>
                        )}
                        <div
                            className={`nav-item expandable ${isActive('/user-privilege') ? 'active' : ''}`}
                            onClick={() => navigate('/user-privilege')}
                        >
                            <span className="nav-icon">⚙️</span>
                            {sidebarExpanded && <span>Administration</span>}
                        </div>
                    </nav>
                    <div className="sidebar-toggle" onClick={toggleSidebar}>
                        <span>{sidebarExpanded ? '◀' : '▶'}</span>
                    </div>
                </aside>

                <main className="main-content">
                    {pageTitle && <h1 className="page-title">{pageTitle}</h1>}
                    <div className="main-scroll">{children}</div>
                </main>
            </div>

            <footer className="dashboard-footer">
                <p>©2025 Proofpoint, Inc. All rights reserved | Visit www.proofpoint.com ... CTS Version 4.2.1973 | PON m160190.bb.ppops.net |</p>
            </footer>
        </div>
    );
};

export default DashboardLayout;
