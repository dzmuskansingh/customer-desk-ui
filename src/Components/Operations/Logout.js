import React from 'react';
import { useNavigate } from 'react-router-dom';
import '../../css/operation.css';

const Logout = ({ onClose }) => {
    const navigate = useNavigate();

    const handleLogout = () => {
        if (onClose) {
            onClose();
        }
        navigate('/login');
    };

    return (
        <div className="logout-container">
            <div className="dropdown-divider"></div>
            <button className="logout-button" onClick={handleLogout}>
                Logout
            </button>
        </div>
    );
};

export default Logout;
