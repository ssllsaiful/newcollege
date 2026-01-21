import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'backend.settings')
django.setup()

from academics.models import AcademicSession, StudentGroup, Subject
from accounts.models import User
from results.models import Exam

def seed():
    # Create Admin
    if not User.objects.filter(username='admin').exists():
        User.objects.create_superuser('admin', 'admin@example.com', 'admin123')
        print("Superuser created (admin/admin123)")

    # Create Session
    session, _ = AcademicSession.objects.get_or_create(
        name='2024-2025',
        defaults={'start_date': '2024-01-01', 'end_date': '2025-06-30', 'is_active': True}
    )
    
    # Create Groups
    science, _ = StudentGroup.objects.get_or_create(name='Science')
    humanities, _ = StudentGroup.objects.get_or_create(name='Humanities')
    business, _ = StudentGroup.objects.get_or_create(name='Business Studies')
    
    # HSC Subjects List
    # Format: (Name, Code, Full Marks, Pass Marks, Is Compulsory, Group)
    subjects = [
        # Compulsory
        ('Bangla 1st Paper', '101', 100, 33, True, None),
        ('Bangla 2nd Paper', '102', 100, 33, True, None),
        ('English 1st Paper', '107', 100, 33, True, None),
        ('English 2nd Paper', '108', 100, 33, True, None),
        ('ICT', '275', 100, 33, True, None),
        
        # Science
        ('Physics 1st Paper', '174', 100, 33, False, science),
        ('Physics 2nd Paper', '175', 100, 33, False, science),
        ('Chemistry 1st Paper', '176', 100, 33, False, science),
        ('Chemistry 2nd Paper', '177', 100, 33, False, science),
        ('Biology 1st Paper', '178', 100, 33, False, science),
        ('Biology 2nd Paper', '179', 100, 33, False, science),
        ('Higher Math 1st Paper', '265', 100, 33, False, science),
        ('Higher Math 2nd Paper', '266', 100, 33, False, science),
        
        # Humanities
        ('History of Bangladesh & World Civil 1st', '304', 100, 33, False, humanities),
        ('History of Bangladesh & World Civil 2nd', '305', 100, 33, False, humanities),
        ('Economics 1st Paper', '109', 100, 33, False, humanities),
        ('Economics 2nd Paper', '110', 100, 33, False, humanities),
        ('Civics & Good Governance 1st', '269', 100, 33, False, humanities),
        ('Civics & Good Governance 2nd', '270', 100, 33, False, humanities),
        ('Logic 1st Paper', '121', 100, 33, False, humanities),
        ('Logic 2nd Paper', '122', 100, 33, False, humanities),
        ('Sociology 1st Paper', '117', 100, 33, False, humanities),
        ('Sociology 2nd Paper', '118', 100, 33, False, humanities),
        ('Social Work 1st Paper', '271', 100, 33, False, humanities),
        ('Social Work 2nd Paper', '272', 100, 33, False, humanities),

        # Business Studies
        ('Accounting 1st Paper', '253', 100, 33, False, business),
        ('Accounting 2nd Paper', '254', 100, 33, False, business),
        ('Business Org & Mgt 1st Paper', '277', 100, 33, False, business),
        ('Business Org & Mgt 2nd Paper', '278', 100, 33, False, business),
        ('Marketing 1st Paper', '286', 100, 33, False, business),
        ('Marketing 2nd Paper', '287', 100, 33, False, business),
        ('Finance, Banking & Ins 1st Paper', '292', 100, 33, False, business),
        ('Finance, Banking & Ins 2nd Paper', '293', 100, 33, False, business),
    ]
    
    print("Seeding subjects...")
    for name, code, full, pass_mark, is_comp, group in subjects:
        Subject.objects.update_or_create(
            code=code,
            defaults={
                'name': name,
                'full_marks': full,
                'pass_marks': pass_mark,
                'is_compulsory': is_comp,
                'group': group
            }
        )

    # Create Exams
    Exam.objects.get_or_create(name='CT', session=session, year='First Year')
    Exam.objects.get_or_create(name='Mid', session=session, year='First Year')
    Exam.objects.get_or_create(name='Final', session=session, year='First Year')
    
    print("Seed data created successfully!")

if __name__ == '__main__':
    seed()
