import { useState, useEffect } from "react";
import LoginPage from "./login";
import SignupPage from "./signup";

// Define the theme colors
const theme = {
    primaryOrange: "#FF8C00", // Saffron/Deep Orange
    accentPurple: "#8A2BE2",  // Blue Violet (for contrast/spiritual accent)
    lightBackground: "rgba(255, 255, 255, 0.15)",
    boxBackground: "rgba(255, 255, 255, 0.1)",
    textWhite: "white",
    linkHover: "#FFD700", // Gold for hover
};

const sparkleStyle = `
  .sparkle {
    position: absolute;
    top: -10px;
    width: 6px;
    height: 6px;
    background: radial-gradient(circle, rgba(255,255,255,0.9), rgba(255,255,255,0));
    border-radius: 50%;
    opacity: 0.7;
    animation-name: floatSparkles;
    animation-timing-function: linear;
    animation-iteration-count: infinite;
  }

  @keyframes floatSparkles {
    0% {
      transform: translateY(0) scale(0.8);
      opacity: 0.4;
    }
    50% {
      opacity: 0.9;
      transform: translateY(50vh) scale(1.2);
    }
    100% {
      transform: translateY(100vh) scale(0.6);
      opacity: 0;
    }
  }
`;

export default function AuthPage() {
  // 1. FIX: Set default mode back to 'login'
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [currentMediaIndex, setCurrentMediaIndex] = useState(0);
  const [currentSoundIndex, setCurrentSoundIndex] = useState(0);
  const [scrollY, setScrollY] = useState(0);
  const [isAudioPlaying, setIsAudioPlaying] = useState(true);

  // ... (mediaAssets and soundAssets remain the same) ...
  const mediaAssets = [
    { type: "video", src: "/videos/kedarnath_video.mp4", name: "Kedarnath Video" },
    { type: "video", src: "/videos/chardham_genaivideo.mp4", name: "Char Dham Video" },
    { type: "video", src: "/videos/uttrakhand_mountains.mp4", name: "Uttarakhand Mountains" },
    { type: "video", src: "/videos/meditation_video1.mp4", name: "Meditation Video" },
    { type: "video", src: "/videos/temple_bells1.mp4", name: "Temple Bells Video" },
    { type: "video", src: "/videos/temple.mp4", name: "Temple Video" },
    { type: "video", src: "/videos/yoga_video.mp4", name: "Yoga Video" },
    { type: "single-image", src: "/images/Kedarnath.jpg", name: "Kedarnath Temple" },
    { type: "single-image", src: "/images/kedarnath-2.jpg", name: "Kedarnath View" },
    { type: "single-image", src: "/images/mountains.jpg", name: "Mountain Landscape" },
    { type: "single-image", src: "/images/snowmountains.jpg", name: "Snow Mountains" },
    { type: "single-image", src: "/images/trekking.jpg", name: "Trekking Path" },
    { type: "single-image", src: "/images/trekking-2.jpg", name: "Mountain Trek" },
    { type: "single-image", src: "/images/drone-kedarnath.png", name: "Drone View Kedarnath" },
    { type: "collage", src: "", name: "Mountain Collage" },
  ];

  const soundAssets = [
    { src: "/sounds/temple_bells.mp3", name: "Temple Bells" },
    { src: "/sounds/mountain_winds.wav", name: "Mountain Winds" },
    { src: "/sounds/walk_in_shallow_water.wav", name: "Shallow Water" },
    { src: "/sounds/water_flow.mp3", name: "Flowing Water" },
  ];

  // ... (useEffect hooks remain the same) ...
  useEffect(() => {
    const handleScroll = () => {
      setScrollY(window.scrollY);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentMediaIndex((prev) => (prev + 1) % mediaAssets.length);
    }, 6000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const audioElement = document.getElementById("ambientSound") as HTMLAudioElement;
    if (audioElement && isAudioPlaying) {
      audioElement.play().catch(() => {
        setIsAudioPlaying(false);
      });
    }
  }, [currentSoundIndex]);

  useEffect(() => {
    const audioInterval = setInterval(() => {
      const audioElement = document.getElementById("ambientSound") as HTMLAudioElement;
      if (audioElement && !audioElement.paused) {
        setCurrentSoundIndex((prev) => (prev + 1) % soundAssets.length);
      }
    }, 15000);

    return () => clearInterval(audioInterval);
  }, []);


  const currentMedia = mediaAssets[currentMediaIndex];
  const currentSound = soundAssets[currentSoundIndex];

  return (
    <div style={{ minHeight: "100vh", position: "relative" }}>
      <style>{sparkleStyle}</style>

      {/* Background Media Container (Fixed) */}
      <div
        style={{
          position: "fixed",
          inset: 0,
          zIndex: -1,
          overflow: "hidden",
        }}
      >
        {currentMedia.type === "video" ? (
          <video
            key={currentMedia.src}
            src={currentMedia.src}
            autoPlay
            muted
            loop
            playsInline
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              opacity: 0.9,
            }}
          />
        ) : currentMedia.type === "single-image" ? (
          <img
            key={currentMedia.src}
            src={currentMedia.src}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              opacity: 0.9,
            }}
          />
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr" }}>
            <img src="/images/Kedarnath.jpg" style={{ width: "100%", height: "50vh", objectFit: "cover" }} />
            <img src="/images/mountains.jpg" style={{ width: "100%", height: "50vh", objectFit: "cover" }} />
            <img src="/images/trekking.jpg" style={{ width: "100%", height: "50vh", objectFit: "cover" }} />
            <img src="/images/snowmountains.jpg" style={{ width: "100%", height: "50vh", objectFit: "cover" }} />
          </div>
        )}

        {/* Dark Overlay for better contrast */}
        <div style={{ position: 'absolute', inset: 0, backgroundColor: 'rgba(0, 0, 0, 0.4)' }} />

      </div>

      {/* MAIN AUTH BOX CONTAINER (Simplified to Auth forms only) */}
      <div style={{
            minHeight: "100vh",
            display: "flex",
            alignItems: "center",
            justifyContent: "center", // Center-aligns the form box
            padding: "20px", // Use a simpler padding for the centered box
        }}>
        <div style={{
            width: "100%",
            maxWidth: "600px",
            padding: "40px",
            backgroundColor: theme.boxBackground, // Light transparent white
            backdropFilter: "blur(10px)",
            borderRadius: "16px",
            boxShadow: "0 10px 30px rgba(0, 0, 0, 0.5)",
            border: `1px solid ${theme.lightBackground}`,
            color: theme.textWhite, // Ensure all primary text is white
        }}>
          {mode === "login" ? (
            <>
              <h1 style={{ fontSize: "32px", fontWeight: "bold", marginBottom: "10px", color: theme.primaryOrange }}>Login to Your Yatra</h1>
              <p style={{ marginBottom: "30px", fontSize: "16px" }}>Welcome back, spiritual seeker.</p>
              <LoginPage />
              
              {/* This is the ONLY link line you want for Login */}
              <p style={{ fontSize: "14px", textAlign: "center", marginTop: "20px" }}>
                Don't have an account?{" "}
                <button
                  style={{ color: theme.accentPurple, fontWeight: "600", cursor: "pointer", background: "none", border: "none", padding: 0 }}
                  onClick={() => setMode("signup")}
                >
                  Sign up
                </button>
              </p>
            </>
          ) : (
            <>
              <h1 style={{ fontSize: "32px", fontWeight: "bold", marginBottom: "10px", color: theme.primaryOrange }}>Create Your Account</h1>
              <p style={{ marginBottom: "30px", fontSize: "16px" }}>Join Yaatra Saarthi and begin your spiritual journey.</p>
              <SignupPage />
              
              {/* This is the ONLY link line you want for Signup */}
              <p style={{ fontSize: "14px", textAlign: "center", marginTop: "20px" }}>
                Already have an account?{" "}
                <button
                  style={{ color: theme.accentPurple, fontWeight: "600", cursor: "pointer", background: "none", border: "none", padding: 0 }}
                  onClick={() => setMode("login")}
                >
                  Login
                </button>
              </p>
            </>
          )}
        </div>
      </div>


      {/* Audio Control Button (Fixed at bottom right) */}
      <div style={{ position: "fixed", bottom: "20px", right: "20px" }}>
        <audio id="ambientSound" loop src={currentSound.src}></audio>
        <button
          style={{
            padding: "14px 28px",
            borderRadius: "30px",
            backgroundColor: isAudioPlaying ? "rgba(255,255,255,0.2)" : "rgba(255,100,100,0.3)",
            border: "2px solid rgba(255,255,255,0.3)",
            color: "white",
            fontSize: "18px",
            fontWeight: "600",
            textShadow: "1px 1px 2px rgba(0,0,0,0.8)",
            cursor: "pointer",
            transition: "all 0.3s ease"
          }}
          onClick={() => {
            const audio = document.getElementById("ambientSound") as HTMLAudioElement;
            if (audio.paused) {
              audio.play();
              setIsAudioPlaying(true);
            } else {
              audio.pause();
              setIsAudioPlaying(false);
            }
          }}
          onMouseOver={(e) => {
            e.currentTarget.style.backgroundColor = isAudioPlaying ? "rgba(255,255,255,0.3)" : "rgba(255,100,100,0.4)";
            e.currentTarget.style.transform = "scale(1.05)";
          }}
          onMouseOut={(e) => {
            e.currentTarget.style.backgroundColor = isAudioPlaying ? "rgba(255,255,255,0.2)" : "rgba(255,100,100,0.3)";
            e.currentTarget.style.transform = "scale(1)";
          }}
        >
          {isAudioPlaying ? "🔊" : "🔇"} {currentSound.name}
        </button>
      </div>
    </div>
  );
}