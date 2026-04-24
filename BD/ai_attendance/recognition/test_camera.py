import cv2
import numpy as np
from recognition.ai_module.face_detector import detect_faces
from recognition.ai_module.face_encoder import encode_face

cap = cv2.VideoCapture(0)

while True:

    ret, frame = cap.read()

    faces = detect_faces(frame)

    for (x, y, w, h) in faces:

        face = frame[y:y+h, x:x+w]

        encoding = encode_face(face)

        print("Encoding Length:", len(encoding))

        cv2.rectangle(frame,(x,y),(x+w,y+h),(255,0,0),2)

    cv2.imshow("AttendAI Recognition", frame)

    if cv2.waitKey(1) & 0xFF == ord("q"):
        break

cap.release()
cv2.destroyAllWindows()