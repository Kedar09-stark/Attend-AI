import cv2
import os
import numpy as np
from recognition.ai_module.face_detector import detect_faces

DATASET_PATH = "recognition/ai_module/dataset"
MODEL_PATH = "recognition/ai_module/trained_model.yml"

faces = []
labels = []

print("Loading dataset...")

for student_id in os.listdir(DATASET_PATH):

    student_folder = os.path.join(DATASET_PATH, student_id)

    if not os.path.isdir(student_folder):
        continue

    for image_name in os.listdir(student_folder):

        img_path = os.path.join(student_folder, image_name)

        img = cv2.imread(img_path)
        gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)

        detected_faces = detect_faces(img)

        for (x, y, w, h) in detected_faces:

            face = gray[y:y+h, x:x+w]

            faces.append(face)
            labels.append(int(student_id))

print("Training model...")

recognizer = cv2.face.LBPHFaceRecognizer_create()

recognizer.train(faces, np.array(labels))

recognizer.save(MODEL_PATH)

print("Model trained successfully!")
print("Saved at:", MODEL_PATH)