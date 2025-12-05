import React from 'react';
import { Strain } from '../types';
import { Activity, Droplet } from 'lucide-react';

interface StrainCardProps {
  strain: Strain;
  onClick: (strain: Strain) => void;
}

const StrainCard: React.FC<StrainCardProps> = ({ strain, onClick }) => {
  return (
    <div 
      onClick={() => onClick(strain)}
      className="bg-white rounded-xl shadow-sm hover:shadow-md transition-all duration-300 cursor-pointer overflow-hidden border border-gray-100 group"
    >
      <div className="h-48 overflow-hidden relative">
        <img 
          src={strain.img_url || 'https://picsum.photos/400/300'} 
          alt={strain.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          onError={(e) => {
            (e.target as HTMLImageElement).src = 'https://picsum.photos/400/300';
          }}
        />
        <div className="absolute top-2 right-2 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold text-gray-700 shadow-sm uppercase tracking-wide">
          {strain.type}
        </div>
      </div>
      <div className="p-5">
        <h3 className="text-lg font-bold text-gray-900 mb-2">{strain.name}</h3>
        <div className="flex items-center space-x-4 mb-3 text-sm text-gray-600">
          <div className="flex items-center">
            <Activity className="w-4 h-4 text-green-500 mr-1" />
            <span>{strain.thc_level} THC</span>
          </div>
          {strain.most_common_terpene && (
            <div className="flex items-center">
              <Droplet className="w-4 h-4 text-blue-500 mr-1" />
              <span className="truncate max-w-[100px]">{strain.most_common_terpene}</span>
            </div>
          )}
        </div>
        <p className="text-gray-500 text-sm line-clamp-3 leading-relaxed">
          {strain.description}
        </p>
      </div>
    </div>
  );
};

export default StrainCard;