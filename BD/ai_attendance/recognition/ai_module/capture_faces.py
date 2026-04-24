import cv2
import os
from recognition.ai_module.face_detector import detect_faces

student_id = input("Enter Student ID: ")

dataset_path = f"recognition/ai_module/dataset/{student_id}"

os.makedirs(dataset_path, exist_ok=True)

cap = cv2.VideoCapture(0)

count = 0

while True:

    ret, frame = cap.read()
    if not ret:
        break

    faces = detect_faces(frame)

    for (x,y,w,h) in faces:

        face = frame[y:y+h, x:x+w]

        count += 1

        file_path = f"{dataset_path}/img_{count}.jpg"

        cv2.imwrite(file_path, face)

        cv2.rectangle(frame,(x,y),(x+w,y+h),(0,255,0),2)

        print("Captured Image:", count)

    cv2.imshow("Capturing Faces", frame)

    if count >= 20:
        break

    if cv2.waitKey(1) & 0xFF == ord('q'):
        break

cap.release()
cv2.destroyAllWindows()