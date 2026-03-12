import React from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from './DashboardLayout';

const Home = () => {
    const navigate = useNavigate();

    return (
        <DashboardLayout pageTitle="Main Menu">
            
                    <div className="menu-grid">
                        <div className="menu-card">
                            <div className="card-header">
                                <span className="card-icon red">🏢</span>
                                <h2>Customer Management</h2>
                            </div>
                            <div className="card-content">
                                <div className="menu-item">
                                    <span className="item-icon">🔍</span>
                                    <span>Search Customers:</span>
                                    <input type="text" className="inline-input" />
                                    <button className="action-btn">🔍</button>
                                </div>
                                <div className="menu-item" onClick={() => navigate('/add-customer')}>
                                    <span className="item-icon">➕</span>
                                    <span>Add New Customer</span>
                                </div>
                                <div className="menu-item">
                                    <span className="item-icon">📋</span>
                                    <span>List Customers</span>
                                </div>
                            </div>
                        </div>

                        <div className="menu-card">
                            <div className="card-header">
                                <span className="card-icon purple">👥</span>
                                <h2>User Management</h2>
                            </div>
                            <div className="card-content">
                                <div className="menu-item">
                                    <span className="item-icon">🔍</span>
                                    <span>Select Customer:</span>
                                    <select className="inline-select">
                                        <option>option1</option>
                                        <option>option2</option>
                                        <option>option3</option>
                                        <option>option4</option>
                                    </select>
                                </div>
                                <div className="menu-item">
                                    <span className="item-icon">🔍</span>
                                    <span>Search Users:</span>
                                    <input type="text" className="inline-input" />
                                </div>
                                <div className="search-button-container">
                                    <button className="search-button">Search</button>
                                </div>
                            </div>
                        </div>

                        <div className="menu-card">
                            <div className="card-header">
                                <span className="card-icon blue-dark">📊</span>
                                <h2>Reports</h2>
                            </div>
                            <div className="card-content">
                                <div className="menu-item">
                                    <span className="item-icon">📈</span>
                                    <span>Customer References</span>
                                </div>
                                <div className="menu-item">
                                    <span className="item-icon">📅</span>
                                    <span>License Expirations</span>
                                </div>
                                <div className="menu-item">
                                    <span className="item-icon">📊</span>
                                    <span>License Module Status</span>
                                </div>
                                <div className="menu-item">
                                    <span className="item-icon">📄</span>
                                    <span>Terms & Conditions</span>
                                </div>
                            </div>
                        </div>

                        <div className="menu-card">
                            <div className="card-header">
                                <span className="card-icon red">🏢</span>
                                <h2>License Management</h2>
                            </div>
                            <div className="card-content">
                                <div className="menu-item">
                                    <span className="item-icon">🔍</span>
                                    <span>Search License:</span>
                                    <input type="text" className="inline-input" />
                                    <button className="action-btn">🔍</button>
                                </div>
                                <div className="menu-item" onClick={() => navigate('/add-customer')}>
                                    <span className="item-icon">➕</span>
                                    <span>Add New License</span>
                                </div>
                                <div className="menu-item">
                                    <span className="item-icon">📋</span>
                                    <span>List License</span>
                                </div>
                            </div>
                        </div>

                    </div>
        </DashboardLayout>
    );
};

export default Home;
