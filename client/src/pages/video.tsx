import { useParams } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import Header from "@/components/Header";
import VideoPlayer from "@/components/VideoPlayer";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import type { Content, Comment } from "@shared/schema";

export default function VideoPage() {
  const { id } = useParams();
  const { user, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [commentText, setCommentText] = useState("");

  const { data: content, isLoading: isLoadingContent } = useQuery<Content>({
    queryKey: ["/api/contents", id],
    enabled: !!id,
  });

  const { data: comments = [], isLoading: isLoadingComments } = useQuery<(Comment & { user: any })[]>({
    queryKey: ["/api/contents", id, "comments"],
    enabled: !!id,
  });

  const commentMutation = useMutation({
    mutationFn: async (text: string) => {
      await apiRequest("POST", `/api/contents/${id}/comments`, { text });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/contents", id, "comments"] });
      setCommentText("");
      toast({
        title: "Thành công",
        description: "Đã thêm bình luận.",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Cần đăng nhập",
          description: "Bạn cần đăng nhập để bình luận.",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Lỗi",
        description: "Không thể thêm bình luận.",
        variant: "destructive",
      });
    },
  });

  const likeMutation = useMutation({
    mutationFn: async (isLike: boolean) => {
      await apiRequest("POST", `/api/contents/${id}/like`, { isLike });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/contents", id] });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Cần đăng nhập",
          description: "Bạn cần đăng nhập để thực hiện hành động này.",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Lỗi",
        description: "Không thể thực hiện hành động.",
        variant: "destructive",
      });
    },
  });

  const handleSubmitComment = () => {
    if (!commentText.trim()) return;
    commentMutation.mutate(commentText);
  };

  const handleLike = (isLike: boolean) => {
    likeMutation.mutate(isLike);
  };

  if (isLoadingContent) {
    return (
      <div className="min-h-screen bg-viet-light">
        <Header />
        <div className="container mx-auto px-4 py-6">
          <div className="animate-pulse">
            <div className="aspect-video bg-gray-200 rounded-lg mb-4"></div>
            <div className="h-8 bg-gray-200 rounded mb-2"></div>
            <div className="h-4 bg-gray-200 rounded w-2/3"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!content) {
    return (
      <div className="min-h-screen bg-viet-light">
        <Header />
        <div className="container mx-auto px-4 py-6 text-center">
          <div className="text-gray-400 mb-4">
            <i className="fas fa-exclamation-triangle text-6xl"></i>
          </div>
          <h1 className="text-2xl font-bold text-gray-600">Không tìm thấy nội dung</h1>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-viet-light">
      <Header />

      <main className="container mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2">
            {/* Video Player */}
            {content.contentType === 'video' && content.url && (
              <VideoPlayer url={content.url} />
            )}
            
            {/* Image Display */}
            {content.contentType === 'image' && content.url && (
              <div className="aspect-video bg-black rounded-lg overflow-hidden mb-4">
                <img 
                  src={content.url} 
                  alt={content.title}
                  className="w-full h-full object-contain"
                />
              </div>
            )}

            {/* Link Display */}
            {content.contentType === 'link' && (
              <Card className="mb-4">
                <CardContent className="p-6">
                  <div className="flex items-center mb-4">
                    <i className="fas fa-external-link-alt text-blue-600 text-2xl mr-3"></i>
                    <div>
                      <h3 className="font-semibold text-lg">Liên kết bên ngoài</h3>
                      <p className="text-blue-600">{content.url}</p>
                    </div>
                  </div>
                  <Button 
                    onClick={() => window.open(content.url!, '_blank')}
                    className="bg-blue-600 hover:bg-blue-700 text-white"
                  >
                    <i className="fas fa-external-link-alt mr-2"></i>
                    Mở liên kết
                  </Button>
                </CardContent>
              </Card>
            )}

            {/* Content Info */}
            <div className="mb-6">
              <h1 className="text-2xl font-bold mb-4">{content.title}</h1>
              
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-4 text-sm text-gray-600">
                  <span>{content.views?.toLocaleString('vi-VN')} lượt xem</span>
                  <span>{new Date(content.createdAt!).toLocaleDateString('vi-VN')}</span>
                </div>
                
                <div className="flex items-center space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleLike(true)}
                    disabled={!isAuthenticated || likeMutation.isPending}
                    className="flex items-center space-x-1"
                  >
                    <i className="fas fa-thumbs-up text-green-600"></i>
                    <span>{content.likes}</span>
                  </Button>
                  
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleLike(false)}
                    disabled={!isAuthenticated || likeMutation.isPending}
                    className="flex items-center space-x-1"
                  >
                    <i className="fas fa-thumbs-down text-red-600"></i>
                    <span>{content.dislikes}</span>
                  </Button>
                </div>
              </div>

              {content.description && (
                <div className="bg-gray-100 p-4 rounded-lg">
                  <p className="whitespace-pre-wrap">{content.description}</p>
                </div>
              )}
            </div>

            {/* Comments Section */}
            <div>
              <h2 className="text-xl font-bold mb-4">
                Bình luận ({comments.length})
              </h2>

              {/* Add Comment */}
              {isAuthenticated ? (
                <div className="mb-6">
                  <Textarea
                    placeholder="Thêm bình luận..."
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    className="mb-2"
                  />
                  <Button
                    onClick={handleSubmitComment}
                    disabled={!commentText.trim() || commentMutation.isPending}
                    className="bg-viet-yellow text-viet-black hover:bg-viet-orange"
                  >
                    {commentMutation.isPending ? "Đang gửi..." : "Bình luận"}
                  </Button>
                </div>
              ) : (
                <div className="mb-6 p-4 bg-gray-100 rounded-lg text-center">
                  <p className="text-gray-600 mb-2">Đăng nhập để bình luận</p>
                  <Button 
                    onClick={() => window.location.href = '/api/login'}
                    className="bg-viet-yellow text-viet-black hover:bg-viet-orange"
                  >
                    Đăng nhập
                  </Button>
                </div>
              )}

              {/* Comments List */}
              {isLoadingComments ? (
                <div className="space-y-4">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <div key={i} className="flex space-x-3 animate-pulse">
                      <div className="w-10 h-10 bg-gray-200 rounded-full"></div>
                      <div className="flex-1">
                        <div className="h-4 bg-gray-200 rounded w-1/4 mb-2"></div>
                        <div className="h-4 bg-gray-200 rounded"></div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : comments.length === 0 ? (
                <div className="text-center py-8">
                  <div className="text-gray-400 mb-2">
                    <i className="fas fa-comments text-4xl"></i>
                  </div>
                  <p className="text-gray-600">Chưa có bình luận nào</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {comments.map((comment) => (
                    <div key={comment.id} className="flex space-x-3">
                      <img
                        src={comment.user.profileImageUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(comment.user.firstName || 'User')}&background=ffd700&color=000`}
                        alt="User avatar"
                        className="w-10 h-10 rounded-full object-cover"
                      />
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-1">
                          <span className="font-medium">
                            {comment.user.firstName} {comment.user.lastName}
                          </span>
                          <span className="text-xs text-gray-500">
                            {new Date(comment.createdAt!).toLocaleDateString('vi-VN')}
                          </span>
                        </div>
                        <p className="text-gray-700">{comment.text}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            <Card>
              <CardContent className="p-4">
                <h3 className="font-semibold mb-4">Thông tin nội dung</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Loại:</span>
                    <span className="capitalize">{content.contentType}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Danh mục:</span>
                    <span>{content.category || 'Chưa phân loại'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Trạng thái:</span>
                    <span className={`px-2 py-1 rounded text-xs ${
                      content.status === 'approved' ? 'bg-green-100 text-green-800' :
                      content.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {content.status === 'approved' ? 'Đã duyệt' :
                       content.status === 'pending' ? 'Chờ duyệt' : 'Đã từ chối'}
                    </span>
                  </div>
                  {content.duration && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Thời lượng:</span>
                      <span>{content.duration}</span>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
