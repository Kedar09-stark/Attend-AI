from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
from django.db.models import Q, Count
from django.db.models.functions import TruncMonth
from datetime import timedelta
from django.utils import timezone
from students.models import Student
from .models import Attendance
from .serializers import AttendanceSerializer


@api_view(['GET', 'POST'])
def attendance_list(request):
    """
    GET: Retrieve attendance records with optional filtering
    POST: Mark attendance for a student
    """
    if request.method == 'GET':
        # Get query parameters
        date_filter = request.query_params.get('date', None)
        search = request.query_params.get('search', None)
        page = request.query_params.get('page', 1)
        limit = request.query_params.get('limit', 10)

        # Start with all attendance records
        queryset = Attendance.objects.all().select_related('student').order_by('-date', '-time')

        # Filter by date if provided
        if date_filter:
            try:
                queryset = queryset.filter(date=date_filter)
            except:
                pass

        # Filter by student name or ID if search term provided
        if search:
            queryset = queryset.filter(
                Q(student__first_name__icontains=search) |
                Q(student__last_name__icontains=search) |
                Q(student__student_id__icontains=search)
            )

        # Calculate pagination
        try:
            page = int(page)
            limit = int(limit)
        except:
            page = 1
            limit = 10

        total_count = queryset.count()
        start = (page - 1) * limit
        end = start + limit

        paginated_records = queryset[start:end]
        serializer = AttendanceSerializer(paginated_records, many=True)

        return Response({
            'count': total_count,
            'page': page,
            'limit': limit,
            'results': serializer.data
        })

    elif request.method == 'POST':
        student_id = request.data.get("student_id")

        try:
            student = Student.objects.get(student_id=student_id)
            attendance = Attendance.objects.create(student=student)
            serializer = AttendanceSerializer(attendance)
            return Response({
                "message": "Attendance Marked",
                "data": serializer.data
            }, status=status.HTTP_201_CREATED)

        except Student.DoesNotExist:
            return Response(
                {"error": "Student not found"},
                status=status.HTTP_404_NOT_FOUND
            )


@api_view(['POST'])
def mark_attendance(request):
    """Legacy endpoint for marking attendance"""
    student_id = request.data.get("student_id")

    try:
        student = Student.objects.get(student_id=student_id)
        attendance = Attendance.objects.create(student=student)
        serializer = AttendanceSerializer(attendance)
        return Response({
            "message": "Attendance Marked",
            "data": serializer.data
        }, status=status.HTTP_201_CREATED)

    except Student.DoesNotExist:
        return Response(
            {"error": "Student not found"},
            status=status.HTTP_404_NOT_FOUND
        )


@api_view(['GET'])
def dashboard_summary(request):
    today = timezone.localdate()
    total_students = Student.objects.count()

    present_today = Attendance.objects.filter(date=today).values('student').distinct().count()
    absent_today = max(total_students - present_today, 0)
    attendance_rate = round((present_today / total_students) * 100, 1) if total_students else 0.0

    recent_records = Attendance.objects.select_related('student').order_by('-date', '-time')[:10]
    recent_activity = []
    for record in recent_records:
        recent_activity.append({
            "student": f"{record.student.first_name} {record.student.last_name}",
            "id": record.student.student_id,
            "time": record.time.strftime("%I:%M %p"),
            "status": record.status.lower(),
        })

    return Response({
        "stats": {
            "total_students": total_students,
            "present_today": present_today,
            "absent_today": absent_today,
            "attendance_rate": attendance_rate,
        },
        "recent_activity": recent_activity,
    })


@api_view(['GET'])
def reports_summary(request):
    today = timezone.localdate()
    total_students = Student.objects.count()

    weekly_data = []
    for offset in range(4, -1, -1):
        current_day = today - timedelta(days=offset)
        present_count = Attendance.objects.filter(date=current_day).values('student').distinct().count()
        weekly_data.append({
            "id": current_day.strftime("%a").lower(),
            "day": current_day.strftime("%a"),
            "present": present_count,
            "absent": max(total_students - present_count, 0),
        })

    monthly_qs = (
        Attendance.objects
        .annotate(month=TruncMonth('date'))
        .values('month')
        .annotate(present_students=Count('student', distinct=True))
        .order_by('-month')[:6]
    )

    monthly_trend = []
    for row in reversed(list(monthly_qs)):
        present_students = row['present_students']
        rate = round((present_students / total_students) * 100, 1) if total_students else 0.0
        monthly_trend.append({
            "id": row['month'].strftime("%b").lower(),
            "month": row['month'].strftime("%b"),
            "rate": rate,
        })

    dept_qs = (
        Student.objects
        .values('department')
        .annotate(total=Count('id'))
        .order_by('-total')
    )
    department_data = [
        {
            "id": dept['department'].replace(" ", "-").lower(),
            "name": dept['department'].title(),
            "value": dept['total'],
        }
        for dept in dept_qs
    ]

    return Response({
        "weekly_data": weekly_data,
        "monthly_trend": monthly_trend,
        "department_data": department_data,
        "total_students": total_students,
    })