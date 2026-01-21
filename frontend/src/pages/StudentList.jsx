import { useState, useEffect } from 'react';
import api from '../services/api';

export default function StudentList() {
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('');

    useEffect(() => {
        const fetchStudents = async () => {
            try {
                // Fetch enrollments to get student details + session info
                // Or fetch students directly. Enrollment is better as it has Session/Group info.
                // Using Enrollment List
                const res = await api.get('students/enrollments/');
                setStudents(res.data.results || res.data);
            } catch (error) {
                console.error("Failed to fetch students", error);
            } finally {
                setLoading(false);
            }
        };
        fetchStudents();
    }, []);

    const filteredStudents = students.filter(item =>
        item.student.name.toLowerCase().includes(filter.toLowerCase()) ||
        item.student.roll_number.toLowerCase().includes(filter.toLowerCase())
    );

    return (
        <div className="p-8">
            <h2 className="text-2xl font-bold mb-6">Student List</h2>

            <div className="mb-4">
                <input
                    type="text"
                    placeholder="Search by Name or Admission No..."
                    value={filter}
                    onChange={(e) => setFilter(e.target.value)}
                    className="w-full md:w-1/3 border p-2 rounded"
                />
            </div>

            {loading ? <p>Loading...</p> : (
                <div className="bg-white rounded shadow overflow-x-auto">
                    <table className="min-w-full">
                        <thead className="bg-gray-100">
                            <tr>
                                <th className="p-3 text-left">Roll No</th>
                                <th className="p-3 text-left">Name</th>
                                <th className="p-3 text-left">DOB</th>
                                <th className="p-3 text-left">Address</th>
                                <th className="p-3 text-left">Phone</th>
                                <th className="p-3 text-left">Session</th>
                                <th className="p-3 text-left">Group</th>
                                <th className="p-3 text-left">Year</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredStudents.length > 0 ? filteredStudents.map(item => (
                                <tr key={item.id} className="border-t hover:bg-gray-50">
                                    <td className="p-3 font-medium">{item.student.roll_number}</td>
                                    <td className="p-3">{item.student.name}</td>
                                    <td className="p-3">{item.student.date_of_birth}</td>
                                    <td className="p-3 truncate max-w-xs" title={item.student.address}>{item.student.address}</td>
                                    <td className="p-3">{item.student.parents_phone}</td>
                                    <td className="p-3">{item.session.name}</td>
                                    <td className="p-3">{item.group.name}</td>
                                    <td className="p-3">{item.year}</td>
                                </tr>
                            )) : (
                                <tr>
                                    <td colSpan="6" className="p-6 text-center text-gray-500">No students found</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}
