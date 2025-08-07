
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Play, Users, Clock, Star, ArrowRight, CheckCircle } from "lucide-react";

export default function Landing() {
  const features = [
    {
      icon: Play,
      title: "Video Chất Lượng Cao",
      description: "Xem video với độ phân giải 4K, âm thanh sống động"
    },
    {
      icon: Users,
      title: "Cộng Đồng Sôi Động",
      description: "Kết nối với hàng triệu người dùng trên toàn quốc"
    },
    {
      icon: Clock,
      title: "Xem Mọi Lúc",
      description: "Truy cập nội dung yêu thích 24/7 trên mọi thiết bị"
    },
    {
      icon: Star,
      title: "Nội Dung Độc Quyền",
      description: "Khám phá những video độc quyền chỉ có trên VietTube"
    }
  ];

  const stats = [
    { number: "10M+", label: "Người dùng" },
    { number: "500K+", label: "Video" },
    { number: "1M+", label: "Giờ xem/ngày" },
    { number: "99%", label: "Hài lòng" }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-viet-light via-white to-viet-light">
      {/* Header */}
      <header className="bg-viet-black text-white sticky top-0 z-50 shadow-2xl backdrop-blur-md">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-20">
            <div className="flex items-center space-x-3">
              <div className="bg-gradient-to-r from-viet-yellow to-viet-orange text-viet-black w-12 h-12 rounded-xl flex items-center justify-center font-bold text-xl shadow-lg transform hover:scale-105 transition-transform">
                VT
              </div>
              <div>
                <span className="font-inter font-bold text-2xl text-viet-yellow">VietTube</span>
                <div className="text-xs text-gray-300">Nền tảng video hàng đầu</div>
              </div>
            </div>
            
            <Button 
              onClick={() => window.location.href = '/auth'}
              className="bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white px-8 py-3 rounded-xl font-semibold shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200"
            >
              Đăng nhập
              <ArrowRight className="ml-2 w-4 h-4" />
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-viet-yellow/5 to-viet-orange/5"></div>
        <div className="container mx-auto px-4 py-20">
          <div className="text-center max-w-4xl mx-auto">
            <h1 className="text-5xl md:text-7xl font-bold font-inter mb-6 bg-gradient-to-r from-viet-black via-viet-gray to-viet-black bg-clip-text text-transparent">
              Chào mừng đến với
              <span className="block text-viet-yellow drop-shadow-lg">VietTube</span>
            </h1>
            <p className="text-xl md:text-2xl text-viet-gray mb-8 leading-relaxed">
              Khám phá thế giới giải trí không giới hạn với nội dung video đa dạng, 
              chất lượng cao từ cộng đồng sáng tạo Việt Nam
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Button 
                onClick={() => window.location.href = '/auth'}
                className="bg-gradient-to-r from-viet-yellow to-viet-orange text-viet-black px-10 py-4 text-lg font-bold rounded-xl shadow-xl hover:shadow-2xl transform hover:scale-105 transition-all duration-300 min-w-[200px]"
              >
                <Play className="mr-2 w-5 h-5" />
                Bắt đầu ngay
              </Button>
              <Button 
                variant="outline"
                className="border-2 border-viet-yellow text-viet-black px-10 py-4 text-lg font-semibold rounded-xl hover:bg-viet-yellow/10 min-w-[200px] transition-all duration-300"
              >
                Tìm hiểu thêm
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-white/50 backdrop-blur-sm">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="text-4xl md:text-5xl font-bold text-viet-yellow mb-2">
                  {stat.number}
                </div>
                <div className="text-viet-gray font-medium text-lg">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-gradient-to-b from-white to-viet-light/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold font-inter text-viet-black mb-4">
              Tại sao chọn <span className="text-viet-yellow">VietTube?</span>
            </h2>
            <p className="text-xl text-viet-gray max-w-2xl mx-auto">
              Trải nghiệm những tính năng tuyệt vời được thiết kế dành riêng cho người dùng Việt Nam
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <Card key={index} className="luxury-card group cursor-pointer border-0 shadow-xl hover:shadow-2xl transition-all duration-300">
                <CardContent className="p-8 text-center">
                  <div className="bg-gradient-to-r from-viet-yellow to-viet-orange w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300">
                    <feature.icon className="w-8 h-8 text-viet-black" />
                  </div>
                  <h3 className="text-xl font-bold text-viet-black mb-3">
                    {feature.title}
                  </h3>
                  <p className="text-viet-gray leading-relaxed">
                    {feature.description}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-viet-yellow via-viet-orange to-viet-yellow relative overflow-hidden">
        <div className="absolute inset-0 bg-black/5"></div>
        <div className="container mx-auto px-4 relative z-10">
          <div className="text-center max-w-3xl mx-auto">
            <h2 className="text-4xl md:text-5xl font-bold text-viet-black mb-6 font-inter">
              Sẵn sàng khám phá?
            </h2>
            <p className="text-xl text-viet-black/80 mb-8">
              Tham gia cùng hàng triệu người dùng và khám phá thế giới giải trí không giới hạn ngay hôm nay
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Button 
                onClick={() => window.location.href = '/auth'}
                className="bg-viet-black text-viet-yellow px-10 py-4 text-lg font-bold rounded-xl shadow-xl hover:shadow-2xl transform hover:scale-105 transition-all duration-300 min-w-[200px]"
              >
                <CheckCircle className="mr-2 w-5 h-5" />
                Đăng ký miễn phí
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-viet-black text-white py-12">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-8">
            <div className="col-span-2">
              <div className="flex items-center space-x-3 mb-4">
                <div className="bg-gradient-to-r from-viet-yellow to-viet-orange text-viet-black w-10 h-10 rounded-lg flex items-center justify-center font-bold">
                  VT
                </div>
                <span className="font-inter font-bold text-xl text-viet-yellow">VietTube</span>
              </div>
              <p className="text-gray-300 mb-4 leading-relaxed">
                Nền tảng video hàng đầu Việt Nam, mang đến trải nghiệm giải trí tuyệt vời 
                với nội dung đa dạng và chất lượng cao.
              </p>
            </div>
            
            <div>
              <h4 className="font-bold text-viet-yellow mb-4">Sản phẩm</h4>
              <ul className="space-y-2 text-gray-300">
                <li><a href="#" className="hover:text-viet-yellow transition-colors">Video Premium</a></li>
                <li><a href="#" className="hover:text-viet-yellow transition-colors">Live Stream</a></li>
                <li><a href="#" className="hover:text-viet-yellow transition-colors">Âm nhạc</a></li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-bold text-viet-yellow mb-4">Hỗ trợ</h4>
              <ul className="space-y-2 text-gray-300">
                <li><a href="#" className="hover:text-viet-yellow transition-colors">Trung tâm trợ giúp</a></li>
                <li><a href="#" className="hover:text-viet-yellow transition-colors">Liên hệ</a></li>
                <li><a href="#" className="hover:text-viet-yellow transition-colors">Điều khoản</a></li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-gray-700 pt-8 mt-8 text-center text-gray-400">
            <p>&copy; 2024 VietTube. Tất cả quyền được bảo lưu.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
