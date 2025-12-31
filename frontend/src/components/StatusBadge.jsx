const StatusBadge = ({ status, safetyStatus }) => {
  const getStatusColor = () => {
    if (safetyStatus === 'flagged') return 'bg-red-100 text-red-800';
    if (safetyStatus === 'safe') return 'bg-green-100 text-green-800';
    if (status === 'processing' || status === 'analyzing') return 'bg-yellow-100 text-yellow-800';
    if (status === 'failed') return 'bg-red-100 text-red-800';
    if (status === 'pending') return 'bg-gray-100 text-gray-800';
    return 'bg-blue-100 text-blue-800';
  };

  const getStatusText = () => {
    if (safetyStatus === 'flagged') return 'Flagged';
    if (safetyStatus === 'safe') return 'Safe';
    return status.charAt(0).toUpperCase() + status.slice(1);
  };

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor()}`}>
      {getStatusText()}
    </span>
  );
};

export default StatusBadge;

