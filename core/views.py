from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from students.models import Student
from academics.models import AcademicSession
from results.models import Exam

class DashboardStatsView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        return Response({
            'total_students': Student.objects.count(),
            'total_sessions': AcademicSession.objects.count(),
            'total_exams': Exam.objects.count()
        })
