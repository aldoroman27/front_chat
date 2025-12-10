import { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import { Send, Bot, User, Loader2, Sparkles } from 'lucide-react';

interface Message {
  id: number;
  text: string;
  sender: 'user' | 'bot';
}

function App() {
  // Estado inicial con mensaje de bienvenida
  const [messages, setMessages] = useState<Message[]>([
    { id: 1, text: "¡Hola! Soy el asistente virtual de la empresa. ¿En qué puedo apoyarte hoy?", sender: 'bot' }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  // Referencia para el auto-scroll
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Efecto: Bajar el scroll cada vez que llega un mensaje nuevo
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userText = input;
    
    // 1. Agregar mensaje del usuario a la UI
    const userMsg: Message = { id: Date.now(), text: userText, sender: 'user' };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      // 2. Enviar al Backend (Asegúrate que tu Flask esté corriendo en el puerto 5000)
      const response = await axios.post('http://127.0.0.1:5000/api/chat', {
        message: userText
      });

      // 3. Agregar respuesta de la IA
      const botMsg: Message = { 
        id: Date.now() + 1, 
        text: response.data.reply, 
        sender: 'bot' 
      };
      setMessages(prev => [...prev, botMsg]);

    } catch (error) {
      console.error(error);
      // Manejo de error visual
      setMessages(prev => [...prev, { 
        id: Date.now() + 1, 
        text: "⚠️ Error: No pude conectar con el servidor. Verifica que el backend esté encendido.", 
        sender: 'bot' 
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-slate-100 p-4 font-sans">
      
      {/* Tarjeta Principal del Chat */}
      <div className="w-full max-w-2xl bg-white shadow-2xl rounded-2xl flex flex-col h-[85vh] overflow-hidden border border-slate-200">
        
        {/* Header */}
        <div className="bg-slate-900 text-white p-4 flex items-center justify-between shadow-md z-10">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-500 rounded-lg">
              <Bot size={24} className="text-white" />
            </div>
            <div>
              <h1 className="font-bold text-lg tracking-wide">Asistente Corporativo</h1>
              <p className="text-xs text-slate-400 flex items-center gap-1">
                <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                En línea
              </p>
            </div>
          </div>
          <Sparkles className="text-indigo-400 opacity-50" />
        </div>

        {/* Área de Mensajes */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50">
          {messages.map((msg) => (
            <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
              
              <div className={`flex gap-3 max-w-[80%] ${msg.sender === 'user' ? 'flex-row-reverse' : ''}`}>
                {/* Icono del avatar */}
                <div className={`mt-1 p-2 rounded-full h-fit flex-shrink-0 ${
                  msg.sender === 'user' ? 'bg-indigo-100 text-indigo-600' : 'bg-slate-200 text-slate-600'
                }`}>
                  {msg.sender === 'user' ? <User size={18} /> : <Bot size={18} />}
                </div>

                {/* Burbuja de texto */}
                <div className={`p-4 rounded-2xl text-sm leading-relaxed shadow-sm ${
                  msg.sender === 'user' 
                    ? 'bg-indigo-600 text-white rounded-tr-none' 
                    : 'bg-white text-slate-700 border border-slate-200 rounded-tl-none'
                }`}>
                  {msg.text}
                </div>
              </div>

            </div>
          ))}

          {/* Indicador de "Escribiendo..." */}
          {isLoading && (
            <div className="flex justify-start gap-3">
               <div className="p-2 bg-slate-200 text-slate-600 rounded-full h-fit">
                  <Bot size={18} />
               </div>
               <div className="bg-white p-4 rounded-2xl border border-slate-200 flex items-center gap-2">
                 <Loader2 className="animate-spin text-indigo-600" size={18} />
                 <span className="text-xs text-slate-400">Analizando documentos...</span>
               </div>
            </div>
          )}
          
          {/* Elemento invisible para el auto-scroll */}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-4 bg-white border-t border-slate-100">
          <div className="relative flex items-center gap-2">
            <input
              type="text"
              className="w-full pl-5 pr-14 py-4 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all placeholder-slate-400 text-slate-700"
              placeholder="Escribe tu pregunta sobre la empresa..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              disabled={isLoading}
            />
            
            <button
              onClick={handleSend}
              disabled={isLoading || !input.trim()}
              className="absolute right-2 p-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:bg-slate-300 disabled:cursor-not-allowed transition-all shadow-md hover:shadow-lg"
            >
              <Send size={20} />
            </button>
          </div>
          <p className="text-center text-[10px] text-slate-400 mt-2">
            IA entrenada con información interna. Verifica los datos importantes.
          </p>
        </div>

      </div>
    </div>
  );
}

export default App;