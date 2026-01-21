import { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import api from '../services/api';

const Dashboard = () => {
    const { user, logout } = useContext(AuthContext);
    const [stats, setStats] = useState({
        total_students: '--',
        total_sessions: '--',
        total_exams: '--'
    });

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const res = await api.get('core/dashboard/stats/');
                setStats(res.data);
            } catch (error) {
                console.error("Failed to fetch dashboard stats", error);
            }
        };
        fetchStats();
    }, []);

    return (
        <div className="min-h-screen bg-gray-50">
            <nav className="bg-white shadow p-4 flex justify-between items-center">
                <Link to="/dashboard" className="text-xl font-bold text-blue-600">College MS</Link>
                <div className="flex items-center gap-4">
                    <Link to="/dashboard" className="text-gray-600 hover:text-blue-600">Dashboard</Link>
                    <Link to="/admission" className="text-gray-600 hover:text-blue-600">Admission</Link>
                    <Link to="/students" className="text-gray-600 hover:text-blue-600">Students</Link>
                    <Link to="/mark-entry" className="text-gray-600 hover:text-blue-600">Mark Entry</Link>
                    <Link to="/marksheet" className="text-gray-600 hover:text-blue-600">Marksheet</Link>
                    <span>Welcome, {user?.username}</span>
                    <button onClick={logout} className="text-red-600 hover:text-red-800">Logout</button>
                </div>
            </nav>
            <main className="p-8">
                <h2 className="text-2xl font-bold mb-4">Dashboard</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="bg-white p-6 rounded shadow border-l-4 border-blue-500">
                        <h3 className="font-bold text-gray-500 uppercase text-sm">Students</h3>
                        <p className="text-3xl font-bold mt-2">{stats.total_students}</p>
                    </div>
                    <div className="bg-white p-6 rounded shadow border-l-4 border-green-500">
                        <h3 className="font-bold text-gray-500 uppercase text-sm">Sessions</h3>
                        <p className="text-3xl font-bold mt-2">{stats.total_sessions}</p>
                    </div>
                    <div className="bg-white p-6 rounded shadow border-l-4 border-purple-500">
                        <h3 className="font-bold text-gray-500 uppercase text-sm">Exams</h3>
                        <p className="text-3xl font-bold mt-2">{stats.total_exams}</p>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default Dashboard;
