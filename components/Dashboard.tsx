import React, { useState, useMemo } from 'react';
import { Strain } from '../types';
import StrainCard from './StrainCard';
import { Upload, Download, Search, Leaf, LayoutGrid, List as ListIcon, ChevronLeft, ChevronRight, Filter } from 'lucide-react';

interface DashboardProps {
  strains: Strain[];
  onStrainSelect: (strain: Strain) => void;
  onStrainsUpdate: (strains: Strain[]) => void;
  onLogout: () => void;
}

const ITEMS_PER_PAGE = 9;

const Dashboard: React.FC<DashboardProps> = ({ strains, onStrainSelect, onStrainsUpdate, onLogout }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<'All' | 'Indica' | 'Sativa' | 'Hybrid'>('All');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(false);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setLoading(true);
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const json = JSON.parse(e.target?.result as string);
        if (Array.isArray(json)) {
          onStrainsUpdate(json);
        } else {
          alert("Invalid JSON format. Expected an array of strains.");
        }
      } catch (error) {
        alert("Error parsing JSON file");
      } finally {
        setLoading(false);
      }
    };
    reader.readAsText(file);
  };

  const handleExport = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(strains, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", "updated_strains.json");
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  // Filter and Search Logic
  const filteredStrains = useMemo(() => {
    return strains.filter(strain => {
      const matchesSearch = strain.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            strain.type.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesFilter = filterType === 'All' || strain.type.toLowerCase() === filterType.toLowerCase();
      return matchesSearch && matchesFilter;
    });
  }, [strains, searchTerm, filterType]);

  // Pagination Logic
  const totalPages = Math.ceil(filteredStrains.length / ITEMS_PER_PAGE);
  const paginatedStrains = filteredStrains.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Navbar */}
      <nav className="bg-white border-b border-gray-200 sticky top-0 z-30 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center cursor-pointer" onClick={() => window.location.reload()}>
              <Leaf className="h-8 w-8 text-green-600" />
              <span className="ml-2 text-xl font-bold text-gray-900">StrainSense</span>
            </div>
            <div className="flex items-center space-x-4">
              <button 
                onClick={onLogout}
                className="text-gray-500 hover:text-gray-700 px-3 py-2 rounded-md text-sm font-medium transition-colors"
              >
                Sign out
              </button>
              <div className="h-8 w-8 rounded-full bg-green-100 flex items-center justify-center text-green-700 font-bold border border-green-200 shadow-sm">
                A
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Controls Header */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 mb-8">
          <div className="flex flex-col space-y-4">
            
            {/* Top Row: Search and File Ops */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="relative flex-1 max-w-lg">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Search className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="text"
                  className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg leading-5 bg-white placeholder-gray-500 text-black focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-green-500 focus:border-green-500 sm:text-sm transition duration-150 ease-in-out"
                  placeholder="Search strains..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>

              <div className="flex items-center space-x-3">
                <label className="flex items-center space-x-2 px-4 py-2 border border-gray-300 rounded-lg shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 cursor-pointer transition-colors">
                  <Upload className="h-4 w-4" />
                  <span>Import JSON</span>
                  <input type="file" accept=".json" onChange={handleFileUpload} className="hidden" />
                </label>
                
                {strains.length > 0 && (
                  <button 
                    onClick={handleExport}
                    className="flex items-center space-x-2 px-4 py-2 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700 transition-colors"
                  >
                    <Download className="h-4 w-4" />
                    <span>Export</span>
                  </button>
                )}
              </div>
            </div>

            {/* Bottom Row: Filters and View Toggle */}
            {strains.length > 0 && (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-gray-50">
                
                {/* Filters */}
                <div className="flex items-center space-x-2 overflow-x-auto pb-2 sm:pb-0">
                  <Filter className="h-4 w-4 text-gray-400 mr-2 flex-shrink-0" />
                  {(['All', 'Indica', 'Sativa', 'Hybrid'] as const).map((type) => (
                    <button
                      key={type}
                      onClick={() => { setFilterType(type); setCurrentPage(1); }}
                      className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                        filterType === type 
                          ? 'bg-green-100 text-green-800 ring-1 ring-green-300' 
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>

                {/* View Toggles */}
                <div className="flex items-center bg-gray-100 p-1 rounded-lg self-start sm:self-auto">
                  <button
                    onClick={() => setViewMode('grid')}
                    className={`p-1.5 rounded-md transition-all ${
                      viewMode === 'grid' ? 'bg-white shadow-sm text-green-600' : 'text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    <LayoutGrid className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => setViewMode('list')}
                    className={`p-1.5 rounded-md transition-all ${
                      viewMode === 'list' ? 'bg-white shadow-sm text-green-600' : 'text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    <ListIcon className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Empty State */}
        {strains.length === 0 && !loading && (
          <div className="text-center py-20 bg-white rounded-xl border-2 border-dashed border-gray-200">
            <Upload className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">No strains loaded</h3>
            <p className="mt-1 text-sm text-gray-500">Upload a JSON file to view the dashboard.</p>
            <div className="mt-6">
              <label className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700 cursor-pointer transition-colors">
                <Upload className="-ml-1 mr-2 h-5 w-5" aria-hidden="true" />
                Upload File
                <input type="file" accept=".json" onChange={handleFileUpload} className="hidden" />
              </label>
            </div>
          </div>
        )}

        {/* Content Display */}
        {viewMode === 'grid' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {paginatedStrains.map((strain, index) => (
              <StrainCard 
                key={`${strain.name}-${index}`} 
                strain={strain} 
                onClick={onStrainSelect} 
              />
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
             <ul className="divide-y divide-gray-200">
              {paginatedStrains.map((strain, index) => (
                <li 
                  key={`${strain.name}-${index}`}
                  onClick={() => onStrainSelect(strain)}
                  className="hover:bg-gray-50 transition-colors cursor-pointer p-4 flex items-center space-x-4"
                >
                  <img 
                    src={strain.img_url || 'https://picsum.photos/100/100'} 
                    alt={strain.name}
                    className="h-16 w-16 rounded-lg object-cover bg-gray-100"
                    onError={(e) => { (e.target as HTMLImageElement).src = 'https://picsum.photos/100/100'; }}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center space-x-2 mb-1">
                      <p className="text-sm font-bold text-gray-900 truncate">{strain.name}</p>
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800">
                        {strain.type}
                      </span>
                    </div>
                    <p className="text-sm text-gray-500 truncate">{strain.most_common_terpene} • {strain.thc_level} THC</p>
                    <p className="text-xs text-gray-400 mt-1 line-clamp-1">{strain.description}</p>
                  </div>
                  <ChevronRight className="h-5 w-5 text-gray-400" />
                </li>
              ))}
             </ul>
          </div>
        )}

        {/* Pagination */}
        {filteredStrains.length > 0 && (
           <div className="mt-8 flex items-center justify-between border-t border-gray-200 pt-6">
            <div className="flex-1 flex justify-between sm:hidden">
              <button
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
                className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Previous
              </button>
              <button
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
                className="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next
              </button>
            </div>
            <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
              <div>
                <p className="text-sm text-gray-700">
                  Showing <span className="font-medium">{(currentPage - 1) * ITEMS_PER_PAGE + 1}</span> to <span className="font-medium">{Math.min(currentPage * ITEMS_PER_PAGE, filteredStrains.length)}</span> of <span className="font-medium">{filteredStrains.length}</span> results
                </p>
              </div>
              <div>
                <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px" aria-label="Pagination">
                  <button
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <span className="sr-only">Previous</span>
                    <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                  </button>
                  {/* Page Numbers */}
                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    // Logic to show simplified pagination if too many pages
                    let pageNum = i + 1;
                    if (totalPages > 5) {
                        if (currentPage > 3) {
                             pageNum = currentPage - 2 + i;
                        }
                        if (pageNum > totalPages) pageNum = totalPages - (4 - i);
                    }
                    
                    return (
                        <button
                            key={pageNum}
                            onClick={() => handlePageChange(pageNum)}
                            aria-current={currentPage === pageNum ? 'page' : undefined}
                            className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium ${
                            currentPage === pageNum
                                ? 'z-10 bg-green-50 border-green-500 text-green-600'
                                : 'bg-white border-gray-300 text-gray-500 hover:bg-gray-50'
                            }`}
                        >
                            {pageNum}
                        </button>
                    )
                  })}
                  <button
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <span className="sr-only">Next</span>
                    <ChevronRight className="h-5 w-5" aria-hidden="true" />
                  </button>
                </nav>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default Dashboard;