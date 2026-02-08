
import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  MessageSquare, X, Send, Sparkles, Trash2, Bot, User, 
  CornerDownRight, Phone, PhoneOff, Mic, MicOff, Volume2, Video, VideoOff
} from 'lucide-react';
import { GoogleGenAI, LiveServerMessage, Modality, Blob } from '@google/genai';
import { getChatbotResponse } from '../services/geminiService';
import { Language } from '../types';

interface Message {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}

interface Props {
  lang: Language;
}

// Audio Utilities for Live API
function encode(bytes: Uint8Array) {
  let binary = '';
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function decode(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

const blobToBase64 = (blob: Blob | any): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        const base64String = reader.result.split(',')[1];
        resolve(base64String);
      }
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
};

const AIChatbot: React.FC<Props> = ({ lang }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Live Call State
  const [isCallActive, setIsCallActive] = useState(false);
  const [isVideoEnabled, setIsVideoEnabled] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const sessionRef = useRef<any>(null);
  const inputAudioContextRef = useRef<AudioContext | null>(null);
  const outputAudioContextRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const frameIntervalRef = useRef<number | null>(null);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const nextStartTimeRef = useRef<number>(0);

  // Auto-scroll logic
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading, isCallActive]);

  useEffect(() => {
    if (isOpen && messages.length === 0) {
      const welcome: Message = {
        id: 'welcome',
        role: 'model',
        text: lang === 'BN' 
          ? "আসসালামু আলাইকুম 😊\nআমি আপনার সহকারী।\nচাইনিজ শেখা, কোর্স বা যেকোনো প্রশ্নে আমি আপনাকে সাহায্য করবো। আপনি চাইলে আমাকে অডিও বা ভিডিও কলও করতে পারেন! 📞"
          : "Assalamu Alaikum 😊\nI am your assistant. I can help with Chinese learning, courses, or any questions. You can also make an audio or video call! 📞",
        timestamp: Date.now()
      };
      setMessages([welcome]);
    }
  }, [isOpen, lang]);

  const startCall = async (withVideo: boolean = false) => {
    if (isCallActive || isConnecting) return;
    setIsConnecting(true);
    setIsVideoEnabled(withVideo);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: true, 
        video: withVideo 
      });
      streamRef.current = stream;

      if (withVideo && videoRef.current) {
        videoRef.current.srcObject = stream;
      }

      const inputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      const outputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      inputAudioContextRef.current = inputCtx;
      outputAudioContextRef.current = outputCtx;

      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-12-2025',
        callbacks: {
          onopen: () => {
            setIsCallActive(true);
            setIsConnecting(false);
            
            // Audio input logic
            const source = inputCtx.createMediaStreamSource(stream);
            const scriptProcessor = inputCtx.createScriptProcessor(4096, 1, 1);
            
            scriptProcessor.onaudioprocess = (e) => {
              const inputData = e.inputBuffer.getChannelData(0);
              const l = inputData.length;
              const int16 = new Int16Array(l);
              for (let i = 0; i < l; i++) {
                int16[i] = inputData[i] * 32768;
              }
              const pcmBlob: Blob = {
                data: encode(new Uint8Array(int16.buffer)),
                mimeType: 'audio/pcm;rate=16000',
              };
              
              sessionPromise.then(session => {
                session.sendRealtimeInput({ media: pcmBlob });
              });
            };

            source.connect(scriptProcessor);
            scriptProcessor.connect(inputCtx.destination);

            // Video input logic (if enabled)
            if (withVideo) {
              const canvas = document.createElement('canvas');
              const ctx = canvas.getContext('2d');
              frameIntervalRef.current = window.setInterval(() => {
                if (videoRef.current && ctx) {
                  canvas.width = videoRef.current.videoWidth || 640;
                  canvas.height = videoRef.current.videoHeight || 480;
                  ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
                  
                  canvas.toBlob(async (blob) => {
                    if (blob) {
                      const base64Data = await blobToBase64(blob);
                      sessionPromise.then(session => {
                        session.sendRealtimeInput({
                          media: { data: base64Data, mimeType: 'image/jpeg' }
                        });
                      });
                    }
                  }, 'image/jpeg', 0.5);
                }
              }, 1000); // 1 frame per second
            }
          },
          onmessage: async (message: LiveServerMessage) => {
            const base64Audio = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
            if (base64Audio && outputCtx) {
              nextStartTimeRef.current = Math.max(nextStartTimeRef.current, outputCtx.currentTime);
              const audioBuffer = await decodeAudioData(decode(base64Audio), outputCtx, 24000, 1);
              const source = outputCtx.createBufferSource();
              source.buffer = audioBuffer;
              source.connect(outputCtx.destination);
              source.addEventListener('ended', () => sourcesRef.current.delete(source));
              source.start(nextStartTimeRef.current);
              nextStartTimeRef.current += audioBuffer.duration;
              sourcesRef.current.add(source);
            }

            if (message.serverContent?.interrupted) {
              sourcesRef.current.forEach(s => s.stop());
              sourcesRef.current.clear();
              nextStartTimeRef.current = 0;
            }
          },
          onerror: (e) => {
            console.error('Live API Error:', e);
            endCall();
          },
          onclose: () => endCall(),
        },
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } },
          },
          systemInstruction: `You are the official AI Assistant for Masud Language Lab.
          You can see and hear the user now. Help them with Chinese language, translations, and learning.
          Respond in Bengali unless asked otherwise. Be very encouraging.`,
        },
      });

      sessionRef.current = await sessionPromise;
    } catch (err) {
      console.error('Failed to start call:', err);
      setIsConnecting(false);
      alert('Camera and Microphone access is required for calls.');
    }
  };

  const endCall = () => {
    setIsCallActive(false);
    setIsConnecting(false);
    setIsVideoEnabled(false);
    
    if (frameIntervalRef.current) {
      clearInterval(frameIntervalRef.current);
      frameIntervalRef.current = null;
    }

    if (sessionRef.current) {
      sessionRef.current.close();
      sessionRef.current = null;
    }

    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }

    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }

    if (inputAudioContextRef.current) {
      inputAudioContextRef.current.close();
      inputAudioContextRef.current = null;
    }

    if (outputAudioContextRef.current) {
      outputAudioContextRef.current.close();
      outputAudioContextRef.current = null;
    }

    sourcesRef.current.forEach(s => s.stop());
    sourcesRef.current.clear();
    nextStartTimeRef.current = 0;
  };

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      text: input,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    const history = messages.map(m => ({
      role: m.role,
      parts: [{ text: m.text }]
    }));

    const botReply = await getChatbotResponse(input, history);
    
    const botMessage: Message = {
      id: (Date.now() + 1).toString(),
      role: 'model',
      text: botReply || '...',
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, botMessage]);
    setIsLoading(false);
  };

  return (
    <>
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 right-6 z-[60] w-16 h-16 bg-[#C1121F] text-white rounded-full flex items-center justify-center shadow-2xl shadow-red-500/30 group border-4 border-white dark:border-zinc-900"
      >
        <AnimatePresence mode="wait">
          {isOpen ? (
            <motion.div key="close" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }}>
              <X className="w-8 h-8" />
            </motion.div>
          ) : (
            <motion.div key="chat" initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.5, opacity: 0 }} className="relative">
              <MessageSquare className="w-8 h-8" />
              <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white dark:border-zinc-900 animate-pulse" />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 100, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 100, scale: 0.8 }}
            className="fixed bottom-24 right-6 z-[60] w-[calc(100vw-3rem)] sm:w-[450px] h-[650px] max-h-[85vh] bg-white dark:bg-zinc-900 rounded-[2.5rem] shadow-2xl border border-zinc-200 dark:border-zinc-800 flex flex-col overflow-hidden"
          >
            {/* Header with Call Actions */}
            <div className="p-6 bg-[#C1121F] text-white flex justify-between items-center shrink-0">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-md relative overflow-hidden">
                  {isCallActive ? (
                    <motion.div 
                      animate={{ scale: [1, 1.2, 1] }} 
                      transition={{ repeat: Infinity, duration: 1 }}
                      className="absolute inset-0 bg-white/10" 
                    />
                  ) : null}
                  <Bot className="w-7 h-7 relative z-10" />
                </div>
                <div>
                  <h3 className="font-black text-sm uppercase tracking-widest">{isCallActive ? (isVideoEnabled ? 'Video Call' : 'Audio Call') : (lang === 'BN' ? 'এআই সহকারী' : 'AI Assistant')}</h3>
                  <p className="text-[10px] font-bold opacity-70 uppercase tracking-widest flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full animate-pulse ${isCallActive ? 'bg-red-400' : 'bg-green-400'}`} />
                    {isCallActive ? 'Streaming' : (lang === 'BN' ? 'অনলাইন' : 'Online')}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {/* Video Toggle */}
                <button 
                  onClick={() => isCallActive ? endCall() : startCall(true)}
                  disabled={isConnecting || (isCallActive && !isVideoEnabled)}
                  className={`p-3 rounded-xl transition-all ${
                    isCallActive && isVideoEnabled
                    ? 'bg-white text-red-600 hover:bg-zinc-100' 
                    : 'bg-white/10 text-white hover:bg-white/20'
                  }`}
                  title="Video Call"
                >
                  {isCallActive && isVideoEnabled ? <VideoOff className="w-5 h-5" /> : <Video className="w-5 h-5" />}
                </button>
                
                {/* Audio Toggle */}
                <button 
                  onClick={() => isCallActive ? endCall() : startCall(false)}
                  disabled={isConnecting || (isCallActive && isVideoEnabled)}
                  className={`p-3 rounded-xl transition-all ${
                    isCallActive && !isVideoEnabled
                    ? 'bg-white text-red-600 hover:bg-zinc-100' 
                    : 'bg-white/10 text-white hover:bg-white/20'
                  }`}
                  title="Audio Call"
                >
                  {isConnecting && !isVideoEnabled ? (
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : isCallActive && !isVideoEnabled ? (
                    <PhoneOff className="w-5 h-5" />
                  ) : (
                    <Phone className="w-5 h-5" />
                  )}
                </button>
                <button 
                  onClick={() => { endCall(); setMessages([]); }}
                  className="p-3 hover:bg-white/10 rounded-xl transition-colors text-white/60 hover:text-white"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Messages Area / Call UI */}
            <div 
              ref={scrollRef}
              className="flex-grow overflow-y-auto p-6 space-y-6 scroll-smooth bg-zinc-50 dark:bg-zinc-950/30 relative"
            >
              {isCallActive ? (
                <div className="h-full flex flex-col items-center justify-center text-center space-y-6 py-4">
                  {/* Local Video Preview */}
                  {isVideoEnabled ? (
                    <div className="w-full max-w-[320px] aspect-video bg-black rounded-[2rem] overflow-hidden shadow-2xl border-4 border-white dark:border-zinc-800 relative group">
                       <video 
                         ref={videoRef} 
                         autoPlay 
                         muted 
                         playsInline 
                         className="w-full h-full object-cover scale-x-[-1]" 
                       />
                       <div className="absolute top-4 right-4 bg-[#C1121F] p-2 rounded-lg text-white font-black text-[8px] uppercase tracking-widest">Live</div>
                    </div>
                  ) : (
                    <motion.div 
                      animate={{ scale: [1, 1.1, 1], rotate: [0, 5, -5, 0] }}
                      transition={{ repeat: Infinity, duration: 3 }}
                      className="w-32 h-32 bg-red-50 dark:bg-red-950/20 rounded-[3rem] border-4 border-red-100 dark:border-red-900/30 flex items-center justify-center text-[#C1121F]"
                    >
                      <Volume2 className="w-16 h-16" />
                    </motion.div>
                  )}
                  
                  <div className="space-y-2">
                    <h4 className="text-xl font-black text-zinc-900 dark:text-white">
                      {isVideoEnabled ? 'AI is Watching & Listening' : 'Assistant is Listening...'}
                    </h4>
                    <p className="text-sm text-zinc-500 font-medium px-10">
                      {isVideoEnabled 
                        ? 'আপনি যেকোনো কিছু দেখাতে বা প্রশ্ন করতে পারেন।'
                        : 'আপনি যেকোনো প্রশ্ন করতে পারেন, আমি সরাসরি উত্তর দেবো।'}
                    </p>
                  </div>

                  <div className="flex gap-2">
                    {[1,2,3,4,5].map(i => (
                      <motion.div 
                        key={i}
                        animate={{ height: [10, 40, 10] }}
                        transition={{ repeat: Infinity, duration: 0.6, delay: i * 0.1 }}
                        className="w-1.5 bg-[#C1121F] rounded-full"
                      />
                    ))}
                  </div>
                </div>
              ) : (
                <>
                  {messages.map((msg) => (
                    <motion.div
                      initial={{ opacity: 0, x: msg.role === 'user' ? 20 : -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      key={msg.id}
                      className={`flex items-end gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
                    >
                      <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 border ${
                        msg.role === 'user' ? 'bg-zinc-100 dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700' : 'bg-red-50 dark:bg-red-900/20 border-red-100 dark:border-red-900/30 text-[#C1121F]'
                      }`}>
                        {msg.role === 'user' ? <User className="w-4 h-4 text-zinc-400" /> : <Sparkles className="w-4 h-4" />}
                      </div>
                      <div className={`max-w-[80%] p-4 rounded-3xl text-sm font-medium leading-relaxed whitespace-pre-wrap ${
                        msg.role === 'user' 
                        ? 'bg-zinc-900 text-white rounded-br-none' 
                        : 'bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-800 dark:text-zinc-200 rounded-bl-none shadow-sm'
                      }`}>
                        {msg.text}
                      </div>
                    </motion.div>
                  ))}

                  {isLoading && (
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-900/30 flex items-center justify-center text-[#C1121F]">
                        <Sparkles className="w-4 h-4" />
                      </div>
                      <div className="bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 p-4 rounded-3xl rounded-bl-none shadow-sm flex gap-1">
                        <motion.div animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 1 }} className="w-1.5 h-1.5 bg-zinc-300 dark:bg-zinc-500 rounded-full" />
                        <motion.div animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 1, delay: 0.2 }} className="w-1.5 h-1.5 bg-zinc-300 dark:bg-zinc-500 rounded-full" />
                        <motion.div animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 1, delay: 0.4 }} className="w-1.5 h-1.5 bg-zinc-300 dark:bg-zinc-500 rounded-full" />
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Input Area / End Call Button */}
            <div className="p-6 bg-white dark:bg-zinc-900 border-t border-zinc-100 dark:border-zinc-800">
              {isCallActive ? (
                <button
                  onClick={endCall}
                  className="w-full py-5 bg-zinc-900 text-white rounded-2xl font-black uppercase tracking-widest text-xs flex items-center justify-center gap-3 shadow-xl hover:bg-black transition-all"
                >
                  <PhoneOff className="w-5 h-5" /> {lang === 'BN' ? 'কল শেষ করুন' : 'End Conversation'}
                </button>
              ) : (
                <form onSubmit={handleSend} className="flex gap-3 items-center">
                  <div className="flex-grow relative">
                    <input
                      type="text"
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      placeholder={lang === 'BN' ? 'আপনার প্রশ্ন লিখুন...' : 'Type your message...'}
                      className="w-full bg-zinc-50 dark:bg-zinc-800 border-2 border-transparent focus:border-[#C1121F] rounded-2xl px-5 py-4 text-sm outline-none font-bold transition-all"
                    />
                    <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-2 pointer-events-none opacity-30">
                      <CornerDownRight className="w-4 h-4" />
                    </div>
                  </div>
                  <button
                    type="submit"
                    disabled={!input.trim() || isLoading}
                    className="w-12 h-12 bg-[#C1121F] text-white rounded-2xl flex items-center justify-center hover:bg-red-700 disabled:opacity-50 transition-all shadow-lg shadow-red-500/20"
                  >
                    <Send className="w-5 h-5" />
                  </button>
                </form>
              )}
            </div>

            <div className="px-6 pb-4 bg-white dark:bg-zinc-900 text-center">
              <p className="text-[8px] font-black uppercase tracking-widest text-zinc-400">
                Powered by Gemini Live AI • Masud Language Lab
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default AIChatbot;
