import cv2
import numpy as np

def encode_face(face_image):

    # Resize face for consistency
    face = cv2.resize(face_image, (100, 100))

    # Convert to grayscale
    gray = cv2.cvtColor(face, cv2.COLOR_BGR2GRAY)

    # Flatten image to vector
    face_vector = gray.flatten()

    # Normalize values
    face_vector = face_vector / 255.0

    return face_vector