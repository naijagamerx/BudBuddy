import React, { useState, useEffect, useRef } from 'react';
import { Strain } from '../types';
import { ArrowLeft, Save, Wand2, RefreshCw, Leaf } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { rewriteDescription, completeStrainInfo } from '../services/geminiService';

interface StrainDetailProps {
  strain: Strain;
  onClose: () => void;
  onSave: (updatedStrain: Strain) => void;
}

const StrainDetail: React.FC<StrainDetailProps> = ({ strain, onClose, onSave }) => {
  const [editedStrain, setEditedStrain] = useState<Strain>(strain);
  const [isProcessing, setIsProcessing] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = textareaRef.current.scrollHeight + 'px';
    }
  }, [editedStrain.description]);

  // Transform effects for chart
  const effectsData = Object.entries(editedStrain.effects || {}).map(([name, value]) => ({
    name: name.charAt(0).toUpperCase() + name.slice(1).replace('_', ' '),
    value: parseInt((value as string).replace('%', '')) || 0,
  })).sort((a, b) => b.value - a.value).slice(0, 8); // Top 8 effects for chart

  const handleInputChange = (field: keyof Strain, value: string) => {
    setEditedStrain(prev => ({ ...prev, [field]: value }));
  };

  const handleRewrite = async () => {
    setIsProcessing(true);
    setAiError(null);
    try {
      const newDesc = await rewriteDescription(editedStrain.name, editedStrain.description);
      handleInputChange('description', newDesc);
    } catch (err) {
        setAiError("Failed to rewrite description. Check API Key.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCompleteInfo = async () => {
    setIsProcessing(true);
    setAiError(null);
    try {
      const info = await completeStrainInfo(editedStrain);
      setEditedStrain(prev => ({
        ...prev,
        ...info
      }));
    } catch (err) {
      setAiError("Failed to complete info.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleEffectChange = (key: string, value: string) => {
    setEditedStrain(prev => ({
        ...prev,
        effects: {
            ...prev.effects,
            [key]: value
        }
    }));
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
       {/* Navbar */}
       <nav className="bg-white border-b border-gray-200 sticky top-0 z-30 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center cursor-pointer" onClick={onClose}>
              <Leaf className="h-8 w-8 text-green-600" />
              <span className="ml-2 text-xl font-bold text-gray-900">StrainSense</span>
            </div>
          </div>
        </div>
      </nav>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Navigation & Actions */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 gap-4">
            <button 
                onClick={onClose}
                className="flex items-center text-gray-600 hover:text-green-600 transition-colors font-medium"
            >
                <ArrowLeft className="w-5 h-5 mr-2" />
                Back to Dashboard
            </button>
            <div className="flex items-center space-x-3">
                 <button 
                  onClick={handleCompleteInfo}
                  disabled={isProcessing}
                  className="flex items-center space-x-2 px-4 py-2 bg-blue-50 text-blue-600 border border-blue-200 rounded-lg hover:bg-blue-100 transition-colors shadow-sm text-sm font-medium"
                >
                  {isProcessing ? <RefreshCw className="w-4 h-4 animate-spin"/> : <Wand2 className="w-4 h-4" />}
                  <span>Autofill Info</span>
                </button>
                <button 
                    onClick={() => onSave(editedStrain)}
                    className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors shadow-sm font-medium"
                >
                    <Save className="w-4 h-4" />
                    <span>Save Changes</span>
                </button>
            </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="grid grid-cols-1 lg:grid-cols-3">
                
                {/* Left Column: Image & Basic Info */}
                <div className="lg:col-span-1 bg-gray-50 border-b lg:border-b-0 lg:border-r border-gray-200 p-6 lg:p-8">
                    <div className="aspect-square rounded-xl overflow-hidden shadow-md mb-8 bg-white">
                         <img 
                            src={editedStrain.img_url || 'https://picsum.photos/600/600'} 
                            alt={editedStrain.name}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                                (e.target as HTMLImageElement).src = 'https://picsum.photos/600/600';
                            }}
                        />
                    </div>
                    
                    <div className="space-y-6">
                        <div>
                            <label className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1 block">Strain Name</label>
                            <input 
                                type="text" 
                                value={editedStrain.name}
                                onChange={(e) => handleInputChange('name', e.target.value)}
                                className="block w-full border-gray-300 rounded-lg shadow-sm focus:ring-green-500 focus:border-green-500 text-2xl font-bold text-black bg-white p-2"
                            />
                        </div>
                         <div className="grid grid-cols-1 gap-6">
                             <div>
                                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1 block">Type</label>
                                <select 
                                    value={editedStrain.type}
                                    onChange={(e) => handleInputChange('type', e.target.value)}
                                    className="block w-full border-gray-300 rounded-lg shadow-sm focus:ring-green-500 focus:border-green-500 text-base text-black bg-white p-2"
                                >
                                    <option>Hybrid</option>
                                    <option>Sativa</option>
                                    <option>Indica</option>
                                </select>
                             </div>
                             <div>
                                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1 block">THC Level</label>
                                <input 
                                type="text" 
                                value={editedStrain.thc_level}
                                onChange={(e) => handleInputChange('thc_level', e.target.value)}
                                className="block w-full border-gray-300 rounded-lg shadow-sm focus:ring-green-500 focus:border-green-500 text-base text-black bg-white p-2"
                                />
                            </div>
                            <div>
                                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1 block">Most Common Terpene</label>
                                <input 
                                type="text" 
                                value={editedStrain.most_common_terpene || ''}
                                onChange={(e) => handleInputChange('most_common_terpene', e.target.value)}
                                className="block w-full border-gray-300 rounded-lg shadow-sm focus:ring-green-500 focus:border-green-500 text-base text-black bg-white p-2"
                                placeholder="e.g. Myrcene"
                                />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Column: Details & Analytics */}
                <div className="lg:col-span-2 p-6 lg:p-8 space-y-8">
                     {/* Description */}
                     <section>
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-lg font-bold text-gray-900">Description</h3>
                            <button 
                                onClick={handleRewrite}
                                disabled={isProcessing}
                                className="flex items-center space-x-1 text-xs font-bold text-purple-600 hover:text-purple-700 bg-purple-50 hover:bg-purple-100 px-3 py-1.5 rounded-full transition-colors uppercase tracking-wide"
                            >
                                {isProcessing ? <RefreshCw className="w-3 h-3 animate-spin"/> : <Wand2 className="w-3 h-3" />}
                                <span>AI Rewrite</span>
                            </button>
                        </div>
                        <textarea 
                            ref={textareaRef}
                            value={editedStrain.description}
                            onChange={(e) => handleInputChange('description', e.target.value)}
                            className="w-full p-4 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent resize-none text-black leading-relaxed text-base bg-gray-50 min-h-[120px] overflow-hidden"
                            placeholder="Strain description..."
                        />
                        {aiError && <p className="text-red-500 text-sm mt-2">{aiError}</p>}
                    </section>

                    {/* Chart */}
                    <section className="h-64 w-full">
                        <h3 className="text-lg font-bold text-gray-900 mb-4">Top Reported Effects</h3>
                        <div className="w-full h-full bg-gray-50 rounded-xl p-4 border border-gray-100">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart
                                    data={effectsData}
                                    layout="vertical"
                                    margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                                >
                                    <XAxis type="number" hide />
                                    <YAxis 
                                        dataKey="name" 
                                        type="category" 
                                        width={100} 
                                        tick={{fontSize: 12, fill: '#1f2937', fontWeight: 500}}
                                        axisLine={false}
                                        tickLine={false}
                                    />
                                    <Tooltip 
                                        cursor={{fill: 'transparent'}}
                                        contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                    />
                                    <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={20}>
                                        {effectsData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={index % 2 === 0 ? '#16a34a' : '#86efac'} />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </section>

                    {/* All Effects List */}
                    <section>
                         <h3 className="text-lg font-bold text-gray-900 mb-4">Detailed Effects Breakdown</h3>
                         <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                            {Object.entries(editedStrain.effects || {}).map(([key, value]) => {
                                const numericValue = parseInt((value as string).replace('%', '')) || 0;
                                return (
                                    <div key={key} className="relative group bg-white rounded-xl border border-gray-100 p-4 hover:shadow-md transition-shadow">
                                        <div className="flex justify-between items-center mb-2">
                                            <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                                                {key.replace(/_/g, ' ')}
                                            </label>
                                        </div>
                                        <div className="relative">
                                            <input
                                                type="text"
                                                value={value as string}
                                                onChange={(e) => handleEffectChange(key, e.target.value)}
                                                className="block w-full border-b border-gray-200 focus:border-green-500 focus:ring-0 bg-transparent text-xl font-bold text-gray-900 p-0 pb-1"
                                            />
                                        </div>
                                        {/* Visual Bar */}
                                        <div className="mt-3 h-1.5 w-full bg-gray-100 rounded-full overflow-hidden">
                                            <div 
                                                className="h-full bg-gradient-to-r from-green-400 to-emerald-600 rounded-full transition-all duration-500"
                                                style={{ width: `${Math.min(numericValue, 100)}%` }}
                                            />
                                        </div>
                                    </div>
                                );
                            })}
                         </div>
                    </section>
                </div>
            </div>
        </div>
      </main>
    </div>
  );
};

export default StrainDetail;