import "./App.css";
import { Editor } from "@monaco-editor/react";
import { MonacoBinding } from "y-monaco";
import { useRef, useMemo, useState, useEffect } from "react";
import * as Y from "yjs";
import { SocketIOProvider } from "y-socket.io";

function App() {
  const editorRef = useRef(null);
  const providerRef = useRef(null);
  const bindingRef = useRef(null);

  const [username, setUsername] = useState(() => {
    return new URLSearchParams(window.location.search).get("username") || "";
  });

  const [users, setUsers] = useState([]);
  const [copied, setCopied] = useState(false);

  const languages = [
    "javascript",
    "typescript",
    "python",
    "cpp",
    "java",
    "go",
    "rust",
    "c",
  ];

  const [selectedLanguage, setSelectedLanguage] = useState("javascript");

  const ydoc = useMemo(() => new Y.Doc(), []);
  const yText = useMemo(() => ydoc.getText("monaco"), [ydoc]);

  useEffect(() => {
    if (!username) return;

    const backendUrl = "/";

    const provider = new SocketIOProvider(backendUrl, "monaco", ydoc, {
      autoConnect: true,
    });

    providerRef.current = provider;

    provider.awareness.setLocalStateField("user", { username });

    const updateUsersList = () => {
      const states = Array.from(provider.awareness.getStates().values());

      const activeUsers = states
        .filter((state) => state.user && state.user.username)
        .map((state) => state.user);

      setUsers(activeUsers);
    };

    provider.on("sync", updateUsersList);
    provider.awareness.on("change", updateUsersList);

    if (editorRef.current && !bindingRef.current) {
      bindingRef.current = new MonacoBinding(
        yText,
        editorRef.current.getModel(),
        new Set([editorRef.current]),
        provider.awareness,
      );
    }

    function handleBeforeUnload() {
      provider.awareness.setLocalStateField("user", null);
    }

    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      if (bindingRef.current) {
        bindingRef.current.destroy();
        bindingRef.current = null;
      }

      provider.disconnect();

      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [username, ydoc, yText]);

  const handleMount = (editor) => {
    editorRef.current = editor;

    if (providerRef.current) {
      bindingRef.current = new MonacoBinding(
        yText,
        editorRef.current.getModel(),
        new Set([editorRef.current]),
        providerRef.current.awareness,
      );
    }
  };

  const handleJoin = (e) => {
    e.preventDefault();

    const inputName = e.target.username.value.trim();

    if (inputName) {
      setUsername(inputName);
      window.history.pushState({}, "", "?username=" + inputName);
    }
  };

  const handleCopyLink = () => {
    // Generates a link that retains the room setup but allows others to input their own codename
    const inviteUrl = window.location.origin + window.location.pathname;
    navigator.clipboard.writeText(inviteUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // 1. LOGIN SCREEN (codeHive Branded)
  if (!username) {
    return (
      <main className="min-h-screen bg-[#f4f1ea] flex items-center justify-center overflow-hidden relative">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#00000010_1px,transparent_1px),linear-gradient(to_bottom,#00000010_1px,transparent_1px)] bg-[size:60px_60px]" />

        <div className="absolute top-16 left-16 w-72 h-72 rounded-full bg-yellow-400 blur-3xl opacity-30" />
        <div className="absolute bottom-16 right-16 w-72 h-72 rounded-full bg-amber-400 blur-3xl opacity-30" />

        <div className="relative w-full max-w-md p-4">
          <div className="bg-white border-[5px] border-black rounded-[32px] p-8 shadow-[12px_12px_0px_#000]">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-14 h-14 rounded-[18px] border-[4px] border-black bg-yellow-400 flex items-center justify-center rotate-[-6deg] shadow-[4px_4px_0px_#000]">
                <span className="text-2xl">⬡</span>
              </div>

              <div>
                <h1 className="text-4xl font-black leading-none text-black uppercase tracking-tight">
                  code<span className="text-amber-500">Hive</span>
                </h1>
              </div>
            </div>

            <p className="text-gray-700 font-semibold text-base leading-relaxed mb-6">
              An organized swarm of collaborative coders. Enter your alias to
              sync up with the hive mind.
            </p>

            <form onSubmit={handleJoin} className="space-y-4">
              <input
                type="text"
                name="username"
                placeholder="Enter codename..."
                required
                className="w-full rounded-xl border-[4px] border-black bg-[#f8f8f8] px-4 py-3 text-base font-bold outline-none focus:bg-yellow-50 transition"
              />

              <button className="w-full bg-black text-white rounded-xl border-[4px] border-black py-3 text-lg uppercase font-black shadow-[6px_6px_0px_#ffbf00] hover:translate-x-[3px] hover:translate-y-[3px] hover:shadow-none transition-all duration-150">
                Enter The Hive
              </button>
            </form>
          </div>
        </div>
      </main>
    );
  }

  // 2. MAIN WORKSPACE SCREEN (Optimized Real Estate)
  return (
    <main className="h-screen bg-[#ece7df] overflow-hidden p-3">
      <div className="h-full grid grid-cols-[260px_1fr] gap-4">
        {/* SIDEBAR */}
        <aside className="relative overflow-hidden rounded-[24px] border-[5px] border-black bg-[#fff7e8] shadow-[8px_8px_0px_#000] flex flex-col h-full">
          {/* Accent Header Banner */}
          <div className="absolute top-0 left-0 w-full h-24 bg-amber-500 border-b-[5px] border-black" />

          <div className="relative z-10 p-4 flex flex-col h-full justify-between">
            <div>
              {/* Squad Badge */}
              <div className="inline-block bg-yellow-300 border-[3px] border-black rounded-full px-3 py-1 rotate-[-3deg] shadow-[3px_3px_0px_#000]">
                <p className="font-black text-xs uppercase text-black tracking-wider">
                  The Swarm
                </p>
              </div>

              <h2 className="mt-2 text-3xl font-black text-white uppercase leading-none">
                Coders
              </h2>

              <p className="mt-1 text-xs text-white font-bold opacity-90">
                {users.length} actively connected
              </p>

              {/* Connected Users List */}
              <div className="mt-8 space-y-3 max-h-[calc(100vh-250px)] overflow-y-auto pr-1">
                {users.map((user, index) => (
                  <div
                    key={index}
                    className={`rounded-[16px] border-[4px] border-black p-2.5 shadow-[4px_4px_0px_#000] ${
                      index % 2 === 0
                        ? "bg-cyan-200 rotate-[-1deg]"
                        : "bg-pink-200 rotate-[1deg]"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-lg border-[3px] border-black bg-white flex items-center justify-center text-sm font-black flex-shrink-0">
                        {user.username.charAt(0).toUpperCase()}
                      </div>

                      <div className="overflow-hidden">
                        <p className="font-black text-sm text-black truncate">
                          {user.username}
                        </p>
                        <p className="text-[10px] font-bold uppercase text-black/60 tracking-tight">
                          Syncing live
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* User Profile Footer */}
            <div className="rounded-[16px] border-[4px] border-black bg-black text-white p-3.5 shadow-[4px_4px_0px_#ffbf00]">
              <p className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">
                Logged in as
              </p>
              <p className="text-lg font-black mt-0.5 truncate">{username}</p>
            </div>
          </div>
        </aside>

        {/* MAIN EDITOR SECTION */}
        <section className="relative overflow-hidden rounded-[24px] border-[5px] border-black bg-white shadow-[8px_8px_0px_#000] flex flex-col h-full">
          <div className="absolute inset-0 bg-[radial-gradient(circle,_#00000008_1px,_transparent_1px)] bg-[size:16px_16px]" />

          <div className="relative z-10 h-full flex flex-col">
            {/* Top Bar Navigation */}
            <div className="flex items-center justify-between px-5 py-3 border-b-[5px] border-black bg-yellow-300">
              <div className="flex items-center gap-2">
                <span className="text-xl">⬡</span>
                <h1 className="text-2xl font-black uppercase text-black tracking-tight">
                  code<span className="text-red-500">Hive</span> Workspace
                </h1>
              </div>

              {/* Dynamic Action Buttons */}
              <div className="flex items-center gap-3">
                <button
                  onClick={handleCopyLink}
                  className={`border-[3px] border-black rounded-xl px-4 py-1.5 font-black uppercase text-xs transition-all duration-150 shadow-[3px_3px_0px_#000] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none ${
                    copied
                      ? "bg-green-400 text-black shadow-none translate-x-[2px] translate-y-[2px]"
                      : "bg-white text-black hover:bg-gray-50"
                  }`}
                >
                  {copied ? "✓ Copied Room URL!" : "🔗 Copy Invite Link"}
                </button>

                <div className="hidden sm:block bg-black text-white border-[3px] border-black rounded-full px-3 py-1 text-xs font-black uppercase tracking-wider shadow-[3px_3px_0px_#ff4d4d]">
                  Live Sync
                </div>
              </div>
            </div>

            {/* Control Panel + Editor Area */}
            <div className="flex-1 p-4 flex flex-col gap-3 min-h-0">
              {/* Context Selector Bar */}
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <div className="bg-black text-white border-[3px] border-black rounded-full px-3 py-1 shadow-[3px_3px_0px_#ff4d4d]">
                    <p className="font-black uppercase text-[10px] tracking-wider">
                      Room Status
                    </p>
                  </div>

                  <div className="bg-white border-[3px] border-black rounded-xl px-3 py-1 shadow-[2px_2px_0px_#000]">
                    <p className="font-black uppercase text-[10px] text-black">
                      Mode: {selectedLanguage}
                    </p>
                  </div>
                </div>

                {/* Dropdown styling matches neubrutalist theme */}
                <select
                  value={selectedLanguage}
                  onChange={(e) => setSelectedLanguage(e.target.value)}
                  className="bg-white border-[3px] border-black rounded-xl px-3 py-1.5 text-xs font-black uppercase outline-none shadow-[3px_3px_0px_#000] cursor-pointer focus:bg-yellow-50"
                >
                  {languages.map((lang) => (
                    <option key={lang} value={lang}>
                      {lang}
                    </option>
                  ))}
                </select>
              </div>

              {/* Enlarged Code Editor Frame */}
              <div className="flex-1 rounded-[18px] overflow-hidden border-[5px] border-black shadow-[6px_6px_0px_#000] bg-[#1e1e1e]">
                <Editor
                  height="100%"
                  language={selectedLanguage}
                  defaultValue="// Welcome to the codeHive workspace. Start swarming..."
                  theme="vs-dark"
                  onMount={handleMount}
                  options={{
                    fontSize: 14,
                    minimap: { enabled: false },
                    smoothScrolling: true,
                    padding: { top: 16 },
                    automaticLayout: true,
                  }}
                />
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

export default App;
