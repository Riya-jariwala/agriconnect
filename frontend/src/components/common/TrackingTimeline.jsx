import React from 'react';
import { FaCheckCircle, FaMapMarkerAlt } from 'react-icons/fa';

const STAGES = [
  { key: 'assigned',         label: 'Assigned' },
  { key: 'picked_up',        label: 'Picked Up' },
  { key: 'in_transit',       label: 'In Transit' },
  { key: 'out_for_delivery', label: 'Out for Delivery' },
  { key: 'delivered',        label: 'Delivered' },
];

const formatTimestamp = (dateStr) =>
  new Date(dateStr).toLocaleString([], { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });

const TrackingTimeline = ({ delivery }) => {
  const currentIndex = STAGES.findIndex((s) => s.key === delivery.status);

  return (
    <div>
      {/* Horizontal Progress Stages */}
      <div className="flex items-center justify-between mb-8 overflow-x-auto pb-2">
        {STAGES.map((stage, i) => {
          const isDone   = i <= currentIndex;
          const isActive = i === currentIndex;
          return (
            <React.Fragment key={stage.key}>
              <div className="flex flex-col items-center flex-shrink-0 min-w-[70px]">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold
                  ${isDone ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-400'}
                  ${isActive ? 'ring-4 ring-primary-100' : ''}`}>
                  {isDone ? <FaCheckCircle /> : i + 1}
                </div>
                <span className={`text-[11px] mt-1 text-center ${isDone ? 'text-gray-900 font-medium' : 'text-gray-400'}`}>
                  {stage.label}
                </span>
              </div>
              {i < STAGES.length - 1 && (
                <div className={`flex-1 h-0.5 mx-1 ${i < currentIndex ? 'bg-primary-600' : 'bg-gray-200'}`} />
              )}
            </React.Fragment>
          );
        })}
      </div>

      {/* Tracking Log */}
      <div className="space-y-4">
        {[...delivery.trackingUpdates].reverse().map((update, i) => (
          <div key={update._id || i} className="flex gap-3">
            <div className="flex flex-col items-center">
              <div className={`w-3 h-3 rounded-full ${i === 0 ? 'bg-primary-600' : 'bg-gray-300'}`} />
              {i < delivery.trackingUpdates.length - 1 && <div className="w-0.5 flex-1 bg-gray-200 my-1" />}
            </div>
            <div className="pb-4">
              <p className="text-sm font-medium text-gray-900 capitalize">{update.status.replace('_', ' ')}</p>
              {update.location && (
                <p className="text-xs text-gray-500 flex items-center gap-1 mt-0.5">
                  <FaMapMarkerAlt className="text-[10px]" /> {update.location}
                </p>
              )}
              {update.description && <p className="text-xs text-gray-400 mt-0.5">{update.description}</p>}
              <p className="text-[11px] text-gray-300 mt-1">{formatTimestamp(update.timestamp)}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default TrackingTimeline;
