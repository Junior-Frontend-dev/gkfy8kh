import { Link } from "wouter";
import type { Content } from "@shared/schema";

interface ContentCardProps {
  content: Content;
}

export default function ContentCard({ content }: ContentCardProps) {
  const getContentTypeColor = () => {
    switch (content.contentType) {
      case 'video': return 'bg-red-600';
      case 'image': return 'bg-green-600';
      case 'link': return 'bg-blue-600';
      default: return 'bg-gray-600';
    }
  };

  const getContentTypeLabel = () => {
    switch (content.contentType) {
      case 'video': return 'VIDEO';
      case 'image': return 'HÌNH ẢNH';
      case 'link': return 'LIÊN KẾT';
      default: return 'KHÁC';
    }
  };

  const getStatusColor = () => {
    switch (content.status) {
      case 'approved': return 'bg-green-500';
      case 'pending': return 'bg-orange-500';
      case 'rejected': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const getStatusLabel = () => {
    switch (content.status) {
      case 'approved': return 'Đã duyệt';
      case 'pending': return 'Chờ duyệt';
      case 'rejected': return 'Đã từ chối';
      default: return 'Không xác định';
    }
  };

  const handleClick = () => {
    if (content.contentType === 'link' && content.url) {
      window.open(content.url, '_blank');
    }
  };

  if (content.contentType === 'link') {
    return (
      <div onClick={handleClick} className="cursor-pointer">
        <div className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow">
          <div className="relative">
            <img 
              src={content.thumbnailUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(content.title)}&background=f3f4f6&color=374151&size=400x225`}
              alt={content.title}
              className="w-full h-48 object-cover"
            />
            
            <div className={`absolute top-2 left-2 ${getContentTypeColor()} text-white px-2 py-1 rounded text-xs font-semibold`}>
              {getContentTypeLabel()}
            </div>
            
            <div className={`absolute top-2 right-2 ${getStatusColor()} text-white px-2 py-1 rounded text-xs`}>
              {getStatusLabel()}
            </div>
            
            <div className="absolute inset-0 flex items-center justify-center opacity-0 hover:opacity-100 bg-black bg-opacity-50 transition-opacity">
              <div className="bg-viet-yellow text-viet-black w-12 h-12 rounded-full flex items-center justify-center">
                <i className="fas fa-external-link-alt"></i>
              </div>
            </div>
          </div>
          
          <div className="p-4">
            <h3 className="font-semibold text-lg mb-2 line-clamp-2">{content.title}</h3>
            
            {content.description && (
              <p className="text-sm text-gray-600 line-clamp-2 mb-2">
                {content.description}
              </p>
            )}
            
            {content.url && (
              <div className="text-sm text-blue-600 mb-2 truncate">
                {new URL(content.url).hostname}
              </div>
            )}
            
            <div className="flex items-center text-sm text-gray-500 space-x-4 mb-3">
              <span>{content.views?.toLocaleString('vi-VN') || 0} lượt xem</span>
              <span>{new Date(content.createdAt!).toLocaleDateString('vi-VN')}</span>
            </div>
            
            <div className="flex items-center space-x-4">
              <button className="flex items-center space-x-1 text-green-600 hover:text-green-700">
                <i className="fas fa-thumbs-up"></i>
                <span>{content.likes || 0}</span>
              </button>
              <button className="flex items-center space-x-1 text-red-600 hover:text-red-700">
                <i className="fas fa-thumbs-down"></i>
                <span>{content.dislikes || 0}</span>
              </button>
              <button className="flex items-center space-x-1 text-viet-gray hover:text-viet-black">
                <i className="fas fa-comment"></i>
                <span>0</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <Link href={`/video/${content.id}`}>
      <div className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow">
        <div className="relative">
          <img 
            src={content.thumbnailUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(content.title)}&background=f3f4f6&color=374151&size=400x225`}
            alt={content.title}
            className="w-full h-48 object-cover"
          />
          
          <div className={`absolute top-2 left-2 ${getContentTypeColor()} text-white px-2 py-1 rounded text-xs font-semibold`}>
            {getContentTypeLabel()}
          </div>
          
          <div className={`absolute top-2 right-2 ${getStatusColor()} text-white px-2 py-1 rounded text-xs`}>
            {getStatusLabel()}
          </div>
          
          {content.duration && (
            <div className="absolute bottom-2 right-2 bg-black bg-opacity-70 text-white px-2 py-1 rounded text-sm">
              {content.duration}
            </div>
          )}
          
          <div className="absolute inset-0 flex items-center justify-center opacity-0 hover:opacity-100 bg-black bg-opacity-50 transition-opacity">
            <div className="bg-viet-yellow text-viet-black w-12 h-12 rounded-full flex items-center justify-center">
              <i className={`fas ${content.contentType === 'video' ? 'fa-play ml-1' : 'fa-eye'}`}></i>
            </div>
          </div>
        </div>
        
        <div className="p-4">
          <h3 className="font-semibold text-lg mb-2 line-clamp-2">{content.title}</h3>
          
          {content.description && (
            <p className="text-sm text-gray-600 line-clamp-2 mb-2">
              {content.description}
            </p>
          )}
          
          <div className="flex items-center text-sm text-gray-500 space-x-4 mb-3">
            <span>{content.views?.toLocaleString('vi-VN') || 0} lượt xem</span>
            <span>{new Date(content.createdAt!).toLocaleDateString('vi-VN')}</span>
          </div>
          
          <div className="flex items-center space-x-4">
            <button className="flex items-center space-x-1 text-green-600 hover:text-green-700">
              <i className="fas fa-thumbs-up"></i>
              <span>{content.likes || 0}</span>
            </button>
            <button className="flex items-center space-x-1 text-red-600 hover:text-red-700">
              <i className="fas fa-thumbs-down"></i>
              <span>{content.dislikes || 0}</span>
            </button>
            <button className="flex items-center space-x-1 text-viet-gray hover:text-viet-black">
              <i className="fas fa-comment"></i>
              <span>0</span>
            </button>
          </div>
        </div>
      </div>
    </Link>
  );
}
