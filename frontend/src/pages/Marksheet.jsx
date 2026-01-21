import { useState, useEffect, useRef } from 'react';
import api from '../services/api';
import { useReactToPrint } from 'react-to-print';

export default function Marksheet() {
    const [exams, setExams] = useState([]);
    const [selectedExam, setSelectedExam] = useState('');
    const [studentId, setStudentId] = useState(''); // Using ID for simplicity, typically Admission Number
    const [admissionNo, setAdmissionNo] = useState('');
    const [marksheetData, setMarksheetData] = useState(null);
    const [error, setError] = useState('');

    const componentRef = useRef();

    useEffect(() => {
        api.get('results/exams/').then(res => {
            setExams(res.data.results || res.data);
        });
    }, []);

    const fetchMarksheet = async () => {
        if (!selectedExam || !admissionNo) {
            setError("Please select Exam and enter Admission Number");
            return;
        }
        setError('');
        setMarksheetData(null);

        try {
            // First find student ID by Admission Number
            const studentRes = await api.get('students/students/', { params: { search: admissionNo } });
            const students = studentRes.data.results || studentRes.data;

            if (students.length === 0) {
                setError("Student not found");
                return;
            }
            const foundStudentId = students[0].id;

            // Fetch Marksheet
            const res = await api.get('results/marksheet/', {
                params: {
                    student_id: foundStudentId,
                    exam_id: selectedExam
                }
            });
            setMarksheetData(res.data);
        } catch (e) {
            console.error(e);
            setError(e.response?.data?.error || "Failed to generate marksheet");
        }
    };

    // Updated usage for react-to-print v3+ (check docs usually) - hooks are standard
    // const handlePrint = useReactToPrint({
    //     content: () => componentRef.current,
    // });

    // Creating a wrapper for print since useReactToPrint returns a handle function
    const handlePrint = useReactToPrint({
        contentRef: componentRef,
        documentTitle: `Marksheet-${admissionNo || 'Student'}`,
    });


    return (
        <div className="p-8">
            <h2 className="text-2xl font-bold mb-6 no-print">Generate Marksheet</h2>

            <div className="bg-white p-4 rounded shadow mb-6 flex gap-4 items-end no-print">
                <div className="flex-1">
                    <label className="block text-sm font-bold mb-1">Exam</label>
                    <select value={selectedExam} onChange={e => setSelectedExam(e.target.value)} className="w-full border p-2 rounded">
                        <option value="">Select Exam</option>
                        {exams.map(e => <option key={e.id} value={e.id}>{e.name} ({e.session_details?.name || e.session})</option>)}
                    </select>
                </div>
                <div className="flex-1">
                    <label className="block text-sm font-bold mb-1">Admission No</label>
                    <input
                        value={admissionNo}
                        onChange={e => setAdmissionNo(e.target.value)}
                        placeholder="e.g. 2024SCI001"
                        className="w-full border p-2 rounded"
                    />
                </div>
                <button onClick={fetchMarksheet} className="bg-blue-600 text-white px-4 py-2 rounded font-bold h-10">
                    Generate
                </button>
            </div>

            {error && <div className="bg-red-100 text-red-700 p-3 rounded mb-4 no-print">{error}</div>}

            {marksheetData && (
                <div className="bg-white p-8 rounded shadow">
                    <div className="mb-4 flex justify-end no-print">
                        <button onClick={handlePrint} className="bg-gray-800 text-white px-4 py-2 rounded flex items-center gap-2">
                            Print / Save PDF
                        </button>
                    </div>

                    {/* Marksheet Design */}
                    <div ref={componentRef} className="p-8 border-2 border-gray-800 max-w-3xl mx-auto bg-white min-h-[800px]">
                        <div className="text-center mb-8 border-b-2 border-gray-800 pb-4">
                            <h1 className="text-3xl font-bold uppercase tracking-wider">ABC College</h1>
                            <p className="text-gray-600">Dhaka, Bangladesh</p>
                            <h2 className="text-xl font-bold mt-4 uppercase bg-gray-100 inline-block px-4 py-1 rounded">
                                Academic Transcript
                            </h2>
                        </div>

                        <div className="grid grid-cols-2 gap-4 mb-6 text-sm">
                            <div><strong>Name:</strong> {marksheetData.student.name}</div>
                            <div><strong>Roll No:</strong> {marksheetData.student.roll}</div>
                            <div><strong>Session:</strong> {marksheetData.student.session}</div>
                            <div><strong>Group:</strong> {marksheetData.student.group}</div>
                            <div><strong>Year:</strong> {marksheetData.student.year}</div>
                            <div><strong>Exam:</strong> {marksheetData.exam}</div>
                        </div>

                        <table className="w-full border-collapse border border-gray-800 mb-6 text-sm">
                            <thead>
                                <tr className="bg-gray-100">
                                    <th className="border border-gray-800 p-2 text-left">Code</th>
                                    <th className="border border-gray-800 p-2 text-left">Subject</th>
                                    <th className="border border-gray-800 p-2 text-center">Full Marks</th>
                                    <th className="border border-gray-800 p-2 text-center">Obtained</th>
                                    <th className="border border-gray-800 p-2 text-center">Grade</th>
                                    <th className="border border-gray-800 p-2 text-center">GPA</th>
                                </tr>
                            </thead>
                            <tbody>
                                {marksheetData.results.map((res, i) => (
                                    <tr key={i}>
                                        <td className="border border-gray-800 p-2">{res.code}</td>
                                        <td className="border border-gray-800 p-2">{res.subject}</td>
                                        <td className="border border-gray-800 p-2 text-center">{res.full}</td>
                                        <td className="border border-gray-800 p-2 text-center">{res.obtained}</td>
                                        <td className="border border-gray-800 p-2 text-center">{res.grade}</td>
                                        <td className="border border-gray-800 p-2 text-center">{res.point}</td>
                                    </tr>
                                ))}
                            </tbody>
                            <tfoot className="font-bold bg-gray-50">
                                <tr>
                                    <td colSpan="3" className="border border-gray-800 p-2 text-right">TOTAL</td>
                                    <td className="border border-gray-800 p-2 text-center">{marksheetData.total_obtained}</td>
                                    <td className="border border-gray-800 p-2 text-center" colSpan="2">
                                        {((marksheetData.total_obtained / marksheetData.total_full) * 100).toFixed(2)}%
                                    </td>
                                </tr>
                            </tfoot>
                        </table>

                        <div className="mt-8 p-4 border border-gray-800 bg-gray-50 rounded">
                            <div className="flex justify-between items-center">
                                <div className="text-xl font-bold">
                                    GPA: <span className="text-blue-800">{marksheetData.gpa}</span>
                                </div>
                                <div className="text-xl font-bold">
                                    Grade: <span className="text-blue-800">{marksheetData.grade}</span>
                                </div>
                            </div>
                        </div>

                        <div className="mt-20 flex justify-between text-center pt-8">
                            <div className="border-t border-gray-400 w-40">
                                <p className="text-sm">Controller of Exams</p>
                            </div>
                            <div className="border-t border-gray-400 w-40">
                                <p className="text-sm">Principal</p>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
