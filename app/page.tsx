"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { ExternalLink, Trash2, Play, History as HistoryIcon } from "lucide-react";

interface HistoryItem {
  id: string;
  text: string;
  model: string;
  modelLabel: string;
  audioUrl: string;
  timestamp: number;
  textPreview: string;
}

export default function Home() {
  const [text, setText] = useState("");
  const [model, setModel] = useState("");
  const [apiKey, setApiKey] = useState("");
  const [apiSecret, setApiSecret] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isLoadingKey, setIsLoadingKey] = useState(false);
  const [keySource, setKeySource] = useState<"env" | "custom" | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [showHistory, setShowHistory] = useState(false);

  const models = [
    { 
      value: "tts-1", 
      label: "TTS-1 (Standard)", 
      apiKeyUrl: "https://platform.openai.com/api-keys" 
    },
    { 
      value: "tts-1-hd", 
      label: "TTS-1-HD (High Quality)", 
      apiKeyUrl: "https://platform.openai.com/api-keys" 
    },
    { 
      value: "eleven-labs", 
      label: "Eleven Labs", 
      apiKeyUrl: "https://elevenlabs.io/app/settings/api-keys" 
    },
    { 
      value: "google-tts", 
      label: "Google TTS", 
      apiKeyUrl: "https://console.cloud.google.com/apis/credentials" 
    },
    { 
      value: "azure-tts", 
      label: "Azure TTS", 
      apiKeyUrl: "https://portal.azure.com/#view/Microsoft_Azure_ProjectOxford/CognitiveServicesHub/~/SpeechServices" 
    },
  ];

  const selectedModel = models.find((m) => m.value === model);

  // Load history from localStorage on mount
  useEffect(() => {
    const loadHistory = () => {
      try {
        const stored = localStorage.getItem("tts_history");
        if (stored) {
          const parsed = JSON.parse(stored);
          setHistory(parsed);
        }
      } catch (error) {
        console.error("Error loading history:", error);
      }
    };
    loadHistory();
  }, []);

  // Debug: log when showHistory changes
  useEffect(() => {
    console.log("showHistory state changed to:", showHistory);
  }, [showHistory]);

  // Save history item
  const saveToHistory = (audioUrl: string, text: string, model: string) => {
    const modelLabel = models.find((m) => m.value === model)?.label || model;
    const newItem: HistoryItem = {
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      text,
      model,
      modelLabel,
      audioUrl,
      timestamp: Date.now(),
      textPreview: text.length > 100 ? text.substring(0, 100) + "..." : text,
    };

    const updatedHistory = [newItem, ...history].slice(0, 50); // Keep only last 50 items
    setHistory(updatedHistory);
    
    try {
      localStorage.setItem("tts_history", JSON.stringify(updatedHistory));
      console.log("Saved to history:", newItem.id);
    } catch (error) {
      console.error("Error saving to history:", error);
      // If storage quota exceeded, try to remove old items
      if (error instanceof Error && error.name === "QuotaExceededError") {
        const trimmed = updatedHistory.slice(0, 20);
        setHistory(trimmed);
        localStorage.setItem("tts_history", JSON.stringify(trimmed));
      }
    }
  };

  // Delete history item
  const deleteHistoryItem = (id: string) => {
    const updatedHistory = history.filter((item) => item.id !== id);
    setHistory(updatedHistory);
    localStorage.setItem("tts_history", JSON.stringify(updatedHistory));
  };

  // Clear all history
  const clearHistory = () => {
    if (confirm("Are you sure you want to clear all history?")) {
      setHistory([]);
      localStorage.removeItem("tts_history");
    }
  };

  // Load history item into player
  const loadHistoryItem = (item: HistoryItem) => {
    setAudioUrl(item.audioUrl);
    setText(item.text);
    setModel(item.model);
    setShowHistory(false);
  };

  // Load API key from .env when model changes
  useEffect(() => {
    const loadApiKey = async () => {
      if (!model) return;

      setIsLoadingKey(true);
      
      // First check localStorage for user override
      const storedKey = localStorage.getItem(`apiKey_${model}`);
      if (storedKey) {
        setApiKey(storedKey);
        setKeySource("custom");
        setIsLoadingKey(false);
        console.log(`Loaded API key for ${model} from localStorage`);
        return;
      }

      // If no override, fetch from .env via API
      try {
        const response = await fetch(`/api/config?model=${model}`);
        const data = await response.json();
        
        if (data.apiKey) {
          setApiKey(data.apiKey);
          setKeySource("env");
          console.log(`Loaded API key for ${model} from .env`);
        } else {
          setApiKey("");
          setKeySource(null);
          console.log(`No API key found in .env for ${model}`);
        }
      } catch (error) {
        console.error("Error loading API key:", error);
        setApiKey("");
        setKeySource(null);
      } finally {
        setIsLoadingKey(false);
      }
    };

    loadApiKey();
  }, [model]);

  // Save API key to localStorage when user manually changes it
  const handleApiKeyChange = (value: string) => {
    setApiKey(value);
    if (value && model) {
      localStorage.setItem(`apiKey_${model}`, value);
      setKeySource("custom");
      console.log(`Saved API key override for ${model}`);
    } else if (!value && model) {
      localStorage.removeItem(`apiKey_${model}`);
      setKeySource(null);
    }
  };

  // Clear localStorage and reload from .env
  const handleResetApiKey = async () => {
    if (model) {
      localStorage.removeItem(`apiKey_${model}`);
    }
    setApiKey("");
    setKeySource(null);
    
    // Reload from .env
    if (model) {
      setIsLoadingKey(true);
      try {
        const response = await fetch(`/api/config?model=${model}`);
        const data = await response.json();
        if (data.apiKey) {
          setApiKey(data.apiKey);
          setKeySource("env");
        }
      } catch (error) {
        console.error("Error loading API key:", error);
      } finally {
        setIsLoadingKey(false);
      }
    }
  };

  const handleGenerate = async () => {
    if (!text || !model) {
      alert("Please enter text and select a model");
      return;
    }

    if (!apiKey) {
      alert("Please enter your API key");
      return;
    }

    setIsGenerating(true);
    setAudioUrl(null);

    try {
      console.log("Generating speech with:", {
        text,
        model,
        apiKey: apiKey ? "***" : "not provided",
        apiSecret: apiSecret ? "***" : "not provided",
      });

      const response = await fetch("/api/tts", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          text,
          model,
          apiKey,
          apiSecret,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to generate speech");
      }

      const data = await response.json();
      console.log("TTS generation successful:", {
        contentType: data.contentType,
        audioUrlLength: data.audioUrl?.length,
      });
      
      setAudioUrl(data.audioUrl);
      
      // Save to history
      saveToHistory(data.audioUrl, text, model);
    } catch (error: any) {
      console.error("Error generating speech:", error);
      alert(`Error generating speech: ${error.message}. Please check your credentials and try again.`);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold">Text to Speech</h1>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant={showHistory ? "default" : "outline"}
              size="sm"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                console.log("History button clicked, current showHistory:", showHistory);
                setShowHistory((prev) => {
                  const newValue = !prev;
                  console.log("Setting showHistory from", prev, "to", newValue);
                  return newValue;
                });
              }}
              className="flex items-center gap-2"
            >
              <HistoryIcon className="h-4 w-4" />
              History {history.length > 0 && `(${history.length})`}
              {showHistory && " ✓"}
            </Button>
            <ThemeToggle />
          </div>
        </div>
        <Card>
          <CardHeader>
            <CardTitle>Text to Speech</CardTitle>
            <CardDescription>
              Convert your text to speech using various TTS models
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Text Input */}
            <div className="space-y-2">
              <Label htmlFor="text">Text Input</Label>
              <Textarea
                id="text"
                placeholder="Enter the text you want to convert to speech..."
                value={text}
                onChange={(e) => setText(e.target.value)}
                rows={6}
                className="resize-none"
              />
            </div>

            {/* Model Selection */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="model">Model</Label>
                {selectedModel && (
                  <a
                    href={selectedModel.apiKeyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-primary hover:underline flex items-center gap-1"
                  >
                    Get API Key
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
              <Select value={model} onValueChange={setModel}>
                <SelectTrigger id="model">
                  <SelectValue placeholder="Select a TTS model" />
                </SelectTrigger>
                <SelectContent>
                  {models.map((m) => (
                    <SelectItem key={m.value} value={m.value}>
                      {m.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {selectedModel && (
                <p className="text-xs text-muted-foreground">
                  Need an API key?{" "}
                  <a
                    href={selectedModel.apiKeyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary hover:underline inline-flex items-center gap-1"
                  >
                    Get one here
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </p>
              )}
            </div>

            {/* Credentials */}
            <div className="space-y-4">
              <Label>Credentials</Label>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="apiKey">API Key</Label>
                  {apiKey && keySource === "custom" && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={handleResetApiKey}
                      className="h-auto p-1 text-xs"
                    >
                      Reset to Default
                    </Button>
                  )}
                </div>
                <Input
                  id="apiKey"
                  type="password"
                  placeholder={
                    isLoadingKey 
                      ? "Loading..." 
                      : "Enter your API key (or use saved from .env)"
                  }
                  value={apiKey}
                  onChange={(e) => handleApiKeyChange(e.target.value)}
                  disabled={isLoadingKey}
                />
                {apiKey && !isLoadingKey && keySource && (
                  <p className="text-xs text-muted-foreground">
                    {keySource === "custom" 
                      ? "Using your custom API key (saved in browser)" 
                      : "Using API key from .env file"}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="apiSecret">API Secret (Optional)</Label>
                <Input
                  id="apiSecret"
                  type="password"
                  placeholder="Enter your API secret"
                  value={apiSecret}
                  onChange={(e) => setApiSecret(e.target.value)}
                />
              </div>
            </div>

            {/* Generate Button */}
            <Button
              onClick={handleGenerate}
              disabled={isGenerating || !text || !model}
              className="w-full"
            >
              {isGenerating ? "Generating..." : "Generate Speech"}
            </Button>

            {/* Audio Player */}
            {audioUrl && (
              <div className="space-y-2">
                <Label>Generated Audio</Label>
                <audio controls className="w-full" src={audioUrl}>
                  Your browser does not support the audio element.
                </audio>
              </div>
            )}
          </CardContent>
        </Card>

        {/* History Panel */}
        {showHistory && (
          <Card className="mt-6" key="history-panel">
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle className="flex items-center gap-2">
                  <HistoryIcon className="h-5 w-5" />
                  Generation History
                </CardTitle>
                {history.length > 0 && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={clearHistory}
                    className="text-destructive"
                  >
                    Clear All
                  </Button>
                )}
              </div>
              <CardDescription>
                Your recent text-to-speech generations ({history.length} items)
              </CardDescription>
            </CardHeader>
            <CardContent>
              {history.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <HistoryIcon className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No history yet. Generate some speech to see it here!</p>
                </div>
              ) : (
                <div className="space-y-3 max-h-[600px] overflow-y-auto">
                  {history.map((item) => (
                    <div
                      key={item.id}
                      className="border rounded-lg p-4 hover:bg-accent/50 transition-colors"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-2">
                            <span className="text-sm font-medium">
                              {item.modelLabel}
                            </span>
                            <span className="text-xs text-muted-foreground">
                              {new Date(item.timestamp).toLocaleString()}
                            </span>
                          </div>
                          <p className="text-sm text-muted-foreground mb-3 break-words">
                            {item.textPreview}
                          </p>
                          <audio
                            controls
                            className="w-full"
                            src={item.audioUrl}
                          >
                            Your browser does not support the audio element.
                          </audio>
                        </div>
                        <div className="flex flex-col gap-2">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => loadHistoryItem(item)}
                            className="flex items-center gap-1"
                          >
                            <Play className="h-3 w-3" />
                            Load
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => deleteHistoryItem(item.id)}
                            className="text-destructive hover:text-destructive"
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}

