import { useState, useEffect } from "react";
import { useLocation } from "wouter";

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

export default function LandingPage() {
  const [currentMediaIndex, setCurrentMediaIndex] = useState(0);
  const [currentSoundIndex, setCurrentSoundIndex] = useState(0);
  const [scrollY, setScrollY] = useState(0);
  const [isAudioPlaying, setIsAudioPlaying] = useState(true);

  const [, navigate] = useLocation();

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
      </div>

      <section
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "flex-end",
          padding: "20px 100px 20px 300px",
        }}
      >
        <div
          style={{
            background: "rgba(0,0,0,0.3)",
            padding: "50px 50px",
            borderRadius: "24px",
            maxWidth: "1000px",
            width: "80%",
            textAlign: "center",
            backdropFilter: "blur(12px)",
            boxShadow: "0 8px 32px rgba(0,0,0,0.4)",

            marginRight: "300px",

          }}
        >
          <h1 style={{
            fontSize: "clamp(60px, 10vw, 120px)",
            margin: "0 0 20px 0",
            textShadow: "4px 4px 8px rgba(0,0,0,0.9)",
            fontWeight: "bold",
            letterSpacing: "3px",
            color: "white"
          }}>
            ॐ YaatraSaarthi
          </h1>

          <p style={{
            fontSize: "clamp(28px, 4vw, 42px)",
            margin: "0 0 40px 0",
            textShadow: "2px 2px 4px rgba(0,0,0,0.9)",
            fontWeight: "500",
            color: "white"
          }}>
            Your Spiritual Companion
          </p>

          <p style={{
            fontSize: "clamp(18px, 2.5vw, 26px)",
            lineHeight: 1.8,
            margin: "40px auto",
            color: "white",
            fontWeight: "500",
            textShadow: "2px 2px 4px rgba(0,0,0,0.9)",
            maxWidth: "900px",
          }}>
            Embark on transformative pilgrimages guided by ancient wisdom and
            modern technology. Experience the spiritual essence of Uttarakhand
            with AI companions inspired by sacred traditions.
          </p>

          <p style={{
            fontStyle: "italic",
            fontSize: "clamp(16px, 2vw, 24px)",
            margin: "40px 0",
            textShadow: "2px 2px 4px rgba(0,0,0,0.8)",
            color: "rgba(255,255,255,0.95)"
          }}>
            "योगः कर्मसु कौशलम्"
            <br />
            <span style={{ fontSize: "clamp(14px, 1.5vw, 18px)" }}>
              — Bhagavad Gita
            </span>
          </p>

          <div style={{ marginTop: "50px", display: "flex", gap: "24px", justifyContent: "center", flexWrap: "wrap" }}>
            <button style={{
              padding: "18px 48px",
              borderRadius: "12px",
              backgroundColor: "rgba(255,255,255,0.25)",
              border: "2px solid rgba(255,255,255,0.4)",
              color: "white",
              fontWeight: "700",
              fontSize: "20px",
              textShadow: "1px 1px 2px rgba(0,0,0,0.8)",
              cursor: "pointer",
              transition: "all 0.3s ease"
            }}
            onClick={() => navigate('/auth')}
            onMouseOver={(e) => {
              e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.4)";
              e.currentTarget.style.transform = "translateY(-3px)";
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.25)";
              e.currentTarget.style.transform = "translateY(0)";
            }}
            >
              Login
            </button>
            <button style={{
              padding: "18px 48px",
              borderRadius: "12px",
              backgroundColor: "rgba(255,255,255,0.25)",
              border: "2px solid rgba(255,255,255,0.4)",
              color: "white",
              fontWeight: "700",
              fontSize: "20px",
              textShadow: "1px 1px 2px rgba(0,0,0,0.8)",
              cursor: "pointer",
              transition: "all 0.3s ease"
            }}
            onClick={() => navigate('/auth')}
            onMouseOver={(e) => {
              e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.4)";
              e.currentTarget.style.transform = "translateY(-3px)";
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.25)";
              e.currentTarget.style.transform = "translateY(0)";
            }}
            >
              Sign Up
            </button>
          </div>

          <div style={{ marginTop: "40px" }}>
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

          <div style={{ marginTop: "70px", textAlign: "center" }}>
            <h3 style={{
              fontSize: "clamp(28px, 4vw, 40px)",
              fontWeight: "bold",
              color: "white",
              marginBottom: "40px",
              textShadow: "2px 2px 4px rgba(0,0,0,0.9)"
            }}>
              Key Features
            </h3>
            <div style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
              gap: "20px",
              marginBottom: "50px"
            }}>
              <div style={{
                padding: "24px",
                backgroundColor: "rgba(255,255,255,0.15)",
                borderRadius: "16px",
                border: "2px solid rgba(255,255,255,0.3)",
                transition: "all 0.3s ease",
                cursor: "pointer",
                textAlign: "center"
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.transform = "translateY(-6px) scale(1.03)";
                e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.25)";
                e.currentTarget.style.borderColor = "rgba(255,255,255,0.5)";
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.transform = "translateY(0) scale(1)";
                e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.15)";
                e.currentTarget.style.borderColor = "rgba(255,255,255,0.3)";
              }}
              >
                <div style={{ fontSize: "42px", marginBottom: "12px" }}>🧠</div>
                <div style={{
                  fontSize: "16px",
                  color: "white",
                  fontWeight: "bold",
                  textShadow: "1px 1px 2px rgba(0,0,0,0.8)"
                }}>
                  LLM-Powered AI Guide
                </div>
              </div>
              <div style={{
                padding: "20px",
                backgroundColor: "rgba(255,255,255,0.15)",
                borderRadius: "16px",
                border: "2px solid rgba(255,255,255,0.3)",
                transition: "all 0.3s ease",
                cursor: "pointer"
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.transform = "translateY(-4px)";
                e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.22)";
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.15)";
              }}
              >
                <div style={{ fontSize: "32px", marginBottom: "10px" }}>🎙️</div>
                <div style={{
                  fontSize: "15px",
                  color: "white",
                  fontWeight: "bold",
                  textShadow: "1px 1px 2px rgba(0,0,0,0.8)"
                }}>
                  Advanced TTS/STT
                </div>
              </div>
              <div style={{
                padding: "20px",
                backgroundColor: "rgba(255,255,255,0.15)",
                borderRadius: "16px",
                border: "2px solid rgba(255,255,255,0.3)",
                transition: "all 0.3s ease",
                cursor: "pointer"
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.transform = "translateY(-4px)";
                e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.22)";
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.15)";
              }}
              >
                <div style={{ fontSize: "32px", marginBottom: "10px" }}>📚</div>
                <div style={{
                  fontSize: "15px",
                  color: "white",
                  fontWeight: "bold",
                  textShadow: "1px 1px 2px rgba(0,0,0,0.8)"
                }}>
                  RAG-Powered Knowledge
                </div>
              </div>
              <div style={{
                padding: "20px",
                backgroundColor: "rgba(255,255,255,0.15)",
                borderRadius: "16px",
                border: "2px solid rgba(255,255,255,0.3)",
                transition: "all 0.3s ease",
                cursor: "pointer"
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.transform = "translateY(-4px)";
                e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.22)";
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.15)";
              }}
              >
                <div style={{ fontSize: "32px", marginBottom: "10px" }}>👥</div>
                <div style={{
                  fontSize: "15px",
                  color: "white",
                  fontWeight: "bold",
                  textShadow: "1px 1px 2px rgba(0,0,0,0.8)"
                }}>
                  Crowd Detection AI
                </div>
              </div>
              <div style={{
                padding: "20px",
                backgroundColor: "rgba(255,255,255,0.15)",
                borderRadius: "16px",
                border: "2px solid rgba(255,255,255,0.3)",
                transition: "all 0.3s ease",
                cursor: "pointer"
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.transform = "translateY(-4px)";
                e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.22)";
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.15)";
              }}
              >
                <div style={{ fontSize: "32px", marginBottom: "10px" }}>🗺️</div>
                <div style={{
                  fontSize: "15px",
                  color: "white",
                  fontWeight: "bold",
                  textShadow: "1px 1px 2px rgba(0,0,0,0.8)"
                }}>
                  Sacred Sites Explorer
                </div>
              </div>
              <div style={{
                padding: "20px",
                backgroundColor: "rgba(255,255,255,0.15)",
                borderRadius: "16px",
                border: "2px solid rgba(255,255,255,0.3)",
                transition: "all 0.3s ease",
                cursor: "pointer"
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.transform = "translateY(-4px)";
                e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.22)";
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.15)";
              }}
              >
                <div style={{ fontSize: "32px", marginBottom: "10px" }}>📅</div>
                <div style={{
                  fontSize: "15px",
                  color: "white",
                  fontWeight: "bold",
                  textShadow: "1px 1px 2px rgba(0,0,0,0.8)"
                }}>
                  Smart Itinerary Planner
                </div>
              </div>
              <div style={{
                padding: "20px",
                backgroundColor: "rgba(255,255,255,0.15)",
                borderRadius: "16px",
                border: "2px solid rgba(255,255,255,0.3)",
                transition: "all 0.3s ease",
                cursor: "pointer"
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.transform = "translateY(-4px)";
                e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.22)";
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.15)";
              }}
              >
                <div style={{ fontSize: "32px", marginBottom: "10px" }}>🧘</div>
                <div style={{
                  fontSize: "15px",
                  color: "white",
                  fontWeight: "bold",
                  textShadow: "1px 1px 2px rgba(0,0,0,0.8)"
                }}>
                  AI Yoga Instructor
                </div>
              </div>
              <div style={{
                padding: "20px",
                backgroundColor: "rgba(255,255,255,0.15)",
                borderRadius: "16px",
                border: "2px solid rgba(255,255,255,0.3)",
                transition: "all 0.3s ease",
                cursor: "pointer"
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.transform = "translateY(-4px)";
                e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.22)";
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.15)";
              }}
              >
                <div style={{ fontSize: "32px", marginBottom: "10px" }}>🌐</div>
                <div style={{
                  fontSize: "15px",
                  color: "white",
                  fontWeight: "bold",
                  textShadow: "1px 1px 2px rgba(0,0,0,0.8)"
                }}>
                  Multi-LLM Integration
                </div>
              </div>
              <div style={{
                padding: "20px",
                backgroundColor: "rgba(255,255,255,0.15)",
                borderRadius: "16px",
                border: "2px solid rgba(255,255,255,0.3)",
                transition: "all 0.3s ease",
                cursor: "pointer"
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.transform = "translateY(-4px)";
                e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.22)";
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.15)";
              }}
              >
                <div style={{ fontSize: "32px", marginBottom: "10px" }}>📖</div>
                <div style={{
                  fontSize: "15px",
                  color: "white",
                  fontWeight: "bold",
                  textShadow: "1px 1px 2px rgba(0,0,0,0.8)"
                }}>
                  Sanskrit Heritage Library
                </div>
              </div>
              <div style={{
                padding: "20px",
                backgroundColor: "rgba(255,255,255,0.15)",
                borderRadius: "16px",
                border: "2px solid rgba(255,255,255,0.3)",
                transition: "all 0.3s ease",
                cursor: "pointer"
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.transform = "translateY(-4px)";
                e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.22)";
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.15)";
              }}
              >
                <div style={{ fontSize: "32px", marginBottom: "10px" }}>🎭</div>
                <div style={{
                  fontSize: "15px",
                  color: "white",
                  fontWeight: "bold",
                  textShadow: "1px 1px 2px rgba(0,0,0,0.8)"
                }}>
                  Cultural AI Narrator
                </div>
              </div>
              <div style={{
                padding: "20px",
                backgroundColor: "rgba(255,255,255,0.15)",
                borderRadius: "16px",
                border: "2px solid rgba(255,255,255,0.3)",
                transition: "all 0.3s ease",
                cursor: "pointer"
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.transform = "translateY(-4px)";
                e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.22)";
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.15)";
              }}
              >
                <div style={{ fontSize: "32px", marginBottom: "10px" }}>🏔️</div>
                <div style={{
                  fontSize: "15px",
                  color: "white",
                  fontWeight: "bold",
                  textShadow: "1px 1px 2px rgba(0,0,0,0.8)"
                }}>
                  Real-time Weather AI
                </div>
              </div>
              <div style={{
                padding: "20px",
                backgroundColor: "rgba(255,255,255,0.15)",
                borderRadius: "16px",
                border: "2px solid rgba(255,255,255,0.3)",
                transition: "all 0.3s ease",
                cursor: "pointer"
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.transform = "translateY(-4px)";
                e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.22)";
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.15)";
              }}
              >
                <div style={{ fontSize: "32px", marginBottom: "10px" }}>🛡️</div>
                <div style={{
                  fontSize: "15px",
                  color: "white",
                  fontWeight: "bold",
                  textShadow: "1px 1px 2px rgba(0,0,0,0.8)"
                }}>
                  Emergency Response AI
                </div>
              </div>
            </div>
          </div>

          <div style={{
            marginTop: "40px",
            paddingTop: "30px",
            borderTop: "2px solid rgba(255,255,255,0.3)",
            textAlign: "center"
          }}>
            <p style={{
              fontSize: "16px",
              color: "white",
              opacity: 0.9,
              textShadow: "1px 1px 2px rgba(0,0,0,0.8)"
            }}>
              © 2025 Nitij Taneja. Serving pilgrims with divine guidance and modern wisdom.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
