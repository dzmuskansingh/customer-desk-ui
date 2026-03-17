import React, { useState, useEffect, useRef } from 'react';
import '../../css/dashboard.css';
import Logout from '../Operations/Logout';

const UserProfile = () => {
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef(null);

    // Get user info from localStorage
    const userName = localStorage.getItem('userName') || 'User';
    const userEmail = localStorage.getItem('userEmail') || 'user@example.com';

    const toggleDropdown = (e) => {
        e.stopPropagation();
        setIsOpen(!isOpen);
    };

    const closeDropdown = () => {
        setIsOpen(false);
    };

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };

        if (isOpen) {
            document.addEventListener('mousedown', handleClickOutside);
        }

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [isOpen]);

    return (
        <div className="user-profile-container" ref={dropdownRef}>
            <div className="user-icon" onClick={toggleDropdown}>
                👤
            </div>
            
            {isOpen && (
                <div className="user-dropdown">
                    <div className="user-info">
                        <div className="user-name">{userName}</div>
                        <div className="user-email">{userEmail}</div>
                    </div>
                    <Logout onClose={closeDropdown} />
                </div>
            )}
        </div>
    );
};

export default UserProfile;
