const { useState, useEffect } = React;

function TextToSpeech() {
  const [text, setText] = useState('');
  const [voices, setVoices] = useState([]);
  const [selectedVoice, setSelectedVoice] = useState('');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [error, setError] = useState('');
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouseMove = (e) => {
      setMousePosition({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  useEffect(() => {
    const loadVoices = () => {
      try {
        const availableVoices = speechSynthesis.getVoices();
        if (availableVoices.length > 0) {
          setVoices(availableVoices);
          setSelectedVoice(availableVoices[0].name);
          setError('');
        }
      } catch {
        setError('Failed to load voices.');
      }
    };

    loadVoices();
    speechSynthesis.onvoiceschanged = loadVoices;

    return () => speechSynthesis.cancel();
  }, []);

  const handleSpeak = () => {
    setError('');

    if (!text.trim()) {
      setError('Please enter some text.');
      return;
    }

    if (voices.length === 0) {
      setError('No voices available.');
      return;
    }

    try {
      speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);

      const voice = voices.find(v => v.name === selectedVoice);
      if (voice) utter.voice = voice;

      utter.onstart = () => setIsSpeaking(true);
      utter.onend = () => setIsSpeaking(false);
      utter.onerror = (e) => {
        setIsSpeaking(false);
        setError(`Speech error: ${e.error}`);
      };

      speechSynthesis.speak(utter);
    } catch {
      setError('Failed to speak.');
      setIsSpeaking(false);
    }
  };

  const handleStop = () => {
    speechSynthesis.cancel();
    setIsSpeaking(false);
  };

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* BACKGROUND */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div
          className="absolute w-96 h-96 bg-blue-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"
          style={{ transform: `translate(${mousePosition.x * 0.02}px, ${mousePosition.y * 0.02}px)` }}
        />
        <div
          className="absolute w-96 h-96 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"
          style={{ right: 0, transform: `translate(${-mousePosition.x * 0.015}px, ${mousePosition.y * 0.015}px)` }}
        />
        <div
          className="absolute w-96 h-96 bg-pink-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4000"
          style={{ bottom: 0, left: '50%', transform: `translate(${mousePosition.x * 0.01}px, ${-mousePosition.y * 0.01}px)` }}
        />
      </div>

      {/* UI */}
      <div className="relative z-10 min-h-screen flex items-center justify-center p-4">
        <div className="w-full max-w-2xl bg-white/10 backdrop-blur-xl rounded-3xl p-8 border border-white/20">
          <h1 className="text-5xl font-bold text-center text-white mb-4">Text-to-Speech</h1>

          {error && (
            <div className="mb-6 p-4 bg-red-500/20 border-red-400 rounded-xl animate-shake">
              <p className="text-red-100">{error}</p>
            </div>
          )}

          <textarea
            className="w-full h-44 px-5 py-4 bg-white/10 text-white border border-white/20 rounded-2xl"
            placeholder="Type something..."
            value={text}
            onChange={(e) => setText(e.target.value)}
          />

          <select
            className="w-full mt-4 px-5 py-4 bg-white/10 text-white border border-white/20 rounded-2xl"
            value={selectedVoice}
            onChange={(e) => setSelectedVoice(e.target.value)}
          >
            {voices.map((v, i) => (
              <option key={i} value={v.name} className="bg-purple-900">
                {v.name} ({v.lang})
              </option>
            ))}
          </select>

          <div className="flex gap-4 mt-6">
            <button
              onClick={handleSpeak}
              disabled={isSpeaking || !text.trim()}
              className="flex-1 bg-purple-600 text-white py-4 rounded-xl">
              {isSpeaking ? 'Speaking…' : 'Speak'}
            </button>

            {isSpeaking && (
              <button
                onClick={handleStop}
                className="bg-red-500 text-white px-8 py-4 rounded-xl">
                Stop
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<TextToSpeech />);



/*Atharav Lokhande */