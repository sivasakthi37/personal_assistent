import { Mic, MicOff, Volume2, VolumeX } from 'lucide-react';

export default function VoiceButton({ 
  isListening, 
  isSpeaking, 
  onStartListening, 
  onStopListening,
  onStopSpeaking,
  isSupported 
}) {
  if (!isSupported) {
    return null;
  }

  return (
    <div className="flex items-center gap-2">
      {isSpeaking && (
        <button
          onClick={onStopSpeaking}
          className="p-2 text-orange-600 hover:bg-orange-50 rounded-lg transition-colors"
          title="Stop speaking"
        >
          <VolumeX className="w-5 h-5" />
        </button>
      )}
      
      <button
        onClick={isListening ? onStopListening : onStartListening}
        className={`p-2 rounded-lg transition-all ${
          isListening
            ? 'bg-red-500 text-white animate-pulse hover:bg-red-600'
            : 'text-indigo-600 hover:bg-indigo-50'
        }`}
        title={isListening ? 'Stop listening' : 'Start voice input'}
      >
        {isListening ? (
          <MicOff className="w-5 h-5" />
        ) : (
          <Mic className="w-5 h-5" />
        )}
      </button>
    </div>
  );
}
