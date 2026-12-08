import { X } from "lucide-react";

const FONT = "'Ubuntu', 'Segoe UI', sans-serif";

function DiscordIcon({ size = 20 }: { size?: number }) {
return (
<svg width={size} height={size} viewBox="0 0 24 24" fill="#fff">
<path d="M20.317 4.37a19.79 19.79 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.056 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 0 0-.041-.106 13.1 13.1 0 0 1-1.872-.892.077.077 0 0 1-.008-.128c.126-.094.252-.192.372-.291a.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.009c.12.099.246.198.373.292a.077.077 0 0 1-.006.128 12.3 12.3 0 0 1-1.873.891.076.076 0 0 0-.04.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.84 19.84 0 0 0 6.002-3.03.077.077 0 0 0 .032-.055c.5-5.177-.838-9.673-3.548-13.66a.061.061 0 0 0-.031-.028ZM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.418 2.157-2.418 1.211 0 2.176 1.095 2.157 2.418 0 1.334-.955 2.419-2.157 2.419Zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.418 2.157-2.418 1.211 0 2.176 1.095 2.157 2.418 0 1.334-.946 2.419-2.157 2.419Z" />
</svg>
);
}

function GoogleIcon({ size = 20 }: { size?: number }) {
return (
<svg width={size} height={size} viewBox="0 0 48 48">
<path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
<path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.9-2.26 5.36-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
<path fill="#FBBC05" d="M10.53 28.59A14.5 14.5 0 0 1 9.5 24c0-1.59.27-3.13.76-4.59l-7.98-6.19A24 24 0 0 0 0 24c0 3.86.92 7.51 2.56 10.78l7.97-6.19z"/>
<path fill="#34A853" d="M24 48c6.48 0 11.92-2.14 15.89-5.82l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.97 6.19C6.51 42.62 14.62 48 24 48z"/>
</svg>
);
}

function AuthButton({ icon, label, bg, color = "#fff" }: { icon: React.ReactNode; label: string; bg: string; color?: string }) {
return (
<button
onClick={() => console.log(`${label}(未実装)`)}
style={{
display: "flex", alignItems: "center", justifyContent: "center", gap: 10,
width: "100%", padding: "10px 0",
background: bg, border: "2px solid #0D2205", borderRadius: 8,
color, fontFamily: FONT, fontWeight: 700, fontSize: 14,
cursor: "pointer",
}}
>
{icon}
{label}
</button>
);
}

export default function AccountPanel({ onClose }: { onClose: () => void }) {
return (
<div
style={{
width: 320,
background: "#8167AB", borderRadius: 10,
border: "2px solid #0D2205",
fontFamily: FONT,
overflow: "hidden",
}}
>
<div
style={{
display: "flex", alignItems: "center", justifyContent: "space-between",
padding: "10px 14px", background: "rgba(0,0,0,0.15)",
}}
>
<span style={{ color: "#fff", fontWeight: 900, fontSize: 20, textShadow: "1px 1px 0 #000" }}>Account</span>
<button
onClick={onClose}
style={{
width: 28, height: 28, borderRadius: 6,
background: "#c0392b", border: "2px solid #0D2205",
display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer",
}}
>
<X size={16} color="#fff" strokeWidth={3} />
</button>
</div>

  <div style={{ padding: "14px 16px", display: "flex", flexDirection: "column", gap: 10 }}>
  <AuthButton icon={<DiscordIcon />} label="Sign in with Discord" bg="#5865F2" />
  <AuthButton icon={<GoogleIcon />} label="Sign in with Google" bg="#ffffff" color="#333" />
  <button
  onClick={() => console.log("Logout(未実装)")}
  style={{
  width: "30%", padding: "10px 0", marginTop: 4,
  background: "#d9776a", border: "2px solid #0D2205", borderRadius: 8,
  color: "#fff", fontFamily: FONT, fontWeight: 700, fontSize: 14, 
  cursor: "pointer",
  }}
  >
  Logout
  </button>
  </div>
</div>
);
}