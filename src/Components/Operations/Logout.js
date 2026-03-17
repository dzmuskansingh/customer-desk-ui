import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { logout } from '../../utils/auth';
import '../../css/operation.css';

const Logout = ({ onClose }) => {
    const navigate = useNavigate();
    const [isLoggingOut, setIsLoggingOut] = useState(false);

    const handleLogout = async () => {
        if (onClose) {
            onClose();
        }

        setIsLoggingOut(true);

        try {
            // Use the secure logout function from auth utility
            await logout();
            
            // Navigate to login
            navigate('/login');
        } catch (error) {
            console.error('Logout error:', error);
            
            // Still navigate to login on error
            navigate('/login');
        } finally {
            setIsLoggingOut(false);
        }
    };

    return (
        <div className="logout-container">
            <div className="dropdown-divider"></div>
            <button 
                className="logout-button" 
                onClick={handleLogout}
                disabled={isLoggingOut}
            >
                {isLoggingOut ? 'Logging out...' : 'Logout'}
            </button>
        </div>
    );
};

export default Logout;
