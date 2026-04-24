import React, { useEffect, useRef, useState } from "react";
import { Camera, Square, Play, CheckCircle, XCircle } from "lucide-react";
import { toast } from "sonner";

const RECOGNITION_API_URL = "http://127.0.0.1:8000/api/recognition/identify/";
const ATTENDANCE_API_URL = "http://127.0.0.1:8000/api/attendance/mark/";

export function StartAttendance() {
  const [isCapturing, setIsCapturing] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [recognitionMessage, setRecognitionMessage] = useState("Waiting for camera...");
  const [detectedStudents, setDetectedStudents] = useState<
    Array<{ id: string; name: string; status: "recognized" | "unknown"; confidence: number }>
  >([]);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const intervalRef = useRef<number | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const isProcessingRef = useRef(false);
  const isCapturingRef = useRef(false);
  const detectedStudentsRef = useRef<Array<{ id: string }>>([]);

  useEffect(() => {
    isCapturingRef.current = isCapturing;
  }, [isCapturing]);

  useEffect(() => {
    detectedStudentsRef.current = detectedStudents.map((student) => ({ id: student.id }));
  }, [detectedStudents]);

  const stopPolling = () => {
    if (intervalRef.current !== null) {
      window.clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };

  const captureFrameBlob = async (): Promise<Blob | null> => {
    if (!videoRef.current || !canvasRef.current) {
      return null;
    }

    const video = videoRef.current;
    if (!video.videoWidth || !video.videoHeight) {
      return null;
    }

    const canvas = canvasRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      return null;
    }

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    return await new Promise((resolve) => {
      canvas.toBlob((blob) => resolve(blob), "image/jpeg", 0.9);
    });
  };

  const recognizeAndMarkAttendance = async () => {
    if (!isCapturingRef.current || isProcessingRef.current) {
      return;
    }

    isProcessingRef.current = true;
    setIsProcessing(true);
    try {
      const frameBlob = await captureFrameBlob();
      if (!frameBlob) {
        setRecognitionMessage("Camera frame is not ready yet");
        return;
      }

      const recognitionPayload = new FormData();
      recognitionPayload.append("frame", frameBlob, "frame.jpg");

      const recognitionRes = await fetch(RECOGNITION_API_URL, {
        method: "POST",
        body: recognitionPayload,
      });

      if (!recognitionRes.ok) {
        setRecognitionMessage(`Recognition API error (${recognitionRes.status})`);
        toast.error("Recognition request failed");
        return;
      }

      const recognitionData = await recognitionRes.json();
      if (recognitionData.face_detected === false) {
        setRecognitionMessage("No face detected in frame");
        return;
      }

      if (!recognitionData.recognized) {
        setRecognitionMessage(recognitionData.message ?? "Face detected but not recognized");
        return;
      }

      const studentId = recognitionData.student_id as string;
      const studentName = recognitionData.name as string;
      const confidence = Number(recognitionData.confidence ?? 0);
      setRecognitionMessage(`Recognized ${studentName} (${confidence.toFixed(1)}%)`);

      const alreadyMarked = detectedStudentsRef.current.some((student) => student.id === studentId);
      if (alreadyMarked) {
        return;
      }

      const attendanceRes = await fetch(ATTENDANCE_API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ student_id: studentId }),
      });

      if (!attendanceRes.ok) {
        setRecognitionMessage(`Attendance API error (${attendanceRes.status})`);
        toast.error(`Could not mark attendance for ${studentName}`);
        return;
      }

      setDetectedStudents((prev) => [
        {
          id: studentId,
          name: studentName,
          status: "recognized",
          confidence,
        },
        ...prev,
      ]);

      toast.success(`${studentName}, you have been marked as present`);
    } catch (error) {
      setRecognitionMessage("Could not reach backend APIs");
      toast.error("Error while processing camera frame");
    } finally {
      isProcessingRef.current = false;
      setIsProcessing(false);
    }
  };

  const startCapture = async () => {
    if (!navigator.mediaDevices?.getUserMedia) {
      toast.error("Camera is not supported in this browser");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      streamRef.current = stream;
      setIsCapturing(true);
      setRecognitionMessage("Camera started. Looking for face...");
      toast.success("Camera started - detecting faces...");
    } catch (err) {
      toast.error("Unable to access camera");
      setIsCapturing(false);
      return;
    }

  };

  const stopCapture = () => {
    setIsCapturing(false);
    setIsProcessing(false);
    setRecognitionMessage("Camera stopped");
    stopPolling();
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }

    if (videoRef.current && videoRef.current.srcObject) {
      videoRef.current.srcObject = null;
    }
    toast.info("Camera stopped");
  };

  const markAllPresent = () => {
    setDetectedStudents([]);
    toast.info("Detected list cleared");
  };

  useEffect(() => {
    if (isCapturing && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current;
      videoRef.current.muted = true;
      void videoRef.current.play().catch(() => {
        toast.error("Camera stream could not autoplay");
      });
    }
  }, [isCapturing]);

  useEffect(() => {
    if (!isCapturing) {
      stopPolling();
      return;
    }

    stopPolling();
    intervalRef.current = window.setInterval(() => {
      void recognizeAndMarkAttendance();
    }, 700);
  }, [isCapturing]);

  useEffect(() => {
    if (isCapturing) {
      void recognizeAndMarkAttendance();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isCapturing]);

  useEffect(() => {
    return () => {
      stopPolling();
    };
  }, []);

  return (
    <div className="p-8">
      <div className="mb-8">
        <h2 className="text-zinc-900 mb-1">Start Attendance</h2>
        <p className="text-zinc-500">Use camera to mark attendance</p>
      </div>

      <div className="grid grid-cols-3 gap-8">
        <div className="col-span-2">
          <div className="bg-white rounded-lg border border-zinc-200 overflow-hidden">
            <div className="aspect-video bg-zinc-900 flex items-center justify-center relative">
              {!isCapturing ? (
                <Camera className="w-24 h-24 text-zinc-600" />
              ) : (
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  className="w-full h-full object-cover"
                />
              )}
              <canvas ref={canvasRef} className="hidden" />
              {isCapturing && (
                <div className="absolute top-4 left-4 bg-red-500 text-white px-3 py-1 rounded-full flex items-center gap-2">
                  <div className="w-2 h-2 bg-white rounded-full animate-pulse" />
                  {isProcessing ? "Recognizing..." : "Recording"}
                </div>
              )}
            </div>
            <div className="p-6 flex items-center justify-center gap-4">
              {!isCapturing ? (
                <button
                  onClick={startCapture}
                  className="bg-blue-600 text-white px-8 py-3 rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
                >
                  <Play className="w-5 h-5" />
                  Start Capture
                </button>
              ) : (
                <button
                  onClick={stopCapture}
                  className="bg-red-600 text-white px-8 py-3 rounded-lg hover:bg-red-700 transition-colors flex items-center gap-2"
                >
                  <Square className="w-5 h-5" />
                  Stop Capture
                </button>
              )}
            </div>
          </div>
        </div>

        <div>
          <div className="bg-white rounded-lg border border-zinc-200">
            <div className="p-6 border-b border-zinc-200">
              <h3 className="text-zinc-900">Detected Students</h3>
              <p className="text-zinc-500">{detectedStudents.length} recognized</p>
              <p className="text-xs text-zinc-400 mt-1">{recognitionMessage}</p>
            </div>
            <div className="divide-y divide-zinc-200 max-h-[600px] overflow-auto">
              {detectedStudents.length === 0 ? (
                <div className="p-8 text-center text-zinc-400">
                  No students detected yet
                </div>
              ) : (
                detectedStudents.map((student) => (
                  <div key={student.id} className="p-4">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <div className="text-zinc-900">{student.name}</div>
                        <div className="text-zinc-500">{student.id}</div>
                      </div>
                      {student.status === "recognized" ? (
                        <CheckCircle className="w-5 h-5 text-green-500" />
                      ) : (
                        <XCircle className="w-5 h-5 text-red-500" />
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="flex-1 bg-zinc-200 rounded-full h-1.5">
                        <div
                          className="bg-green-500 h-1.5 rounded-full"
                          style={{ width: `${student.confidence}%` }}
                        />
                      </div>
                      <div className="text-zinc-500">{student.confidence.toFixed(1)}%</div>
                    </div>
                  </div>
                ))
              )}
            </div>
            {detectedStudents.length > 0 && (
              <div className="p-4 border-t border-zinc-200">
                <button
                  onClick={markAllPresent}
                  className="w-full bg-green-600 text-white py-3 rounded-lg hover:bg-green-700 transition-colors"
                >
                  Clear Detected List
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
