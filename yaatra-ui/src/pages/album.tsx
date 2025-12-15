import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Upload, Play, Music, Film, FileText, Sparkles, Gift, Heart, Download } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface AlbumResult {
  success: boolean;
  albumId: string;
  title: string;
  type: "gift" | "personal";
  language: string;
  story: {
    narration: string;
    keyMoments: string[];
    spiritualInsights: string[];
    culturalHighlights: string[];
  };
  media: {
    audioPodcast?: string;
    audioNarration?: string;
    presentation?: string;
    narrationText?: string;
    useBrowserTTS?: boolean;
    ttsText?: string;
    ttsLanguage?: string;
    videoMessage?: string;
    downloadableContent?: boolean;
  };
  createdAt: string;
}

export default function AlbumPage() {
  const [photos, setPhotos] = useState<File[]>([]);
  const [title, setTitle] = useState("");
  const [outputType, setOutputType] = useState("all");
  const [language, setLanguage] = useState("en");
  const [isProcessing, setIsProcessing] = useState(false);
  const [customPrompt, setCustomPrompt] = useState("");
  const [isGift, setIsGift] = useState(false);
  const [recipientName, setRecipientName] = useState("");
  const [albumResult, setAlbumResult] = useState<AlbumResult | null>(null);
  const { toast } = useToast();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files);
      if (photos.length + files.length <= 10) {
        setPhotos(prev => [...prev, ...files]);
      }
    }
  };

  const removePhoto = (index: number) => {
    setPhotos(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    if (photos.length < 5) {
      toast({
        title: "More photos needed",
        description: "Please upload at least 5 photos to create your spiritual album",
        variant: "destructive",
      });
      return;
    }

    setIsProcessing(true);
    setAlbumResult(null);

    try {
      const formData = new FormData();
      photos.forEach((photo) => {
        formData.append("photos", photo);
      });
      formData.append("title", title);
      formData.append("outputType", outputType);
      formData.append("language", language);
      formData.append("includeNarration", "true");

      // Gift mode and custom prompt
      if (customPrompt) {
        formData.append("customPrompt", customPrompt);
      }
      if (isGift) {
        formData.append("isGift", "true");
        if (recipientName) {
          formData.append("recipientName", recipientName);
        }
      }

      const response = await fetch("/api/album/create", {
        method: "POST",
        body: formData,
      });

      const result = await response.json();

      if (response.ok && result.success) {
        setAlbumResult(result);

        // Auto-download the presentation if available
        if (result.media?.presentation) {
          const downloadLink = document.createElement('a');
          downloadLink.href = result.media.presentation;
          downloadLink.download = `spiritual-journey-${result.albumId}.html`;
          document.body.appendChild(downloadLink);
          downloadLink.click();
          document.body.removeChild(downloadLink);
        }

        // Auto-download audio if available
        if (result.media?.audioPodcast) {
          setTimeout(() => {
            const audioLink = document.createElement('a');
            audioLink.href = result.media.audioPodcast!;
            audioLink.download = `spiritual-journey-audio-${result.albumId}.mp3`;
            document.body.appendChild(audioLink);
            audioLink.click();
            document.body.removeChild(audioLink);
          }, 1000);
        }

        toast({
          title: isGift ? "🎁 Spiritual Gift Created!" : "✨ AI Album Created!",
          description: "Your files are being downloaded automatically!",
        });
      } else {
        toast({
          title: "Creation failed",
          description: result.message || "Failed to create album. Please try again.",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Error creating album:", error);
      toast({
        title: "Error",
        description: "Something went wrong. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-800 mb-4 flex items-center gap-3">
          <Sparkles className="h-8 w-8 text-orange-600" />
          AI Album Creator
        </h1>
        <p className="text-lg text-gray-600">
          Transform your Uttarakhand journey photos into a beautiful spiritual story with AI narration
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        {/* Upload Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Upload className="h-5 w-5" />
              Upload Your Journey Photos
            </CardTitle>
            <CardDescription>
              Share 5-10 photos from your Uttarakhand pilgrimage to create an AI-powered spiritual album
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="photo-upload">Select Photos (5-10 images)</Label>
              <Input
                id="photo-upload"
                type="file"
                multiple
                accept="image/*"
                onChange={handleFileChange}
                className="mt-1"
              />
              <p className="text-sm text-gray-500 mt-1">
                Upload high-quality photos from your sacred journey
              </p>
            </div>

            {/* Photo Preview */}
            {photos.length > 0 && (
              <div className="grid grid-cols-3 gap-2 mt-4">
                {photos.map((photo, index) => (
                  <div key={index} className="relative group">
                    <img
                      src={URL.createObjectURL(photo)}
                      alt={`Photo ${index + 1}`}
                      className="w-full h-20 object-cover rounded-lg"
                    />
                    <button
                      onClick={() => removePhoto(index)}
                      className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 text-xs opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="text-sm text-gray-600">
              {photos.length}/10 photos selected
            </div>
          </CardContent>
        </Card>

        {/* Settings Section */}
        <Card>
          <CardHeader>
            <CardTitle>Album Settings</CardTitle>
            <CardDescription>
              Customize your spiritual journey album
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="title">Album Title</Label>
              <Input
                id="title"
                placeholder="My Uttarakhand Spiritual Journey"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>

            <div>
              <Label htmlFor="output-type">Output Type</Label>
              <Select value={outputType} onValueChange={setOutputType}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Complete Album (Audio + Video + Presentation)</SelectItem>
                  <SelectItem value="audio">Audio Podcast Only</SelectItem>
                  <SelectItem value="video">Video with Narration</SelectItem>
                  <SelectItem value="presentation">Photo Presentation</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="language">Language</Label>
              <Select value={language} onValueChange={setLanguage}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="en">English</SelectItem>
                  <SelectItem value="hi">हिंदी (Hindi)</SelectItem>
                  <SelectItem value="sa">संस्कृत (Sanskrit)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Gift Mode Toggle */}
            <div className="flex items-center justify-between p-3 bg-gradient-to-r from-pink-50 to-orange-50 rounded-lg border border-pink-200">
              <div className="flex items-center gap-2">
                <Gift className="h-5 w-5 text-pink-600" />
                <div>
                  <Label htmlFor="gift-mode" className="font-medium text-pink-800">Create as Gift</Label>
                  <p className="text-xs text-pink-600">Make this a shareable spiritual blessing</p>
                </div>
              </div>
              <Switch
                id="gift-mode"
                checked={isGift}
                onCheckedChange={setIsGift}
              />
            </div>

            {/* Recipient Name (shown only in gift mode) */}
            {isGift && (
              <div>
                <Label htmlFor="recipient" className="flex items-center gap-1">
                  <Heart className="h-4 w-4 text-pink-500" />
                  Recipient's Name
                </Label>
                <Input
                  id="recipient"
                  placeholder="e.g., Maa, Papa, Dadi..."
                  value={recipientName}
                  onChange={(e) => setRecipientName(e.target.value)}
                  className="mt-1"
                />
                <p className="text-xs text-gray-500 mt-1">The narration will address them personally</p>
              </div>
            )}

            {/* Custom Prompt */}
            <div>
              <Label htmlFor="custom-prompt">Special Request (Optional)</Label>
              <Textarea
                id="custom-prompt"
                placeholder="e.g., 'Make this feel like a blessing for my parents' or 'Focus more on devotion than travel'"
                value={customPrompt}
                onChange={(e) => setCustomPrompt(e.target.value)}
                rows={2}
                className="mt-1"
              />
              <p className="text-xs text-gray-500 mt-1">Guide the AI on tone, emotion, or focus</p>
            </div>

            <Button
              onClick={handleSubmit}
              disabled={photos.length < 5 || isProcessing}
              className={`w-full ${isGift
                ? "bg-gradient-to-r from-pink-600 to-orange-600 hover:from-pink-700 hover:to-orange-700"
                : "bg-gradient-to-r from-orange-600 to-purple-600 hover:from-orange-700 hover:to-purple-700"}`}
            >
              {isProcessing ? (
                <>
                  <Sparkles className="mr-2 h-4 w-4 animate-spin" />
                  {isGift ? "Creating Your Sacred Gift..." : "Creating Your Spiritual Album..."}
                </>
              ) : (
                <>
                  {isGift ? <Gift className="mr-2 h-4 w-4" /> : <Sparkles className="mr-2 h-4 w-4" />}
                  {isGift ? "Create Spiritual Gift" : "Create AI Album"}
                </>
              )}
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Album Result Display */}
      {albumResult && (
        <Card className="mt-8 border-2 border-green-300 bg-gradient-to-br from-green-50 to-orange-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-green-800">
              {albumResult.type === "gift" ? (
                <>
                  <Gift className="h-6 w-6 text-pink-600" />
                  🎁 Your Sacred Gift is Ready!
                </>
              ) : (
                <>
                  <Sparkles className="h-6 w-6 text-orange-600" />
                  ✨ Your Spiritual Album is Ready!
                </>
              )}
            </CardTitle>
            <CardDescription className="text-green-700">
              {albumResult.title}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Narration Preview */}
            <div className="p-4 bg-white rounded-lg border">
              <h4 className="font-semibold text-gray-800 mb-2">📜 Story Narration</h4>
              <p className="text-gray-700 leading-relaxed italic">
                "{albumResult.story.narration.slice(0, 300)}..."
              </p>
            </div>

            {/* Key Moments & Insights */}
            <div className="grid md:grid-cols-2 gap-4">
              <div className="p-3 bg-orange-50 rounded-lg">
                <h4 className="font-semibold text-orange-800 mb-2">🌟 Key Moments</h4>
                <ul className="text-sm text-orange-700 space-y-1">
                  {albumResult.story.keyMoments.slice(0, 3).map((moment, i) => (
                    <li key={i}>• {moment}</li>
                  ))}
                </ul>
              </div>
              <div className="p-3 bg-purple-50 rounded-lg">
                <h4 className="font-semibold text-purple-800 mb-2">🕉️ Spiritual Insights</h4>
                <ul className="text-sm text-purple-700 space-y-1">
                  {albumResult.story.spiritualInsights.slice(0, 3).map((insight, i) => (
                    <li key={i}>• {insight}</li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Download Links */}
            <div className="flex flex-wrap gap-3">
              {albumResult.media.audioPodcast && (
                <Button variant="outline" className="flex items-center gap-2 bg-green-50 border-green-300 hover:bg-green-100" asChild>
                  <a href={albumResult.media.audioPodcast} download={`spiritual-audio-${albumResult.albumId}.mp3`}>
                    <Music className="h-4 w-4 text-green-600" /> Download Audio Podcast
                  </a>
                </Button>
              )}
              {albumResult.media.presentation && (
                <Button variant="outline" className="flex items-center gap-2 bg-blue-50 border-blue-300 hover:bg-blue-100" asChild>
                  <a href={albumResult.media.presentation} download={`spiritual-slideshow-${albumResult.albumId}.html`}>
                    <FileText className="h-4 w-4 text-blue-600" /> Download Slideshow
                  </a>
                </Button>
              )}
              {albumResult.media.useBrowserTTS && albumResult.media.ttsText && (
                <Button
                  variant="outline"
                  className="flex items-center gap-2 bg-orange-50 border-orange-300 hover:bg-orange-100"
                  onClick={() => {
                    if ('speechSynthesis' in window) {
                      window.speechSynthesis.cancel();
                      const utterance = new SpeechSynthesisUtterance(albumResult.media.ttsText);
                      utterance.lang = albumResult.media.ttsLanguage || 'en-US';
                      utterance.rate = 0.9;
                      window.speechSynthesis.speak(utterance);
                    }
                  }}
                >
                  <Play className="h-4 w-4 text-orange-600" /> Listen to Narration
                </Button>
              )}
            </div>

            {/* Video Coming Soon Notice */}
            {albumResult.media.videoMessage && (
              <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg text-yellow-800 text-sm">
                🎬 {albumResult.media.videoMessage}
              </div>
            )}

            {albumResult.type === "gift" && (
              <div className="p-4 bg-pink-50 rounded-lg border border-pink-200 text-center">
                <Heart className="h-8 w-8 text-pink-500 mx-auto mb-2" />
                <p className="text-pink-800 font-medium">
                  Share this sacred gift with your loved one! 🙏
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Features Preview (only show when no result) */}
      {!albumResult && (
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>What Your AI Album Will Include</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-3 gap-6">
              <div className="flex items-start gap-3">
                <div className="p-2 bg-orange-100 rounded-lg">
                  <Music className="h-6 w-6 text-orange-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-800">Spiritual Narration</h3>
                  <p className="text-sm text-gray-600">
                    AI-generated story connecting your photos with sacred wisdom
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="p-2 bg-purple-100 rounded-lg">
                  <Film className="h-6 w-6 text-purple-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-800">Video Journey</h3>
                  <p className="text-sm text-gray-600">
                    Cinematic video with Ken Burns effects and divine narration
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <FileText className="h-6 w-6 text-blue-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-800">Photo Presentation</h3>
                  <p className="text-sm text-gray-600">
                    Beautiful slideshow with spiritual insights and key moments
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
