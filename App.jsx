import React, { useState, useRef, useEffect } from 'react';
import { 
  Phone, 
  ChevronRight, 
  AlertCircle, 
  Smile, 
  Sparkles, 
  ExternalLink, 
  Play,
  PlayCircle
} from 'lucide-react';

/**
 * App Component: Lumina - Asistente de Contención Emocional
 * Diseñado para ser desplegado en Vercel.
 * Requisitos: npm install lucide-react
 */
export default function App() {
  const [messages, setMessages] = useState([
    {
      id: 1,
      text: 'Hola... me alegra mucho que hayas decidido escribirme. Sé que a veces el mundo se siente como un lugar muy ruidoso y pesado.',
      sender: 'bot',
      type: 'text'
    },
    {
      id: 2,
      text: 'No soy solo una máquina, quiero ser ese compañero que te escuche sin juzgarte. ¿Cómo te sientes realmente hoy? Desahógate conmigo.',
      sender: 'bot',
      type: 'text'
    }
  ]);
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);
  const [showGame, setShowGame] = useState(false);
  const [gameScore, setGameScore] = useState(0);
  const [gamePaused, setGamePaused] = useState(false);

  // --- CONFIGURACIÓN DE RECURSOS (LINKS SOLICITADOS) ---
  const videoLinks = {
    "show_meditacion_3min": {
      title: "Meditación de 3 minutos para relajarse",
      author: "Meditopia LATAM",
      url: "https://www.youtube.com/watch?v=Z_o7yU9G3tU",
      color: "bg-teal-500"
    },
    "show_ansiedad_gabriela": {
      title: "Mindfulness 3 min: Aliviar Ansiedad",
      author: "Gabriela Litschi",
      url: "https://www.youtube.com/watch?v=5H_A1LshEAc",
      color: "bg-indigo-500"
    },
    "show_respiracion_meditopia": {
      title: "Técnica de respiración tranquilizante",
      author: "Meditopia LATAM",
      url: "https://www.youtube.com/watch?v=wXw0lS3k_V4",
      color: "bg-blue-500"
    },
    "show_478_gabriela": {
      title: "Respiración 4-7-8 para la Ansiedad",
      author: "Gabriela Litschi",
      url: "https://www.youtube.com/watch?v=p8p4fPOnlK4",
      color: "bg-rose-500"
    }
  };

  const optionsFlow = {
    0: [
      { text: "Me siento muy solo y vacío", nextLevel: 10 },
      { text: "Mi pecho se siente apretado (Ansiedad)", nextLevel: 20 },
      { text: "Tengo mucha rabia, quiero gritar", nextLevel: 30 },
      { text: "Estoy agotado de intentar todo", nextLevel: 40 }
    ],
    10: [
      { text: "Siento que a nadie le importo", nextLevel: 11 },
      { text: "He perdido la esperanza en las cosas", nextLevel: 12 }
    ],
    11: [
      { text: "Es justo lo que siento. ¿Qué puedo hacer?", nextLevel: 110 },
      { text: "Necesito hablar con un humano ahora", nextLevel: 999 }
    ],
    110: [
      { text: "Meditación 3 min (Meditopia)", action: "show_meditacion_3min", nextLevel: 1000 },
      { text: "Distraerme con un juego simple", action: "show_game", nextLevel: 300 }
    ],
    12: [
      { text: "Ver mensaje de Gabriela Litschi", action: "show_ansiedad_gabriela", nextLevel: 1000 },
      { text: "Prefiero seguir hablando", nextLevel: 0 }
    ],
    20: [
      { text: "Siento que algo malo va a pasar", nextLevel: 21 },
      { text: "No puedo dejar de pensar en mis errores", nextLevel: 22 }
    ],
    21: [
      { text: "Respiración 4-7-8 (Gabriela)", action: "show_478_gabriela", nextLevel: 200 },
      { text: "Respiración Tranquilizante (Meditopia)", action: "show_respiracion_meditopia", nextLevel: 201 }
    ],
    22: [
      { text: "Aliviar Ansiedad (Gabriela)", action: "show_ansiedad_gabriela", nextLevel: 200 },
      { text: "Distráeme con un juego", action: "show_game", nextLevel: 300 }
    ],
    30: [
      { text: "Todo me sale mal y me frustra", nextLevel: 31 },
      { text: "Es por alguien que me lastimó", nextLevel: 32 }
    ],
    31: [
      { text: "Descargar energía (Juego)", action: "show_game", nextLevel: 300 },
      { text: "Meditación corta (Meditopia)", action: "show_meditacion_3min", nextLevel: 101 }
    ],
    32: [
      { text: "Respiración 4-7-8", action: "show_478_gabriela", nextLevel: 101 },
      { text: "Prefiero jugar", action: "show_game", nextLevel: 300 }
    ],
    40: [
      { text: "Solo quiero dormir y no despertar", nextLevel: 41 },
      { text: "Nada de lo que hago es suficiente", nextLevel: 42 }
    ],
    41: [
      { text: "Necesito ayuda profesional urgente", nextLevel: 999 },
      { text: "Respiración suave (Meditopia)", action: "show_respiracion_meditopia", nextLevel: 101 }
    ],
    42: [
      { text: "Intentar meditación 3 min", action: "show_meditacion_3min", nextLevel: 101 },
      { text: "Volver a empezar", nextLevel: 0 }
    ],
    301: [
      { text: "Me está ayudando, sigamos un poco", action: "continue_game" },
      { text: "Ya estoy más tranquilo, volvamos a hablar", nextLevel: 0, action: "reset" }
    ],
    1000: [{ text: "Gracias por estar conmigo", nextLevel: 0, action: "reset" }],
    999: [{ text: "Entendido, buscaré ayuda", nextLevel: 0, action: "reset" }]
  };

  const [currentOptions, setCurrentOptions] = useState(optionsFlow[0]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping, currentOptions, showGame]);

  const handleOptionClick = (option) => {
    if (option.action === "continue_game") {
      setGamePaused(false);
      setCurrentOptions([]);
      return;
    }

    const userMsg = { id: Date.now(), text: option.text, sender: 'user', type: 'text' };
    setMessages((prev) => [...prev, userMsg]);
    setCurrentOptions([]); 
    setIsTyping(true);
    setShowGame(false);
    setGamePaused(false);

    setTimeout(() => {
      let botResponses = [];
      const now = Date.now();
      
      const responsesMap = {
        10: 'Entiendo perfectamente ese sentimiento... la soledad no es solo estar sin gente, es sentir que nadie ve lo que hay dentro de ti.',
        20: 'Esa presión en el pecho es abrumadora. Vamos a intentar suavizarla un poco con el ejercicio que seleccionaste.',
        30: 'Saca esa rabia. Aquí puedes ser tan honesto como necesites.',
        40: 'Estar agotado emocionalmente es una señal de que has sido fuerte demasiado tiempo. Date permiso de descansar ahora.',
        999: 'Reconocer que necesitas a alguien es un acto de gran valentía.'
      };

      if (responsesMap[option.nextLevel]) {
        botResponses.push({ id: now, text: responsesMap[option.nextLevel], sender: 'bot', type: 'text' });
      }

      if (option.nextLevel === 999) {
        botResponses.push({ id: now + 1, text: 'AlertCircle', sender: 'bot', type: 'alert', content: 'Aquí tienes personas capacitadas que te están esperando:' });
        botResponses.push({ id: now + 2, text: 'phone_list', sender: 'bot', type: 'profesionales_salud' });
      }

      if (videoLinks[option.action]) {
        botResponses.push({ 
          id: now + 10, 
          text: 'He preparado el acceso directo al video que solicitaste:', 
          sender: 'bot', 
          type: 'text' 
        });
        botResponses.push({ 
          id: now + 11, 
          data: videoLinks[option.action], 
          sender: 'bot', 
          type: 'video_card' 
        });
      } 
      
      if (option.action === "show_game") {
        botResponses.push({ id: now + 5, text: 'Vamos a darle un descanso a tus pensamientos.', sender: 'bot', type: 'text' });
        setGameScore(0);
        setShowGame(true);
      } 

      setMessages((prev) => [...prev, ...botResponses]);
      setCurrentOptions(optionsFlow[option.nextLevel] || optionsFlow[0]);
      setIsTyping(false);
    }, 1000);
  };

  const GameComponent = () => {
    const [bubbles, setBubbles] = useState([]);
    useEffect(() => {
      if (gamePaused) return;
      const interval = setInterval(() => {
        setBubbles(prev => {
          if (prev.length > 8) return prev;
          return [...prev, {
            id: Date.now() + Math.random(),
            left: Math.random() * 80 + 10 + '%',
            top: Math.random() * 80 + 10 + '%',
            size: Math.random() * 30 + 40 + 'px',
            color: ['bg-blue-300', 'bg-teal-300', 'bg-indigo-300', 'bg-pink-300'][Math.floor(Math.random() * 4)]
          }];
        });
      }, 700);
      return () => clearInterval(interval);
    }, [gamePaused]);

    const popBubble = (id) => {
      if (gamePaused) return;
      const nextScore = gameScore + 1;
      setGameScore(nextScore);
      setBubbles(prev => prev.filter(b => b.id !== id));
      if (nextScore === 20) {
        setGamePaused(true);
        setMessages(prev => [...prev, { id: Date.now(), text: '¡Buen trabajo! ¿Cómo te sientes tras este pequeño descanso?', sender: 'bot', type: 'text' }]);
        setCurrentOptions(optionsFlow[301]);
      }
    };

    return (
      <div className="w-full h-64 bg-slate-900 rounded-[2rem] relative overflow-hidden shadow-2xl my-4 border-2 border-white/5">
        <div className="absolute top-4 right-6 text-white/30 text-[10px] font-bold uppercase tracking-widest">Score: {gameScore}</div>
        {gamePaused && (
          <div className="absolute inset-0 bg-slate-900/90 backdrop-blur-sm z-20 flex flex-col items-center justify-center text-center p-6 animate-in fade-in duration-500">
            <Smile size={32} className="text-white mb-2" />
            <p className="text-white font-medium text-sm">Pausa de calma</p>
          </div>
        )}
        {bubbles.map(bubble => (
          <button
            key={bubble.id}
            onClick={() => popBubble(bubble.id)}
            style={{ left: bubble.left, top: bubble.top, width: bubble.size, height: bubble.size }}
            className={`absolute rounded-full ${bubble.color} opacity-40 hover:opacity-100 transition-all cursor-pointer border border-white/20`}
          />
        ))}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#f1f5f9] flex items-center justify-center p-4 font-sans text-slate-900">
      <div className="w-full max-w-md bg-white rounded-[3rem] shadow-[0_40px_120px_-20px_rgba(0,0,0,0.15)] overflow-hidden flex flex-col h-[850px] border border-slate-100 relative">
        
        {/* Header */}
        <div className="px-8 py-6 flex items-center justify-between bg-white border-b border-slate-50 z-10">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-200"><Sparkles size={24} className="text-white" /></div>
            <div>
              <h1 className="font-bold text-lg">Lumina</h1>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Tu espacio seguro</p>
            </div>
          </div>
          <button 
            className="w-10 h-10 rounded-xl bg-rose-50 text-rose-500 flex items-center justify-center hover:bg-rose-500 hover:text-white transition-all shadow-sm"
            onClick={() => handleOptionClick({nextLevel: 999, text: "Necesito ayuda urgente"})}
          ><Phone size={18} /></button>
        </div>

        {/* Chat Area */}
        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6 bg-[#fdfdfe] scrollbar-hide">
          {messages.map((msg) => (
            <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'} animate-in slide-in-from-bottom-2 duration-300`}>
              <div className={`flex gap-3 max-w-[85%] ${msg.sender === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                <div className="flex flex-col gap-1.5">
                  {msg.type === 'text' && (
                    <div className={`px-5 py-3.5 rounded-[1.4rem] text-[15px] shadow-sm leading-relaxed ${
                      msg.sender === 'user' ? 'bg-indigo-600 text-white rounded-tr-none' : 'bg-slate-100 text-slate-700 rounded-tl-none'
                    }`}>{msg.text}</div>
                  )}
                  {msg.type === 'video_card' && (
                    <div className="w-full max-w-[280px] rounded-3xl overflow-hidden shadow-xl bg-white border border-slate-100 group animate-in zoom-in-95 duration-500">
                      <div className={`h-24 ${msg.data.color} flex items-center justify-center relative`}>
                        <div className="absolute inset-0 bg-black/10"></div>
                        <PlayCircle size={40} className="text-white relative z-10 group-hover:scale-110 transition-transform" />
                      </div>
                      <div className="p-4 bg-white">
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">{msg.data.author}</p>
                        <h3 className="font-bold text-slate-800 text-sm mb-4 leading-tight">{msg.data.title}</h3>
                        <button 
                          onClick={() => window.open(msg.data.url, '_blank')}
                          className={`w-full py-3 rounded-xl ${msg.data.color} text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg active:scale-95 transition-all`}
                        >
                          <Play size={14} fill="currentColor" /> COMENZAR AHORA
                        </button>
                      </div>
                    </div>
                  )}
                  {msg.type === 'alert' && (
                    <div className="px-5 py-4 rounded-2xl bg-rose-50 border border-rose-100 text-rose-900 text-sm font-semibold flex gap-3 animate-pulse">
                      <AlertCircle size={20} className="text-rose-500 flex-shrink-0" />{msg.content}
                    </div>
                  )}
                  {msg.type === 'profesionales_salud' && (
                    <div className="p-4 rounded-[1.5rem] bg-slate-50 border border-slate-100 space-y-3 mt-1">
                      <a href="tel:911" className="flex items-center gap-4 p-3.5 bg-white rounded-xl shadow-sm border border-slate-100 hover:border-rose-400 transition-all">
                        <div className="p-2 bg-rose-500 text-white rounded-lg"><Phone size={18} /></div>
                        <span className="font-bold text-slate-700 text-sm">Emergencias (911)</span>
                      </a>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
          {showGame && <GameComponent />}
          {isTyping && (
            <div className="flex gap-1.5 px-4 py-3 bg-slate-100 rounded-full w-14 ml-2 animate-pulse">
              <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce" />
              <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce" style={{animationDelay:'150ms'}}/>
              <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce" style={{animationDelay:'300ms'}}/>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Interaction Area */}
        <div className="px-8 py-8 bg-white border-t border-slate-50 rounded-t-[3rem] shadow-[0_-10px_40px_rgba(0,0,0,0.02)]">
          {!isTyping && currentOptions.length > 0 ? (
            <div className="flex flex-col gap-2.5">
              <p className="text-[10px] font-bold text-slate-300 uppercase tracking-[0.2em] text-center mb-1">Elige cómo quieres seguir</p>
              {currentOptions.map((opt, i) => (
                <button
                  key={i}
                  onClick={() => handleOptionClick(opt)}
                  className="w-full text-left p-4 rounded-2xl bg-white hover:bg-indigo-600 hover:text-white border border-slate-200 hover:border-indigo-600 text-slate-700 text-[14px] font-bold transition-all flex items-center justify-between group shadow-sm active:scale-[0.98]"
                >
                  <span className="max-w-[90%]">{opt.text}</span>
                  <ChevronRight size={16} className="text-slate-300 group-hover:text-white transition-colors" />
                </button>
              ))}
            </div>
          ) : (
            <div className="h-10 flex items-center justify-center">
              <p className="text-slate-300 text-[10px] font-bold uppercase tracking-widest animate-pulse italic">Escuchándote con atención...</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
