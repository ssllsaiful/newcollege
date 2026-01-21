from django.db import models
from academics.models import AcademicSession, StudentGroup, Subject

class Student(models.Model):
    roll_number = models.CharField(max_length=20, primary_key=True, help_text="Unique ID like 24001")
    name = models.CharField(max_length=100)
    date_of_birth = models.DateField(null=True, blank=True)
    gender = models.CharField(max_length=10, choices=[('Male', 'Male'), ('Female', 'Female'), ('Other', 'Other')], default='Male')
    address = models.TextField(blank=True)
    parents_phone = models.CharField(max_length=15, blank=True)
    
    def __str__(self):
        return f"{self.name} ({self.roll_number})"

class Enrollment(models.Model):
    YEAR_CHOICES = [
        ('First Year', 'First Year'),
        ('Second Year', 'Second Year'),
    ]
    
    student = models.ForeignKey(Student, on_delete=models.CASCADE, related_name='enrollments')
    session = models.ForeignKey(AcademicSession, on_delete=models.PROTECT)
    group = models.ForeignKey(StudentGroup, on_delete=models.PROTECT)
    year = models.CharField(max_length=20, choices=YEAR_CHOICES, default='First Year')
    # roll_number removed, using Student PK
    
    # New Field: Selected Subjects (Optional + Compulsory)
    subjects = models.ManyToManyField(Subject, related_name='enrollments', blank=True)
    
    class Meta:
        unique_together = [
            # ('session', 'group', 'year', 'roll_number'), # roll_number is now on student
            ('student', 'session', 'year')               # Student can't be enrolled twice in same year/session
        ]
    
    def __str__(self):
        return f"{self.student.roll_number} - {self.year} - {self.session.name}"
