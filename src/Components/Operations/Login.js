import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import '../../css/operation.css';

const Login = function(){
    // State management for multi-step login flow
    const [currentStep, setCurrentStep] = useState('username'); // 'username', 'password', 'register'
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [otp, setOtp] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [userData, setUserData] = useState(null); // Store user data from API
    const navigate = useNavigate();

    // Mock API response - Replace with real API in future
    const mockApiResponse = {
        "content": [
            {
                "id": 7,
                "email": "admin@gmail.com",
                "customerDashboardAccess": "Y",
                "accessType": "Administrative User",
                "Registered": true,
                "first_name": "",
                "last_name": "",
                "password": "admin123"
            },
            {
                "id": 8,
                "email": "muskan@123.com",
                "customerDashboardAccess": "N",
                "accessType": "Standard User",
                "Registered": false,
                "first_name": "",
                "last_name": "",
                "password": ""
            }
        ],
        "pageable": {
            "pageNumber": 0,
            "pageSize": 10,
            "sort": {
                "empty": true,
                "sorted": false,
                "unsorted": true
            },
            "offset": 0,
            "unpaged": false,
            "paged": true
        },
        "totalPages": 1,
        "totalElements": 2,
        "last": true,
        "size": 10,
        "number": 0,
        "sort": {
            "empty": true,
            "sorted": false,
            "unsorted": true
        },
        "numberOfElements": 2,
        "first": true,
        "empty": false
    };

    // Mock API call - Replace with real API in future
    const checkUserExists = async (email) => {
        setLoading(true);
        setError('');
        
        try {
            // Simulate API delay
            await new Promise(resolve => setTimeout(resolve, 1000));
            
            // TODO: Replace with real API call
            // const response = await fetch(`http://localhost:8080/api/users/check?email=${email}`);
            // const data = await response.json();
            
            // Using mock data for now
            const user = mockApiResponse.content.find(u => u.email.toLowerCase() === email.toLowerCase());
            
            if (user) {
                return {
                    exists: true,
                    registered: user.Registered,
                    userData: user
                };
            } else {
                return {
                    exists: false,
                    registered: false,
                    userData: null
                };
            }
        } catch (err) {
            throw new Error('Failed to validate user. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    // Handle username submission
    const handleUsernameSubmit = async (e) => {
        e.preventDefault();
        
        if (!username.trim()) {
            setError('Email is required');
            return;
        }

        if (!username.includes('@')) {
            setError('Please enter a valid email address');
            return;
        }

        try {
            const result = await checkUserExists(username);
            
            if (result.exists && result.registered) {
                // User exists and is registered - go to password step
                setUserData(result.userData);
                setCurrentStep('password');
            } else if (result.exists && !result.registered) {
                // User exists but not registered - go to registration step
                setUserData(result.userData);
                setCurrentStep('register');
            } else {
                // User doesn't exist - go to password step (will show error)
                setCurrentStep('password');
            }
        } catch (err) {
            setError(err.message);
        }
    };

    // Handle password submission
    const handlePasswordSubmit = (e) => {
        e.preventDefault();
        
        if (!password.trim()) {
            setError('Password is required');
            return;
        }

        if (userData) {
            // User exists in database
            if (password === userData.password) {
                localStorage.setItem('userRole', userData.accessType);
                localStorage.setItem('userEmail', userData.email);
                navigate('/home');
            } else {
                setError('Invalid username or password');
            }
        } else {
            // User doesn't exist in database
            setError('Invalid username or password');
        }
    };

    // Handle registration submission
    const handleRegisterSubmit = (e) => {
        e.preventDefault();
        
        if (!firstName.trim()) {
            setError('First name is required');
            return;
        }

        if (!lastName.trim()) {
            setError('Last name is required');
            return;
        }

        if (!password.trim()) {
            setError('Password is required');
            return;
        }

        if (password !== confirmPassword) {
            setError('Passwords do not match');
            return;
        }

        if (password.length < 6) {
            setError('Password must be at least 6 characters long');
            return;
        }

        if (!otp.trim()) {
            setError('OTP is required');
            return;
        }

        // TODO: Replace with real API call for registration
        // const response = await fetch('http://localhost:8080/api/users/register', {
        //     method: 'POST',
        //     headers: { 'Content-Type': 'application/json' },
        //     body: JSON.stringify({
        //         email: username,
        //         firstName,
        //         lastName,
        //         password,
        //         otp
        //     })
        // });

        // Simulate successful registration
        alert('Registration successful! Please login with your credentials.');
        setCurrentStep('username');
        setUsername('');
        setFirstName('');
        setLastName('');
        setPassword('');
        setConfirmPassword('');
        setOtp('');
        setError('');
    };

    // Handle forgot password
    const handleForgotPassword = () => {
        alert('Password reset link has been sent to your email address.');
        // TODO: Implement actual password reset logic
    };

    // Reset to username step
    const resetToUsername = () => {
        setCurrentStep('username');
        setUsername('');
        setPassword('');
        setConfirmPassword('');
        setFirstName('');
        setLastName('');
        setOtp('');
        setError('');
        setUserData(null);
    };

    // Render username step
    const renderUsernameStep = () => (
        <form onSubmit={handleUsernameSubmit} className="login-form">
            <div className="form-group">
                <label htmlFor="username">Email:</label>
                <input
                    type="text"
                    id="username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="form-input"
                    placeholder="Enter your email"
                    disabled={loading}
                />
            </div>
            
            <button type="submit" className="login-button" disabled={loading}>
                {loading ? 'Validating...' : 'Continue'}
            </button>
        </form>
    );

    // Render password step
    const renderPasswordStep = () => (
        <form onSubmit={handlePasswordSubmit} className="login-form">
            <div className="form-group">
                <label htmlFor="username">Email:</label>
                <input
                    type="text"
                    id="username"
                    value={username}
                    disabled
                    className="form-input"
                    style={{ backgroundColor: '#f5f5f5' }}
                />
            </div>
            
            <div className="form-group">
                <label htmlFor="password">Password:</label>
                <input
                    type="password"
                    id="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="form-input"
                    placeholder="Enter your password"
                />
            </div>
            
            <button type="submit" className="login-button">
                Log In
            </button>
            
            <div className="forgot-password">
                <button 
                    type="button" 
                    className="forgot-password-link" 
                    onClick={handleForgotPassword}
                >
                    Forgot Password?
                </button>
            </div>
        </form>
    );

    // Render registration step
    const renderRegistrationStep = () => (
        <form onSubmit={handleRegisterSubmit} className="login-form">
            <div className="form-group">
                <label htmlFor="username">Email:</label>
                <input
                    type="text"
                    id="username"
                    value={username}
                    disabled
                    className="form-input"
                    style={{ backgroundColor: '#f5f5f5' }}
                />
            </div>
            
            <div className="form-group">
                <label htmlFor="firstName">First Name:</label>
                <input
                    type="text"
                    id="firstName"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    className="form-input"
                    placeholder="Enter your first name"
                />
            </div>
            
            <div className="form-group">
                <label htmlFor="lastName">Last Name:</label>
                <input
                    type="text"
                    id="lastName"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    className="form-input"
                    placeholder="Enter your last name"
                />
            </div>
            
            <div className="form-group">
                <label htmlFor="password">Password:</label>
                <input
                    type="password"
                    id="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="form-input"
                    placeholder="Create a password"
                />
            </div>
            
            <div className="form-group">
                <label htmlFor="confirmPassword">Confirm Password:</label>
                <input
                    type="password"
                    id="confirmPassword"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="form-input"
                    placeholder="Confirm your password"
                />
            </div>
            
            <div className="form-group">
                <label htmlFor="otp">Email OTP:</label>
                <input
                    type="text"
                    id="otp"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    className="form-input"
                    placeholder="Enter OTP sent to your email"
                />
            </div>
            
            <button type="submit" className="login-button">
                Register
            </button>
        </form>
    );

    return(
        <div className="login-container">
            <div className="login-box">
                <div className="logo-container">
                    <h1 className="company-logo">proofpoint</h1>
                </div>
                
                <h2 className="login-title">
                    {currentStep === 'username' && 'Welcome to Proofpoint Internal CTS'}
                    {currentStep === 'password' && 'Enter Your Password'}
                    {currentStep === 'register' && 'Complete Your Registration'}
                </h2>
                
                {/* Back button for password and registration steps */}
                {(currentStep === 'password' || currentStep === 'register') && (
                    <div className="back-button-container">
                        <button 
                            type="button" 
                            className="back-button" 
                            onClick={resetToUsername}
                        >
                            ← Back
                        </button>
                    </div>
                )}
                
                {/* Render appropriate step */}
                {currentStep === 'username' && renderUsernameStep()}
                {currentStep === 'password' && renderPasswordStep()}
                {currentStep === 'register' && renderRegistrationStep()}
                
                {error && <div className="error-message">{error}</div>}
                
                <div className="login-footer">
                    <p className="footer-text">
                        {currentStep === 'username' && 'Enter your email to continue.'}
                        {currentStep === 'password' && 'Use your Proofpoint Corporate LDAP credentials to log in.'}
                        {currentStep === 'register' && 'Complete your registration to access the system.'}
                    </p>
                </div>
            </div>
            
            <div className="copyright">
                <p>2018-2025 Proofpoint, Inc. All rights reserved</p>
            </div>
        </div>
    );
}

export default Login;