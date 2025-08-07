
import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LockIcon, UserIcon, EyeIcon, EyeOffIcon, ShieldIcon } from "@/components/Icons";

export default function AdminLogin() {
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    username: "",
    password: ""
  });
  const [showPassword, setShowPassword] = useState(false);

  const loginMutation = useMutation({
    mutationFn: async (credentials: { username: string; password: string }) => {
      const response = await apiRequest("POST", "/api/admin/login", credentials);
      return response;
    },
    onSuccess: () => {
      toast({
        title: "Đăng nhập thành công",
        description: "Chào mừng quản trị viên!",
      });
      window.location.href = "/admin";
    },
    onError: (error: any) => {
      toast({
        title: "Đăng nhập thất bại",
        description: error.message || "Tên đăng nhập hoặc mật khẩu không đúng.",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.username.trim() || !formData.password.trim()) {
      toast({
        title: "Lỗi",
        description: "Vui lòng nhập đầy đủ thông tin.",
        variant: "destructive",
      });
      return;
    }
    loginMutation.mutate(formData);
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-viet-yellow/10 via-viet-light to-viet-orange/10 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <Card className="shadow-2xl border-0 bg-white/95 backdrop-blur-sm">
          <CardHeader className="text-center pb-2">
            <div className="mx-auto w-20 h-20 bg-gradient-to-br from-viet-yellow to-viet-orange rounded-full flex items-center justify-center mb-4 shadow-lg">
              <ShieldIcon size={32} className="text-viet-black" />
            </div>
            <CardTitle className="text-2xl font-bold text-viet-black mb-2">
              Đăng nhập Admin
            </CardTitle>
            <p className="text-viet-gray text-sm">
              Dành cho quản trị viên hệ thống
            </p>
          </CardHeader>
          
          <CardContent className="space-y-6">
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Username Field */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-viet-black">
                  Tên đăng nhập
                </label>
                <div className="relative">
                  <UserIcon 
                    size={20} 
                    className="absolute left-3 top-1/2 transform -translate-y-1/2 text-viet-gray" 
                  />
                  <Input
                    type="text"
                    placeholder="Nhập tên đăng nhập"
                    value={formData.username}
                    onChange={(e) => handleInputChange("username", e.target.value)}
                    className="pl-10 h-12 border-2 border-gray-200 focus:border-viet-yellow focus:ring-viet-yellow/20"
                    disabled={loginMutation.isPending}
                  />
                </div>
              </div>

              {/* Password Field */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-viet-black">
                  Mật khẩu
                </label>
                <div className="relative">
                  <LockIcon 
                    size={20} 
                    className="absolute left-3 top-1/2 transform -translate-y-1/2 text-viet-gray" 
                  />
                  <Input
                    type={showPassword ? "text" : "password"}
                    placeholder="Nhập mật khẩu"
                    value={formData.password}
                    onChange={(e) => handleInputChange("password", e.target.value)}
                    className="pl-10 pr-10 h-12 border-2 border-gray-200 focus:border-viet-yellow focus:ring-viet-yellow/20"
                    disabled={loginMutation.isPending}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-viet-gray hover:text-viet-black transition-colors"
                  >
                    {showPassword ? <EyeOffIcon size={20} /> : <EyeIcon size={20} />}
                  </button>
                </div>
              </div>

              {/* Submit Button */}
              <Button
                type="submit"
                className="w-full h-12 bg-gradient-to-r from-viet-yellow to-viet-orange text-viet-black font-semibold hover:from-viet-orange hover:to-viet-yellow transition-all duration-300 transform hover:scale-105 shadow-lg"
                disabled={loginMutation.isPending}
              >
                {loginMutation.isPending ? (
                  <div className="flex items-center space-x-2">
                    <div className="animate-spin rounded-full h-5 w-5 border-2 border-viet-black border-t-transparent"></div>
                    <span>Đang đăng nhập...</span>
                  </div>
                ) : (
                  <div className="flex items-center space-x-2">
                    <ShieldIcon size={20} />
                    <span>Đăng nhập</span>
                  </div>
                )}
              </Button>
            </form>

            {/* Security Notice */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-start space-x-2">
                <ShieldIcon size={16} className="text-blue-600 mt-0.5" />
                <div className="text-sm">
                  <p className="font-semibold text-blue-800">Bảo mật</p>
                  <p className="text-blue-600 mt-1">
                    Trang này chỉ dành cho quản trị viên. Vui lòng không chia sẻ thông tin đăng nhập.
                  </p>
                </div>
              </div>
            </div>

            {/* Back to Home */}
            <div className="text-center">
              <Button
                variant="ghost"
                onClick={() => window.location.href = "/"}
                className="text-viet-gray hover:text-viet-black"
              >
                ← Quay về trang chủ
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
