
import { useEffect, useState } from "react";
import {
  ArrowLeft, ArrowRight, Sparkles, Plus, Pencil, Trash2,
  Home, ListChecks, Users, Copy, Check, Heart,
  Zap, Star, Globe, Mountain, BookOpen, Briefcase,
  ChevronRight, LogOut
} from "lucide-react";
import {
  createLocalRoom,
  deleteLocalDream,
  getLocalAccountData,
  getLocalDashboardStats,
  getLocalRoomMatch,
  getLocalRoomState,
  getLocalSession,
  getMyLocalRoom,
  joinLocalRoom,
  leaveLocalRoom,
  loginLocalAccount,
  logoutLocalAccount,
  reorderLocalDreams,
  registerLocalAccount,
  saveLocalDream,
  saveLocalProfile,
  subscribeToLocalChanges,
} from "./lib/localStore.js";

const categories = ["Travel", "Adventure", "Career", "Learning", "Personal"];

const categoryIcons = {
  Travel: Globe,
  Adventure: Mountain,
  Career: Briefcase,
  Learning: BookOpen,
  Personal: Star,
};

const categoryThemes = {
  Travel: {
    icon: "text-sky-300",
    iconBg: "bg-sky-400/10 border-sky-300/15",
    chip: "border-sky-400/25 bg-sky-400/10 text-sky-200",
    card: "border-sky-400/15 hover:border-sky-300/35 hover:shadow-sky-950/30",
  },
  Adventure: {
    icon: "text-orange-300",
    iconBg: "bg-orange-400/10 border-orange-300/15",
    chip: "border-orange-400/25 bg-orange-400/10 text-orange-200",
    card: "border-orange-400/15 hover:border-orange-300/35 hover:shadow-orange-950/30",
  },
  Career: {
    icon: "text-amber-300",
    iconBg: "bg-amber-400/10 border-amber-300/15",
    chip: "border-amber-400/25 bg-amber-400/10 text-amber-200",
    card: "border-amber-400/15 hover:border-amber-300/35 hover:shadow-amber-950/30",
  },
  Learning: {
    icon: "text-violet-300",
    iconBg: "bg-violet-400/10 border-violet-300/15",
    chip: "border-violet-400/25 bg-violet-400/10 text-violet-200",
    card: "border-violet-400/15 hover:border-violet-300/35 hover:shadow-violet-950/30",
  },
  Personal: {
    icon: "text-rose-300",
    iconBg: "bg-rose-400/10 border-rose-300/15",
    chip: "border-rose-400/25 bg-rose-400/10 text-rose-200",
    card: "border-rose-400/15 hover:border-rose-300/35 hover:shadow-rose-950/30",
  },
};

const dreamSuggestions = {
  Travel: ["See the Northern Lights", "Explore Tokyo after dark", "Take a train across a new country"],
  Adventure: ["Hike to a sunrise", "Try skydiving", "Dive into a coral reef"],
  Career: ["Launch a passion project", "Speak on a stage", "Work from another country"],
  Learning: ["Learn pottery", "Speak a new language", "Play an instrument"],
  Personal: ["Write a book", "Run a half marathon", "Cook a meal for friends"],
};

function Button({ children, onClick, variant = "primary", className = "", disabled = false, type = "button" }) {
  const styles = {
    primary: "bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white shadow-lg shadow-violet-950/30",
    secondary: "bg-white/[0.05] border border-white/10 hover:bg-white/[0.09] text-white",
    ghost: "text-gray-400 hover:text-white hover:bg-white/[0.05]",
  };

  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={`flex items-center justify-center gap-2 rounded-xl px-5 py-3 font-medium transition-all duration-200 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0b0b0f] disabled:opacity-40 disabled:cursor-not-allowed ${styles[variant]} ${className}`}
    >
      {children}
    </button>
  );
}

function Card({ children, className = "" }) {
  return (
    <div className={`rounded-2xl border border-white/[0.08] bg-white/[0.035] ${className}`}>
      {children}
    </div>
  );
}

function Toast({ message, onClose }) {
  useEffect(() => {
    const timer = setTimeout(onClose, 2600);
    return () => clearTimeout(timer);
  }, [message, onClose]);

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[100] animate-[fadeIn_.25s_ease-out]">
      <div className="flex items-center gap-3 rounded-xl border border-violet-500/20 bg-[#17151e] px-5 py-3 shadow-2xl shadow-black/40">
        <Check size={17} className="text-violet-400" />
        <span className="text-sm text-gray-200">{message}</span>
      </div>
    </div>
  );
}

