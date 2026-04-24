from rest_framework.decorators import api_view
from rest_framework.response import Response
from .serializers import StudentSerializer
from .models import Student

@api_view(['POST'])
def register_student(request):

    serializer = StudentSerializer(data=request.data)

    if serializer.is_valid():
        serializer.save()
        return Response({"message": "Student Registered Successfully"})

    return Response(serializer.errors)



@api_view(['POST'])
def upload_face(request):

    student_id = request.data.get("student_id")
    image = request.FILES.get("face_image")

    try:
        student = Student.objects.get(student_id=student_id)
        student.face_image = image
        student.save()

        return Response({"message": "Face image uploaded successfully"})

    except Student.DoesNotExist:
        return Response({"error": "Student not found"})