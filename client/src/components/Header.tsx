
import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { UserIcon, SearchIcon, VideoIcon, BellIcon, MenuIcon } from "@/components/Icons";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface HeaderProps {
  onUploadClick?: () => void;
}

export default function Header({ onUploadClick }: HeaderProps) {
  const [location] = useLocation();
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [showMobileMenu, setShowMobileMenu] = useState(false);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      window.location.href = `/search?q=${encodeURIComponent(searchQuery)}`;
    }
  };

  return (
    <>
      {/* YouTube-style Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm">
        <div className="flex items-center justify-between h-14 px-4">
          {/* Left Section - Logo */}
          <div className="flex items-center space-x-4">
            <Button
              variant="ghost"
              size="sm"
              className="p-2 hover:bg-gray-100 rounded-full"
              onClick={() => setShowMobileMenu(!showMobileMenu)}
            >
              <MenuIcon size={20} className="text-gray-600" />
            </Button>
            
            <Link href="/" className="flex items-center space-x-2">
              <div className="bg-red-600 text-white w-8 h-8 rounded flex items-center justify-center font-bold text-sm">
                VT
              </div>
              <span className="font-inter font-bold text-xl text-gray-800 hidden sm:block">VietTube</span>
            </Link>
          </div>

          {/* Center Section - Search */}
          <div className="flex-1 max-w-2xl mx-4">
            <form onSubmit={handleSearch} className="flex">
              <div className="flex-1 relative">
                <Input
                  type="text"
                  placeholder="Tìm kiếm video, người tạo nội dung..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full h-10 border-gray-300 rounded-l-full rounded-r-none border-r-0 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 pl-4"
                />
              </div>
              <Button
                type="submit"
                className="h-10 px-6 bg-gray-50 hover:bg-gray-100 border border-gray-300 border-l-0 rounded-r-full rounded-l-none text-gray-600"
              >
                <SearchIcon size={20} />
              </Button>
            </form>
          </div>

          {/* Right Section - Actions & User */}
          <div className="flex items-center space-x-2">
            {user ? (
              <>
                {/* Upload Button */}
                {onUploadClick && (
                  <Button
                    onClick={onUploadClick}
                    variant="ghost"
                    size="sm"
                    className="hidden sm:flex items-center space-x-2 hover:bg-gray-100 rounded-full p-2"
                  >
                    <VideoIcon size={20} className="text-gray-600" />
                    <span className="text-sm font-medium">Tạo</span>
                  </Button>
                )}

                {/* Notifications */}
                <Button
                  variant="ghost"
                  size="sm"
                  className="p-2 hover:bg-gray-100 rounded-full relative"
                >
                  <BellIcon size={20} className="text-gray-600" />
                  <span className="absolute -top-1 -right-1 bg-red-600 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center">3</span>
                </Button>

                {/* User Menu */}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="sm" className="p-1 rounded-full">
                      <img 
                        src={user?.profileImageUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.firstName || 'User')}&background=ef4444&color=fff`}
                        alt="User Avatar" 
                        className="w-8 h-8 rounded-full object-cover"
                      />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-64">
                    <div className="flex items-center space-x-3 p-3">
                      <img 
                        src={user?.profileImageUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.firstName || 'User')}&background=ef4444&color=fff`}
                        alt="User Avatar" 
                        className="w-10 h-10 rounded-full object-cover"
                      />
                      <div>
                        <p className="font-medium">{user?.firstName} {user?.lastName}</p>
                        <p className="text-sm text-gray-500">{user?.email}</p>
                      </div>
                    </div>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem>
                      <UserIcon size={16} className="mr-2" />
                      Kênh của bạn
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                      <VideoIcon size={16} className="mr-2" />
                      Video của bạn
                    </DropdownMenuItem>
                    {user?.isAdmin && (
                      <DropdownMenuItem onClick={() => window.location.href = '/admin'}>
                        <i className="fas fa-shield-alt mr-2"></i>
                        Quản trị
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => window.location.href = '/api/logout'}>
                      <i className="fas fa-sign-out-alt mr-2"></i>
                      Đăng xuất
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </>
            ) : (
              <Button
                onClick={() => window.location.href = '/auth'}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-full"
              >
                <UserIcon size={16} className="mr-2" />
                Đăng nhập
              </Button>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Menu Overlay */}
      {showMobileMenu && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-40 sm:hidden" onClick={() => setShowMobileMenu(false)}>
          <div className="fixed left-0 top-0 bottom-0 w-64 bg-white shadow-xl" onClick={(e) => e.stopPropagation()}>
            <div className="p-4">
              <div className="flex items-center space-x-2 mb-6">
                <div className="bg-red-600 text-white w-8 h-8 rounded flex items-center justify-center font-bold text-sm">
                  VT
                </div>
                <span className="font-inter font-bold text-xl text-gray-800">VietTube</span>
              </div>
              
              {user && (
                <>
                  <div className="flex items-center space-x-3 mb-6 p-3 bg-gray-50 rounded-lg">
                    <img 
                      src={user?.profileImageUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.firstName || 'User')}&background=ef4444&color=fff`}
                      alt="User Avatar" 
                      className="w-10 h-10 rounded-full object-cover"
                    />
                    <div>
                      <p className="font-medium">{user?.firstName} {user?.lastName}</p>
                      <p className="text-sm text-gray-500">Xem kênh</p>
                    </div>
                  </div>

                  {onUploadClick && (
                    <Button
                      onClick={onUploadClick}
                      className="w-full bg-red-600 hover:bg-red-700 text-white mb-4"
                    >
                      <VideoIcon size={20} className="mr-2" />
                      Tạo video
                    </Button>
                  )}
                </>
              )}

              <nav className="space-y-2">
                <Link href="/" className="flex items-center space-x-3 p-2 hover:bg-gray-100 rounded">
                  <i className="fas fa-home w-6"></i>
                  <span>Trang chủ</span>
                </Link>
                <Link href="/trending" className="flex items-center space-x-3 p-2 hover:bg-gray-100 rounded">
                  <i className="fas fa-fire w-6"></i>
                  <span>Thịnh hành</span>
                </Link>
                <Link href="/subscriptions" className="flex items-center space-x-3 p-2 hover:bg-gray-100 rounded">
                  <i className="fas fa-play w-6"></i>
                  <span>Kênh đăng ký</span>
                </Link>
                {user && (
                  <Link href="/library" className="flex items-center space-x-3 p-2 hover:bg-gray-100 rounded">
                    <i className="fas fa-folder w-6"></i>
                    <span>Thư viện</span>
                  </Link>
                )}
              </nav>

              {user && (
                <div className="border-t border-gray-200 pt-4 mt-4">
                  <Button
                    variant="ghost"
                    onClick={() => window.location.href = '/api/logout'}
                    className="w-full justify-start text-red-600 hover:text-red-700 hover:bg-red-50"
                  >
                    <i className="fas fa-sign-out-alt mr-3"></i>
                    Đăng xuất
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
