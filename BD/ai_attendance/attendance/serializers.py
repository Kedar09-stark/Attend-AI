from rest_framework import serializers
from .models import Attendance
from students.models import Student


class StudentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Student
        fields = ['student_id', 'first_name', 'last_name', 'department']


class AttendanceSerializer(serializers.ModelSerializer):
    student_id = serializers.CharField(source='student.student_id', read_only=True)
    student_name = serializers.SerializerMethodField(read_only=True)
    department = serializers.CharField(source='student.department', read_only=True)

    class Meta:
        model = Attendance
        fields = ['id', 'student_id', 'student_name', 'department', 'date', 'time', 'status']

    def get_student_name(self, obj):
        return f"{obj.student.first_name} {obj.student.last_name}"
