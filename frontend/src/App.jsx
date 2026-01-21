import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, AuthContext } from './context/AuthContext';
import { useContext } from 'react';
import Login from './pages/Login';
import Admission from './pages/Admission';
import MarkEntry from './pages/MarkEntry';
import Marksheet from './pages/Marksheet';
import StudentList from './pages/StudentList';
import Dashboard from './pages/Dashboard';
import { Link } from 'react-router-dom';

const PrivateRoute = ({ children }) => {
  const { user } = useContext(AuthContext);
  return user ? children : <Navigate to="/login" />;
};



function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
          <Route path="/admission" element={<PrivateRoute><Admission /></PrivateRoute>} />
          <Route path="/students" element={<PrivateRoute><StudentList /></PrivateRoute>} />
          <Route path="/mark-entry" element={<PrivateRoute><MarkEntry /></PrivateRoute>} />
          <Route path="/marksheet" element={<PrivateRoute><Marksheet /></PrivateRoute>} />
          <Route path="/" element={<Navigate to="/dashboard" />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
