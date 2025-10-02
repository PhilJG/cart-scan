import { useState, useRef, useEffect } from "react";
import { Camera, AlertCircle, CheckCircle } from "lucide-react";

const CameraTest: React.FC = () => {
  const [status, setStatus] = useState<string>("Checking...");
  const [error, setError] = useState<string | null>(null);
  const [isHttps, setIsHttps] = useState<boolean>(false);
  const [hasGetUserMedia, setHasGetUserMedia] = useState<boolean>(false);
  const [cameraList, setCameraList] = useState<MediaDeviceInfo[]>([]);

  useEffect(() => {
    checkEnvironment();
  }, []);

  const checkEnvironment = async () => {
    const checks = [];

    // Check HTTPS
    const httpsCheck = window.location.protocol === "https:";
    setIsHttps(httpsCheck);
    checks.push({ name: "HTTPS", status: httpsCheck });

    // Check getUserMedia support
    const getUserMediaCheck = !!(
      navigator.mediaDevices && navigator.mediaDevices.getUserMedia
    );
    setHasGetUserMedia(getUserMediaCheck);
    checks.push({ name: "getUserMedia Support", status: getUserMediaCheck });

    // Check camera devices
    if (getUserMediaCheck) {
      try {
        const devices = await navigator.mediaDevices.enumerateDevices();
        const cameras = devices.filter(
          (device) => device.kind === "videoinput"
        );
        setCameraList(cameras);
        checks.push({
          name: "Camera Devices",
          status: cameras.length > 0,
          details: `${cameras.length} camera(s) found`,
        });
      } catch (err) {
        checks.push({
          name: "Camera Devices",
          status: false,
          details: "Failed to enumerate devices",
        });
      }
    }

    // Overall status
    const allPassed = checks.every((check) => check.status);
    if (allPassed) {
      setStatus("All checks passed! Camera should work.");
    } else {
      setStatus("Some checks failed. See details below.");
    }
  };

  const testCamera = async () => {
    try {
      setError(null);
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: "environment",
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
      });

      // If we get here, camera works!
      setStatus("✅ Camera access successful!");

      // Stop the stream immediately
      stream.getTracks().forEach((track) => track.stop());
    } catch (err) {
      console.error("Camera test error:", err);
      if (err instanceof Error) {
        setError(`Camera test failed: ${err.name} - ${err.message}`);
      }
    }
  };

  return (
    <div className="mobile-container">
      <div className="text-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Camera Test</h1>
        <p className="text-gray-600">Diagnosing camera access issues</p>
      </div>

      {/* Status */}
      <div className="card mb-6">
        <div className="flex items-center gap-3 mb-4">
          {status.includes("✅") ? (
            <CheckCircle size={24} className="text-green-600" />
          ) : (
            <AlertCircle size={24} className="text-yellow-600" />
          )}
          <h3 className="font-semibold text-gray-900">Status</h3>
        </div>
        <p className="text-gray-700">{status}</p>
      </div>

      {/* Environment Checks */}
      <div className="card mb-6">
        <h3 className="font-semibold text-gray-900 mb-4">Environment Checks</h3>
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-gray-700">HTTPS Protocol</span>
            <span
              className={`px-2 py-1 rounded text-sm ${
                isHttps
                  ? "bg-green-100 text-green-800"
                  : "bg-red-100 text-red-800"
              }`}
            >
              {isHttps ? "✅ Yes" : "❌ No"}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-gray-700">getUserMedia Support</span>
            <span
              className={`px-2 py-1 rounded text-sm ${
                hasGetUserMedia
                  ? "bg-green-100 text-green-800"
                  : "bg-red-100 text-red-800"
              }`}
            >
              {hasGetUserMedia ? "✅ Yes" : "❌ No"}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-gray-700">Camera Devices</span>
            <span
              className={`px-2 py-1 rounded text-sm ${
                cameraList.length > 0
                  ? "bg-green-100 text-green-800"
                  : "bg-red-100 text-red-800"
              }`}
            >
              {cameraList.length > 0 ? `✅ ${cameraList.length}` : "❌ None"}
            </span>
          </div>
        </div>
      </div>

      {/* Camera List */}
      {cameraList.length > 0 && (
        <div className="card mb-6">
          <h3 className="font-semibold text-gray-900 mb-4">
            Available Cameras
          </h3>
          <div className="space-y-2">
            {cameraList.map((camera, index) => (
              <div key={camera.deviceId} className="p-3 bg-gray-50 rounded-lg">
                <p className="font-medium text-gray-900">Camera {index + 1}</p>
                <p className="text-sm text-gray-600">
                  {camera.label ||
                    `Device ID: ${camera.deviceId.substring(0, 20)}...`}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Test Button */}
      <div className="card mb-6">
        <button
          onClick={testCamera}
          className="w-full btn-primary flex items-center justify-center gap-3"
        >
          <Camera size={24} />
          Test Camera Access
        </button>
      </div>

      {/* Error Display */}
      {error && (
        <div className="card bg-red-50 border-red-200">
          <div className="flex items-center gap-3 mb-2">
            <AlertCircle size={20} className="text-red-600" />
            <h3 className="font-semibold text-red-800">Error Details</h3>
          </div>
          <p className="text-red-700 text-sm">{error}</p>
        </div>
      )}

      {/* Solutions */}
      <div className="card">
        <h3 className="font-semibold text-gray-900 mb-4">
          Troubleshooting Tips
        </h3>
        <div className="space-y-3 text-sm text-gray-700">
          <div>
            <strong>If HTTPS is missing:</strong> Access the app via https://
            instead of http://
          </div>
          <div>
            <strong>If permissions denied:</strong> Tap the camera icon in your
            browser's address bar to allow permissions
          </div>
          <div>
            <strong>If no cameras found:</strong> Check if other apps are using
            the camera
          </div>
          <div>
            <strong>For mobile testing:</strong> Use Chrome or Safari on your
            phone
          </div>
        </div>
      </div>
    </div>
  );
};

export default CameraTest;
