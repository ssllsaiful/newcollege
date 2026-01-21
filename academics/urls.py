from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import AcademicSessionViewSet, StudentGroupViewSet, SubjectViewSet

router = DefaultRouter()
router.register(r'sessions', AcademicSessionViewSet)
router.register(r'groups', StudentGroupViewSet)
router.register(r'subjects', SubjectViewSet)

urlpatterns = [
    path('', include(router.urls)),
]
