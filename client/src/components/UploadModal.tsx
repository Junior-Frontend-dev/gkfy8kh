import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { insertContentSchema } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface UploadModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const uploadSchema = insertContentSchema.extend({
  contentType: z.enum(['video', 'image', 'link']),
  title: z.string().min(1, "Tiêu đề là bắt buộc"),
  url: z.string().url("URL không hợp lệ").optional().or(z.literal('')),
  category: z.string().optional(),
  description: z.string().optional(),
});

type UploadForm = z.infer<typeof uploadSchema>;

export default function UploadModal({ isOpen, onClose }: UploadModalProps) {
  const { toast } = useToast();
  const [selectedType, setSelectedType] = useState<'video' | 'image' | 'link'>('video');

  const form = useForm<UploadForm>({
    resolver: zodResolver(uploadSchema),
    defaultValues: {
      contentType: 'video',
      title: '',
      description: '',
      url: '',
      category: '',
    },
  });

  const uploadMutation = useMutation({
    mutationFn: async (data: UploadForm) => {
      const payload = {
        ...data,
        contentType: selectedType,
        // For demo purposes, use a placeholder URL if no URL provided
        url: data.url || `https://example.com/${selectedType}/${Date.now()}`,
        thumbnailUrl: selectedType === 'image' ? data.url : undefined,
      };
      await apiRequest("POST", "/api/contents", payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/contents"] });
      toast({
        title: "Thành công",
        description: "Nội dung đã được tải lên và đang chờ duyệt.",
      });
      form.reset();
      onClose();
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
        description: "Không thể tải lên nội dung. Vui lòng thử lại.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: UploadForm) => {
    uploadMutation.mutate(data);
  };

  const handleTypeSelect = (type: 'video' | 'image' | 'link') => {
    setSelectedType(type);
    form.setValue('contentType', type);
  };

  const categories = [
    "Giải trí",
    "Giáo dục", 
    "Ẩm thực",
    "Du lịch",
    "Công nghệ",
    "Thể thao",
    "Âm nhạc",
    "Thời trang",
    "Khác"
  ];

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-inter font-bold text-2xl text-viet-black">
            Tải nội dung mới
          </DialogTitle>
        </DialogHeader>

        <div className="grid grid-cols-3 gap-4 mb-6">
          <Button
            type="button"
            variant={selectedType === 'video' ? 'default' : 'outline'}
            className={`p-4 h-auto flex flex-col ${
              selectedType === 'video' 
                ? 'bg-viet-yellow text-viet-black hover:bg-viet-orange' 
                : 'hover:border-viet-yellow hover:bg-viet-yellow hover:bg-opacity-10'
            }`}
            onClick={() => handleTypeSelect('video')}
          >
            <i className="fas fa-video text-3xl text-red-500 mb-2"></i>
            <span className="font-semibold">Video</span>
          </Button>
          
          <Button
            type="button"
            variant={selectedType === 'image' ? 'default' : 'outline'}
            className={`p-4 h-auto flex flex-col ${
              selectedType === 'image' 
                ? 'bg-viet-yellow text-viet-black hover:bg-viet-orange' 
                : 'hover:border-viet-yellow hover:bg-viet-yellow hover:bg-opacity-10'
            }`}
            onClick={() => handleTypeSelect('image')}
          >
            <i className="fas fa-image text-3xl text-green-500 mb-2"></i>
            <span className="font-semibold">Hình ảnh</span>
          </Button>
          
          <Button
            type="button"
            variant={selectedType === 'link' ? 'default' : 'outline'}
            className={`p-4 h-auto flex flex-col ${
              selectedType === 'link' 
                ? 'bg-viet-yellow text-viet-black hover:bg-viet-orange' 
                : 'hover:border-viet-yellow hover:bg-viet-yellow hover:bg-opacity-10'
            }`}
            onClick={() => handleTypeSelect('link')}
          >
            <i className="fas fa-link text-3xl text-blue-500 mb-2"></i>
            <span className="font-semibold">Liên kết</span>
          </Button>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-sm font-semibold text-gray-700">
                    Tiêu đề *
                  </FormLabel>
                  <FormControl>
                    <Input 
                      {...field} 
                      placeholder="Nhập tiêu đề nội dung..."
                      className="focus:border-viet-yellow focus:ring-viet-yellow"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-sm font-semibold text-gray-700">
                    Mô tả
                  </FormLabel>
                  <FormControl>
                    <Textarea 
                      {...field} 
                      placeholder="Mô tả chi tiết về nội dung..."
                      className="h-32 resize-none focus:border-viet-yellow focus:ring-viet-yellow"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="category"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-sm font-semibold text-gray-700">
                    Thể loại
                  </FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger className="focus:border-viet-yellow focus:ring-viet-yellow">
                        <SelectValue placeholder="Chọn thể loại" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {categories.map((category) => (
                        <SelectItem key={category} value={category}>
                          {category}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="url"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-sm font-semibold text-gray-700">
                    {selectedType === 'link' ? 'URL liên kết *' : 'URL tệp (tùy chọn)'}
                  </FormLabel>
                  <FormControl>
                    <Input 
                      {...field} 
                      type="url"
                      placeholder={
                        selectedType === 'link' 
                          ? "https://example.com" 
                          : "https://example.com/file.mp4"
                      }
                      className="focus:border-viet-yellow focus:ring-viet-yellow"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {selectedType !== 'link' && (
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-viet-yellow transition-colors">
                <i className="fas fa-cloud-upload-alt text-4xl text-gray-400 mb-4"></i>
                <p className="text-gray-600 mb-2">Kéo thả file hoặc click để chọn</p>
                <p className="text-sm text-gray-500">
                  Hỗ trợ: {selectedType === 'video' ? 'MP4, AVI, MOV' : 'JPG, PNG, GIF'} (Max: 100MB)
                </p>
              </div>
            )}

            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <div className="flex items-start">
                <i className="fas fa-info-circle text-yellow-600 mt-1 mr-3"></i>
                <div>
                  <p className="font-semibold text-yellow-800">Lưu ý quan trọng</p>
                  <p className="text-sm text-yellow-700 mt-1">
                    Nội dung sẽ được kiểm duyệt trước khi xuất bản. Thời gian duyệt: 2-24 giờ.
                  </p>
                </div>
              </div>
            </div>

            <div className="flex justify-end space-x-4">
              <Button 
                type="button" 
                variant="outline"
                onClick={onClose}
                disabled={uploadMutation.isPending}
              >
                Hủy
              </Button>
              <Button 
                type="submit"
                className="bg-viet-yellow text-viet-black hover:bg-viet-orange"
                disabled={uploadMutation.isPending}
              >
                {uploadMutation.isPending ? "Đang tải lên..." : "Tải lên"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
