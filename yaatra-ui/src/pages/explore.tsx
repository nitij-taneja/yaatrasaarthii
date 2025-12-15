import { useState, useRef } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Heart, MessageCircle, Share2, Upload, X, MapPin, Sparkles } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { ScrollArea } from "@/components/ui/scroll-area";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/auth/auth-provider";
import { getUserLocation } from "@/hooks/useLocation";

interface SocialPost {
  id: string;
  userId: string;
  userName: string;
  content: string | null;
  mediaUrls: string;
  hashtags: string;
  location: string | null;
  likes: number;
  comments: number;
  shares: number;
  isAlbumPost: boolean;
  createdAt: string;
  distanceKm: number | null;
  score: number;
}

export default function ExplorePage() {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [postContent, setPostContent] = useState("");
  const [hashtags, setHashtags] = useState("");
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();
  const { user } = useAuth();

  const { data: locationData } = useQuery({
    queryKey: ['user-location'],
    queryFn: getUserLocation,
    retry: 3,
  });

  const { lat, lng } = locationData || { lat: null, lng: null };

  const { data: postsData, isLoading } = useQuery<{ posts: SocialPost[] }>({
    queryKey: ['explore-feed', lat, lng],
    queryFn: async () => {
      if (!lat || !lng) {
        // Fallback to basic query without location ranking
        const res = await fetch('/api/explore/posts');
        return res.json();
      }
      const res = await fetch(`/api/explore/posts?lat=${lat}&lng=${lng}`);
      return res.json();
    },
    refetchInterval: 30000, // Refresh every 30 seconds
    enabled: true, // Always run, even without location
  });

  const createPostMutation = useMutation({
    mutationFn: async (formData: FormData) => {
      const token = localStorage.getItem("token");
      console.log("Creating post with token:", token ? "present" : "missing");

      const response = await fetch("/api/posts/create", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          // Don't set Content-Type for FormData - let browser set it with boundary
        },
        body: formData,
      });

      console.log("Post creation response status:", response.status);

      if (!response.ok) {
        const error = await response.text();
        console.error("Post creation error:", error);
        throw new Error(error || `HTTP ${response.status}`);
      }

      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['explore-feed'], exact: false });
      setShowCreateModal(false);
      setPostContent("");
      setHashtags("");
      setSelectedFiles([]);
      toast({
        title: "Post Created!",
        description: "Your spiritual journey has been shared.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create post. Please try again.",
        variant: "destructive",
      });
    },
  });

  const likePostMutation = useMutation({
    mutationFn: async (postId: string) => {
      const response = await fetch(`/api/posts/${postId}/like`, {
        method: "POST",
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['explore-feed'], exact: false });
    },
  });

  const sharePostMutation = useMutation({
    mutationFn: async (postId: string) => {
      const response = await fetch(`/api/posts/${postId}/share`, {
        method: "POST",
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['explore-feed'], exact: false });
      toast({
        title: "Post Shared!",
        description: "Thank you for spreading the spiritual journey.",
      });
    },
  });

  const handleCreatePost = () => {
    const token = localStorage.getItem("token");
    if (!token) {
      toast({ title: "Login required" });
      return;
    }

    const formData = new FormData();
    formData.append("content", postContent);
    formData.append("hashtags", hashtags);

    selectedFiles.forEach(file => {
      formData.append("media", file);
    });

    createPostMutation.mutate(formData);
  };

  const parseMediaUrls = (mediaUrlsJson: string): string[] => {
    try {
      return JSON.parse(mediaUrlsJson);
    } catch {
      return [];
    }
  };

  const parseHashtags = (hashtagsJson: string): string[] => {
    try {
      return JSON.parse(hashtagsJson);
    } catch {
      return [];
    }
  };

  const posts = postsData?.posts || [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-purple-50 p-4">
      <div className="max-w-2xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-orange-600 to-purple-600 bg-clip-text text-transparent">
              Explore Spiritual Journeys
            </h1>
            <p className="text-muted-foreground">Share your yatra with fellow pilgrims</p>
          </div>
          
          <Dialog open={showCreateModal} onOpenChange={setShowCreateModal}>
            <DialogTrigger asChild>
              <Button className="bg-gradient-to-r from-orange-500 to-purple-500">
                <Upload className="mr-2 h-4 w-4" />
                Share Journey
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg">
              <DialogHeader>
                <DialogTitle>Share Your Spiritual Journey</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <Textarea
                  placeholder="Share your experience, insights, or blessings..."
                  value={postContent}
                  onChange={(e) => setPostContent(e.target.value)}
                  rows={4}
                />
                
                <Input
                  placeholder="Add hashtags (comma separated): #CharDham, #Kedarnath"
                  value={hashtags}
                  onChange={(e) => setHashtags(e.target.value)}
                />

                <div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*,video/*"
                    multiple
                    className="hidden"
                    onChange={(e) => {
                      const files = Array.from(e.target.files || []);
                      setSelectedFiles(prev => [...prev, ...files].slice(0, 10));
                    }}
                  />
                  <Button
                    variant="outline"
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full"
                  >
                    <Upload className="mr-2 h-4 w-4" />
                    Upload Photos/Videos (max 10)
                  </Button>
                </div>

                {selectedFiles.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {selectedFiles.map((file, index) => (
                      <div key={index} className="relative">
                        <div className="h-20 w-20 rounded-lg overflow-hidden bg-muted">
                          {file.type.startsWith('image/') ? (
                            <img
                              src={URL.createObjectURL(file)}
                              alt="preview"
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="h-full w-full flex items-center justify-center">
                              <Sparkles className="h-8 w-8 text-muted-foreground" />
                            </div>
                          )}
                        </div>
                        <Button
                          variant="destructive"
                          size="icon"
                          className="absolute -top-2 -right-2 h-6 w-6 rounded-full"
                          onClick={() => setSelectedFiles(prev => prev.filter((_, i) => i !== index))}
                        >
                          <X className="h-3 w-3" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}

                <Button
                  onClick={handleCreatePost}
                  disabled={createPostMutation.isPending || (!postContent && selectedFiles.length === 0)}
                  className="w-full bg-gradient-to-r from-orange-500 to-purple-500"
                >
                  {createPostMutation.isPending ? "Posting..." : "Share Post"}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Posts Feed */}
        <ScrollArea className="h-[calc(100vh-200px)]">
          <AnimatePresence>
            {isLoading ? (
              <div className="space-y-6">
                {[1, 2, 3].map((i) => (
                  <Card key={i} className="animate-pulse">
                    <CardContent className="p-6 space-y-4">
                      <div className="h-4 bg-muted rounded w-1/4"></div>
                      <div className="h-48 bg-muted rounded"></div>
                      <div className="h-4 bg-muted rounded w-3/4"></div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : posts.length === 0 ? (
              <Card>
                <CardContent className="p-12 text-center">
                  <Sparkles className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
                  <h3 className="text-xl font-semibold mb-2">No Posts Yet</h3>
                  <p className="text-muted-foreground mb-4">
                    Be the first to share your spiritual journey!
                  </p>
                  <Button onClick={() => setShowCreateModal(true)}>
                    Create First Post
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-6">
                {posts.map((post, index) => (
                  <motion.div
                    key={post.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <Card className="overflow-hidden hover:shadow-lg transition-shadow">
                      <CardHeader>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <Avatar>
                              <AvatarFallback className="bg-gradient-to-r from-orange-400 to-purple-500 text-white">
                                {post.userName?.[0]?.toUpperCase() || "Y"}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <p className="font-semibold">{post.userName || "Yatri"}</p>
                              {post.location && (
                                <p className="text-sm text-muted-foreground flex items-center gap-1">
                                  <MapPin className="h-3 w-3" />
                                  {post.location}
                                </p>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            {post.distanceKm !== null && post.distanceKm <= 5 && (
                              <Badge className="bg-green-500 text-white">
                                Near You
                              </Badge>
                            )}
                            {post.distanceKm !== null && (
                              <Badge variant="outline">
                                {post.distanceKm.toFixed(1)} km away
                              </Badge>
                            )}
                            {post.isAlbumPost && (
                              <Badge variant="secondary" className="bg-gradient-to-r from-orange-100 to-purple-100">
                                <Sparkles className="h-3 w-3 mr-1" />
                                AI Album
                              </Badge>
                            )}
                          </div>
                        </div>
                      </CardHeader>

                      <CardContent className="space-y-4">
                        {/* Media Gallery */}
                        {parseMediaUrls(post.mediaUrls).length > 0 && (
                          <div className="grid grid-cols-2 gap-2">
                            {parseMediaUrls(post.mediaUrls).slice(0, 4).map((url, idx) => (
                              <div key={idx} className="aspect-square rounded-lg overflow-hidden bg-muted">
                                {url.startsWith('data:video') ? (
                                  <video src={url} className="h-full w-full object-cover" controls />
                                ) : (
                                  <img src={url} alt="" className="h-full w-full object-cover" />
                                )}
                              </div>
                            ))}
                          </div>
                        )}

                        {/* Content */}
                        {post.content && (
                          <p className="text-sm leading-relaxed">{post.content}</p>
                        )}

                        {/* Hashtags */}
                        {parseHashtags(post.hashtags).length > 0 && (
                          <div className="flex flex-wrap gap-2">
                            {parseHashtags(post.hashtags).map((tag, idx) => (
                              <Badge key={idx} variant="outline" className="text-xs">
                                #{tag.replace('#', '')}
                              </Badge>
                            ))}
                          </div>
                        )}

                        {/* Actions */}
                        <div className="flex items-center gap-6 pt-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => likePostMutation.mutate(post.id)}
                            className="gap-2"
                          >
                            <Heart className="h-4 w-4" />
                            <span className="text-sm">{post.likes || 0}</span>
                          </Button>
                          <Button variant="ghost" size="sm" className="gap-2">
                            <MessageCircle className="h-4 w-4" />
                            <span className="text-sm">{post.comments || 0}</span>
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => sharePostMutation.mutate(post.id)}
                            className="gap-2"
                          >
                            <Share2 className="h-4 w-4" />
                            <span className="text-sm">{post.shares || 0}</span>
                          </Button>
                        </div>

                        {/* Timestamp */}
                        <p className="text-xs text-muted-foreground">
                          {new Date(post.createdAt).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </p>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            )}
          </AnimatePresence>
        </ScrollArea>
      </div>
    </div>
  );
}
