from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import ExamViewSet, MarkViewSet, MarksheetView

router = DefaultRouter()
router.register(r'exams', ExamViewSet)
router.register(r'marks', MarkViewSet)

urlpatterns = [
    path('', include(router.urls)),
    path('marksheet/', MarksheetView.as_view(), name='marksheet'),
]
