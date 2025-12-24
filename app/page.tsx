"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { ExternalLink } from "lucide-react";

export default function Home() {
  const [text, setText] = useState("");
  const [model, setModel] = useState("");
  const [apiKey, setApiKey] = useState("");
  const [apiSecret, setApiSecret] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);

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
          <ThemeToggle />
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
                <Label htmlFor="apiKey">API Key</Label>
                <Input
                  id="apiKey"
                  type="password"
                  placeholder="Enter your API key"
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                />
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
      </div>
    </div>
  );
}

