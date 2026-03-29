import React, { useRef, useState, useEffect } from 'react';
import Webcam from 'react-webcam';
import * as faceapi from 'face-api.js';
import axios from 'axios';

const LiveCamera = () => {
  const webcamRef = useRef<Webcam>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [modelsLoaded, setModelsLoaded] = useState(false);
  const [isDetecting, setIsDetecting] = useState(false);

  useEffect(() => {
    const loadModels = async () => {
      const MODEL_URL = 'https://justadudewhohacks.github.io/face-api.js/models';
      await Promise.all([
        faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
        faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
        faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL)
      ]);
      setModelsLoaded(true);
    };
    loadModels();
  }, []);

  useEffect(() => {
    if (!modelsLoaded) return;
    
    let timer: number;
    
    const detect = async () => {
      if (webcamRef.current && webcamRef.current.video && webcamRef.current.video.readyState === 4) {
        const video = webcamRef.current.video;
        
        // Detect single face to save cycle time for multi faces if multiple aren't needed. 
        // Using detectAllFaces if we wanted multiple. Let's stick to single face for simplicity.
        const detection = await faceapi
          .detectSingleFace(video, new faceapi.TinyFaceDetectorOptions())
          .withFaceLandmarks()
          .withFaceDescriptor();
          
        if (canvasRef.current) {
          const displaySize = { width: video.videoWidth, height: video.videoHeight };
          faceapi.matchDimensions(canvasRef.current, displaySize);
          
          if (detection) {
            const resizedDetection = faceapi.resizeResults(detection, displaySize);
            const ctx = canvasRef.current.getContext('2d');
            ctx?.clearRect(0, 0, displaySize.width, displaySize.height);
            faceapi.draw.drawDetections(canvasRef.current, resizedDetection);
            
            // Send vector to backend
            try {
              setIsDetecting(true);
              const snapshot = webcamRef.current.getScreenshot();
              const reqBody = {
                descriptor: Array.from(detection.descriptor),
                snapshot_data_url: snapshot
              };
              
              const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';
              const res = await axios.post(`${API_URL}/api/detect`, reqBody);
              const { match_status, person_name, confidence } = res.data;
              
              const box = resizedDetection.detection.box;
              const drawBox = new faceapi.draw.DrawBox(box, { 
                label: `${person_name} (Face Detected) - Confidence: ${(1 - confidence).toFixed(2)}`,
                boxColor: match_status === 'known' ? 'green' : 'red'
              });
              drawBox.draw(canvasRef.current);
            } catch (err) {
              console.error('API Error:', err);
            } finally {
              setIsDetecting(false);
            }
          } else {
             const ctx = canvasRef.current.getContext('2d');
             ctx?.clearRect(0, 0, displaySize.width, displaySize.height);
          }
        }
      }
      
      // Poll every 1 second
      timer = window.setTimeout(detect, 1000);
    };
    
    detect();
    
    return () => clearTimeout(timer);
  }, [modelsLoaded]);

  return (
    <div className="flex flex-col items-center w-full max-w-4xl p-4 bg-white rounded-xl shadow-lg mt-8">
      <h2 className="text-2xl font-semibold mb-4 text-slate-700">Live Face Recognition</h2>
      {!modelsLoaded ? (
        <div className="h-64 flex items-center justify-center text-indigo-500 font-medium">
          Loading inference models from CDN...
        </div>
      ) : (
        <div className="relative border-4 border-slate-200 rounded-lg overflow-hidden flex justify-center bg-black">
          <Webcam
            ref={webcamRef}
            muted={true}
            screenshotFormat="image/jpeg"
            className="w-full max-w-[640px] h-auto"
            videoConstraints={{ width: 640, height: 480, facingMode: "user" }}
          />
          <canvas
            ref={canvasRef}
            className="absolute top-0 left-0 w-full h-full"
          />
        </div>
      )}
      <div className="mt-4 flex space-x-2 text-sm text-slate-500">
        <span className="flex items-center"><div className="w-3 h-3 rounded-full bg-green-500 mr-2"></div> Known</span>
        <span className="flex items-center"><div className="w-3 h-3 rounded-full bg-red-500 mr-2"></div> Unknown</span>
      </div>
    </div>
  );
};

export default LiveCamera;
