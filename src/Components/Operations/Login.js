import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { setAccessToken, getRefreshToken } from '../../utils/auth';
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

    // OTP verification states
    const [otpSent, setOtpSent] = useState(false);
    const [otpVerified, setOtpVerified] = useState(false);
    const [otpInput, setOtpInput] = useState('');
    const [otpCountdown, setOtpCountdown] = useState(0);
    const [otpSending, setOtpSending] = useState(false);
    const [otpValidating, setOtpValidating] = useState(false);

    // Countdown timer effect
    useEffect(() => {
        let timer;
        if (otpCountdown > 0) {
            timer = setTimeout(() => {
                setOtpCountdown(otpCountdown - 1);
            }, 1000);
        }
        return () => clearTimeout(timer);
    }, [otpCountdown]);

    // Send OTP function
    const sendOtp = async () => {
        if (!username) {
            setError('Please enter your email address first');
            return;
        }

        setOtpSending(true);
        setError('');

        try {
            const response = await fetch('http://localhost:8080/api/otp/send', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    email: username
                })
            });

            if (!response.ok) {
                throw new Error('Failed to send OTP. Please try again.');
            }

            const data = await response.json();
            setOtpSent(true);
            setOtpCountdown(60); // 1 minute countdown
            setError('');
        } catch (err) {
            setError(err.message);
        } finally {
            setOtpSending(false);
        }
    };

    // Validate OTP function
    const validateOtp = async () => {
        if (!otpInput || otpInput.length === 0) {
            setError('Please enter the OTP code');
            return;
        }

        setOtpValidating(true);
        setError('');

        try {
            const response = await fetch('http://localhost:8080/api/otp/verify', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    email: username,
                    otpCode: otpInput
                })
            });

            if (!response.ok) {
                throw new Error('Invalid OTP. Please try again.');
            }

            const data = await response.json();
            setOtpVerified(true);
            setError('');
        } catch (err) {
            setError(err.message);
        } finally {
            setOtpValidating(false);
        }
    };

    // Reset OTP states when email changes
    const handleEmailChange = (e) => {
        setUsername(e.target.value);
        setOtpSent(false);
        setOtpVerified(false);
        setOtpInput('');
        setOtpCountdown(0);
        setError('');
    };


    // Real API call to check if user exists
    const checkUserExists = async (email) => {
        setLoading(true);
        setError('');
        
        try {
            const response = await fetch(`http://localhost:8080/api/email/check?email=${encodeURIComponent(email)}`);
            
            if (!response.ok) {
                throw new Error('Failed to validate user. Please try again.');
            }
            
            const data = await response.json();
            
            // Handle different response formats
            if (data.message === "do not exist") {
                // User doesn't exist
                return {
                    exists: false,
                    registered: false,
                    userData: null
                };
            } else if (data.registered === true) {
                // User is registered
                return {
                    exists: true,
                    registered: true,
                    userData: data
                };
            } else if (data.registered === false) {
                // User exists but not registered
                return {
                    exists: true,
                    registered: false,
                    userData: data
                };
            } else {
                // Default case - assume user doesn't exist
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
    const handlePasswordSubmit = async (e) => {
        e.preventDefault();
        
        if (!password.trim()) {
            setError('Password is required');
            return;
        }

        setLoading(true);
        setError('');

        try {
            // Use proper login API
            const response = await fetch('http://localhost:8080/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    email: username,
                    password: password
                })
            });

            if (!response.ok) {
                throw new Error('Invalid email or password');
            }

            const data = await response.json();
            
            // Store JWT tokens securely
            setAccessToken(data.token);
            
            // Store refresh token as secure cookie
            if (data.refreshToken) {
                const isSecure = window.location.protocol === 'https:';
                document.cookie = `refreshToken=${data.refreshToken}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=604800`; // 7 days
            }
            
            // Fetch user details using the authenticated token
            try {
                
                const userResponse = await fetch(`http://localhost:8080/api/userPrivelege/user/userid?email=${encodeURIComponent(username)}`, {
                    headers: {
                        'Authorization': `Bearer ${data.token}`,
                        'Content-Type': 'application/json'
                    }
                });
                
                if (userResponse.ok) {
                    const userData = await userResponse.json();
                    
                    // Store user details in localStorage (non-sensitive data only)
                    localStorage.setItem('userEmail', userData.email);
                    localStorage.setItem('userRole', userData.accessType || 'Standard User');
                    localStorage.setItem('userName', `${userData.firstName || ''} ${userData.lastName || ''}`.trim() || 'User');
                    localStorage.setItem('firstName', userData.firstName || '');
                    localStorage.setItem('lastName', userData.lastName || '');
                    localStorage.setItem('customerDashboardAccess', userData.customerDashboardAccess || 'N');
                } else {
                    console.error('Failed to fetch user details:', userResponse.status);
                    const errorText = await userResponse.text();
                    console.error('Error response:', errorText);
                    
                    // Fallback if user details fetch fails
                    localStorage.setItem('userEmail', data.email || username);
                    localStorage.setItem('userRole', userData?.accessType || 'Standard User');
                    localStorage.setItem('userName', 'User');
                }
            } catch (error) {
                // Fallback if user details fetch fails
                console.error('Failed to fetch user details:', error);
                localStorage.setItem('userEmail', data.email || username);
                localStorage.setItem('userRole', userData?.accessType || 'Standard User');
                localStorage.setItem('userName', 'User');
            }
            
            navigate('/home');
        } catch (err) {
            setError('Invalid email or password');
        } finally {
            setLoading(false);
        }
    };

    // Handle registration submission
    const handleRegisterSubmit = async (e) => {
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

        setLoading(true);
        setError('');

        try {
            // Use the registration complete endpoint for existing users
            const response = await fetch('http://localhost:8080/api/registration/complete', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    email: username,
                    firstName,
                    lastName,
                    password
                })
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                const errorMessage = errorData.message || errorData.error || 'Registration failed. Please try again.';
                throw new Error(errorMessage);
            }

            // Registration successful - navigate to login
            alert('Registration successful! Please login with your credentials.');
            setCurrentStep('username');
            setUsername('');
            setFirstName('');
            setLastName('');
            setPassword('');
            setConfirmPassword('');
            setOtp('');
            setError('');
        } catch (err) {
            setError(err.message || 'Registration failed. Please try again.');
        } finally {
            setLoading(false);
        }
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
        setFirstName('');
        setLastName('');
        setConfirmPassword('');
        setOtp('');
        setError('');
        // Reset OTP states
        setOtpSent(false);
        setOtpVerified(false);
        setOtpInput('');
        setOtpCountdown(0);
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
                    onChange={handleEmailChange}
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
            
            {/* OTP Verification Section */}
            <div className="form-group">
                <label htmlFor="otp">Email Verification (OTP):</label>
                <div className="otp-container">
                    <input
                        type="text"
                        id="otp"
                        value={otpInput}
                        onChange={(e) => setOtpInput(e.target.value.toUpperCase().slice(0, 6))}
                        className="form-input otp-input"
                        placeholder="Enter 6-character OTP"
                        maxLength={6}
                        disabled={otpVerified}
                    />
                    <button
                        type="button"
                        onClick={sendOtp}
                        disabled={otpSending || otpCountdown > 0 || !username || otpVerified}
                        className="otp-button send-otp-btn"
                    >
                        {otpSending ? 'Sending...' : otpCountdown > 0 ? `Resend (${otpCountdown}s)` : 'Send OTP'}
                    </button>
                    <button
                        type="button"
                        onClick={validateOtp}
                        disabled={otpValidating || !otpInput || otpInput.length < 1 || otpVerified}
                        className="otp-button validate-otp-btn"
                    >
                        {otpValidating ? 'Validating...' : otpVerified ? '✓ Verified' : 'Validate'}
                    </button>
                </div>
                {otpVerified && (
                    <div className="otp-success-message">
                        ✓ Email verified successfully
                    </div>
                )}
            </div>
            
            <button 
                type="submit" 
                className="login-button"
                disabled={!otpVerified || loading}
            >
                {loading ? 'Registering...' : 'Register'}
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