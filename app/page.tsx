"use client";
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
export default function KiwiLanding() {
  const [text, setText] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);
  const [loopNum, setLoopNum] = useState(0);
  const [typingSpeed, setTypingSpeed] = useState(100);
  const router = useRouter()
  const phrases = [
    "Translate tea into English.",
    "Upgrade your rizz in seconds.",
    "Understand the group chat.",
    "No more cringe conversations."
  ];
const handleStartYapping = async () => {
  try {
    const token = localStorage.getItem("token"); 
    if (!token) {
      router.push("/auth");
      return;
    }
    console.log(token)
    const res = await fetch(
      "http://localhost:8000/api/v1/user/chat",
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      }
    );
    console.log(res.ok)
    if (res.ok) {
      router.push("/chat");
    } else {
      router.push("/auth");
    }
  } catch (error) {
    router.push("/auth");
  }
};

  useEffect(() => {
    const handleType = () => {
      const i = loopNum % phrases.length;
      const fullText = phrases[i];

      setText(isDeleting 
        ? fullText.substring(0, text.length - 1) 
        : fullText.substring(0, text.length + 1)
      );

      setTypingSpeed(isDeleting ? 50 : 100);

      if (!isDeleting && text === fullText) {
        setTimeout(() => setIsDeleting(true), 2000);
      } else if (isDeleting && text === "") {
        setIsDeleting(false);
        setLoopNum(loopNum + 1);
      }
    };

    const timer = setTimeout(handleType, typingSpeed);
    return () => clearTimeout(timer);
  }, [text, isDeleting, loopNum]);

  return (
    <main className="relative min-h-screen">
      <div className="retro-grid" />

      {/* Navigation */}
      <nav className="flex justify-between items-center p-8">
        <div className="text-2xl font-bold tracking-widest uppercase text-[var(--kiwi)] drop-shadow-[0_0_10px_rgba(212,255,53,0.5)]">
          🥝 KiwiChat
        </div>
        <div className="font-mono text-xs opacity-60">
          [ APP_V.2.0.6 ]
        </div>
      </nav>

      {/* Hero Section */}
      <section className="flex flex-col items-center justify-center text-center px-4 py-20 min-h-[80vh]">
        <div className="mb-8 px-4 py-1 border border-[var(--pink)] text-[var(--pink)] rounded-full text-xs uppercase tracking-widest bg-white/5">
          Aura +1000 Guaranteed
        </div>
        
        <h1 className="text-6xl md:text-8xl font-bold leading-[0.9] mb-6">
          Don't be <span className="text-[var(--kiwi)]">Mid.</span><br />
          Speak Genius.
        </h1>

        <div className="font-mono text-xl text-[var(--blue)] h-8 mb-12">
          {text}
          <span className="inline-block w-2 h-5 ml-1 bg-[var(--blue)] animate-blink" />
        </div>

        <button className="bg-[var(--kiwi)] text-black px-10 py-4 rounded font-bold uppercase tracking-tighter hover:scale-105 hover:bg-white transition-all shadow-[0_0_20px_rgba(212,255,53,0.4)]"
         onClick={handleStartYapping}
        >
          Start Yapping
        </button>
      </section>

      {/* Feature Cards */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-8 px-10 md:px-20 pb-20">
        <FeatureCard 
          title="Slang Decoder" 
          desc="Paste your 'No cap, she's a 10 but...' texts and get a breakdown instantly." 
        />
        <FeatureCard 
          title="Rizz Coach" 
          desc="Our AI analyzes your banter and gives you suggestions to maximize your aura." 
        />
        <FeatureCard 
          title="Brainrot Blocker" 
          desc="Filter out the noise and learn what actually matters in the current meta." 
        />
      </section>
    </main>
  );
}

function FeatureCard({ title, desc }: { title: string; desc: string }) {
  return (
    <div className="bg-white/5 border border-white/10 p-10 rounded-2xl backdrop-blur-md hover:border-[var(--purple)] hover:scale-[1.02] transition-all group">
      <h3 className="text-[var(--blue)] text-xl font-bold mb-4">{title}</h3>
      <p className="text-gray-400 leading-relaxed">{desc}</p>
    </div>
  );
}