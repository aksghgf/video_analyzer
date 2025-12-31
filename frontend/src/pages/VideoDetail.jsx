import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from '../config/axios.js';
import { useSocket } from '../context/SocketContext';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/StatusBadge';

const VideoDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { token } = useAuth();
  const [video, setVideo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [processingProgress, setProcessingProgress] = useState(null);
  const { getVideoProgress, subscribeToVideo, unsubscribeFromVideo } = useSocket();

  useEffect(() => {
    fetchVideo();
    subscribeToVideo(id);

    return () => {
      unsubscribeFromVideo(id);
    };
  }, [id]);

  useEffect(() => {
    const progress = getVideoProgress(id);
    if (progress) {
      setProcessingProgress(progress);
    }
  }, [getVideoProgress, id]);

  const fetchVideo = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`/api/videos/${id}`);
      setVideo(response.data.data.video);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load video');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this video?')) {
      return;
    }

    try {
      await axios.delete(`/api/videos/${id}`);
      navigate('/videos');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete video');
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };

  const formatDuration = (seconds) => {
    if (!seconds) return 'N/A';
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center">Loading...</div>
      </div>
    );
  }

  if (error || !video) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
          {error || 'Video not found'}
        </div>
      </div>
    );
  }

  const videoUrl = `/api/videos/${id}/stream?token=${token}`;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <button
        onClick={() => navigate('/videos')}
        className="mb-4 text-blue-600 hover:text-blue-800"
      >
        ← Back to Library
      </button>

      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex justify-between items-start mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">{video.originalName}</h1>
            <StatusBadge status={video.status} safetyStatus={video.safetyStatus} />
          </div>
          {(video.status === 'safe' || video.status === 'flagged') && (
            <button
              onClick={handleDelete}
              className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
            >
              Delete
            </button>
          )}
        </div>

        {/* Processing Progress */}
        {processingProgress && (video.status === 'processing' || video.status === 'analyzing') && (
          <div className="mb-6 p-4 bg-blue-50 rounded-lg">
            <div className="flex justify-between text-sm text-gray-700 mb-2">
              <span className="font-medium">{processingProgress.message}</span>
              <span>{processingProgress.progress}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2.5">
              <div
                className="bg-green-600 h-2.5 rounded-full transition-all duration-300"
                style={{ width: `${processingProgress.progress}%` }}
              ></div>
            </div>
          </div>
        )}

        {/* Video Player */}
        {video.status === 'safe' || video.status === 'flagged' ? (
          <div className="mb-6">
            <video
              controls
              className="w-full rounded-lg"
              src={videoUrl}
            >
              Your browser does not support the video tag.
            </video>
          </div>
        ) : (
          <div className="mb-6 bg-gray-100 rounded-lg p-8 text-center">
            <p className="text-gray-600">
              Video is still processing. Please wait for processing to complete.
            </p>
            {processingProgress && (
              <div className="mt-4">
                <div className="text-sm text-gray-500">{processingProgress.message}</div>
                <div className="mt-2 w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${processingProgress.progress}%` }}
                  ></div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Video Details */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Video Information</h2>
            <dl className="space-y-2">
              <div className="flex justify-between">
                <dt className="text-sm font-medium text-gray-500">File Size</dt>
                <dd className="text-sm text-gray-900">{formatFileSize(video.size)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-sm font-medium text-gray-500">Duration</dt>
                <dd className="text-sm text-gray-900">{formatDuration(video.duration)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-sm font-medium text-gray-500">Format</dt>
                <dd className="text-sm text-gray-900">{video.mimeType}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-sm font-medium text-gray-500">Uploaded</dt>
                <dd className="text-sm text-gray-900">
                  {new Date(video.uploadedAt).toLocaleString()}
                </dd>
              </div>
            </dl>
          </div>

          {video.metadata && (
            <div>
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Metadata</h2>
              <dl className="space-y-2">
                {video.metadata.width && (
                  <div className="flex justify-between">
                    <dt className="text-sm font-medium text-gray-500">Resolution</dt>
                    <dd className="text-sm text-gray-900">
                      {video.metadata.width} × {video.metadata.height}
                    </dd>
                  </div>
                )}
                {video.metadata.codec && (
                  <div className="flex justify-between">
                    <dt className="text-sm font-medium text-gray-500">Codec</dt>
                    <dd className="text-sm text-gray-900">{video.metadata.codec}</dd>
                  </div>
                )}
                {video.safetyScore !== null && (
                  <div className="flex justify-between">
                    <dt className="text-sm font-medium text-gray-500">Safety Score</dt>
                    <dd className="text-sm text-gray-900">{video.safetyScore}/100</dd>
                  </div>
                )}
              </dl>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default VideoDetail;

