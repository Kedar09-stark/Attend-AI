import numpy as np

THRESHOLD = 0.6

def compare_faces(known_encoding, new_encoding):

    known = np.array(known_encoding)
    new = np.array(new_encoding)

    distance = np.linalg.norm(known - new)

    return distance < THRESHOLD