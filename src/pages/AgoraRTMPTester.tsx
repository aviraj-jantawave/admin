import React, { useState } from "react";
import {
  Play,
  Square,
  RefreshCw,
  Info,
  AlertCircle,
  CheckCircle,
} from "lucide-react";

export const AgoraRTMPTester = () => {
  const [credentials, setCredentials] = useState({
    channelName: "",
    rtmpUrl: "",
    streamKey: "",
    uid: "0",
  });

  const [response, setResponse] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // 🔐 Backend endpoint (update with your deployed backend URL)
  const BACKEND_BASE_URL = "http://localhost:8002/api/v1/agora";

  // Dummy JWT token for local testing (replace with your auth token)
  const ACCESS_TOKEN = localStorage.getItem("access_token");

  const makeRequest = async (method, path, body = null) => {
    setLoading(true);
    setError(null);
    setResponse(null);

    try {
      const res = await fetch(`${BACKEND_BASE_URL}${path}`, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${ACCESS_TOKEN}`,
        },
        body: body ? JSON.stringify(body) : null,
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);

      setResponse({ status: res.status, data });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const startStream = () => {
    if (!isFormValid()) return;

    makeRequest("POST", "/push", {
      channel: credentials.channelName,
      rtmpUrl: `${credentials.rtmpUrl}${credentials.streamKey}`,
    });
  };

  const stopStream = () => {
    if (!isFormValid()) return;

    makeRequest("DELETE", "/push", {
      channel: credentials.channelName,
      rtmpUrl: `${credentials.rtmpUrl}${credentials.streamKey}`,
    });
  };

  const queryStatus = () => {
    makeRequest("GET", `/status?channel=${credentials.channelName}`);
  };

  const handleInputChange = (field, value) => {
    setCredentials((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const isFormValid = () => {
    return (
      credentials.channelName && credentials.rtmpUrl && credentials.streamKey
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-6">
      <div className="max-w-6xl mx-auto">
        <div className="bg-white/10 backdrop-blur-lg rounded-2xl shadow-2xl border border-white/20 overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-purple-600 to-blue-600 p-6">
            <h1 className="text-3xl font-bold text-white flex items-center gap-3">
              <Play className="w-8 h-8" />
              Agora RTMP Tester (Frontend)
            </h1>
            <p className="text-purple-100 mt-2">
              Safely test streaming via backend proxy
            </p>
          </div>

          <div className="p-6 grid md:grid-cols-2 gap-6">
            {/* Left: Form */}
            <div className="space-y-4">
              <h2 className="text-xl font-semibold text-white mb-4">
                Configuration
              </h2>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">
                  Channel Name *
                </label>
                <input
                  type="text"
                  value={credentials.channelName}
                  onChange={(e) =>
                    handleInputChange("channelName", e.target.value)
                  }
                  className="w-full px-4 py-2 bg-white/5 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  placeholder="stream-123"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">
                  YouTube RTMP URL *
                </label>
                <input
                  type="text"
                  value={credentials.rtmpUrl}
                  onChange={(e) => handleInputChange("rtmpUrl", e.target.value)}
                  className="w-full px-4 py-2 bg-white/5 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  placeholder="rtmp://a.rtmp.youtube.com/live2/"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">
                  YouTube Stream Key *
                </label>
                <input
                  type="password"
                  value={credentials.streamKey}
                  onChange={(e) =>
                    handleInputChange("streamKey", e.target.value)
                  }
                  className="w-full px-4 py-2 bg-white/5 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  placeholder="abcd-efgh-ijkl"
                />
              </div>

              {/* Action Buttons */}
              <div className="space-y-3 pt-4">
                <button
                  onClick={startStream}
                  disabled={!isFormValid() || loading}
                  className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-green-600 hover:bg-green-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white rounded-lg font-semibold transition-colors"
                >
                  <Play className="w-5 h-5" />
                  Start Stream
                </button>

                <button
                  onClick={stopStream}
                  disabled={!isFormValid() || loading}
                  className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-red-600 hover:bg-red-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white rounded-lg font-semibold transition-colors"
                >
                  <Square className="w-5 h-5" />
                  Stop Stream
                </button>

                <button
                  onClick={queryStatus}
                  disabled={!credentials.channelName || loading}
                  className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white rounded-lg font-semibold transition-colors"
                >
                  <RefreshCw
                    className={`w-5 h-5 ${loading ? "animate-spin" : ""}`}
                  />
                  Query Status
                </button>
              </div>
            </div>

            {/* Right: Response Display */}
            <div className="space-y-4">
              <h2 className="text-xl font-semibold text-white mb-4">
                Response
              </h2>

              <div className="bg-white/5 border border-white/20 rounded-lg p-4 min-h-[500px]">
                {loading && (
                  <div className="flex items-center justify-center h-full">
                    <RefreshCw className="w-8 h-8 text-purple-400 animate-spin" />
                  </div>
                )}

                {error && (
                  <div className="bg-red-500/20 border border-red-500/50 rounded-lg p-4 flex items-start gap-3">
                    <AlertCircle className="w-6 h-6 text-red-400 flex-shrink-0 mt-0.5" />
                    <div>
                      <h3 className="text-red-400 font-semibold mb-1">Error</h3>
                      <p className="text-red-300 text-sm">{error}</p>
                    </div>
                  </div>
                )}

                {response && (
                  <div className="space-y-4">
                    <div className="flex items-center gap-2">
                      <CheckCircle className="w-6 h-6 text-green-400" />
                      <span className="text-green-400 font-semibold">
                        Success - Status {response.status}
                      </span>
                    </div>

                    <div className="bg-black/30 rounded-lg p-4 overflow-auto max-h-[450px]">
                      <pre className="text-gray-300 text-sm whitespace-pre-wrap">
                        {JSON.stringify(response.data, null, 2)}
                      </pre>
                    </div>
                  </div>
                )}

                {!loading && !error && !response && (
                  <div className="flex flex-col items-center justify-center h-full text-gray-400">
                    <Info className="w-12 h-12 mb-3 opacity-50" />
                    <p className="text-center">
                      Fill in the configuration and click a button to test
                      streaming
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
