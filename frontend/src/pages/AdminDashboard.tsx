import React, { useState, useRef, useEffect } from 'react';
import * as faceapi from 'face-api.js';
import axios from 'axios';

const AdminDashboard = () => {
    const [name, setName] = useState('');
    const [image, setImage] = useState<File | null>(null);
    const [loading, setLoading] = useState(false);
    const [modelsLoaded, setModelsLoaded] = useState(false);
    const [message, setMessage] = useState('');
    const imgRef = useRef<HTMLImageElement>(null);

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

    const handleUpload = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!name || !image || !imgRef.current) {
            setMessage('Please provide a name and an image.');
            return;
        }

        setLoading(true);
        setMessage('Extracting face embeddings...');

        try {
            const detection = await faceapi
                .detectSingleFace(imgRef.current, new faceapi.TinyFaceDetectorOptions())
                .withFaceLandmarks()
                .withFaceDescriptor();

            if (!detection) {
                setMessage('No face detected in the image. Please try another one.');
                setLoading(false);
                return;
            }

            setMessage('Uploading to server...');
            const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';
            await axios.post(`${API_URL}/api/persons`, {
                name: name,
                descriptor: Array.from(detection.descriptor)
            });

            setMessage('Successfully added person!');
            setName('');
            setImage(null);
        } catch (err) {
            console.error(err);
            setMessage('Server error while saving.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="p-8 max-w-md w-full bg-white rounded-xl shadow-lg mt-8">
            <h2 className="text-2xl font-bold text-slate-800 mb-6">Register Known Person</h2>
            {!modelsLoaded && <p className="text-yellow-600 text-sm mb-4">Loading models...</p>}
            
            <form onSubmit={handleUpload} className="flex flex-col space-y-4">
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
                    <input 
                        type="text" 
                        value={name} 
                        onChange={(e) => setName(e.target.value)} 
                        className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        placeholder="e.g. John Doe"
                    />
                </div>
                
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Clear Face Image</label>
                    <input 
                        type="file" 
                        accept="image/*"
                        onChange={(e) => {
                            if (e.target.files && e.target.files.length > 0) {
                                setImage(e.target.files[0]);
                            }
                        }}
                        className="w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100 cursor-pointer"
                    />
                </div>

                {image && (
                    <div className="mt-4 flex justify-center">
                        <img 
                            ref={imgRef}
                            src={URL.createObjectURL(image)} 
                            alt="Preview" 
                            className="h-48 object-cover rounded shadow-md"
                        />
                    </div>
                )}

                <button 
                    type="submit" 
                    disabled={loading || !modelsLoaded}
                    className="mt-6 w-full bg-indigo-600 text-white font-semibold py-2 px-4 rounded-lg hover:bg-indigo-700 disabled:bg-slate-300 transition"
                >
                    {loading ? 'Processing...' : 'Upload & Train'}
                </button>
                
                {message && <p className="mt-2 text-center text-sm font-medium text-slate-600">{message}</p>}
            </form>
        </div>
    );
};

export default AdminDashboard;
