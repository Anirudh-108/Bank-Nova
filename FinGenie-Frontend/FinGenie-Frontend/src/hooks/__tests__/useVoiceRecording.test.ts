import { renderHook, act } from '@testing-library/react';
import { useVoiceRecording } from '../useVoiceRecording';

// Mock the Web APIs
const mockMediaRecorder = {
  start: jest.fn(),
  stop: jest.fn(),
  state: 'inactive',
  ondataavailable: null,
  onstop: null,
};

const mockMediaDevices = {
  getUserMedia: jest.fn(),
};

const mockSpeechRecognition = {
  start: jest.fn(),
  stop: jest.fn(),
  continuous: false,
  interimResults: false,
  lang: '',
  onstart: null,
  onresult: null,
  onerror: null,
  onend: null,
};

// Mock global objects
Object.defineProperty(window, 'MediaRecorder', {
  writable: true,
  value: jest.fn(() => mockMediaRecorder),
});

Object.defineProperty(navigator, 'mediaDevices', {
  writable: true,
  value: mockMediaDevices,
});

Object.defineProperty(window, 'SpeechRecognition', {
  writable: true,
  value: jest.fn(() => mockSpeechRecognition),
});

Object.defineProperty(window, 'webkitSpeechRecognition', {
  writable: true,
  value: jest.fn(() => mockSpeechRecognition),
});

describe('useVoiceRecording', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockMediaDevices.getUserMedia.mockResolvedValue({
      getTracks: () => [{ stop: jest.fn() }],
    });
  });

  it('should initialize with correct default values', () => {
    const { result } = renderHook(() => useVoiceRecording());

    expect(result.current.isRecording).toBe(false);
    expect(result.current.isTranscribing).toBe(false);
    expect(result.current.transcript).toBe('');
    expect(result.current.error).toBe(null);
    expect(result.current.isSupported).toBe(true);
  });

  it('should handle unsupported browsers', () => {
    // Mock unsupported browser
    Object.defineProperty(window, 'SpeechRecognition', {
      writable: true,
      value: undefined,
    });
    Object.defineProperty(window, 'webkitSpeechRecognition', {
      writable: true,
      value: undefined,
    });

    const { result } = renderHook(() => useVoiceRecording());

    expect(result.current.isSupported).toBe(false);
  });

  it('should start recording when startRecording is called', async () => {
    const { result } = renderHook(() => useVoiceRecording());

    await act(async () => {
      await result.current.startRecording();
    });

    expect(mockMediaDevices.getUserMedia).toHaveBeenCalledWith({ audio: true });
    expect(mockMediaRecorder.start).toHaveBeenCalled();
    expect(mockSpeechRecognition.start).toHaveBeenCalled();
    expect(result.current.isRecording).toBe(true);
  });

  it('should stop recording when stopRecording is called', async () => {
    const { result } = renderHook(() => useVoiceRecording());

    // Start recording first
    await act(async () => {
      await result.current.startRecording();
    });

    // Then stop recording
    act(() => {
      result.current.stopRecording();
    });

    expect(mockMediaRecorder.stop).toHaveBeenCalled();
    expect(mockSpeechRecognition.stop).toHaveBeenCalled();
    expect(result.current.isRecording).toBe(false);
  });

  it('should clear transcript when clearTranscript is called', () => {
    const { result } = renderHook(() => useVoiceRecording());

    act(() => {
      result.current.clearTranscript();
    });

    expect(result.current.transcript).toBe('');
    expect(result.current.error).toBe(null);
  });

  it('should handle microphone permission denied', async () => {
    const permissionError = new Error('Permission denied');
    mockMediaDevices.getUserMedia.mockRejectedValue(permissionError);

    const { result } = renderHook(() => useVoiceRecording());

    await act(async () => {
      await result.current.startRecording();
    });

    expect(result.current.error).toBe('Failed to start recording. Please check microphone permissions.');
    expect(result.current.isRecording).toBe(false);
  });
});
