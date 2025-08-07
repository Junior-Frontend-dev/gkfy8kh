import { useEffect, useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import Header from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import type { Content, User } from "@shared/schema";

export default function AdminLuxury() {
  const { toast } = useToast();
  const { user, isAuthenticated, isLoading } = useAuth();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedTab, setSelectedTab] = useState("dashboard");

  // Redirect to home if not authenticated or not admin
  useEffect(() => {
    if (!isLoading && (!isAuthenticated || !user?.isAdmin)) {
      toast({
        title: "Không có quyền truy cập",
        description: "Bạn cần quyền quản trị để truy cập trang này.",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/";
      }, 1500);
      return;
    }
  }, [isAuthenticated, isLoading, user, toast]);

  // Enhanced API queries with proper types
  const { data: dashboardData } = useQuery<{
    content: { pending: number; approved: number; rejected: number };
    users: { total: number; premium: number; verified: number; banned: number };
    activity: Array<{ type: string; description: string; timestamp: string; user?: string }>;
    systemHealth: { uptime: number; memory: any; timestamp: string };
  }>({
    queryKey: ["/api/admin/dashboard"],
    enabled: !!user?.isAdmin,
    refetchInterval: 30000, // Auto-refresh every 30 seconds
  });

  const { data: analyticsData } = useQuery<{
    daily: Array<{ date: string; users: number; content: number; views: number }>;
    contentTypes: Array<{ type: string; count: number; percentage: number }>;
    userGrowth: Array<{ month: string; users: number; premium: number }>;
    topContent: Array<{ title: string; views: number; likes: number; type: string }>;
  }>({
    queryKey: ["/api/admin/analytics"],
    enabled: !!user?.isAdmin,
  });

  const { data: allUsers = [], isLoading: isLoadingUsers } = useQuery<User[]>({
    queryKey: ["/api/admin/users"],
    enabled: !!user?.isAdmin,
  });

  const { data: pendingContents = [], isLoading: isLoadingPending } = useQuery<Content[]>({
    queryKey: ["/api/admin/contents/pending"],
    enabled: !!user?.isAdmin,
  });

  const updateUserMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: Partial<User> }) => {
      await apiRequest("PATCH", `/api/admin/users/${id}`, updates);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/users"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/dashboard"] });
      toast({
        title: "Thành công",
        description: "Đã cập nhật thông tin người dùng.",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Phiên đăng nhập hết hạn",
          description: "Đang chuyển hướng đến trang đăng nhập...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Lỗi",
        description: "Không thể cập nhật thông tin người dùng.",
        variant: "destructive",
      });
    },
  });

  const updateContentMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      await apiRequest("PATCH", `/api/admin/contents/${id}/status`, { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/contents/pending"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/dashboard"] });
      toast({
        title: "Thành công",
        description: "Đã cập nhật trạng thái nội dung.",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Phiên đăng nhập hết hạn",
          description: "Đang chuyển hướng đến trang đăng nhập...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Lỗi",
        description: "Không thể cập nhật trạng thái nội dung.",
        variant: "destructive",
      });
    },
  });

  // Filter users based on search term
  const filteredUsers = allUsers.filter(user => 
    user.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.firstName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.lastName?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (isLoading) {
    return (
      <div className="min-h-screen admin-gradient-bg flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-viet-gold border-t-transparent mx-auto mb-6"></div>
          <p className="text-2xl font-semibold text-viet-black">Đang tải bảng điều khiển...</p>
        </div>
      </div>
    );
  }

  if (!user?.isAdmin) {
    return null;
  }

  const handleUserUpdate = (userId: string, updates: Partial<User>) => {
    updateUserMutation.mutate({ id: userId, updates });
  };

  const handleContentAction = (contentId: string, status: string) => {
    updateContentMutation.mutate({ id: contentId, status });
  };

  return (
    <div className="min-h-screen admin-gradient-bg">
      <Header />

      <main className="container mx-auto px-6 py-8">
        {/* Hero Header */}
        <div className="mb-8">
          <div className="luxury-card p-8 mb-8 animate-float">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="font-inter font-bold text-4xl mb-2 text-viet-black flex items-center">
                  <div className="w-12 h-12 bg-gradient-to-r from-viet-gold to-viet-yellow rounded-xl flex items-center justify-center mr-4 animate-pulse-gold">
                    <i className="fas fa-crown text-white text-xl"></i>
                  </div>
                  VietTube Studio
                </h1>
                <p className="text-xl text-viet-gray">
                  Bảng điều khiển quản trị cao cấp
                </p>
              </div>
              <div className="text-right">
                <div className="text-sm text-viet-gray mb-1">
                  Thời gian hoạt động: {dashboardData?.systemHealth?.uptime ? Math.floor(dashboardData.systemHealth.uptime / 3600) : 0}h
                </div>
                <div className="text-2xl font-bold text-viet-black">
                  {new Date().toLocaleTimeString('vi-VN')}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <Tabs value={selectedTab} onValueChange={setSelectedTab} className="w-full">
          <TabsList className="grid w-full grid-cols-4 mb-8 luxury-card">
            <TabsTrigger value="dashboard" className="flex items-center gap-2">
              <i className="fas fa-chart-line"></i>
              Dashboard
            </TabsTrigger>
            <TabsTrigger value="content" className="flex items-center gap-2">
              <i className="fas fa-video"></i>
              Nội dung
            </TabsTrigger>
            <TabsTrigger value="users" className="flex items-center gap-2">
              <i className="fas fa-users"></i>
              Người dùng
            </TabsTrigger>
            <TabsTrigger value="analytics" className="flex items-center gap-2">
              <i className="fas fa-chart-bar"></i>
              Analytics
            </TabsTrigger>
          </TabsList>

          {/* Dashboard Tab */}
          <TabsContent value="dashboard">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              {/* Stats Cards */}
              <Card className="luxury-card golden-glow">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-viet-gray">Tổng người dùng</p>
                      <p className="text-3xl font-bold text-viet-black">{dashboardData?.users?.total || 0}</p>
                      <p className="text-xs text-green-600">+12% tháng này</p>
                    </div>
                    <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                      <i className="fas fa-users text-blue-600 text-xl"></i>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="luxury-card">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-viet-gray">Nội dung chờ duyệt</p>
                      <p className="text-3xl font-bold text-viet-black">{dashboardData?.content?.pending || 0}</p>
                      <p className="text-xs text-orange-600">Cần xử lý</p>
                    </div>
                    <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center">
                      <i className="fas fa-clock text-orange-600 text-xl"></i>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="luxury-card">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-viet-gray">Premium Users</p>
                      <p className="text-3xl font-bold text-viet-black">{dashboardData?.users?.premium || 0}</p>
                      <p className="text-xs text-yellow-600">
                        {dashboardData?.users?.total > 0 
                          ? Math.round(((dashboardData?.users?.premium || 0) / dashboardData.users.total) * 100)
                          : 0}% của tổng
                      </p>
                    </div>
                    <div className="w-12 h-12 bg-yellow-100 rounded-xl flex items-center justify-center">
                      <i className="fas fa-crown text-yellow-600 text-xl"></i>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="luxury-card">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-viet-gray">Đã xác minh</p>
                      <p className="text-3xl font-bold text-viet-black">{dashboardData?.users?.verified || 0}</p>
                      <p className="text-xs text-green-600">Tài khoản tin cậy</p>
                    </div>
                    <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                      <i className="fas fa-check-circle text-green-600 text-xl"></i>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Recent Activity */}
            <Card className="luxury-card mb-8">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <i className="fas fa-activity text-viet-gold"></i>
                  Hoạt động gần đây
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4 max-h-96 overflow-y-auto">
                  {dashboardData?.activity?.map((activity: any, index: number) => (
                    <div key={index} className="flex items-center gap-4 p-3 bg-gray-50 rounded-lg">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                        activity.type === 'content_upload' ? 'bg-blue-100 text-blue-600' : 'bg-green-100 text-green-600'
                      }`}>
                        <i className={`fas ${activity.type === 'content_upload' ? 'fa-upload' : 'fa-user-plus'}`}></i>
                      </div>
                      <div className="flex-1">
                        <p className="font-medium">{activity.description}</p>
                        <p className="text-sm text-gray-500">
                          {new Date(activity.timestamp).toLocaleString('vi-VN')}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Content Management Tab */}
          <TabsContent value="content">
            <Card className="luxury-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <i className="fas fa-video text-viet-gold"></i>
                  Nội dung chờ duyệt ({pendingContents.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                {isLoadingPending ? (
                  <div className="space-y-4">
                    {Array.from({ length: 3 }).map((_, i) => (
                      <div key={i} className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
                        <div className="w-24 h-16 bg-gray-200 rounded shimmer"></div>
                        <div className="flex-1">
                          <div className="h-4 bg-gray-200 rounded shimmer mb-2"></div>
                          <div className="h-3 bg-gray-200 rounded shimmer w-3/4"></div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : pendingContents.length === 0 ? (
                  <div className="text-center py-12">
                    <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <i className="fas fa-check-circle text-green-600 text-3xl"></i>
                    </div>
                    <h3 className="text-xl font-semibold mb-2">Tuyệt vời!</h3>
                    <p className="text-gray-600">Tất cả nội dung đã được xử lý.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {pendingContents.map((content) => (
                      <div key={content.id} className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg luxury-card">
                        <div className="relative">
                          <img 
                            src={content.thumbnailUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(content.title)}&background=f3f4f6&color=374151&size=400x225`}
                            alt={content.title}
                            className="w-24 h-16 object-cover rounded-lg"
                          />
                          <Badge className={`absolute -top-2 -left-2 ${
                            content.contentType === 'video' ? 'bg-red-500' :
                            content.contentType === 'image' ? 'bg-green-500' : 'bg-blue-500'
                          }`}>
                            {content.contentType === 'video' ? 'Video' :
                             content.contentType === 'image' ? 'Ảnh' : 'Link'}
                          </Badge>
                        </div>
                        <div className="flex-1">
                          <h3 className="font-semibold text-lg">{content.title}</h3>
                          {content.description && (
                            <p className="text-gray-600 line-clamp-2">{content.description}</p>
                          )}
                          <p className="text-sm text-gray-500 mt-1">
                            Tải lên {new Date(content.createdAt!).toLocaleString('vi-VN')}
                          </p>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            className="bg-green-500 hover:bg-green-600"
                            onClick={() => handleContentAction(content.id, 'approved')}
                            disabled={updateContentMutation.isPending}
                          >
                            <i className="fas fa-check mr-2"></i>
                            Duyệt
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => handleContentAction(content.id, 'rejected')}
                            disabled={updateContentMutation.isPending}
                          >
                            <i className="fas fa-times mr-2"></i>
                            Từ chối
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* User Management Tab */}
          <TabsContent value="users">
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold">Quản lý người dùng</h2>
                <div className="flex items-center gap-4">
                  <Input
                    placeholder="Tìm kiếm người dùng..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-80"
                  />
                  <i className="fas fa-search text-gray-400"></i>
                </div>
              </div>

              <Card className="luxury-card">
                <CardContent className="p-0">
                  {isLoadingUsers ? (
                    <div className="space-y-4 p-6">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <div key={i} className="flex items-center gap-4 p-4 border-b">
                          <div className="w-12 h-12 bg-gray-200 rounded-full shimmer"></div>
                          <div className="flex-1">
                            <div className="h-4 bg-gray-200 rounded shimmer mb-2"></div>
                            <div className="h-3 bg-gray-200 rounded shimmer w-2/3"></div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : filteredUsers.length === 0 ? (
                    <div className="text-center py-12">
                      <i className="fas fa-users text-6xl text-gray-300 mb-4"></i>
                      <h3 className="text-xl font-semibold mb-2">
                        {searchTerm ? 'Không tìm thấy người dùng' : 'Chưa có người dùng'}
                      </h3>
                    </div>
                  ) : (
                    <div className="divide-y">
                      {filteredUsers.map((userData) => (
                        <div key={userData.id} className="flex items-center gap-4 p-6 hover:bg-gray-50 transition-colors">
                          <Avatar className="w-12 h-12">
                            <AvatarImage src={userData.profileImageUrl || undefined} />
                            <AvatarFallback>
                              {(userData.firstName || userData.email || 'U').charAt(0).toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <h3 className="font-semibold">
                                {userData.firstName || userData.email}
                              </h3>
                              {userData.isVerified && <Badge className="bg-blue-500">Verified</Badge>}
                              {userData.isPremium && <Badge className="bg-yellow-500">Premium</Badge>}
                              {userData.isBanned && <Badge variant="destructive">Banned</Badge>}
                              {userData.isAdmin && <Badge className="bg-purple-500">Admin</Badge>}
                            </div>
                            <p className="text-sm text-gray-600">
                              {userData.email} • {new Date(userData.createdAt!).toLocaleDateString('vi-VN')}
                            </p>
                          </div>
                          <div className="flex items-center gap-6">
                            <div className="flex items-center gap-2">
                              <label className="text-sm font-medium">Xác minh</label>
                              <Switch
                                checked={!!userData.isVerified}
                                onCheckedChange={(checked) => {
                                  handleUserUpdate(userData.id, { isVerified: checked });
                                }}
                                disabled={updateUserMutation.isPending}
                              />
                            </div>
                            <div className="flex items-center gap-2">
                              <label className="text-sm font-medium">Premium</label>
                              <Switch
                                checked={!!userData.isPremium}
                                onCheckedChange={(checked) => {
                                  const premiumExpiry = checked 
                                    ? new Date(Date.now() + 365 * 24 * 60 * 60 * 1000) 
                                    : undefined;
                                  handleUserUpdate(userData.id, { 
                                    isPremium: checked,
                                    premiumExpiry: premiumExpiry
                                  });
                                }}
                                disabled={updateUserMutation.isPending}
                              />
                            </div>
                            <div className="flex items-center gap-2">
                              <label className="text-sm font-medium text-red-600">Cấm</label>
                              <Switch
                                checked={!!userData.isBanned}
                                onCheckedChange={(checked) => {
                                  handleUserUpdate(userData.id, { isBanned: checked });
                                }}
                                disabled={updateUserMutation.isPending || userData.isAdmin}
                              />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Analytics Tab */}
          <TabsContent value="analytics">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Content Type Distribution */}
              <Card className="luxury-card">
                <CardHeader>
                  <CardTitle>Phân bố loại nội dung</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {analyticsData?.contentTypes?.map((type: any) => (
                      <div key={type.type} className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className={`w-4 h-4 rounded ${
                            type.type === 'video' ? 'bg-red-500' :
                            type.type === 'image' ? 'bg-green-500' : 'bg-blue-500'
                          }`}></div>
                          <span className="capitalize">
                            {type.type === 'video' ? 'Video' :
                             type.type === 'image' ? 'Hình ảnh' : 'Liên kết'}
                          </span>
                        </div>
                        <div className="text-right">
                          <div className="font-semibold">{type.count}</div>
                          <div className="text-sm text-gray-500">{type.percentage}%</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Top Content */}
              <Card className="luxury-card">
                <CardHeader>
                  <CardTitle>Nội dung hàng đầu</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {analyticsData?.topContent?.slice(0, 5).map((content: any, index: number) => (
                      <div key={index} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                        <div className="text-lg font-bold text-gray-400">#{index + 1}</div>
                        <div className="flex-1">
                          <h4 className="font-medium line-clamp-1">{content.title}</h4>
                          <div className="flex items-center gap-4 text-sm text-gray-600">
                            <span><i className="fas fa-eye"></i> {content.views}</span>
                            <span><i className="fas fa-heart"></i> {content.likes}</span>
                          </div>
                        </div>
                        <Badge variant="outline">{content.type}</Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* User Growth Chart */}
              <Card className="luxury-card lg:col-span-2">
                <CardHeader>
                  <CardTitle>Tăng trưởng người dùng</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-6 gap-4">
                    {analyticsData?.userGrowth?.map((data: any) => (
                      <div key={data.month} className="text-center">
                        <div className="h-32 flex items-end justify-center mb-2">
                          <div 
                            className="bg-viet-gold w-8 rounded-t"
                            style={{ height: `${(data.users / 400) * 100}%` }}
                          ></div>
                        </div>
                        <div className="text-sm font-medium">{data.month}</div>
                        <div className="text-xs text-gray-600">{data.users}</div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}