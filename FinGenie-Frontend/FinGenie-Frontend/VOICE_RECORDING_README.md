# Voice Recording Feature

## Overview

The voice recording feature allows users to speak their questions instead of typing them. When the user clicks the microphone icon in the chat input, it will:

1. **Start voice recording** - Request microphone permission and begin recording
2. **Transcribe speech to text** - Use the browser's built-in speech recognition API
3. **Autofill the transcribed text** - Insert the transcribed text into the input field
4. **Allow editing before sending** - Users can edit the text before submitting

## How It Works

### Frontend Implementation

The feature is implemented using two main components:

1. **`useVoiceRecording` Hook** (`src/hooks/useVoiceRecording.ts`)
   - Manages voice recording state and functionality
   - Handles microphone permissions and audio recording
   - Integrates with browser's Speech Recognition API
   - Provides real-time transcription

2. **Enhanced Chat Input** (`src/components/chat/EnhancedChatInput.tsx`)
   - Integrates the voice recording hook
   - Provides visual feedback for recording state
   - Handles transcript insertion into the input field

### Browser Compatibility

The feature uses the Web Speech API, which is supported in:
- ✅ Chrome/Chromium browsers
- ✅ Edge (Chromium-based)
- ✅ Safari (with limitations)
- ❌ Firefox (not supported)

### User Experience

1. **Click the microphone icon** to start recording
2. **Speak your question** clearly
3. **Text appears in real-time** as you speak
4. **Click the microphone again** to stop recording
5. **Edit the text** if needed before sending

### Visual Indicators

- **Recording State**: Red pulsing button with "Recording... Speak now" indicator
- **Error State**: Red button with error message if something goes wrong
- **Unsupported Browser**: Disabled button with tooltip explaining lack of support

## Technical Details

### Speech Recognition API

The implementation uses the browser's built-in Speech Recognition API:

```javascript
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
const recognition = new SpeechRecognition();

recognition.continuous = true;        // Keep listening
recognition.interimResults = true;    // Show partial results
recognition.lang = 'en-US';          // Set language
```

### Audio Recording

For backup purposes, the implementation also records audio using MediaRecorder:

```javascript
const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
const mediaRecorder = new MediaRecorder(stream);
```

### Error Handling

The feature handles various error scenarios:
- Microphone permission denied
- Speech recognition not supported
- Network connectivity issues
- Audio processing errors

## Security Considerations

- **Microphone Permission**: Users must explicitly grant microphone access
- **No Audio Storage**: Audio is not stored permanently, only processed for transcription
- **Client-Side Processing**: Speech recognition happens in the browser, not on our servers

## Future Enhancements

Potential improvements for the future:
- Support for multiple languages
- Voice command shortcuts
- Integration with Azure Speech Services for better accuracy
- Offline speech recognition support
- Voice activity detection (auto-start/stop)

## Testing

To test the voice recording feature:

1. Open the chat page in a supported browser
2. Click the microphone icon
3. Grant microphone permissions when prompted
4. Speak a question clearly
5. Verify the text appears in the input field
6. Edit the text if needed and send

## Troubleshooting

### Common Issues

1. **"Voice recording not supported"**
   - Use a supported browser (Chrome, Edge, Safari)
   - Ensure you're using HTTPS (required for microphone access)

2. **"Failed to start recording"**
   - Check microphone permissions in browser settings
   - Ensure microphone is not being used by another application

3. **Poor transcription accuracy**
   - Speak clearly and at normal volume
   - Reduce background noise
   - Use a good quality microphone

### Browser Settings

To enable microphone access:
- **Chrome**: Settings → Privacy and Security → Site Settings → Microphone
- **Edge**: Settings → Site permissions → Microphone
- **Safari**: Safari → Preferences → Websites → Microphone
