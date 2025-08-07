import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import Header from "@/components/Header";
import ContentCard from "@/components/ContentCard";
import UploadModal from "@/components/UploadModal";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { Content } from "@shared/schema";

export default function Home() {
  const { user } = useAuth();
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  const { data: contents = [], isLoading } = useQuery<Content[]>({
    queryKey: ["/api/contents"],
  });

  const categories = [
    { id: "all", label: "Tất cả", icon: "fas fa-th" },
    { id: "video", label: "Video", icon: "fas fa-video" },
    { id: "image", label: "Hình ảnh", icon: "fas fa-image" },
    { id: "link", label: "Liên kết", icon: "fas fa-link" },
  ];

  const filteredContents = selectedCategory === "all" 
    ? contents 
    : contents.filter(content => content.contentType === selectedCategory);

  return (
    <div className="min-h-screen bg-viet-light">
      <Header onUploadClick={() => setShowUploadModal(true)} />

      <main className="container mx-auto px-4 py-6">
        {/* Featured Section */}
        <section className="mb-8">
          <div className="bg-gradient-to-r from-viet-yellow to-viet-orange text-viet-black rounded-xl p-8 mb-6">
            <div className="flex flex-col md:flex-row items-center justify-between">
              <div className="md:w-1/2 mb-4 md:mb-0">
                <h1 className="font-inter font-bold text-4xl mb-4 flex items-center">
                  Xin chào{user?.firstName ? `, ${user.firstName}` : ''}!
                  {user?.isPremium && (
                    <Badge className="ml-3 bg-yellow-600 text-white">
                      <i className="fas fa-crown mr-1"></i>
                      Premium
                    </Badge>
                  )}
                  {user?.isVerified && (
                    <Badge className="ml-2 bg-blue-600 text-white">
                      <i className="fas fa-check mr-1"></i>
                      Đã xác minh
                    </Badge>
                  )}
                </h1>
                <p className="text-lg mb-6 opacity-90">
                  Khám phá hàng ngàn video, hình ảnh và liên kết chất lượng từ cộng đồng Việt Nam
                </p>
                <div className="flex space-x-4">
                  <Button className="bg-viet-black text-viet-yellow hover:bg-viet-gray">
                    Bắt đầu xem
                  </Button>
                  <Button variant="outline" className="border-viet-black text-viet-black hover:bg-viet-black hover:text-viet-yellow">
                    Nâng cấp Premium
                  </Button>
                </div>
              </div>
              <div className="md:w-1/2">
                <div className="relative">
                  <img 
                    src="https://images.unsplash.com/photo-1555939594-58d7cb561ad1?ixlib=rb-4.0.3&w=500&h=280&fit=crop" 
                    alt="Featured Vietnamese content" 
                    className="rounded-xl shadow-lg w-full object-cover"
                  />
                  <div className="absolute top-4 left-4 bg-viet-yellow text-viet-black px-3 py-1 rounded-full font-semibold text-sm">
                    <i className="fas fa-crown mr-1"></i>Premium
                  </div>
                  <div className="absolute bottom-4 right-4 bg-black bg-opacity-70 text-white px-2 py-1 rounded text-sm">
                    15:32
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Filter Tabs */}
        <section className="mb-6">
          <div className="flex flex-wrap gap-2 mb-4">
            {categories.map((category) => (
              <Button
                key={category.id}
                onClick={() => setSelectedCategory(category.id)}
                className={
                  selectedCategory === category.id
                    ? "bg-viet-yellow text-viet-black"
                    : "bg-white text-viet-gray hover:bg-viet-yellow hover:text-viet-black"
                }
              >
                <i className={`${category.icon} mr-1`}></i>
                {category.label}
              </Button>
            ))}
          </div>
        </section>

        {/* Content Grid */}
        <section className="mb-8">
          <h2 className="font-inter font-semibold text-2xl mb-6 text-viet-black">
            Nội dung mới nhất
          </h2>
          
          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="bg-white rounded-xl shadow-lg overflow-hidden animate-pulse">
                  <div className="w-full h-48 bg-gray-200"></div>
                  <div className="p-4">
                    <div className="h-4 bg-gray-200 rounded mb-2"></div>
                    <div className="h-4 bg-gray-200 rounded w-2/3"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : filteredContents.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-gray-400 mb-4">
                <i className="fas fa-inbox text-6xl"></i>
              </div>
              <h3 className="text-xl font-semibold text-gray-600 mb-2">
                Chưa có nội dung nào
              </h3>
              <p className="text-gray-500 mb-4">
                Hãy là người đầu tiên chia sẻ nội dung thú vị!
              </p>
              <Button 
                onClick={() => setShowUploadModal(true)}
                className="bg-viet-yellow text-viet-black hover:bg-viet-orange"
              >
                <i className="fas fa-plus mr-2"></i>
                Tải lên ngay
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredContents.map((content) => (
                <ContentCard key={content.id} content={content} />
              ))}
            </div>
          )}
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-viet-black text-white py-12">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <div className="bg-viet-yellow text-viet-black w-10 h-10 rounded-full flex items-center justify-center font-bold text-xl">
                  VT
                </div>
                <span className="font-inter font-bold text-xl text-viet-yellow">VietTube</span>
              </div>
              <p className="text-gray-400 mb-4">
                Nền tảng chia sẻ nội dung hàng đầu Việt Nam với hàng triệu video, hình ảnh và liên kết chất lượng.
              </p>
            </div>
            
            <div>
              <h3 className="font-semibold text-lg mb-4 text-viet-yellow">Khám phá</h3>
              <ul className="space-y-2">
                <li><a href="#" className="text-gray-400 hover:text-white">Video thịnh hành</a></li>
                <li><a href="#" className="text-gray-400 hover:text-white">Hình ảnh mới nhất</a></li>
                <li><a href="#" className="text-gray-400 hover:text-white">Liên kết hot</a></li>
              </ul>
            </div>
            
            <div>
              <h3 className="font-semibold text-lg mb-4 text-viet-yellow">Hỗ trợ</h3>
              <ul className="space-y-2">
                <li><a href="#" className="text-gray-400 hover:text-white">Trung tâm trợ giúp</a></li>
                <li><a href="#" className="text-gray-400 hover:text-white">Hướng dẫn tải lên</a></li>
                <li><a href="#" className="text-gray-400 hover:text-white">Quy định cộng đồng</a></li>
              </ul>
            </div>
            
            <div>
              <h3 className="font-semibold text-lg mb-4 text-viet-yellow flex items-center">
                <i className="fas fa-crown mr-2"></i>Premium
              </h3>
              <p className="text-gray-400 mb-4">Nâng cấp tài khoản để trải nghiệm không giới hạn</p>
              <Button className="bg-viet-yellow text-viet-black hover:bg-viet-orange">
                Nâng cấp ngay
              </Button>
            </div>
          </div>
          
          <div className="border-t border-gray-700 mt-8 pt-8 text-center text-gray-400">
            <p>&copy; 2024 VietTube. Tất cả quyền được bảo lưu.</p>
          </div>
        </div>
      </footer>

      <UploadModal 
        isOpen={showUploadModal} 
        onClose={() => setShowUploadModal(false)} 
      />
    </div>
  );
}
