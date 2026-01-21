from rest_framework import viewsets, filters
from django_filters.rest_framework import DjangoFilterBackend
from .models import Exam, Mark
from .serializers import ExamSerializer, MarkSerializer
from students.models import Enrollment
from rest_framework.views import APIView
from rest_framework.response import Response

def calculate_grade(obtained, full):
    percentage = (float(obtained) / float(full)) * 100
    if percentage >= 80: return 'A+', 5.00
    elif percentage >= 70: return 'A', 4.00
    elif percentage >= 60: return 'A-', 3.50
    elif percentage >= 50: return 'B', 3.00
    elif percentage >= 40: return 'C', 2.00
    elif percentage >= 33: return 'D', 1.00
    else: return 'F', 0.00

class MarksheetView(APIView):
    def get(self, request):
        student_id = request.query_params.get('student_id')
        exam_id = request.query_params.get('exam_id')
        
        if not student_id or not exam_id:
            return Response({'error': 'student_id and exam_id are required'}, status=400)
            
        try:
            exam = Exam.objects.get(id=exam_id)
            # Find enrollment matching exam session and year
            enrollment = Enrollment.objects.get(
                student__id=student_id, 
                session=exam.session,
                # year should match, but enrollment.year is stored as string/choice, exam.year same.
                year=exam.year 
            )
            
            marks = Mark.objects.filter(enrollment=enrollment, exam=exam)
            
            results_data = []
            total_obtained = 0
            total_full = 0
            failed_subjects = 0
            
            for mark in marks:
                subject_full = exam.full_marks_override if exam.full_marks_override else mark.subject.full_marks
                grade, point = calculate_grade(mark.marks_obtained, subject_full)
                
                if grade == 'F':
                    failed_subjects += 1
                
                results_data.append({
                    'subject': mark.subject.name,
                    'code': mark.subject.code,
                    'obtained': mark.marks_obtained,
                    'full': subject_full,
                    'grade': grade,
                    'point': point
                })
                total_obtained += float(mark.marks_obtained)
                total_full += subject_full
                
            percentage = (total_obtained / total_full * 100) if total_full > 0 else 0
            
            # Overall Calculation
            if failed_subjects > 0:
                overall_grade = 'F'
                overall_gpa = 0.00
            else:
                overall_grade, overall_gpa = calculate_grade(total_obtained, total_full)
            
            return Response({
                'student': {
                    'name': enrollment.student.name,
                    'roll': enrollment.roll_number,
                    'session': enrollment.session.name,
                    'group': enrollment.group.name,
                    'year': enrollment.year,
                },
                'exam': exam.name,
                'results': results_data,
                'total_obtained': total_obtained,
                'total_full': total_full,
                'percentage': round(percentage, 2),
                'grade': overall_grade,
                'gpa': overall_gpa
            })
            
        except Exam.DoesNotExist:
             return Response({'error': 'Exam not found'}, status=404)
        except Enrollment.DoesNotExist:
             return Response({'error': 'Student not enrolled in this session/year'}, status=404)
        except Exception as e:
            return Response({'error': str(e)}, status=500)

class ExamViewSet(viewsets.ModelViewSet):
    queryset = Exam.objects.all()
    serializer_class = ExamSerializer
    filterset_fields = ['session', 'year']

class MarkViewSet(viewsets.ModelViewSet):
    queryset = Mark.objects.all()
    serializer_class = MarkSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter]
    filterset_fields = ['exam', 'subject', 'enrollment__student__admission_number', 'enrollment__year']
    
    def get_queryset(self):
        queryset = super().get_queryset()
        # Filter by student ID if provided
        student_id = self.request.query_params.get('student_id')
        if student_id:
            queryset = queryset.filter(enrollment__student__id=student_id)
        return queryset
