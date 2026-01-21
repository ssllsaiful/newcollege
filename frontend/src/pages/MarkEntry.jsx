import { useState, useEffect } from 'react';
import api from '../services/api';

const MarkModal = ({ isOpen, onClose, studentName, subjectName, marks, onSave }) => {
    const [formData, setFormData] = useState({ cq: 0, mcq: 0, practical: 0, is_absent: false });

    useEffect(() => {
        if (marks) {
            setFormData({
                cq: marks.cq || 0,
                mcq: marks.mcq || 0,
                practical: marks.practical || 0,
                is_absent: marks.is_absent || false
            });
        } else {
            setFormData({ cq: 0, mcq: 0, practical: 0, is_absent: false });
        }
    }, [marks]);

    if (!isOpen) return null;

    const handleSubmit = async (e) => {
        e.preventDefault();
        onSave(formData);
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white p-6 rounded shadow-lg w-96">
                <h3 className="text-xl font-bold mb-2">{studentName}</h3>
                <p className="text-gray-600 mb-4">{subjectName}</p>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <label className="flex items-center space-x-2">
                        <input
                            type="checkbox"
                            checked={formData.is_absent}
                            onChange={e => setFormData({ ...formData, is_absent: e.target.checked })}
                            className="w-5 h-5 text-red-600"
                        />
                        <span className="font-bold text-red-600">Mark as Absent</span>
                    </label>

                    {!formData.is_absent && (
                        <>
                            <div>
                                <label className="block text-sm font-medium">CQ (Creative)</label>
                                <input
                                    type="number" step="0.01"
                                    value={formData.cq}
                                    onChange={e => setFormData({ ...formData, cq: parseFloat(e.target.value) })}
                                    className="w-full border p-2 rounded"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium">MCQ</label>
                                <input
                                    type="number" step="0.01"
                                    value={formData.mcq}
                                    onChange={e => setFormData({ ...formData, mcq: parseFloat(e.target.value) })}
                                    className="w-full border p-2 rounded"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium">Practical/Lab</label>
                                <input
                                    type="number" step="0.01"
                                    value={formData.practical}
                                    onChange={e => setFormData({ ...formData, practical: parseFloat(e.target.value) })}
                                    className="w-full border p-2 rounded"
                                />
                            </div>
                        </>
                    )}

                    <div className="flex justify-end space-x-2 pt-4">
                        <button type="button" onClick={onClose} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded">Cancel</button>
                        <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">Save Marks</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default function MarkEntry() {
    const [sessions, setSessions] = useState([]);
    const [groups, setGroups] = useState([]);
    const [exams, setExams] = useState([]);

    const [selectedSession, setSelectedSession] = useState('');
    const [selectedGroup, setSelectedGroup] = useState('');
    const [selectedExam, setSelectedExam] = useState('');
    const [selectedYear, setSelectedYear] = useState('First Year');

    const [students, setStudents] = useState([]);
    const [subjects, setSubjects] = useState([]);
    const [existingMarks, setExistingMarks] = useState({}); // { enrollmentId_subjectId: markObj }

    // Modal State
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [activeCell, setActiveCell] = useState(null); // { enrollmentId, subjectId, enrollment, subject }

    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const fetchOptions = async () => {
            const [sessRes, grpRes, examRes] = await Promise.all([
                api.get('academics/sessions/'),
                api.get('academics/groups/'),
                api.get('results/exams/')
            ]);
            setSessions(sessRes.data.results || sessRes.data);
            setGroups(grpRes.data.results || grpRes.data);
            setExams(examRes.data.results || examRes.data);
        };
        fetchOptions();
    }, []);

    const loadData = async () => {
        if (!selectedSession || !selectedGroup || !selectedExam) return;
        setLoading(true);
        try {
            // 1. Fetch Students
            const enrollRes = await api.get('students/enrollments/', {
                params: {
                    session: sessions.find(s => s.id == selectedSession)?.name,
                    group: groups.find(g => g.id == selectedGroup)?.name,
                    year: selectedYear
                }
            });
            setStudents(enrollRes.data.results || enrollRes.data);

            // 2. Fetch Subjects
            const subRes = await api.get('academics/subjects/');
            const allSubjects = subRes.data.results || subRes.data;
            // Show all subjects for group + compulsory
            const relevant = allSubjects.filter(s => s.is_compulsory || s.group == selectedGroup);
            setSubjects(relevant);

            // 3. Fetch Existing Marks
            const marksRes = await api.get('results/marks/', {
                params: {
                    exam: selectedExam
                }
            });

            // Map marks to specific dictionary
            const updates = {};
            (marksRes.data.results || marksRes.data).forEach(m => {
                updates[`${m.enrollment}_${m.subject}`] = m;
            });
            setExistingMarks(updates);

        } catch (e) { console.error(e); }
        finally { setLoading(false); }
    };

    const handleCellClick = (student, subject) => {
        // Prepare data for modal
        setActiveCell({
            enrollmentId: student.id,
            subjectId: subject.id,
            studentName: student.student.name,
            subjectName: subject.name
        });
        setIsModalOpen(true);
    };

    const saveMarks = async (formData) => {
        if (!activeCell) return;
        try {
            const payload = {
                enrollment: activeCell.enrollmentId,
                subject: activeCell.subjectId,
                exam: selectedExam,
                ...formData
            };

            // Post/Put
            await api.post('results/marks/', payload);

            // Update local state
            setExistingMarks(prev => ({
                ...prev,
                [`${activeCell.enrollmentId}_${activeCell.subjectId}`]: { ...payload, marks_obtained: formData.is_absent ? 0 : (formData.cq + formData.mcq + formData.practical) }
            }));

            setIsModalOpen(false);
            setActiveCell(null);
        } catch (e) {
            console.error(e);
            alert("Failed to save");
        }
    };

    return (
        <div className="p-8">
            <h2 className="text-2xl font-bold mb-6">Mark Entry (Detailed)</h2>

            {/* Controls */}
            <div className="bg-white p-4 rounded shadow mb-6 grid grid-cols-1 md:grid-cols-5 gap-4 items-end">
                {/* Same selectors as before... shortened for brevity */}
                <div>
                    <label className="block text-sm font-bold mb-1">Session</label>
                    <select value={selectedSession} onChange={e => setSelectedSession(e.target.value)} className="w-full border p-2 rounded">
                        <option value="">Select</option>
                        {sessions.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                    </select>
                </div>
                <div>
                    <label className="block text-sm font-bold mb-1">Year</label>
                    <select value={selectedYear} onChange={e => setSelectedYear(e.target.value)} className="w-full border p-2 rounded">
                        <option value="First Year">First Year</option>
                        <option value="Second Year">Second Year</option>
                    </select>
                </div>
                <div>
                    <label className="block text-sm font-bold mb-1">Group</label>
                    <select value={selectedGroup} onChange={e => setSelectedGroup(e.target.value)} className="w-full border p-2 rounded">
                        <option value="">Select</option>
                        {groups.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
                    </select>
                </div>
                <div>
                    <label className="block text-sm font-bold mb-1">Exam</label>
                    <select value={selectedExam} onChange={e => setSelectedExam(e.target.value)} className="w-full border p-2 rounded">
                        <option value="">Select</option>
                        {exams.map(e => <option key={e.id} value={e.id}>{e.name} ({e.session_details?.name})</option>)}
                    </select>
                </div>
                <button onClick={loadData} disabled={loading} className="bg-blue-600 text-white p-2 rounded font-bold h-10">
                    Load Data
                </button>
            </div>

            {/* Table */}
            {students.length > 0 && (
                <div className="bg-white rounded shadow overflow-x-auto">
                    <table className="min-w-full">
                        <thead className="bg-gray-100">
                            <tr>
                                <th className="p-3 text-left w-16 sticky left-0 bg-gray-100">Roll</th>
                                <th className="p-3 text-left w-48 sticky left-16 bg-gray-100">Name</th>
                                {subjects.map(sub => (
                                    <th key={sub.id} className="p-3 text-center w-24 border-l">
                                        <div className="text-sm font-bold">{sub.code}</div>
                                        <div className="text-xs text-gray-500 truncate w-20 mx-auto" title={sub.name}>{sub.name}</div>
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {students.map(std => (
                                <tr key={std.id} className="border-t hover:bg-gray-50">
                                    <td className="p-3 font-medium sticky left-0 bg-white">{std.roll_number}</td>
                                    <td className="p-3 sticky left-16 bg-white shadow-r">
                                        <div className="font-bold">{std.student.name}</div>
                                        <div className="text-xs text-gray-500">{std.student.admission_number}</div>
                                    </td>
                                    {subjects.map(sub => {
                                        // Check if student has this subject
                                        const hasSubject = std.subjects && std.subjects.includes(sub.id);
                                        // If subjects is undefined (old data), assume True or False? 
                                        // Better to rely on 'subjects' array presence.

                                        const markObj = existingMarks[`${std.id}_${sub.id}`];
                                        const displayScore = markObj ? (markObj.is_absent ? 'Abs' : markObj.marks_obtained) : '-';

                                        if (!hasSubject) {
                                            return <td key={sub.id} className="p-3 border-l bg-gray-50 text-center text-gray-300">N/A</td>;
                                        }

                                        return (
                                            <td key={sub.id} className="p-1 border-l text-center">
                                                <button
                                                    onClick={() => handleCellClick(std, sub)}
                                                    className={`w-full py-2 rounded text-sm font-bold ${markObj ? 'bg-blue-50 text-blue-700' : 'bg-white hover:bg-gray-100 text-gray-400'}`}
                                                >
                                                    {displayScore}
                                                </button>
                                            </td>
                                        );
                                    })}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            <MarkModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                studentName={activeCell?.studentName}
                subjectName={activeCell?.subjectName}
                marks={existingMarks[`${activeCell?.enrollmentId}_${activeCell?.subjectId}`]}
                onSave={saveMarks}
            />

        </div>
    );
}
