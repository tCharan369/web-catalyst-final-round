import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { 
  FileText, 
  Link as LinkIcon, 
  BookOpen, 
  Download, 
  Eye,
  Filter,
  Search,
  Plus
} from 'lucide-react';

interface Resource {
  _id: string;
  title: string;
  description: string;
  type: 'pdf' | 'link' | 'text';
  subject: string;
  grade?: string;
  downloads: number;
  uploadedBy: {
    name: string;
  };
  createdAt: string;
  filePath?: string;
  fileUrl?: string;
}

const Materials: React.FC = () => {
  const { user } = useAuth();
  const [resources, setResources] = useState<Resource[]>([]);
  const [filteredResources, setFilteredResources] = useState<Resource[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('');
  const [showUploadForm, setShowUploadForm] = useState(false);
  const [loading, setLoading] = useState(true);

  const API_BASE = "http://localhost:5000"; // backend URL

  // Fetch resources from backend
  useEffect(() => {
    const fetchResources = async () => {
      try {
        const res = await fetch(`${API_BASE}/api/resources`);
        const data = await res.json();
        setResources(data);
        setFilteredResources(data);
        setLoading(false);
      } catch (err) {
        console.error("Failed to fetch resources", err);
        setLoading(false);
      }
    };
    fetchResources();
  }, []);

  // Filter resources
  useEffect(() => {
    let filtered = resources;

    if (searchTerm) {
      filtered = filtered.filter(resource =>
        resource.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        resource.description.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (selectedSubject) {
      filtered = filtered.filter(resource => resource.subject === selectedSubject);
    }

    setFilteredResources(filtered);
  }, [searchTerm, selectedSubject, resources]);

  // Dynamically extract subjects from resources
  const subjects = Array.from(new Set(resources.map(r => r.subject).filter(Boolean)));

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'pdf': return FileText;
      case 'link': return LinkIcon;
      case 'text': return BookOpen;
      default: return FileText;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'pdf': return 'text-red-600 bg-red-100';
      case 'link': return 'text-blue-600 bg-blue-100';
      case 'text': return 'text-green-600 bg-green-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getResourceUrl = (resource: Resource) => {
    // Prefer fileUrl, fallback to filePath
    if (resource.fileUrl) return `${API_BASE}${resource.fileUrl}`;
    if (resource.filePath) return `${API_BASE}${resource.filePath}`;
    return null;
  };

  const handleDownload = (resource: Resource) => {
    const url = getResourceUrl(resource);
    if (url) {
      const link = document.createElement("a");
      link.href = url;
      link.download = resource.title || "resource.pdf";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const handleView = (resource: Resource) => {
    const url = getResourceUrl(resource);
    if (url) {
      window.open(url, "_blank");
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Study Materials</h1>
          <p className="text-gray-600 mt-2">
            {user?.role === 'teacher' 
              ? 'Upload and manage educational resources for your students'
              : 'Access educational resources shared by your teachers'
            }
          </p>
        </div>
        
        {user?.role === 'teacher' && (
          <button
            onClick={() => setShowUploadForm(true)}
            className="mt-4 md:mt-0 flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all duration-200 shadow-lg hover:shadow-xl"
          >
            <Plus className="h-5 w-5" />
            <span>Upload Resource</span>
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg p-6 shadow-lg border border-gray-100">
        <div className="flex flex-col md:flex-row gap-4">
          {/* Search with filter button */}
          <div className="flex-1 relative flex items-center">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search materials by title..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
            <button
              type="button"
              onClick={() => {
                // Filter by title only when button is clicked
                setFilteredResources(
                  resources.filter(resource =>
                    resource.title.toLowerCase().includes(searchTerm.toLowerCase())
                  )
                );
              }}
              className="ml-2 flex items-center px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200"
            >
              <Filter className="h-5 w-5 mr-1" />
              <span>Filter</span>
            </button>
          </div>

          {/* Subject Filter */}
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <select
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
              className="pl-10 pr-8 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 appearance-none min-w-40"
            >
              <option value="">All Subjects</option>
              {subjects.map(subject => (
                <option key={subject} value={subject}>{subject}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Resources Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredResources.map((resource) => {
          const TypeIcon = getTypeIcon(resource.type);
          const typeColor = getTypeColor(resource.type);
          
          return (
            <div
              key={resource._id}
              className="bg-white rounded-xl p-6 shadow-lg hover:shadow-xl transition-all duration-200 border border-gray-100 group"
            >
              {/* Header */}
              <div className="flex items-start justify-between mb-4">
                <div className={`w-12 h-12 ${typeColor} rounded-lg flex items-center justify-center`}>
                  <TypeIcon className="h-6 w-6" />
                </div>
                <span className="text-xs font-medium text-gray-500 bg-gray-100 px-2 py-1 rounded">
                  {resource.subject}
                </span>
              </div>

              {/* Content */}
              <h3 className="text-lg font-semibold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors duration-200">
                {resource.title}
              </h3>
              <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                {resource.description}
              </p>

              {/* Meta Info */}
              <div className="flex items-center justify-between text-xs text-gray-500 mb-4">
                <span>By {typeof resource.uploadedBy === 'object' && resource.uploadedBy?.name ? String(resource.uploadedBy.name) : String(resource.uploadedBy || "Unknown")}</span>
                <span>{resource.downloads ?? 0} downloads</span>
              </div>

              {/* Actions */}
              <div className="flex items-center space-x-2">
                {/* Download/View for all resource types with fileUrl/filePath */}
                {(resource.fileUrl || resource.filePath) && (
                  <>
                    <button
                      onClick={() => handleDownload(resource)}
                      className="flex-1 flex items-center justify-center space-x-1 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200"
                    >
                      <Download className="h-4 w-4" />
                      <span>Download</span>
                    </button>
                    <button
                      onClick={() => handleView(resource)}
                      className="flex-1 flex items-center justify-center space-x-1 px-3 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors duration-200"
                    >
                      <Eye className="h-4 w-4" />
                      <span>View</span>
                    </button>
                  </>
                )}
                {/* For link type, show open link */}
                {resource.type === 'link' && resource.description && (
                  <a
                    href={resource.description}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 flex items-center justify-center space-x-1 px-3 py-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors duration-200"
                  >
                    <LinkIcon className="h-4 w-4" />
                    <span>Open Link</span>
                  </a>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {filteredResources.length === 0 && (
        <div className="text-center py-12">
          <BookOpen className="mx-auto h-12 w-12 text-gray-400 mb-4" />
          <p className="text-gray-500 text-lg">No materials found</p>
          <p className="text-gray-400">Try adjusting your search or filters</p>
        </div>
      )}
    </div>
  );
};

export default Materials;
