
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import API_URL from '../api';
function Register() {
    const navigate = useNavigate();

    const [form, setForm] = useState({
        name: '',
        email: '',
        password: ''
    });

    const [profileImage, setProfileImage] = useState(null);
    const [preview, setPreview] = useState('');
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    const handleImageChange = (e) => {
        const file = e.target.files[0];

        if (file) {
            setProfileImage(file);
            setPreview(URL.createObjectURL(file));
        }
    };

    const handleRegister = async (e) => {
        e.preventDefault();
        setMessage('');
        setLoading(true);

        try {
            const formData = new FormData();

            formData.append('name', form.name);
            formData.append('email', form.email);
            formData.append('password', form.password);

            if (profileImage) {
                formData.append('profileImage', profileImage);
            }

            const response = await fetch(
                '${API_URL}/register',
                {
                    method: 'POST',
                    body: formData
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Registration failed');
            }

            setMessage('Registration successful!');
            navigate('/login');

        } catch (error) {
            setMessage(error.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="register-container">
            <form onSubmit={handleRegister} className="register-form">

                <h2>Create Account</h2>
                <p>Register to access EmployX</p>

                <label>Full Name</label>
                <input
                    type="text"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    required
                />

                <label>Email</label>
                <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    required
                />

                <label>Password</label>
                <input
                    type="password"
                    name="password"
                    value={form.password}
                    onChange={handleChange}
                    minLength="6"
                    required
                />

                <label>Profile Picture</label>
                <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={handleImageChange}
                    required
                />

                {preview && (
                    <img
                        src={preview}
                        alt="Profile preview"
                        className="profile-preview"
                    />
                )}

                {message && <p>{message}</p>}

                <button type="submit" disabled={loading}>
                    {loading ? 'Registering...' : 'Register'}
                </button>

                <p>
                    Already have an account? <Link to="/login">Login</Link>
                </p>

            </form>
        </div>
    );
}

export default Register;
