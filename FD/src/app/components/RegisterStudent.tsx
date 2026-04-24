import { useState, useRef } from "react";
import { Camera, Upload, Check } from "lucide-react";
import { toast } from "sonner";
import axios from "axios";

export function RegisterStudent() {
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    studentId: "",
    email: "",
    department: "",
    year: "",
  });
  const [capturedPhoto, setCapturedPhoto] = useState<string | null>(null);
  const [isCapturing, setIsCapturing] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);



const handleChange = (
  e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
) => {
  const { name, value } = e.target;

  setFormData((prev) => ({
    ...prev,
    [name]: value,
  }));
};  
const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();

  if (!capturedPhoto) {
    toast.error("Please capture or upload a photo");
    return;
  }

  try {
    const formDataToSend = new FormData();

    formDataToSend.append("first_name", formData.firstName);
    formDataToSend.append("last_name", formData.lastName);
    formDataToSend.append("student_id", formData.studentId);
    formDataToSend.append("email", formData.email);
    formDataToSend.append("department", formData.department);
    formDataToSend.append("year", formData.year);

    // convert base64 → file
    const res = await fetch(capturedPhoto);
    const blob = await res.blob();
    const file = new File([blob], "student.png", { type: "image/png" });

    formDataToSend.append("face_image", file);

    const response = await axios.post(
      "http://127.0.0.1:8000/api/students/register/",
      formDataToSend,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      }
    );

    toast.success(response.data.message);

    setFormData({
      firstName: "",
      lastName: "",
      studentId: "",
      email: "",
      department: "",
      year: "",
    });

    setCapturedPhoto(null);
  } catch (error: any) {
    console.error(error);
    toast.error("Failed to register student");
  }
};
  const startCamera = async () => {
    setIsCapturing(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      toast.error("Unable to access camera");
      setIsCapturing(false);
    }
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(video, 0, 0);
        const photoData = canvas.toDataURL("image/png");
        setCapturedPhoto(photoData);

        const stream = video.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
        setIsCapturing(false);
        toast.success("Photo captured successfully!");
      }
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setCapturedPhoto(event.target?.result as string);
        toast.success("Photo uploaded successfully!");
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="p-8">
      <div className="mb-8">
        <h2 className="text-zinc-900 mb-1">Register Student</h2>
        <p className="text-zinc-500">Add new student to the system</p>
      </div>

      <div className="grid grid-cols-3 gap-8">
        <div className="col-span-2">
          <div className="bg-white rounded-lg border border-zinc-200 p-8">
            <form onSubmit={handleSubmit}>
              <div className="grid grid-cols-2 gap-6 mb-6">
                <div>
                  <label className="block text-zinc-700 mb-2">First Name</label>
                  <input
                    type="text"
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-zinc-700 mb-2">Last Name</label>
                  <input
                    type="text"
                    name="lastName"
                    value={formData.lastName}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-6 mb-6">
                <div>
                  <label className="block text-zinc-700 mb-2">Student ID</label>
                  <input
                    type="text"
                    name="studentId"
                    value={formData.studentId}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-zinc-700 mb-2">Email</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-6 mb-8">
                <div>
                  <label className="block text-zinc-700 mb-2">Department</label>
                  <select
                    name="department"
                    value={formData.department}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  >
                    <option value="">Select Department</option>
                    <option value="computer-science">Computer Science</option>
                    <option value="engineering">Engineering</option>
                    <option value="business">Business</option>
                    <option value="arts">Arts</option>
                  </select>
                </div>
                <div>
                  <label className="block text-zinc-700 mb-2">Year</label>
                  <select
                    name="year"
                    value={formData.year}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  >
                    <option value="">Select Year</option>
                    <option value="1">First Year</option>
                    <option value="2">Second Year</option>
                    <option value="3">Third Year</option>
                    <option value="4">Fourth Year</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition-colors"
              >
                Register Student
              </button>
            </form>
          </div>
        </div>

        <div>
          <div className="bg-white rounded-lg border border-zinc-200 p-8">
            <h3 className="text-zinc-900 mb-4">Capture Photo</h3>
            <div className="aspect-square bg-zinc-100 rounded-lg mb-4 flex items-center justify-center overflow-hidden relative">
              {!isCapturing && !capturedPhoto && (
                <Camera className="w-16 h-16 text-zinc-400" />
              )}
              {isCapturing && (
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  className="w-full h-full object-cover"
                />
              )}
              {capturedPhoto && !isCapturing && (
                <>
                  <img src={capturedPhoto} alt="Captured" className="w-full h-full object-cover" />
                  <div className="absolute top-2 right-2 bg-green-500 text-white p-2 rounded-full">
                    <Check className="w-4 h-4" />
                  </div>
                </>
              )}
            </div>
            <canvas ref={canvasRef} className="hidden" />
            {!isCapturing ? (
              <>
                <button
                  type="button"
                  onClick={startCamera}
                  className="w-full bg-zinc-900 text-white py-3 rounded-lg mb-2 flex items-center justify-center gap-2 hover:bg-zinc-800 transition-colors"
                >
                  <Camera className="w-5 h-5" />
                  {capturedPhoto ? "Retake Photo" : "Capture Photo"}
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full border border-zinc-300 text-zinc-700 py-3 rounded-lg flex items-center justify-center gap-2 hover:bg-zinc-50 transition-colors"
                >
                  <Upload className="w-5 h-5" />
                  Upload Photo
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={capturePhoto}
                className="w-full bg-blue-600 text-white py-3 rounded-lg flex items-center justify-center gap-2 hover:bg-blue-700 transition-colors"
              >
                <Camera className="w-5 h-5" />
                Take Picture
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
