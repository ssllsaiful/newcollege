from rest_framework import viewsets
from .models import AcademicSession, StudentGroup, Subject
from .serializers import AcademicSessionSerializer, StudentGroupSerializer, SubjectSerializer

class AcademicSessionViewSet(viewsets.ModelViewSet):
    queryset = AcademicSession.objects.all()
    serializer_class = AcademicSessionSerializer

class StudentGroupViewSet(viewsets.ModelViewSet):
    queryset = StudentGroup.objects.all()
    serializer_class = StudentGroupSerializer

class SubjectViewSet(viewsets.ModelViewSet):
    queryset = Subject.objects.all()
    serializer_class = SubjectSerializer
    filterset_fields = ['group', 'is_compulsory']
