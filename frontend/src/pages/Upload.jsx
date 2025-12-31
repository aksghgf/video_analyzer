import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from '../config/axios.js';
import { useSocket } from '../context/SocketContext';
import StatusBadge from '../components/StatusBadge';

const Upload = () => {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [processingVideo, setProcessingVideo] = useState(null);
  const [processingProgress, setProcessingProgress] = useState(null);
  const { getVideoProgress, subscribeToVideo, unsubscribeFromVideo } = useSocket();
  const navigate = useNavigate();

  useEffect(() => {
    if (processingVideo) {
      subscribeToVideo(processingVideo);
    }
    return () => {
      if (processingVideo) {
        unsubscribeFromVideo(processingVideo);
      }
    };
  }, [processingVideo]);

  useEffect(() => {
    if (processingVideo) {
      const progress = getVideoProgress(processingVideo);
      if (progress) {
        setProcessingProgress(progress);
        if (progress.step === 'complete' || progress.step === 'failed') {
          // Redirect to video detail after a delay
          setTimeout(() => {
            navigate(`/videos/${processingVideo}`);
          }, 2000);
        }
      }
    }
  }, [getVideoProgress, processingVideo]);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      if (!selectedFile.type.startsWith('video/')) {
        setError('Please select a valid video file');
        return;
      }
      setFile(selectedFile);
      setError('');
      setSuccess('');
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) {
      setError('Please select a file');
      return;
    }

    setUploading(true);
    setError('');
    setSuccess('');
    setUploadProgress(0);
    setProcessingProgress(null);

    const formData = new FormData();
    formData.append('video', file);

    try {
      const response = await axios.post('/api/videos', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        },
        onUploadProgress: (progressEvent) => {
          const percentCompleted = Math.round(
            (progressEvent.loaded * 100) / progressEvent.total
          );
          setUploadProgress(percentCompleted);
        }
      });

      setSuccess('Video uploaded successfully! Processing started...');
      setProcessingVideo(response.data.data.video.id);
      setFile(null);
      document.getElementById('file-input').value = '';
    } catch (err) {
      setError(err.response?.data?.message || 'Upload failed. Please try again.');
      setUploadProgress(0);
    } finally {
      setUploading(false);
    }
  };

  const getStepLabel = (step) => {
    const steps = {
      pending: 'Waiting to start',
      validating: 'Validating video',
      validated: 'Video validated',
      storing: 'Preparing for streaming',
      stored: 'Ready for streaming',
      analyzing: 'Analyzing content',
      analyzed: 'Analysis complete',
      finalizing: 'Finalizing',
      complete: 'Complete',
      failed: 'Failed'
    };
    return steps[step] || step;
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Upload Video</h1>

      <div className="bg-white rounded-lg shadow p-6">
        <form onSubmit={handleUpload}>
          <div className="mb-6">
            <label htmlFor="file-input" className="block text-sm font-medium text-gray-700 mb-2">
              Select Video File
            </label>
            <input
              id="file-input"
              type="file"
              accept="video/*"
              onChange={handleFileChange}
              className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
            />
            {file && (
              <p className="mt-2 text-sm text-gray-600">
                Selected: {file.name} ({(file.size / (1024 * 1024)).toFixed(2)} MB)
              </p>
            )}
          </div>

          {error && (
            <div className="mb-4 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
              {error}
            </div>
          )}

          {success && (
            <div className="mb-4 bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded">
              {success}
            </div>
          )}

          {/* Upload Progress */}
          {uploading && uploadProgress < 100 && (
            <div className="mb-6">
              <div className="flex justify-between text-sm text-gray-600 mb-2">
                <span>Uploading...</span>
                <span>{uploadProgress}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2.5">
                <div
                  className="bg-blue-600 h-2.5 rounded-full transition-all duration-300"
                  style={{ width: `${uploadProgress}%` }}
                ></div>
              </div>
            </div>
          )}

          {/* Processing Progress */}
          {processingProgress && (
            <div className="mb-6 p-4 bg-blue-50 rounded-lg">
              <div className="flex justify-between text-sm text-gray-700 mb-2">
                <span className="font-medium">{getStepLabel(processingProgress.step)}</span>
                <span>{processingProgress.progress}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2.5 mb-2">
                <div
                  className="bg-green-600 h-2.5 rounded-full transition-all duration-300"
                  style={{ width: `${processingProgress.progress}%` }}
                ></div>
              </div>
              <p className="text-xs text-gray-600">{processingProgress.message}</p>
              {processingProgress.safetyStatus && (
                <div className="mt-2">
                  <StatusBadge
                    status={processingProgress.step}
                    safetyStatus={processingProgress.safetyStatus}
                  />
                  {processingProgress.safetyScore && (
                    <span className="ml-2 text-xs text-gray-600">
                      Safety Score: {processingProgress.safetyScore}/100
                    </span>
                  )}
                </div>
              )}
            </div>
          )}

          <button
            type="submit"
            disabled={uploading || !file}
            className="w-full py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {uploading ? 'Uploading...' : 'Upload Video'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Upload;

