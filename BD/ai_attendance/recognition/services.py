from students.models import Student

def get_all_students():

    students = Student.objects.all()

    data = []

    for student in students:

        data.append({
            "id": student.id,
            "name": f"{student.first_name} {student.last_name}",
            "encoding": student.face_encoding
        })

    return data