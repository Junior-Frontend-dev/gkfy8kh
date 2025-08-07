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
import { 
  ShieldIcon, 
  UserIcon, 
  CrownIcon, 
  VideoIcon, 
  ImageIcon, 
  LinkIcon, 
  CheckCircleIcon, 
  XCircleIcon, 
  ClockIcon 
} from "@/components/Icons";
import type { Content, User } from "@shared/schema";

export default function Admin() {
  const { toast } = useToast();
  const { user, isAuthenticated, isLoading } = useAuth();
  const [searchTerm, setSearchTerm] = useState("");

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

  const { data: stats } = useQuery<{ pending: number; approved: number; rejected: number }>({
    queryKey: ["/api/admin/stats"],
    enabled: !!user?.isAdmin,
  });

  const { data: userStats } = useQuery<{ total: number; premium: number; verified: number; banned: number }>({
    queryKey: ["/api/admin/user-stats"],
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

  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      await apiRequest("PATCH", `/api/admin/contents/${id}/status`, { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/stats"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/contents/pending"] });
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

  const updateUserMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: Partial<User> }) => {
      await apiRequest("PATCH", `/api/admin/users/${id}`, updates);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/users"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/user-stats"] });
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

  // Filter users based on search term
  const filteredUsers = allUsers.filter(user => 
    user.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.firstName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.lastName?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (isLoading) {
    return (
      <div className="min-h-screen bg-viet-light flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-viet-yellow mx-auto mb-4"></div>
          <p>Đang tải...</p>
        </div>
      </div>
    );
  }

  if (!user?.isAdmin) {
    return null;
  }

  const handleApprove = (id: string) => {
    updateStatusMutation.mutate({ id, status: "approved" });
  };

  const handleReject = (id: string) => {
    updateStatusMutation.mutate({ id, status: "rejected" });
  };

  const getContentTypeColor = (type: string) => {
    switch (type) {
      case 'video': return 'bg-red-600';
      case 'image': return 'bg-green-600';
      case 'link': return 'bg-blue-600';
      default: return 'bg-gray-600';
    }
  };

  const getContentTypeIcon = (type: string) => {
    switch (type) {
      case 'video': return VideoIcon;
      case 'image': return ImageIcon;
      case 'link': return LinkIcon;
      default: return () => <div className="w-4 h-4 bg-gray-400 rounded"></div>;
    }
  };

  return (
    <div className="min-h-screen bg-viet-light">
      <Header />

      <main className="container mx-auto px-4 py-6">
        <section className="mb-8">
          <h1 className="font-inter font-bold text-3xl mb-6 text-viet-black flex items-center">
            <ShieldIcon size={32} className="mr-3 text-viet-yellow" />
            Bảng điều khiển quản trị
          </h1>
          
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <Card className="bg-orange-500 text-white">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-orange-100">Chờ duyệt</p>
                    <p className="text-3xl font-bold">{stats?.pending || 0}</p>
                  </div>
                  <ClockIcon size={40} className="text-orange-200" />
                </div>
              </CardContent>
            </Card>
            
            <Card className="bg-green-500 text-white">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-green-100">Đã duyệt</p>
                    <p className="text-3xl font-bold">{stats?.approved || 0}</p>
                  </div>
                  <CheckCircleIcon size={40} className="text-green-200" />
                </div>
              </CardContent>
            </Card>
            
            <Card className="bg-red-500 text-white">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-red-100">Từ chối</p>
                    <p className="text-3xl font-bold">{stats?.rejected || 0}</p>
                  </div>
                  <XCircleIcon size={40} className="text-red-200" />
                </div>
              </CardContent>
            </Card>
          </div>

          <Tabs defaultValue="content" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="content">Quản lý nội dung</TabsTrigger>
              <TabsTrigger value="users">Quản lý người dùng</TabsTrigger>
            </TabsList>

            <TabsContent value="content" className="mt-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-xl">Nội dung chờ duyệt</CardTitle>
                </CardHeader>
                <CardContent>
                  {isLoadingPending ? (
                    <div className="space-y-3">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <div key={i} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg animate-pulse">
                      <div className="flex items-center space-x-3">
                        <div className="w-15 h-10 bg-gray-200 rounded"></div>
                        <div>
                          <div className="h-4 w-48 bg-gray-200 rounded mb-1"></div>
                          <div className="h-3 w-32 bg-gray-200 rounded"></div>
                        </div>
                      </div>
                      <div className="flex space-x-2">
                        <div className="w-16 h-8 bg-gray-200 rounded"></div>
                        <div className="w-20 h-8 bg-gray-200 rounded"></div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : pendingContents.length === 0 ? (
                <div className="text-center py-8">
                  <div className="text-gray-400 mb-4">
                    <i className="fas fa-check-circle text-6xl"></i>
                  </div>
                  <h3 className="text-xl font-semibold text-gray-600 mb-2">
                    Không có nội dung chờ duyệt
                  </h3>
                  <p className="text-gray-500">
                    Tất cả nội dung đã được xử lý.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {pendingContents.map((content) => (
                    <div key={content.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <div className="relative">
                          {content.thumbnailUrl ? (
                            <img 
                              src={content.thumbnailUrl} 
                              alt={content.title}
                              className="w-15 h-10 rounded object-cover"
                            />
                          ) : (
                            <div className="w-15 h-10 bg-gray-200 rounded flex items-center justify-center">
                              {React.createElement(getContentTypeIcon(content.contentType), { 
                                size: 16, 
                                className: "text-gray-400" 
                              })}
                            </div>
                          )}
                          <div className={`absolute -top-1 -left-1 ${getContentTypeColor(content.contentType)} text-white px-1 text-xs rounded uppercase font-bold`}>
                            {content.contentType}
                          </div>
                        </div>
                        <div>
                          <p className="font-medium">{content.title}</p>
                          <p className="text-sm text-gray-600">
                            {content.contentType === 'link' ? 'Liên kết' : 
                             content.contentType === 'video' ? 'Video' : 'Hình ảnh'} • 
                            Tải lên {new Date(content.createdAt!).toLocaleDateString('vi-VN')}
                          </p>
                          {content.description && (
                            <p className="text-sm text-gray-500 line-clamp-1 mt-1">
                              {content.description}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="flex space-x-2">
                        <Button
                          size="sm"
                          className="bg-green-500 hover:bg-green-600 text-white"
                          onClick={() => handleApprove(content.id)}
                          disabled={updateStatusMutation.isPending}
                        >
                          <i className="fas fa-check mr-1"></i>
                          Duyệt
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => handleReject(content.id)}
                          disabled={updateStatusMutation.isPending}
                        >
                          <i className="fas fa-times mr-1"></i>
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

            <TabsContent value="users" className="mt-6">
              <div className="space-y-6">
                {/* User Stats */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <Card className="bg-blue-500 text-white">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-blue-100 text-sm">Tổng người dùng</p>
                          <p className="text-2xl font-bold">{userStats?.total || 0}</p>
                        </div>
                        <UserIcon size={32} className="text-blue-200" />
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="bg-yellow-500 text-white">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-yellow-100 text-sm">Premium</p>
                          <p className="text-2xl font-bold">{userStats?.premium || 0}</p>
                        </div>
                        <CrownIcon size={32} className="text-yellow-200" />
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="bg-green-500 text-white">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-green-100 text-sm">Đã xác minh</p>
                          <p className="text-2xl font-bold">{userStats?.verified || 0}</p>
                        </div>
                        <CheckCircleIcon size={32} className="text-green-200" />
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="bg-red-500 text-white">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-red-100 text-sm">Bị cấm</p>
                          <p className="text-2xl font-bold">{userStats?.banned || 0}</p>
                        </div>
                        <XCircleIcon size={32} className="text-red-200" />
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* User Management */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-xl">Quản lý người dùng</CardTitle>
                    <div className="flex items-center space-x-2">
                      <Input
                        placeholder="Tìm kiếm người dùng..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="max-w-sm"
                      />
                      <i className="fas fa-search text-gray-400"></i>
                    </div>
                  </CardHeader>
                  <CardContent>
                    {isLoadingUsers ? (
                      <div className="space-y-3">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <div key={i} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg animate-pulse">
                            <div className="flex items-center space-x-3">
                              <div className="w-12 h-12 bg-gray-200 rounded-full"></div>
                              <div>
                                <div className="h-4 w-48 bg-gray-200 rounded mb-1"></div>
                                <div className="h-3 w-32 bg-gray-200 rounded"></div>
                              </div>
                            </div>
                            <div className="flex space-x-2">
                              <div className="w-16 h-8 bg-gray-200 rounded"></div>
                              <div className="w-16 h-8 bg-gray-200 rounded"></div>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : filteredUsers.length === 0 ? (
                      <div className="text-center py-8">
                        <div className="text-gray-400 mb-4">
                          <i className="fas fa-users text-6xl"></i>
                        </div>
                        <h3 className="text-xl font-semibold text-gray-600 mb-2">
                          {searchTerm ? 'Không tìm thấy người dùng' : 'Chưa có người dùng'}
                        </h3>
                        <p className="text-gray-500">
                          {searchTerm ? 'Thử tìm kiếm với từ khóa khác.' : 'Người dùng sẽ xuất hiện khi họ đăng ký.'}
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {filteredUsers.map((userData) => (
                          <div key={userData.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                            <div className="flex items-center space-x-3">
                              <div className="relative">
                                <img 
                                  src={userData.profileImageUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(userData.firstName || userData.email || 'User')}&background=f3f4f6&color=374151`}
                                  alt={userData.firstName || userData.email}
                                  className="w-12 h-12 rounded-full object-cover"
                                />
                                {userData.isVerified && (
                                  <div className="absolute -top-1 -right-1 bg-blue-500 text-white rounded-full w-5 h-5 flex items-center justify-center">
                                    <i className="fas fa-check text-xs"></i>
                                  </div>
                                )}
                                {userData.isPremium && (
                                  <div className="absolute -bottom-1 -right-1 bg-yellow-500 text-white rounded-full w-5 h-5 flex items-center justify-center">
                                    <i className="fas fa-crown text-xs"></i>
                                  </div>
                                )}
                              </div>
                              <div>
                                <p className="font-medium flex items-center">
                                  {userData.firstName || userData.email}
                                  {userData.isBanned && (
                                    <Badge variant="destructive" className="ml-2">
                                      <i className="fas fa-ban mr-1"></i>
                                      Bị cấm
                                    </Badge>
                                  )}
                                  {userData.isAdmin && (
                                    <Badge className="ml-2 bg-purple-500">
                                      <i className="fas fa-shield-alt mr-1"></i>
                                      Admin
                                    </Badge>
                                  )}
                                </p>
                                <p className="text-sm text-gray-600">
                                  {userData.email} • 
                                  Tham gia {new Date(userData.createdAt!).toLocaleDateString('vi-VN')}
                                </p>
                                {userData.bio && (
                                  <p className="text-sm text-gray-500 line-clamp-1 mt-1">
                                    {userData.bio}
                                  </p>
                                )}
                              </div>
                            </div>
                            <div className="flex items-center space-x-3">
                              {/* Verified Toggle */}
                              <div className="flex items-center space-x-2">
                                <label className="text-sm font-medium">Xác minh</label>
                                <Switch
                                  checked={userData.isVerified}
                                  onCheckedChange={(checked) => {
                                    updateUserMutation.mutate({
                                      id: userData.id,
                                      updates: { isVerified: checked }
                                    });
                                  }}
                                  disabled={updateUserMutation.isPending}
                                />
                              </div>

                              {/* Premium Toggle */}
                              <div className="flex items-center space-x-2">
                                <label className="text-sm font-medium">Premium</label>
                                <Switch
                                  checked={userData.isPremium}
                                  onCheckedChange={(checked) => {
                                    const premiumExpiry = checked 
                                      ? new Date(Date.now() + 365 * 24 * 60 * 60 * 1000) // 1 year from now
                                      : null;
                                    updateUserMutation.mutate({
                                      id: userData.id,
                                      updates: { 
                                        isPremium: checked,
                                        premiumExpiry: premiumExpiry
                                      }
                                    });
                                  }}
                                  disabled={updateUserMutation.isPending}
                                />
                              </div>

                              {/* Ban Toggle */}
                              <div className="flex items-center space-x-2">
                                <label className="text-sm font-medium text-red-600">Cấm</label>
                                <Switch
                                  checked={userData.isBanned}
                                  onCheckedChange={(checked) => {
                                    updateUserMutation.mutate({
                                      id: userData.id,
                                      updates: { isBanned: checked }
                                    });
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
          </Tabs>
        </section>
      </main>
    </div>
  );
}