function Header({ profile, page, setPage }) {
  const nav = [
    { id: "dashboard", label: "Home", icon: Home },
    { id: "dreams", label: "My dreams", icon: ListChecks },
    { id: "rooms", label: "Find people", icon: Users },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.06] bg-[#0b0b0f]/90 backdrop-blur-xl">
      <div className="max-w-6xl mx-auto px-5 h-[72px] flex items-center justify-between">
        <button onClick={() => setPage("dashboard")} className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center">
            <Sparkles size={16} />
          </div>
          <span className="text-lg font-bold tracking-tight">duality<span className="text-violet-400">.</span></span>
        </button>

        <nav className="hidden sm:flex items-center gap-1">
          {nav.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => setPage(item.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm transition ${
                  page === item.id ? "bg-white/[0.07] text-white" : "text-gray-500 hover:text-gray-200"
                }`}
              >
                <Icon size={16} />
                {item.label}
              </button>
            );
          })}
        </nav>

        <button
          onClick={() => setPage("profile")}
          className="flex items-center gap-2.5 rounded-xl hover:bg-white/[0.04] p-1.5 transition"
        >
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-violet-500/40 to-fuchsia-500/40 border border-violet-400/20 flex items-center justify-center text-sm font-semibold">
            {profile.name?.[0]?.toUpperCase() || "U"}
          </div>
          <span className="hidden sm:block text-sm text-gray-300">{profile.name}</span>
        </button>
      </div>

      <div className="sm:hidden flex border-t border-white/[0.04]">
        {nav.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => setPage(item.id)}
              className={`flex-1 py-3 flex justify-center items-center gap-2 text-xs ${
                page === item.id ? "text-violet-300" : "text-gray-500"
              }`}
            >
              <Icon size={15} />
              {item.label}
            </button>
          );
        })}
      </div>
    </header>
  );
}

function Landing({ onStart }) {
  return (
    <div className="min-h-screen overflow-hidden bg-[#0b0b0f] text-white relative">
      <div className="absolute top-[-200px] left-1/2 -translate-x-1/2 w-[650px] h-[650px] rounded-full bg-violet-600/[0.10] blur-[140px] pointer-events-none" />

      <header className="relative max-w-6xl mx-auto px-6 py-7 flex justify-between items-center">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center">
            <Sparkles size={18} />
          </div>
          <span className="text-xl font-bold">duality<span className="text-violet-400">.</span></span>
        </div>
        <button onClick={onStart} className="text-sm text-gray-300 hover:text-white transition">Get started <ArrowRight className="inline ml-1" size={15}/></button>
      </header>

      <main className="relative max-w-6xl mx-auto px-6 pt-10 md:pt-16 pb-24">
        <div className="grid lg:grid-cols-[1.05fr_0.95fr] items-center gap-12 xl:gap-16">
          <div className="max-w-2xl mx-auto lg:mx-0 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 rounded-full border border-violet-500/20 bg-violet-500/[0.07] px-4 py-2 text-xs text-violet-300 mb-8">
              <Sparkles size={14} />
              A little more connected
            </div>

            <h1 className="text-4xl sm:text-5xl md:text-6xl xl:text-7xl font-bold tracking-tight leading-[1.08]">
              Two lives.
              <br />
              <span className="bg-gradient-to-r from-violet-300 via-purple-400 to-fuchsia-400 bg-clip-text text-transparent">
                One shared bucket list.
              </span>
            </h1>

            <p className="text-gray-400 text-base md:text-lg max-w-xl mx-auto lg:mx-0 mt-7 leading-8">
              What if the person you just met dreams of the same things you do?
              Discover shared adventures, unexpected similarities, and things worth doing together.
            </p>

            <div className="flex flex-col sm:flex-row justify-center lg:justify-start gap-3 mt-9">
              <Button onClick={onStart}>
                Find your match <ArrowRight size={17} />
              </Button>
              <Button variant="secondary" onClick={() => document.getElementById("how")?.scrollIntoView({ behavior: "smooth" })}>
                See how it works
              </Button>
            </div>
          </div>

          <div className="relative w-full max-w-[540px] mx-auto lg:ml-auto">
            <div className="absolute -inset-8 bg-violet-500/[0.12] blur-[90px] rounded-full" />
            <Card className="relative p-4 sm:p-5 md:p-7 bg-[#111117]/85 backdrop-blur-xl shadow-2xl shadow-violet-950/20">
              <div className="flex justify-between items-center gap-4 mb-5">
                <div className="text-left">
                  <p className="text-[10px] uppercase tracking-[0.2em] text-gray-500 mb-1">A little glimpse</p>
                  <p className="font-semibold">Your dreams might overlap.</p>
                </div>
                <div className="shrink-0 text-[11px] rounded-full border border-violet-400/20 bg-violet-500/10 px-3 py-1.5 text-violet-300">Demo match</div>
              </div>

              <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
                {[
                  { icon: Globe, text: "See the Northern Lights", shared: true },
                  { icon: Mountain, text: "Go on a road trip", shared: true },
                  { icon: Star, text: "Watch a meteor shower", shared: false },
                  { icon: BookOpen, text: "Learn pottery", shared: false },
                ].map((dream, i) => {
                  const Icon = dream.icon;
                  return (
                    <div key={i} className={`text-left rounded-xl p-3 sm:p-4 border transition-colors ${dream.shared ? "border-violet-500/25 bg-violet-500/[0.08]" : "border-white/[0.06] bg-white/[0.025]"}`}>
                      <Icon size={17} className={dream.shared ? "text-violet-300" : "text-gray-500"} />
                      <p className="text-xs sm:text-sm mt-3 font-medium">{dream.text}</p>
                      <p className={`text-xs mt-2 ${dream.shared ? "text-violet-300" : "text-gray-600"}`}>{dream.shared ? "A shared dream ✨" : "A new possibility"}</p>
                    </div>
                  );
                })}
              </div>
            </Card>
          </div>
        </div>

        <div id="how" className="grid md:grid-cols-3 gap-5 mt-24 scroll-mt-10">
          {[
            { n: "01", icon: Sparkles, title: "Dream without limits", text: "Create your bucket list. Add the experiences you want to have in your lifetime." },
            { n: "02", icon: Heart, title: "Find your overlap", text: "Meet someone and discover the experiences you both want to live." },
            { n: "03", icon: Zap, title: "Make it happen", text: "Pick a shared dream and turn a simple connection into a real memory." },
          ].map((feature) => {
            const Icon = feature.icon;
            return (
              <Card key={feature.n} className="p-6 hover:border-violet-500/20 transition">
                <div className="flex items-center justify-between mb-5">
                  <Icon size={21} className="text-violet-400" />
                  <span className="text-xs font-mono text-gray-700">{feature.n}</span>
                </div>
                <h3 className="font-semibold text-lg mb-2">{feature.title}</h3>
                <p className="text-sm text-gray-500 leading-6">{feature.text}</p>
              </Card>
            );
          })}
        </div>

        <div className="text-center mt-20">
          <h2 className="text-3xl md:text-4xl font-bold">The world is better shared.</h2>
          <p className="text-gray-500 mt-3">Start with a dream. See where it takes you.</p>
          <Button onClick={onStart} className="mx-auto mt-7">Get started <ArrowRight size={17}/></Button>
        </div>
      </main>

      <footer className="border-t border-white/[0.05] px-6 py-7 text-center text-xs text-gray-600">
        duality. · Local demo; your data stays in this browser.
      </footer>
    </div>
  );
}

function AuthScreen({ onBack, onSubmit, loading, error, notice, onClearMessage }) {
  const [mode, setMode] = useState("signup");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const changeMode = (nextMode) => {
    setMode(nextMode);
    onClearMessage();
  };

  return (
    <div className="min-h-screen bg-[#0b0b0f] text-white flex items-center justify-center px-5 py-12">
      <div className="max-w-md w-full">
        <button onClick={onBack} className="text-sm text-gray-500 hover:text-white flex items-center gap-2 mb-8">
          <ArrowLeft size={16}/> Back
        </button>

        <div className="flex items-center gap-2 text-lg font-bold mb-8">
          <Sparkles className="text-violet-400" size={20}/> duality<span className="text-violet-400">.</span>
        </div>

        <p className="text-violet-300 text-xs uppercase tracking-widest mb-3">
          {mode === "signup" ? "Start your story" : "Welcome back"}
        </p>
        <h1 className="text-3xl font-bold mb-3">
          {mode === "signup" ? "Create your account." : "Sign in to Duality."}
        </h1>
        <p className="text-gray-500 mb-7">
          {mode === "signup" ? "Make room for the things worth doing together." : "Your next shared adventure is waiting."}
        </p>

        <Card className="p-6">
          <div className="grid grid-cols-2 gap-2 rounded-xl border border-white/[0.06] bg-white/[0.025] p-1 mb-6">
            {["signup", "login"].map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => changeMode(item)}
                className={`rounded-lg py-2.5 text-sm transition ${mode === item ? "bg-violet-500/15 text-violet-300" : "text-gray-500 hover:text-gray-300"}`}
              >
                {item === "signup" ? "Create account" : "Log in"}
              </button>
            ))}
          </div>

          <form
            onSubmit={(event) => {
              event.preventDefault();
              onSubmit({ mode, name: name.trim(), email: email.trim(), password });
            }}
            className="space-y-4"
          >
            {mode === "signup" && (
              <div>
                <label htmlFor="auth-name" className="block text-sm text-gray-400 mb-2">Your name</label>
                <input
                  id="auth-name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  autoComplete="name"
                  maxLength={50}
                  required
                  className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-violet-500 transition"
                  placeholder="What should we call you?"
                />
              </div>
            )}
            <div>
              <label htmlFor="auth-email" className="block text-sm text-gray-400 mb-2">Email</label>
              <input
                id="auth-email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                autoComplete="email"
                required
                className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-violet-500 transition"
                placeholder="you@example.com"
              />
            </div>
            <div>
              <label htmlFor="auth-password" className="block text-sm text-gray-400 mb-2">Password</label>
              <input
                id="auth-password"
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete={mode === "signup" ? "new-password" : "current-password"}
                required
                className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-violet-500 transition"
                placeholder="Your password"
              />
            </div>

            {error && <p role="alert" className="text-sm text-rose-300">{error}</p>}
            {notice && <p role="status" className="text-sm text-emerald-300">{notice}</p>}

            <Button type="submit" disabled={loading} className="w-full">
              {loading ? "Please wait..." : mode === "signup" ? "Create account" : "Log in"}
              {!loading && <ArrowRight size={17}/>}
            </Button>
          </form>

          <p className="text-center text-sm text-gray-600 mt-6">
            {mode === "signup" ? "Already have an account?" : "New to Duality?"}{" "}
            <button type="button" onClick={() => changeMode(mode === "signup" ? "login" : "signup")} className="text-violet-300 hover:text-violet-200">
              {mode === "signup" ? "Log in" : "Create account"}
            </button>
          </p>
          <p className="mt-4 text-center text-xs text-gray-600">Local demo accounts are stored only in this browser and do not sync across devices.</p>
        </Card>
      </div>
    </div>
  );
}

function Onboarding({ onFinish, initialName = "" }) {
  const [name, setName] = useState(initialName);
  const [bio, setBio] = useState("");
  const [interests, setInterests] = useState([]);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

  const finishOnboarding = async () => {
    setSaving(true);
    setSaveError("");
    try {
      await onFinish({ name: name.trim(), bio: bio.trim(), interests });
    } catch (error) {
      setSaveError(`Couldn't save your profile. ${error?.message || "Please try again."}`);
    } finally {
      setSaving(false);
    }
  };

  const toggleInterest = (interest) => {
    setInterests((prev) =>
      prev.includes(interest) ? prev.filter((x) => x !== interest) : [...prev, interest]
    );
  };

  return (
    <div className="min-h-screen bg-[#0b0b0f] text-white flex items-center justify-center px-5 py-12">
      <div className="max-w-lg w-full">
        <div className="flex items-center gap-2 text-lg font-bold mb-10">
          <Sparkles className="text-violet-400" size={20}/> duality<span className="text-violet-400">.</span>
        </div>

        <div className="w-full h-1 bg-white/[0.06] rounded-full mb-8 overflow-hidden">
          <div className="w-2/3 h-full bg-gradient-to-r from-violet-500 to-fuchsia-500 rounded-full" />
        </div>

        <p className="text-violet-300 text-xs uppercase tracking-widest mb-3">A little about you</p>
        <h1 className="text-3xl font-bold mb-3">Let's make this yours.</h1>
        <p className="text-gray-500 mb-8">Your profile helps make your experience feel like you.</p>

        <Card className="p-6 space-y-6">
          <div>
            <label className="block text-sm text-gray-400 mb-2">Your name</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="What should we call you?"
              maxLength={30}
              className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-violet-500 transition"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-2">A little about yourself (optional)</label>
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="I love discovering new places..."
              rows={3}
              maxLength={140}
              className="w-full resize-none bg-black/20 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-violet-500 transition"
            />
            <p className="text-right text-xs text-gray-600 mt-1">{bio.length}/140</p>
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-3">What are you into?</label>
            <div className="flex flex-wrap gap-2">
              {categories.map((interest) => (
                <button
                  key={interest}
                  onClick={() => toggleInterest(interest)}
                  className={`px-3 py-2 rounded-lg text-sm border transition ${
                    interests.includes(interest)
                      ? "border-violet-500/40 bg-violet-500/10 text-violet-300"
                      : "border-white/10 bg-white/[0.02] text-gray-500 hover:border-white/20"
                  }`}
                >
                  {interest}
                </button>
              ))}
            </div>
          </div>

          {saveError && <p role="alert" className="text-sm text-rose-300">{saveError}</p>}
          <Button
            disabled={!name.trim() || saving}
            onClick={finishOnboarding}
            className="w-full"
          >
            {saving ? "Saving..." : "Continue"} {!saving && <ArrowRight size={17}/>}
          </Button>
        </Card>
      </div>
    </div>
  );
}

function Dashboard({ profile, dreams, stats, setPage }) {
  const firstName = profile.name.split(" ")[0];

  return (
    <div className="max-w-6xl mx-auto px-5 py-10 md:py-14">
      <div className="relative overflow-hidden rounded-3xl border border-violet-500/15 bg-gradient-to-br from-violet-950/50 via-[#17131f] to-[#111116] p-6 sm:p-8 md:p-10 mb-8">
        <div className="absolute right-[-70px] top-[-90px] w-64 h-64 bg-violet-500/10 rounded-full blur-3xl" />
        <div className="absolute left-[-100px] bottom-[-150px] w-72 h-72 bg-fuchsia-500/[0.07] rounded-full blur-3xl" />
        <div className="relative grid lg:grid-cols-[1.1fr_0.9fr] items-center gap-10">
          <div>
            <p className="text-violet-300 text-sm mb-3">Welcome back, {firstName} ✨</p>
            <h1 className="text-3xl md:text-4xl font-bold max-w-xl leading-tight">Your next great memory starts with a dream.</h1>
            <p className="text-gray-400 mt-4 max-w-lg">Your list is a collection of possibilities. Let's find someone who wants to experience them, too.</p>
            <div className="flex flex-col sm:flex-row gap-3 mt-7">
              <Button onClick={() => setPage("rooms")}>Find someone <ArrowRight size={17}/></Button>
              <Button variant="secondary" onClick={() => setPage("dreams")}>Manage my dreams</Button>
            </div>
          </div>

          <div className="relative w-full max-w-sm mx-auto lg:ml-auto">
            <div className="absolute -inset-5 rounded-[2rem] bg-fuchsia-500/[0.08] blur-2xl" />
            <Card className="relative rotate-[1deg] p-5 sm:p-6 bg-[#111117]/80 backdrop-blur-xl shadow-xl shadow-black/20">
              <div className="flex items-center justify-between mb-5">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.2em] text-gray-500">Your dream board</p>
                  <p className="font-semibold mt-1">Made for your next chapter</p>
                </div>
                <div className="w-10 h-10 rounded-xl bg-violet-500/15 border border-violet-400/10 flex items-center justify-center">
                  <Sparkles size={18} className="text-violet-300"/>
                </div>
              </div>
              {dreams.length === 0 ? (
                <div className="rounded-xl border border-dashed border-white/10 bg-white/[0.02] px-4 py-6 text-center">
                  <p className="text-sm text-gray-400">Your first idea belongs here.</p>
                  <button onClick={() => setPage("dreams")} className="text-xs text-violet-300 hover:text-violet-200 mt-2">Add a dream <ArrowRight size={13} className="inline ml-1"/></button>
                </div>
              ) : (
                <div className="space-y-2">
                  {dreams.slice(0, 3).map((dream, index) => (
                    <div key={dream.id} className={`flex items-center gap-3 rounded-xl border px-3 py-3 ${index === 0 ? "border-violet-500/20 bg-violet-500/[0.07]" : "border-white/[0.06] bg-white/[0.025]"}`}>
                      <div className="w-8 h-8 shrink-0 rounded-lg bg-white/[0.05] flex items-center justify-center">
                        <Sparkles size={14} className={index === 0 ? "text-violet-300" : "text-gray-500"}/>
                      </div>
                      <span className="min-w-0 flex-1 truncate text-sm font-medium">{dream.title}</span>
                      <span className="shrink-0 text-[10px] text-gray-500">{dream.category}</span>
                    </div>
                  ))}
                </div>
              )}
              <div className="flex items-center justify-between border-t border-white/[0.06] mt-5 pt-4">
                <span className="text-xs text-gray-500">{dreams.length} {dreams.length === 1 ? "dream" : "dreams"} saved</span>
                <button onClick={() => setPage("dreams")} className="text-xs text-violet-300 hover:text-violet-200 transition">View list <ArrowRight size={13} className="inline ml-1"/></button>
              </div>
            </Card>
          </div>
        </div>
      </div>

      <div className="grid sm:grid-cols-3 gap-4 mb-8">
        {[
          { label: "Dreams added", value: dreams.length, icon: ListChecks },
          { label: "Rooms joined", value: stats.roomsJoined, icon: Users },
          { label: "Shared dreams", value: stats.sharedDreams, icon: Heart },
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.label} className="p-5">
              <div className="flex justify-between items-center mb-3">
                <span className="text-sm text-gray-500">{stat.label}</span>
                <Icon size={17} className="text-violet-400"/>
              </div>
              <p className="text-3xl font-bold">{stat.value}</p>
            </Card>
          );
        })}
      </div>

      <div className="grid lg:grid-cols-2 gap-5">
        <Card className="p-6">
          <div className="flex justify-between items-center mb-5">
            <h2 className="font-semibold">Your dreams</h2>
            <button onClick={() => setPage("dreams")} className="text-xs text-violet-300 hover:text-violet-200">View all →</button>
          </div>
          {dreams.length === 0 ? (
            <div className="py-8 text-center">
              <Sparkles className="mx-auto text-gray-600 mb-3" size={22}/>
              <p className="text-sm text-gray-500">Your bucket list is waiting.</p>
              <button onClick={() => setPage("dreams")} className="text-violet-300 text-sm mt-3">Add your first dream</button>
            </div>
          ) : (
            <div className="space-y-2">
              {dreams.slice(0, 4).map((dream) => (
                <div key={dream.id} className="flex items-center gap-3 bg-white/[0.025] rounded-xl p-3">
                  <div className="w-8 h-8 rounded-lg bg-violet-500/10 flex items-center justify-center">
                    <Sparkles size={15} className="text-violet-300"/>
                  </div>
                  <span className="text-sm flex-1">{dream.title}</span>
                  <span className="text-xs text-gray-600">{dream.category}</span>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card className="p-6">
          <h2 className="font-semibold mb-5">Start something</h2>
          <div className="space-y-3">
            <button onClick={() => setPage("dreams")} className="w-full text-left p-4 rounded-xl border border-white/[0.06] hover:border-violet-500/20 hover:bg-white/[0.025] transition flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-violet-500/10 flex items-center justify-center"><Plus className="text-violet-300" size={18}/></div>
              <div className="flex-1"><p className="text-sm font-medium">Build your bucket list</p><p className="text-xs text-gray-500 mt-1">Add the things you want to do</p></div>
              <ChevronRight size={17} className="text-gray-600"/>
            </button>
            <button onClick={() => setPage("rooms")} className="w-full text-left p-4 rounded-xl border border-white/[0.06] hover:border-violet-500/20 hover:bg-white/[0.025] transition flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-fuchsia-500/10 flex items-center justify-center"><Users className="text-fuchsia-300" size={18}/></div>
              <div className="flex-1"><p className="text-sm font-medium">Create or join a room</p><p className="text-xs text-gray-500 mt-1">Discover dreams you have in common</p></div>
              <ChevronRight size={17} className="text-gray-600"/>
            </button>
          </div>
        </Card>
      </div>
    </div>
  );
}

function DreamsPage({ dreams, notify, setPage, onSaveDream, onDeleteDream, onReorderDreams }) {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Travel");
  const [editing, setEditing] = useState(null);
  const [filter, setFilter] = useState("All");
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [operationError, setOperationError] = useState("");

  const saveDream = async () => {
    if (saving) return;
    if (!title.trim()) return notify("Enter a dream first.");

    if (dreams.some((d) => d.title.toLowerCase() === title.trim().toLowerCase() && d.id !== editing)) {
      return notify("That dream is already on your list.");
    }

    if (!editing && dreams.length >= 10) return notify("Your list is full (10 dreams maximum).");

    setSaving(true);
    setOperationError("");
    try {
      await onSaveDream({
        ...(editing ? { id: editing } : {}),
        title: title.trim(),
        category,
      });
      notify(editing ? "Dream updated!" : "Dream added!");
      setTitle("");
      setEditing(null);
    } catch (error) {
      setOperationError(`Couldn't save your dream. ${error?.message || "Please try again."}`);
    } finally {
      setSaving(false);
    }
  };

  const addSuggestion = async (suggestion) => {
    if (saving) return;
    if (dreams.length >= 10) return notify("Your list is full (10 dreams maximum).");
    if (dreams.some((dream) => dream.title.trim().toLowerCase() === suggestion.toLowerCase())) {
      return notify("That dream is already on your list.");
    }

    setSaving(true);
    setOperationError("");
    try {
      await onSaveDream({ title: suggestion, category });
      notify("Dream added to your list!");
    } catch (error) {
      setOperationError(`Couldn't save your dream. ${error?.message || "Please try again."}`);
    } finally {
      setSaving(false);
    }
  };

  const editDream = (dream) => {
    setEditing(dream.id);
    setTitle(dream.title);
    setCategory(dream.category);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const deleteDream = async (id) => {
    if (deleting) return;
    setDeleting(true);
    setOperationError("");
    try {
      await onDeleteDream(id);
      notify("Dream removed.");
    } catch (error) {
      setOperationError(`Couldn't remove your dream. ${error?.message || "Please try again."}`);
    } finally {
      setDeleting(false);
    }
  };

  const moveDream = (index, direction) => {
    const next = [...dreams];
    const target = index + direction;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    try {
      onReorderDreams(next);
      setOperationError("");
    } catch (error) {
      setOperationError(`Couldn't reorder your dreams. ${error?.message || "Please try again."}`);
    }
  };

  const filteredDreams = filter === "All" ? dreams : dreams.filter((d) => d.category === filter);
  const progress = (dreams.length / 10) * 100;

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#0b0b0f] text-white">
      <div className="pointer-events-none absolute -top-56 left-1/4 h-[520px] w-[520px] rounded-full bg-violet-600/[0.12] blur-[140px]" />
      <div className="pointer-events-none absolute top-[30rem] -right-52 h-[480px] w-[480px] rounded-full bg-fuchsia-600/[0.08] blur-[140px]" />

      <header className="sticky top-0 z-30 border-b border-white/[0.06] bg-[#0b0b0f]/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
          <button
            onClick={() => setPage("dashboard")}
            className="inline-flex items-center gap-2 rounded-lg text-sm text-gray-400 transition hover:text-white"
          >
            <ArrowLeft size={16} /> <span className="hidden sm:inline">Back to home</span><span className="sm:hidden">Back</span>
          </button>
          <div className="flex items-center gap-2 font-semibold">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-violet-500 to-fuchsia-500">
              <Sparkles size={16} />
            </span>
            <span>Dream studio<span className="text-violet-400">.</span></span>
          </div>
          <div className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs text-gray-300">
            <span className="text-white font-semibold">{dreams.length}</span> / 10
          </div>
        </div>
      </header>

      <main className="relative mx-auto max-w-6xl px-5 pb-12 pt-9 sm:pt-12">
        <div className="mb-8 grid gap-6 sm:grid-cols-[1fr_auto] sm:items-end">
          <div>
            <p className="mb-3 inline-flex items-center gap-2 rounded-full border border-violet-400/20 bg-violet-400/[0.08] px-3 py-1.5 text-[11px] font-medium uppercase tracking-[0.16em] text-violet-200">
              <Sparkles size={13} /> Your next chapter
            </p>
            <h1 className="max-w-2xl text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
              What do you want to <span className="bg-gradient-to-r from-violet-300 via-fuchsia-300 to-rose-300 bg-clip-text text-transparent">live?</span>
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-gray-400 sm:text-base">
              Pick a spark or add your own. This is your list of things worth making happen.
            </p>
          </div>
          <div className="w-full sm:w-48">
            <div className="mb-2 flex justify-between text-xs text-gray-500">
              <span>Dreams collected</span><span>{dreams.length} / 10</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-white/[0.07]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-violet-500 via-fuchsia-500 to-rose-400 transition-[width] duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
          <section className="space-y-5">
            <Card className="relative overflow-hidden border-violet-400/15 bg-gradient-to-br from-violet-950/45 via-[#17131f] to-[#111116] p-5 sm:p-6">
              <div className="pointer-events-none absolute -right-16 -top-20 h-48 w-48 rounded-full bg-fuchsia-500/10 blur-3xl" />
              <div className="relative">
                <h2 className="mb-1 font-semibold">{editing ? "Shape this dream" : "Add your own dream"}</h2>
                <p className="mb-5 text-xs text-gray-500">The big, small, and someday ideas all belong here.</p>
                <form
                  onSubmit={(event) => {
                    event.preventDefault();
                    saveDream();
                  }}
                  className="flex flex-col gap-3 sm:flex-row"
                >
                  <input
                    value={title}
                    onChange={(event) => setTitle(event.target.value)}
                    placeholder="Something you've always wanted to do..."
                    maxLength={90}
                    aria-label="Dream title"
                    className="min-w-0 flex-1 rounded-xl border border-white/10 bg-black/25 px-4 py-3 text-sm outline-none transition placeholder:text-gray-600 focus:border-violet-400/60 focus:bg-black/35"
                  />
                  <Button type="submit" disabled={saving || !title.trim()} className="shrink-0">
                    <Plus size={17} /> {saving ? "Saving..." : editing ? "Save dream" : "Add dream"}
                  </Button>
                </form>

                <div className="mt-4 flex flex-wrap gap-2">
                  {categories.map((cat) => {
                    const Icon = categoryIcons[cat];
                    const theme = categoryThemes[cat];
                    const selected = category === cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setCategory(cat)}
                        aria-pressed={selected}
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-2 text-xs transition duration-200 hover:-translate-y-0.5 ${
                          selected ? theme.chip : "border-white/[0.07] bg-white/[0.025] text-gray-500 hover:border-white/15 hover:text-gray-300"
                        }`}
                      >
                        <Icon size={13} /> {cat}
                      </button>
                    );
                  })}
                </div>
                {editing && (
                  <button
                    type="button"
                    onClick={() => { setEditing(null); setTitle(""); }}
                    className="mt-4 text-xs text-gray-500 transition hover:text-white"
                  >
                    Cancel editing
                  </button>
                )}
                {operationError && <p role="alert" className="mt-4 text-sm text-rose-300">{operationError}</p>}
              </div>
            </Card>

            <Card className="p-5 sm:p-6">
              <div className="mb-4 flex items-center justify-between gap-3">
                <div>
                  <h2 className="font-semibold">Need a little inspiration?</h2>
                  <p className="mt-1 text-xs text-gray-500">Tap a spark to add it straight to your list.</p>
                </div>
                <span className={`hidden rounded-full border px-2.5 py-1 text-[10px] sm:inline-flex ${categoryThemes[category].chip}`}>{category}</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {dreamSuggestions[category].map((suggestion) => {
                  const alreadyAdded = dreams.some((dream) =>
                    dream.title.trim().toLowerCase() === suggestion.toLowerCase()
                  );
                  return (
                    <button
                      key={suggestion}
                      type="button"
                      disabled={saving || alreadyAdded || dreams.length >= 10}
                      onClick={() => addSuggestion(suggestion)}
                      className="group inline-flex items-center gap-2 rounded-xl border border-white/[0.07] bg-white/[0.025] px-3 py-2.5 text-left text-xs text-gray-400 transition duration-200 hover:-translate-y-0.5 hover:border-fuchsia-400/25 hover:bg-fuchsia-400/[0.07] hover:text-white active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:translate-y-0"
                    >
                      {alreadyAdded ? <Check size={14} className="text-emerald-300" /> : <Plus size={14} className="text-fuchsia-300 transition group-hover:rotate-90" />}
                      {suggestion}
                    </button>
                  );
                })}
              </div>
            </Card>
          </section>

          <section>
            <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="mb-1 text-[10px] uppercase tracking-[0.18em] text-gray-600">The good stuff</p>
                <h2 className="text-xl font-semibold">Your dream list <span className="ml-1 text-sm font-normal text-gray-600">({dreams.length})</span></h2>
              </div>
              <div className="flex gap-1.5 overflow-x-auto pb-1">
                {["All", ...categories].map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setFilter(cat)}
                    aria-pressed={filter === cat}
                    className={`shrink-0 rounded-full border px-3 py-1.5 text-[11px] transition ${
                      filter === cat ? "border-violet-400/30 bg-violet-400/10 text-violet-200" : "border-white/[0.06] text-gray-500 hover:border-white/15 hover:text-gray-300"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {filteredDreams.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-white/10 bg-white/[0.015] px-5 py-14 text-center">
                <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500/15 to-fuchsia-500/15">
                  <Sparkles size={21} className="text-violet-300"/>
                </div>
                <p className="font-medium text-gray-300">{dreams.length === 0 ? "Your story starts with one idea." : "No dreams in this category yet."}</p>
                <p className="mt-2 text-sm text-gray-600">{dreams.length === 0 ? "Add one above or pick a spark for inspiration." : "Try another filter or choose a new category."}</p>
              </div>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                {filteredDreams.map((dream) => {
                  const Icon = categoryIcons[dream.category] || Star;
                  const theme = categoryThemes[dream.category] || categoryThemes.Personal;
                  const index = dreams.findIndex((item) => item.id === dream.id);
                  return (
                    <Card key={dream.id} className={`group relative overflow-hidden p-4 shadow-lg shadow-black/10 transition duration-300 hover:-translate-y-1 ${theme.card}`}>
                      <div className="pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full bg-white/[0.025] blur-xl transition group-hover:bg-white/[0.06]" />
                      <div className="relative flex items-start justify-between gap-2">
                        <div className={`flex h-10 w-10 items-center justify-center rounded-xl border ${theme.iconBg}`}>
                          <Icon size={18} className={theme.icon}/>
                        </div>
                        <div className="flex gap-1 opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
                          <button onClick={() => moveDream(index, -1)} className="rounded-md px-1.5 text-xs text-gray-500 hover:bg-white/5 hover:text-white" title="Move up" aria-label={`Move ${dream.title} up`}>↑</button>
                          <button onClick={() => moveDream(index, 1)} className="rounded-md px-1.5 text-xs text-gray-500 hover:bg-white/5 hover:text-white" title="Move down" aria-label={`Move ${dream.title} down`}>↓</button>
                          <button onClick={() => editDream(dream)} className="rounded-md p-1.5 text-gray-500 hover:bg-white/5 hover:text-violet-200" aria-label={`Edit ${dream.title}`}><Pencil size={14}/></button>
                          <button disabled={deleting} onClick={() => deleteDream(dream.id)} className="rounded-md p-1.5 text-gray-500 hover:bg-rose-500/10 hover:text-rose-300 disabled:opacity-40" aria-label={`Delete ${dream.title}`}><Trash2 size={14}/></button>
                        </div>
                      </div>
                      <h3 className="relative mt-4 min-h-12 font-medium leading-6">{dream.title}</h3>
                      <span className={`relative mt-3 inline-flex rounded-full border px-2.5 py-1 text-[10px] ${theme.chip}`}>{dream.category}</span>
                    </Card>
                  );
                })}
              </div>
            )}

            <div className="mt-5 flex flex-col gap-3 rounded-2xl border border-white/[0.06] bg-white/[0.02] p-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs leading-5 text-gray-500">
                {dreams.length < 5 ? `Add ${5 - dreams.length} more ${5 - dreams.length === 1 ? "dream" : "dreams"} to unlock matching.` : "Your list is ready. Go discover what you have in common."}
              </p>
              <Button disabled={dreams.length < 5} onClick={() => setPage("rooms")} className="shrink-0">
                Find someone <ArrowRight size={16}/>
              </Button>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}

function roomErrorMessage(error) {
  return error?.message || "The room request failed. Please try again.";
}

function RoomsPage({ dreams, currentUserId, notify, onMatch }) {
  const [mode, setMode] = useState("create");
  const [initialRoomState] = useState(() => {
    try {
      return { room: getMyLocalRoom(currentUserId), error: "" };
    } catch (error) {
      return { room: null, error: `Couldn't load your room. ${roomErrorMessage(error)}` };
    }
  });
  const [activeRoom, setActiveRoom] = useState(initialRoomState.room);
  const [joinCode, setJoinCode] = useState("");
  const [actionLoading, setActionLoading] = useState(false);
  const [roomError, setRoomError] = useState(initialRoomState.error);

  useEffect(() => {
    if (!activeRoom?.id) return undefined;

    let active = true;
    let expiryTimer;
    const refreshRoom = () => {
      try {
        const room = getLocalRoomState(currentUserId, activeRoom.id);
        if (active) setActiveRoom(room);
      } catch (error) {
        if (active) setRoomError(`Couldn't refresh this room. ${roomErrorMessage(error)}`);
      }
    };

    const unsubscribe = subscribeToLocalChanges(refreshRoom);

    const timeToExpiry = Date.parse(activeRoom.expires_at) - Date.now();
    if (activeRoom.status === "waiting" && timeToExpiry > 0) {
      expiryTimer = setTimeout(refreshRoom, timeToExpiry + 250);
    }

    return () => {
      active = false;
      clearTimeout(expiryTimer);
      unsubscribe();
    };
  }, [activeRoom?.id, activeRoom?.status, activeRoom?.expires_at, currentUserId]);

  const realtimeStatus = "connected";

  const createRoom = async () => {
    setActionLoading(true);
    setRoomError("");
    try {
      const room = createLocalRoom(currentUserId);
      setActiveRoom(room);
      notify("Room created. Share your code when you're ready.");
    } catch (error) {
      setRoomError(`Couldn't create a room. ${roomErrorMessage(error)}`);
    } finally {
      setActionLoading(false);
    }
  };

  const joinRoom = async () => {
    const normalizedCode = joinCode.trim().toUpperCase();
    if (!/^[0-9A-F]{10}$/.test(normalizedCode)) {
      setRoomError("Enter the 10-character code exactly as it was shared.");
      return;
    }

    setActionLoading(true);
    setRoomError("");
    try {
      const room = joinLocalRoom(currentUserId, normalizedCode);
      setActiveRoom(room);
      notify(room.status === "matched" ? "You're connected!" : "You joined the room.");
    } catch (error) {
      setRoomError(`Couldn't join the room. ${roomErrorMessage(error)}`);
    } finally {
      setActionLoading(false);
    }
  };

  const copyRoomCode = async () => {
    try {
      await navigator.clipboard.writeText(activeRoom.code);
      notify("Room code copied!");
    } catch {
      setRoomError("Clipboard access is unavailable. Select the code and copy it manually.");
    }
  };

  const leaveRoom = async () => {
    setActionLoading(true);
    setRoomError("");
    try {
      leaveLocalRoom(currentUserId, activeRoom.id);
      setActiveRoom(null);
      setMode("create");
      notify("You left the room.");
    } catch (error) {
      setRoomError(`Couldn't leave the room. ${roomErrorMessage(error)}`);
    } finally {
      setActionLoading(false);
    }
  };

  const roomStatus = activeRoom?.status;
  const participantCount = activeRoom?.members?.length || 0;
  const connected = roomStatus === "matched" && participantCount === 2;

  return (
    <div className="max-w-5xl mx-auto px-5 py-10 md:py-14">
      <div className="mb-10">
        <p className="text-violet-300 text-xs uppercase tracking-widest mb-2">Connect</p>
        <h1 className="text-3xl md:text-4xl font-bold">Find someone to dream with.</h1>
        <p className="text-gray-500 mt-3 max-w-xl">Create a room and invite someone, or join a room with a code. Room updates sync across open tabs in this browser.</p>
      </div>

      {roomError && <p role="alert" className="mb-5 rounded-xl border border-rose-500/20 bg-rose-500/[0.06] px-4 py-3 text-sm text-rose-300">{roomError}</p>}

      {activeRoom ? (
        <Card className="max-w-2xl p-6 md:p-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="text-xs uppercase tracking-widest text-violet-300">Your room</p>
              <h2 className="mt-2 text-xl font-semibold">
                {connected ? "You're connected." : roomStatus === "expired" ? "This room has expired." : "Waiting for someone to join."}
              </h2>
            </div>
            <span className={`inline-flex items-center gap-2 self-start rounded-full border px-3 py-1.5 text-xs ${
              connected
                ? "border-emerald-500/20 bg-emerald-500/[0.08] text-emerald-300"
                : roomStatus === "expired"
                  ? "border-rose-500/20 bg-rose-500/[0.08] text-rose-300"
                  : "border-violet-500/20 bg-violet-500/[0.08] text-violet-300"
            }`}>
              <span className={`h-1.5 w-1.5 rounded-full ${connected ? "bg-emerald-400" : roomStatus === "expired" ? "bg-rose-400" : "bg-violet-400 animate-pulse"}`}/>
              {connected ? "Matched" : roomStatus === "expired" ? "Expired" : roomStatus}
            </span>
          </div>

          <div className="mt-6 rounded-xl border border-white/[0.06] bg-black/20 p-4">
            <p className="text-xs text-gray-500 mb-2">Share this room code</p>
            <div className="flex items-center justify-between gap-3">
              <span className="break-all font-mono text-2xl tracking-[0.18em] text-white sm:text-3xl">{activeRoom.code}</span>
              <button onClick={copyRoomCode} aria-label="Copy room code" className="shrink-0 rounded-lg p-2 text-gray-400 transition hover:bg-white/10 hover:text-white">
                <Copy size={18}/>
              </button>
            </div>
          </div>

          <div className="mt-6">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-medium">Participants</h3>
              <span className="text-xs text-gray-500">{participantCount}/2</span>
            </div>
            <div className="space-y-2">
              {activeRoom.members.map((member) => (
                <div key={member.user_id} className="flex items-center gap-3 rounded-xl border border-white/[0.06] bg-white/[0.025] p-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full border border-violet-400/20 bg-violet-500/10 text-sm font-semibold text-violet-200">
                    {member.name?.[0]?.toUpperCase() || "D"}
                  </div>
                  <span className="flex-1 text-sm">{member.name || "Dreamer"}{member.user_id === currentUserId ? " (you)" : ""}</span>
                  <Check size={16} className="text-violet-300"/>
                </div>
              ))}
              {participantCount < 2 && roomStatus === "waiting" && (
                <div className="flex items-center gap-3 rounded-xl border border-dashed border-white/10 p-3 text-sm text-gray-500">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white/[0.03]"><Users size={15}/></div>
                  Waiting for your person
                </div>
              )}
            </div>
          </div>

          <p className="mt-4 text-xs text-gray-500" role="status">
            {realtimeStatus === "connected" ? "Local live updates active" : "Connecting to local updates..."}
          </p>

          <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
            <Button variant="ghost" disabled={actionLoading} onClick={leaveRoom}>Leave room</Button>
            {connected && <Button disabled={actionLoading} onClick={() => onMatch({ roomId: activeRoom.id, code: activeRoom.code })}>See your match <ArrowRight size={17}/></Button>}
          </div>
        </Card>
      ) : (
        <>
          <div className="mb-6 flex w-fit gap-2 rounded-xl border border-white/[0.06] bg-white/[0.03] p-1">
            <button onClick={() => { setMode("create"); setRoomError(""); }} className={`rounded-lg px-4 py-2 text-sm transition ${mode === "create" ? "bg-violet-500/15 text-violet-300" : "text-gray-500"}`}>Create room</button>
            <button onClick={() => { setMode("join"); setRoomError(""); }} className={`rounded-lg px-4 py-2 text-sm transition ${mode === "join" ? "bg-violet-500/15 text-violet-300" : "text-gray-500"}`}>Join room</button>
          </div>

          <Card className="max-w-xl p-6 md:p-8">
            {mode === "create" ? (
              <>
                <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-violet-500/10"><Users size={22} className="text-violet-300"/></div>
                <h2 className="text-xl font-semibold">Create your room</h2>
                <p className="mb-6 mt-2 text-sm text-gray-500">Get a unique code and invite someone to compare your dreams.</p>
                <div className="mb-6 rounded-xl border border-white/[0.05] bg-black/20 p-4">
                  <p className="text-sm text-gray-400">Your bucket list</p>
                  <p className="mt-1 font-medium text-white">{dreams.length} dreams ready to compare</p>
                  <p className="mt-1 text-xs text-gray-600">{dreams.length < 5 ? "Add at least 5 dreams before creating a room." : "You're ready to create a room."}</p>
                </div>
                <Button disabled={dreams.length < 5 || actionLoading} onClick={createRoom} className="w-full">
                  {actionLoading ? "Creating room..." : "Create room"} {!actionLoading && <ArrowRight size={17}/>}
                </Button>
              </>
            ) : (
              <>
                <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-fuchsia-500/10"><ArrowRight size={22} className="text-fuchsia-300"/></div>
                <h2 className="text-xl font-semibold">Join a room</h2>
                <p className="mb-6 mt-2 text-sm text-gray-500">Enter the 10-character code someone shared with you.</p>
                <input
                  value={joinCode}
                  onChange={(event) => {
                    setJoinCode(event.target.value.toUpperCase().replace(/[^A-F0-9]/g, "").slice(0, 10));
                    setRoomError("");
                  }}
                  onKeyDown={(event) => { if (event.key === "Enter") void joinRoom(); }}
                  maxLength={10}
                  placeholder="A1B2C3D4E5"
                  aria-label="Room code"
                  className="mb-4 w-full rounded-xl border border-white/10 bg-black/20 px-4 py-4 text-center font-mono text-xl uppercase tracking-[0.3em] outline-none transition focus:border-violet-500"
                />
                <Button disabled={joinCode.length !== 10 || actionLoading} onClick={joinRoom} className="w-full">
                  {actionLoading ? "Joining room..." : "Join room"} {!actionLoading && <ArrowRight size={17}/>}
                </Button>
              </>
            )}
          </Card>
        </>
      )}
    </div>
  );
}

function calculateDreamOverlap(myDreams, partnerDreams) {
  const uniqueByTitle = (dreamList) => {
    const uniqueDreams = new Map();
    for (const dream of dreamList) {
      const normalizedTitle = dream.title.trim().toLowerCase();
      if (normalizedTitle && !uniqueDreams.has(normalizedTitle)) {
        uniqueDreams.set(normalizedTitle, dream);
      }
    }
    return uniqueDreams;
  };

  const mine = uniqueByTitle(myDreams);
  const theirs = uniqueByTitle(partnerDreams);
  const shared = [...mine.entries()]
    .filter(([title]) => theirs.has(title))
    .map(([, dream]) => dream);
  const myUnique = [...mine.entries()]
    .filter(([title]) => !theirs.has(title))
    .map(([, dream]) => dream);
  const theirUnique = [...theirs.entries()]
    .filter(([title]) => !mine.has(title))
    .map(([, dream]) => dream);
  const unionSize = shared.length + myUnique.length + theirUnique.length;

  return {
    shared,
    myUnique,
    theirUnique,
    unionSize,
    percentage: unionSize ? Math.round((shared.length / unionSize) * 100) : 0,
  };
}

function MatchingScreen({ roomId, currentUserId, onBack }) {
  const [matchResult] = useState(() => {
    try {
      return { data: getLocalRoomMatch(currentUserId, roomId), error: "" };
    } catch (error) {
      return { data: null, error: `Couldn't load this match. ${roomErrorMessage(error)}` };
    }
  });
  const { data: matchData, error: loadError } = matchResult;

  const participants = matchData?.participants || [];
  const currentUser = participants.find((participant) => participant.user_id === currentUserId);
  const partner = participants.find((participant) => participant.user_id !== currentUserId);
  const match = currentUser && partner
    ? calculateDreamOverlap(currentUser.dreams || [], partner.dreams || [])
    : null;

  if (loadError || !currentUser || !partner || !match) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center px-5 text-white">
        <Card className="max-w-lg w-full p-7 text-center">
          <h2 className="text-xl font-semibold">Match unavailable</h2>
          <p role="alert" className="mt-3 text-sm text-rose-300">{loadError || "This room no longer has two participants."}</p>
          <Button variant="secondary" onClick={onBack} className="mt-6 w-full">Back to room</Button>
        </Card>
      </div>
    );
  }

  const { shared, myUnique, theirUnique, unionSize, percentage } = match;

  return (
    <div className="max-w-5xl mx-auto px-5 py-10 md:py-14 animate-[fadeIn_.5s_ease-out]">
      <button onClick={onBack} className="text-gray-500 hover:text-white flex items-center gap-2 text-sm mb-8"><ArrowLeft size={16}/> Back to room</button>

      <div className="relative overflow-hidden rounded-3xl border border-violet-500/20 bg-gradient-to-br from-violet-950/40 via-[#15121d] to-[#111116] p-8 md:p-12 text-center mb-8">
        <div className="absolute inset-0 flex items-center justify-center"><div className="w-64 h-64 bg-violet-500/10 blur-[90px] rounded-full"/></div>
        <div className="relative">
          <div className="inline-flex items-center gap-2 rounded-full bg-violet-500/10 border border-violet-500/20 px-3 py-1.5 text-xs text-violet-300 mb-5"><Sparkles size={13}/> Your connection</div>
          <div className="text-7xl md:text-8xl font-bold tracking-tight bg-gradient-to-b from-white to-violet-200 bg-clip-text text-transparent">{percentage}<span className="text-violet-400">%</span></div>
          <p className="text-gray-400 text-lg mt-4">of your dreams align.</p>
          <p className="text-gray-600 text-sm mt-2">{shared.length} shared {shared.length === 1 ? "dream" : "dreams"} discovered</p>
        </div>
      </div>

      {shared.length > 0 && (
        <Card className="p-6 md:p-8 mb-6">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 mb-6">
            <div>
              <h2 className="text-xl font-semibold">Your shared dreams</h2>
              <p className="text-sm text-gray-500 mt-1">These dreams appeared on both bucket lists.</p>
            </div>
            <span className="text-xs text-violet-300 bg-violet-500/10 px-3 py-1.5 rounded-full">{shared.length} shared</span>
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            {shared.map((dream) => {
              return (
                <div key={dream.id || dream.title} className="rounded-xl border border-violet-500/20 bg-violet-500/[0.06] p-4">
                  <div className="flex justify-between items-start gap-3">
                    <div className="w-9 h-9 rounded-lg bg-violet-500/10 flex items-center justify-center"><Heart size={16} className="text-violet-300"/></div>
                    <Check size={17} className="text-violet-300"/>
                  </div>
                  <p className="font-medium mt-4">{dream.title}</p>
                  <p className="text-xs mt-2 text-violet-300">A dream you share</p>
                </div>
              );
            })}
          </div>
        </Card>
      )}
      {shared.length === 0 && (
        <Card className="p-6 md:p-8 mb-6">
          <h2 className="text-xl font-semibold">No shared dreams yet</h2>
          <p className="mt-2 text-sm text-gray-500">Keep exploring each other's lists. You can always add more dreams and compare again.</p>
        </Card>
      )}

      <div className="grid md:grid-cols-2 gap-5 mb-6">
        <Card className="p-6">
          <h3 className="font-semibold mb-4">Your other dreams</h3>
          {myUnique.length ? (
            <div className="space-y-2">{myUnique.map((dream) => <div key={dream.id || dream.title} className="p-3 rounded-lg bg-white/[0.025] text-sm text-gray-400">{dream.title}</div>)}</div>
          ) : <p className="text-sm text-gray-600">All your dreams are shared!</p>}
        </Card>
        <Card className="p-6">
          <h3 className="font-semibold mb-4">Their other dreams</h3>
          {theirUnique.length ? (
            <div className="space-y-2">{theirUnique.map((dream) => <div key={dream.id || dream.title} className="p-3 rounded-lg bg-white/[0.025] text-sm text-gray-400">{dream.title}</div>)}</div>
          ) : <p className="text-sm text-gray-600">You share everything!</p>}
        </Card>
      </div>

      <Card className="p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <p className="font-medium">Your shared bucket list</p>
          <p className="text-sm text-gray-500 mt-1">{unionSize} unique dreams compared between you and {partner.name || "your person"}.</p>
        </div>
        <Button variant="secondary" onClick={onBack}>Back to room</Button>
      </Card>

      <p className="text-center text-xs text-gray-600 mt-6">Match percentage is based on shared dreams divided by all unique dreams between both lists.</p>
    </div>
  );
}

function ProfilePage({ profile, notify, onSaveProfile, onLogout, signingOut }) {
  const [name, setName] = useState(profile.name);
  const [bio, setBio] = useState(profile.bio || "");
  const [interests, setInterests] = useState(profile.interests || []);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

  const toggle = (i) => setInterests((prev) => prev.includes(i) ? prev.filter((x) => x !== i) : [...prev, i]);

  const saveProfile = async () => {
    setSaving(true);
    setSaveError("");
    try {
      await onSaveProfile({ name: name.trim() || "Dreamer", bio, interests });
      notify("Profile saved!");
    } catch (error) {
      setSaveError(`Couldn't save your profile. ${error?.message || "Please try again."}`);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-5 py-10">
      <h1 className="text-3xl font-bold mb-2">Your profile</h1>
      <p className="text-gray-500 mb-8">The person behind the dreams.</p>
      <Card className="p-6 space-y-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-500/40 to-fuchsia-500/40 flex items-center justify-center text-2xl font-bold">{name[0]?.toUpperCase() || "U"}</div>
          <div><p className="font-medium">{name}</p><p className="text-sm text-gray-500">Duality member</p></div>
        </div>
        <div>
          <label className="text-sm text-gray-400 block mb-2">Name</label>
          <input value={name} onChange={(e) => setName(e.target.value)} className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-violet-500"/>
        </div>
        <div>
          <label className="text-sm text-gray-400 block mb-2">Bio</label>
          <textarea value={bio} onChange={(e) => setBio(e.target.value)} rows={3} maxLength={140} className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-violet-500 resize-none"/>
        </div>
        <div>
          <label className="text-sm text-gray-400 block mb-3">Interests</label>
          <div className="flex flex-wrap gap-2">{categories.map((i) => <button key={i} onClick={() => toggle(i)} className={`px-3 py-2 rounded-lg border text-sm transition ${interests.includes(i) ? "border-violet-500/30 bg-violet-500/10 text-violet-300" : "border-white/10 text-gray-500"}`}>{i}</button>)}</div>
        </div>
        {saveError && <p role="alert" className="text-sm text-rose-300">{saveError}</p>}
        <Button disabled={saving} onClick={saveProfile} className="w-full">
          {saving ? "Saving..." : "Save profile"} {!saving && <Check size={16}/>}
        </Button>
      </Card>
      <button disabled={signingOut} onClick={onLogout} className="mt-6 flex items-center gap-2 text-sm text-gray-600 hover:text-gray-400 disabled:opacity-50">
        <LogOut size={15}/>{signingOut ? "Signing out..." : "Sign out"}
      </button>
    </div>
  );
}

function initialAppState() {
  try {
    const session = getLocalSession();
    if (!session?.user) {
      return {
        page: "landing",
        session: null,
        profile: { name: "", bio: "", interests: [] },
        dreams: [],
        error: "",
      };
    }

    const { profile, dreams } = getLocalAccountData(session.user.id);
    return {
      page: profile.onboardingComplete ? "dashboard" : "onboarding",
      session,
      profile: {
        name: profile.name || session.user.user_metadata.name || "Dreamer",
        bio: profile.bio || "",
        interests: Array.isArray(profile.interests) ? profile.interests : [],
      },
      dreams,
      error: "",
    };
  } catch (error) {
    return {
      page: "auth",
      session: null,
      profile: { name: "", bio: "", interests: [] },
      dreams: [],
      error: error?.message || "Couldn't load local demo data.",
    };
  }
}

export default function App() {
  const [initialState] = useState(initialAppState);
  const [page, setPage] = useState(initialState.page);
  const [session, setSession] = useState(initialState.session);
  const [authSubmitting, setAuthSubmitting] = useState(false);
  const [authError, setAuthError] = useState(initialState.error);
  const [authNotice, setAuthNotice] = useState("");
  const [signingOut, setSigningOut] = useState(false);
  const [profile, setProfile] = useState(initialState.profile);
  const [dreams, setDreams] = useState(initialState.dreams);
  const [toast, setToast] = useState("");
  const [roomInfo, setRoomInfo] = useState(null);
  const userId = session?.user?.id;

  useEffect(() => {
    const cursorMedia = window.matchMedia(
      "(hover: hover) and (pointer: fine) and (min-width: 768px) and (prefers-reduced-motion: no-preference)"
    );
    const root = document.documentElement;
    let frameId;
    let active = false;
    const updateCursor = (event) => {
      const { clientX, clientY } = event;
      cancelAnimationFrame(frameId);
      frameId = requestAnimationFrame(() => {
        root.style.setProperty("--cursor-x", `${clientX}px`);
        root.style.setProperty("--cursor-y", `${clientY}px`);
        root.classList.add("custom-cursor-visible");
      });
    };
    const updateCursorTarget = (event) => {
      const target = event.target instanceof Element ? event.target : null;
      const textTarget = target?.closest(
        'input:not([type="button"]):not([type="submit"]):not([type="checkbox"]):not([type="radio"]), textarea, [contenteditable="true"]'
      );
      const interactiveTarget = target?.closest("button, a, [role='button'], select");
      root.classList.toggle("custom-cursor-text", Boolean(textTarget));
      root.classList.toggle("custom-cursor-interactive", Boolean(interactiveTarget && !textTarget));
    };
    const hideCursor = () => {
      root.classList.remove("custom-cursor-visible", "custom-cursor-interactive", "custom-cursor-text");
    };
    const enableCursor = () => {
      if (active || !cursorMedia.matches) return;
      active = true;
      root.classList.add("custom-cursor-active");
      window.addEventListener("pointermove", updateCursor, { passive: true });
      window.addEventListener("blur", hideCursor);
      document.addEventListener("pointerover", updateCursorTarget, { passive: true });
      document.addEventListener("pointerleave", hideCursor);
    };
    const disableCursor = () => {
      if (!active) return;
      active = false;
      cancelAnimationFrame(frameId);
      window.removeEventListener("pointermove", updateCursor);
      window.removeEventListener("blur", hideCursor);
      document.removeEventListener("pointerover", updateCursorTarget);
      document.removeEventListener("pointerleave", hideCursor);
      root.classList.remove("custom-cursor-active", "custom-cursor-visible", "custom-cursor-interactive", "custom-cursor-text");
      root.style.removeProperty("--cursor-x");
      root.style.removeProperty("--cursor-y");
    };

    enableCursor();
    const handleMediaChange = () => {
      if (cursorMedia.matches) enableCursor();
      else disableCursor();
    };
    cursorMedia.addEventListener("change", handleMediaChange);

    return () => {
      cursorMedia.removeEventListener("change", enableCursor);
      cursorMedia.removeEventListener("change", handleMediaChange);
      disableCursor();
    };
  }, []);

  const notify = (message) => setToast(message);

  const handleSaveProfile = async (profileValues) => {
    if (!userId) throw new Error("Please sign in again before saving your profile.");

    const savedProfile = saveLocalProfile(userId, profileValues);
    setProfile(savedProfile);
    return savedProfile;
  };

  const handleSaveDream = async (dream) => {
    if (!userId) throw new Error("Please sign in again before saving dreams.");

    const savedDream = saveLocalDream(userId, dream);
    setDreams((current) => dream.id
      ? current.map((item) => item.id === savedDream.id ? savedDream : item)
      : [...current, savedDream]);
    return savedDream;
  };

  const handleDeleteDream = async (id) => {
    if (!userId) throw new Error("Please sign in again before deleting dreams.");

    deleteLocalDream(userId, id);
    setDreams((current) => current.filter((item) => item.id !== id));
  };

  const handleReorderDreams = (orderedDreams) => {
    if (!userId) throw new Error("Please sign in again before reordering dreams.");

    const savedDreams = reorderLocalDreams(userId, orderedDreams.map((dream) => dream.id));
    setDreams(savedDreams);
  };

  const handleAuthSubmit = async ({ mode, name, email, password }) => {
    setAuthError("");
    setAuthNotice("");
    setAuthSubmitting(true);

    try {
      const localSession = mode === "signup"
        ? await registerLocalAccount({ name, email, password })
        : await loginLocalAccount({ email, password });
      const { profile: localProfile, dreams: localDreams } = getLocalAccountData(localSession.user.id);
      setSession(localSession);
      setProfile({
        name: localProfile.name || name || localSession.user.email.split("@")[0],
        bio: localProfile.bio || "",
        interests: Array.isArray(localProfile.interests) ? localProfile.interests : [],
      });
      setDreams(localDreams);
      setPage(localProfile.onboardingComplete ? "dashboard" : "onboarding");
    } catch (error) {
      setAuthError(error?.message || "Authentication failed. Please try again.");
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleLogout = async () => {
    setSigningOut(true);
    try {
      logoutLocalAccount();
      setSession(null);
      setProfile({ name: "", bio: "", interests: [] });
      setDreams([]);
      setRoomInfo(null);
      setToast("");
      setPage("landing");
    } catch (error) {
      notify(`Could not sign out: ${error?.message || "Please try again."}`);
    } finally {
      setSigningOut(false);
    }
  };

  const handleOnboarding = async (newProfile) => {
    await handleSaveProfile(newProfile);
    setPage("dashboard");
  };

  const handleMatch = (info) => {
    setRoomInfo(info);
    setPage("matching");
  };

  if (!session) {
    if (page === "auth") {
      return (
        <AuthScreen
          onBack={() => { setAuthError(""); setAuthNotice(""); setPage("landing"); }}
          onSubmit={handleAuthSubmit}
          loading={authSubmitting}
          error={authError}
          notice={authNotice}
          onClearMessage={() => { setAuthError(""); setAuthNotice(""); }}
        />
      );
    }
    return <Landing onStart={() => { setAuthError(""); setAuthNotice(""); setPage("auth"); }}/>;
  }

  if (page === "onboarding") {
    return <Onboarding initialName={profile.name} onFinish={handleOnboarding}/>;
  }

  if (page === "matching") {
    return (
      <div className="min-h-screen bg-[#0b0b0f] text-white">
        <MatchingScreen roomId={roomInfo?.roomId} currentUserId={userId} onBack={() => setPage("rooms")}/>
        {toast && <Toast message={toast} onClose={() => setToast("")}/>}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0b0b0f] text-white">
      {page !== "dreams" && <Header profile={profile} page={page} setPage={setPage}/>}
      {page === "dashboard" && (
        <Dashboard
          profile={profile}
          dreams={dreams}
          stats={getLocalDashboardStats(userId)}
          setPage={setPage}
        />
      )}
      {page === "dreams" && (
        <DreamsPage
          dreams={dreams}
          notify={notify}
          setPage={setPage}
          onSaveDream={handleSaveDream}
          onDeleteDream={handleDeleteDream}
          onReorderDreams={handleReorderDreams}
        />
      )}
      {page === "rooms" && <RoomsPage dreams={dreams} currentUserId={userId} notify={notify} onMatch={handleMatch}/>}
      {page === "profile" && (
        <ProfilePage
          profile={profile}
          notify={notify}
          onSaveProfile={handleSaveProfile}
          onLogout={handleLogout}
          signingOut={signingOut}
        />
      )}
      {toast && <Toast message={toast} onClose={() => setToast("")}/>}
      {page !== "dreams" && (
        <footer className="max-w-6xl mx-auto px-5 py-8 text-xs text-gray-700 border-t border-white/[0.04] mt-10">
          <div className="flex flex-col sm:flex-row justify-between gap-2">
            <span>duality. <span className="text-gray-600">· Two lives. One shared bucket list.</span></span>
            <span>Local demo · data stays in this browser</span>
          </div>
        </footer>
      )}
    </div>
  );
}
