import numpy as np
from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
from students.models import Student


def _extract_first_face(image):
    from .ai_module.face_detector import detect_faces

    faces = detect_faces(image)
    if len(faces) == 0:
        return None

    x, y, w, h = faces[0]
    return image[y:y + h, x:x + w]


def _cosine_similarity(a, b):
    denominator = float(np.linalg.norm(a) * np.linalg.norm(b))
    if denominator == 0:
        return 0.0
    return float(np.dot(a, b) / denominator)


@api_view(["POST"])
def recognize_candidate(request):
    try:
        import cv2
    except ModuleNotFoundError:
        return Response(
            {"recognized": False, "message": "OpenCV (cv2) is not installed on backend"},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )

    frame = request.FILES.get("frame")
    if frame is None:
        return Response(
            {"error": "No frame uploaded"},
            status=status.HTTP_400_BAD_REQUEST,
        )

    frame_bytes = np.frombuffer(frame.read(), np.uint8)
    candidate_image = cv2.imdecode(frame_bytes, cv2.IMREAD_COLOR)
    if candidate_image is None:
        return Response(
            {"error": "Invalid image data"},
            status=status.HTTP_400_BAD_REQUEST,
        )

    candidate_face = _extract_first_face(candidate_image)
    if candidate_face is None:
        return Response(
            {"face_detected": False, "recognized": False, "message": "No face detected"},
            status=status.HTTP_200_OK,
        )

    from .ai_module.face_encoder import encode_face

    candidate_encoding = encode_face(candidate_face)
    students = Student.objects.exclude(face_image="").exclude(face_image__isnull=True)

    best_student = None
    best_similarity = None

    for student in students:
        if not student.face_image:
            continue

        reference_image = cv2.imread(student.face_image.path)
        if reference_image is None:
            continue

        reference_face = _extract_first_face(reference_image)
        if reference_face is None:
            # If detector fails on stored image, still try full image.
            reference_face = reference_image

        reference_encoding = encode_face(reference_face)
        similarity = _cosine_similarity(reference_encoding, candidate_encoding)

        if best_similarity is None or similarity > best_similarity:
            best_similarity = similarity
            best_student = student

    threshold = 0.85
    if best_student is None or best_similarity is None:
        return Response(
            {
                "face_detected": True,
                "recognized": False,
                "message": "No registered faces available",
            },
            status=status.HTTP_200_OK,
        )

    if best_similarity < threshold:
        return Response(
            {
                "face_detected": True,
                "recognized": False,
                "message": "Face not recognized",
                "similarity": best_similarity,
            },
            status=status.HTTP_200_OK,
        )

    confidence = max(0.0, min(100.0, best_similarity * 100))
    return Response(
        {
            "face_detected": True,
            "recognized": True,
            "student_id": best_student.student_id,
            "name": f"{best_student.first_name} {best_student.last_name}",
            "confidence": confidence,
            "similarity": best_similarity,
        },
        status=status.HTTP_200_OK,
    )
