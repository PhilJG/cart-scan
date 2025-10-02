import { useState, useRef, useEffect } from "react";
import { Camera, RotateCcw, X } from "lucide-react";

interface CameraCaptureProps {
  onCapture: (imageData: string) => void;
  onClose: () => void;
}

const CameraCapture: React.FC<CameraCaptureProps> = ({
  onCapture,
  onClose,
}) => {
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isCapturing, setIsCapturing] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    startCamera();
    return () => {
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  const startCamera = async () => {
    try {
      setError(null);

      // Check if getUserMedia is supported
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setError(
          "Camera access is not supported on this device or browser. Please use a modern browser like Chrome, Safari, or Firefox."
        );
        return;
      }

      // Request camera access with mobile-optimized settings
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: "environment", // Use back camera on mobile
          width: { ideal: 1920, min: 640 },
          height: { ideal: 1080, min: 480 },
          aspectRatio: { ideal: 16 / 9 },
        },
        audio: false,
      });

      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (err) {
      console.error("Camera access error:", err);
      if (err instanceof Error) {
        if (err.name === "NotAllowedError") {
          setError(
            "Camera access denied. Please allow camera permissions in your browser settings and try again. On mobile, tap the camera icon in the address bar to enable permissions."
          );
        } else if (err.name === "NotFoundError") {
          setError("No camera found on this device.");
        } else if (err.name === "NotSupportedError") {
          setError(
            "Camera access requires HTTPS. Please ensure you're accessing the app via HTTPS (https://) rather than HTTP (http://)."
          );
        } else if (err.name === "NotReadableError") {
          setError(
            "Camera is already in use by another application. Please close other camera apps and try again."
          );
        } else {
          setError(`Failed to access camera: ${err.message}`);
        }
      } else {
        setError("Failed to access camera. Please try again.");
      }
    }
  };

  const capturePhoto = async () => {
    if (!videoRef.current || !canvasRef.current || isCapturing) return;

    setIsCapturing(true);

    try {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const context = canvas.getContext("2d");

      if (!context) {
        throw new Error("Could not get canvas context");
      }

      // Set canvas dimensions to match video
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;

      // Draw the video frame to canvas
      context.drawImage(video, 0, 0, canvas.width, canvas.height);

      // Convert to base64 image data
      const imageData = canvas.toDataURL("image/jpeg", 0.8);

      // Call the onCapture callback with the image data
      onCapture(imageData);
    } catch (err) {
      console.error("Capture error:", err);
      setError("Failed to capture image. Please try again.");
    } finally {
      setIsCapturing(false);
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
      setStream(null);
    }
  };

  const handleClose = () => {
    stopCamera();
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black z-50 flex flex-col">
      {/* Header */}
      <div className="flex justify-between items-center p-4 bg-black text-white">
        <h2 className="text-lg font-semibold">Scan Receipt</h2>
        <button
          onClick={handleClose}
          className="p-2 hover:bg-gray-800 rounded-full transition-colors"
        >
          <X size={24} />
        </button>
      </div>

      {/* Camera View */}
      <div className="flex-1 flex items-center justify-center p-4">
        {error ? (
          <div className="text-center text-white">
            <div className="mb-4">
              <Camera size={48} className="mx-auto text-gray-400" />
            </div>
            <p className="text-lg mb-4">{error}</p>
            <button onClick={startCamera} className="btn-primary">
              Try Again
            </button>
          </div>
        ) : stream ? (
          <div className="camera-container">
            <video
              ref={videoRef}
              className="camera-video"
              autoPlay
              playsInline
              muted
            />
            <div className="camera-overlay" />

            {/* Camera Controls */}
            <div className="camera-controls">
              <button
                onClick={startCamera}
                className="p-3 bg-gray-800 bg-opacity-50 rounded-full text-white hover:bg-opacity-70 transition-all"
                title="Switch Camera"
              >
                <RotateCcw size={24} />
              </button>
              <button
                onClick={capturePhoto}
                disabled={isCapturing}
                className="capture-button"
                title="Capture Photo"
              >
                <Camera size={32} className="text-primary-500" />
              </button>
              <div className="w-12 h-12" /> {/* Spacer for symmetry */}
            </div>
          </div>
        ) : (
          <div className="text-center text-white">
            <div className="mb-4">
              <Camera size={48} className="mx-auto text-gray-400" />
            </div>
            <p className="text-lg mb-4">Starting camera...</p>
          </div>
        )}
      </div>

      {/* Instructions */}
      <div className="p-4 bg-gray-900 text-white text-center">
        <p className="text-sm text-gray-300">
          Position the receipt within the frame and tap the camera button to
          capture
        </p>
      </div>

      {/* Hidden canvas for image processing */}
      <canvas ref={canvasRef} style={{ display: "none" }} />
    </div>
  );
};

export default CameraCapture;
