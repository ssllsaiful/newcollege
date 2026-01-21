import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import api from '../services/api';
import { useNavigate } from 'react-router-dom';

export default function Admission() {
    const { register, handleSubmit, watch, formState: { errors } } = useForm();
    const [sessions, setSessions] = useState([]);
    const [groups, setGroups] = useState([]);
    const [allSubjects, setAllSubjects] = useState([]);
    const [availableSubjects, setAvailableSubjects] = useState([]);
    const [selectedSubjects, setSelectedSubjects] = useState([]);
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);

    const selectedGroup = watch("group");

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [sessionRes, groupRes, subjectRes] = await Promise.all([
                    api.get('academics/sessions/'),
                    api.get('academics/groups/'),
                    api.get('academics/subjects/')
                ]);
                setSessions(sessionRes.data.results || sessionRes.data);
                setGroups(groupRes.data.results || groupRes.data);
                setAllSubjects(subjectRes.data.results || subjectRes.data);
            } catch (error) {
                console.error("Error fetching data", error);
            }
        };
        fetchData();
    }, []);

    // Filter subjects when Group changes
    useEffect(() => {
        if (!selectedGroup) {
            setAvailableSubjects([]);
            return;
        }

        // 1. Compulsory Subjects (No Group assigned)
        const compulsory = allSubjects.filter(s => s.is_compulsory);

        // 2. Group Subjects
        const groupSubs = allSubjects.filter(s => s.group == selectedGroup); // stored as ID usually

        setAvailableSubjects([...compulsory, ...groupSubs]);

        // Auto-select compulsory
        const compulsoryIds = compulsory.map(s => s.id);
        setSelectedSubjects(prev => [...new Set([...prev, ...compulsoryIds])]);

    }, [selectedGroup, allSubjects]);

    const handleSubjectToggle = (id) => {
        setSelectedSubjects(prev =>
            prev.includes(id) ? prev.filter(sid => sid !== id) : [...prev, id]
        );
    };

    const onSubmit = async (data) => {
        setLoading(true);
        try {
            // 1. Create Student
            const studentRes = await api.post('students/students/', {
                roll_number: data.roll_number,
                name: data.name,
                date_of_birth: data.date_of_birth,
                parents_phone: data.parents_phone,
                address: data.address
            });

            const studentId = studentRes.data.id;

            // 2. Create Enrollment
            await api.post('students/enrollments/', {
                student_id: data.roll_number, // PK is roll_number
                session: data.session,
                group: data.group,
                year: 'First Year', // Default
                subjects: selectedSubjects
            });

            alert('Student Admitted Successfully!');
            navigate('/dashboard');
        } catch (error) {
            console.error(error);
            alert('Admission Failed. Check console for details.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="p-8 max-w-4xl mx-auto">
            <h2 className="text-2xl font-bold mb-6">New Student Admission</h2>
            <form onSubmit={handleSubmit(onSubmit)} className="bg-white p-6 rounded shadow grid grid-cols-1 md:grid-cols-2 gap-6">

                {/* Personal Info */}
                <div className="col-span-1 md:col-span-2">
                    <h3 className="text-lg font-semibold border-b pb-2 mb-4">Personal Information</h3>
                </div>

                <div>
                    <label className="block mb-1 font-medium">Full Name</label>
                    <input {...register("name", { required: true })} className="w-full border p-2 rounded" />
                    {errors.name && <span className="text-red-500 text-sm">Required</span>}
                </div>

                <div>
                    <label className="block mb-1 font-medium">Date of Birth</label>
                    <input type="date" {...register("date_of_birth", { required: true })} className="w-full border p-2 rounded" />
                </div>

                <div>
                    <label className="block mb-1 font-medium">Parents Phone</label>
                    <input {...register("parents_phone", { required: true })} className="w-full border p-2 rounded" />
                </div>

                <div className="col-span-1 md:col-span-2">
                    <label className="block mb-1 font-medium">Address</label>
                    <textarea {...register("address")} className="w-full border p-2 rounded" rows="3"></textarea>
                </div>

                {/* Academic Info */}
                <div className="col-span-1 md:col-span-2 mt-4">
                    <h3 className="text-lg font-semibold border-b pb-2 mb-4">Academic Information</h3>
                </div>

                <div>
                    <label className="block mb-1 font-medium">Roll Number</label>
                    <input {...register("roll_number", { required: true })} className="w-full border p-2 rounded" placeholder="e.g. 24001" />
                </div>

                <div>
                    <label className="block mb-1 font-medium">Session</label>
                    <select {...register("session", { required: true })} className="w-full border p-2 rounded">
                        <option value="">Select Session</option>
                        {sessions.map(s => (
                            <option key={s.id} value={s.id}>{s.name}</option>
                        ))}
                    </select>
                </div>

                <div>
                    <label className="block mb-1 font-medium">Group</label>
                    <select {...register("group", { required: true })} className="w-full border p-2 rounded">
                        <option value="">Select Group</option>
                        {groups.map(g => (
                            <option key={g.id} value={g.id}>{g.name}</option>
                        ))}
                    </select>
                </div>

                {/* Subject Selection */}
                {availableSubjects.length > 0 && (
                    <div className="col-span-1 md:col-span-2 mt-4">
                        <label className="block mb-2 font-medium">Select Subjects</label>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-2 bg-gray-50 p-4 rounded border">
                            {availableSubjects.map(sub => (
                                <label key={sub.id} className="flex items-center space-x-2">
                                    <input
                                        type="checkbox"
                                        value={sub.id}
                                        checked={selectedSubjects.includes(sub.id)}
                                        onChange={() => handleSubjectToggle(sub.id)}
                                        disabled={sub.is_compulsory} // Compulsory can't be unchecked
                                        className="rounded text-blue-600 focus:ring-blue-500"
                                    />
                                    <span className={sub.is_compulsory ? 'font-bold text-gray-700' : 'text-gray-600'}>
                                        {sub.name} {sub.is_compulsory && '(Compulsory)'}
                                    </span>
                                </label>
                            ))}
                        </div>
                    </div>
                )}

                <div className="col-span-1 md:col-span-2 mt-6">
                    <button type="submit" disabled={loading} className="w-full bg-green-600 text-white p-3 rounded hover:bg-green-700 font-bold">
                        {loading ? 'Processing...' : 'Complete Admission'}
                    </button>
                </div>
            </form>
        </div>
    );
}
