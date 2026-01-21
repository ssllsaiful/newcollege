from rest_framework import viewsets, filters, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticatedOrReadOnly
from django_filters.rest_framework import DjangoFilterBackend
from .models import Student, Enrollment
from .serializers import StudentSerializer, EnrollmentSerializer

class StudentViewSet(viewsets.ModelViewSet):
    queryset = Student.objects.all()
    serializer_class = StudentSerializer
    permission_classes = [IsAuthenticatedOrReadOnly]
    filter_backends = [filters.SearchFilter]
    search_fields = ['name', 'admission_number', 'parents_phone']

    @action(detail=False, methods=['post'])
    def promote(self, request):
        """
        Promote students to next year.
        Body: { "student_ids": [1, 2], "next_year": "Second Year" }
        """
        student_ids = request.data.get('student_ids', [])
        next_year = request.data.get('next_year', 'Second Year')
        
        if not student_ids:
            return Response({'error': 'No students selected'}, status=400)
            
        success_count = 0
        errors = []
        
        for s_id in student_ids:
            try:
                # Get most recent enrollment
                last_enrollment = Enrollment.objects.filter(student_id=s_id).order_by('-id').first()
                
                if last_enrollment:
                    # Check if already enrolled in next year
                    exists = Enrollment.objects.filter(
                        student_id=s_id,
                        session=last_enrollment.session,
                        year=next_year
                    ).exists()
                    
                    if not exists:
                        Enrollment.objects.create(
                            student_id=s_id,
                            session=last_enrollment.session,
                            group=last_enrollment.group,
                            year=next_year,
                            roll_number=last_enrollment.roll_number 
                        )
                        success_count += 1
            except Exception as e:
                errors.append(str(e))
                
        return Response({
            'message': f'Promoted {success_count} students.',
            'errors': errors
        })

class EnrollmentViewSet(viewsets.ModelViewSet):
    queryset = Enrollment.objects.all()
    serializer_class = EnrollmentSerializer
    permission_classes = [IsAuthenticatedOrReadOnly]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter]
    filterset_fields = ['session', 'group', 'year', 'roll_number']
    search_fields = ['student__name', 'student__admission_number']
