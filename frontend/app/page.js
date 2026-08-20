 "use client";
import { useState } from "react";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export default function Home() {
  const [file, setFile] = useState(null);
  const [original, setOriginal] = useState("");
  const [result, setResult] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function enhance() {
    if (!file) return;
    setBusy(true); setError(""); setResult("");
    const form = new FormData();
    form.append("file", file);
    try {
      const res = await fetch(`${API}/api/enhance`, { method: "POST", body: form });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Enhancement failed");
      setResult(`${API}${data.url}`);
    } catch (e) { setError(e.message); }
    finally { setBusy(false); }
  }

  return (
    <main className="page">
      <section className="hero">
        <div className="badge">AI PHOTO ENHANCER</div>
        <h1>Make your photos<br/><span>look better.</span></h1>
        <p>Upload a photo, enhance it, compare the result, and download.</p>

        <label className="drop">
          <input type="file" accept="image/jpeg,image/png,image/webp"
            onChange={e => {
              const f = e.target.files?.[0];
              if (!f) return;
              setFile(f); setOriginal(URL.createObjectURL(f)); setResult(""); setError("");
            }} />
          {original ? <img src={original} alt="Original"/> : <div><b>Choose a photo</b><small>JPG, PNG or WebP</small></div>}
        </label>

        <button className="enhance" disabled={!file || busy} onClick={enhance}>
          {busy ? "Enhancing..." : "Enhance Photo"}
        </button>

        {error && <div className="error">{error}</div>}

        {result && <section className="result">
          <div className="grid">
            <div><small>ORIGINAL</small><img src={original} alt="Original"/></div>
            <div><small>ENHANCED</small><img src={result} alt="Enhanced"/></div>
          </div>
          <a className="download" href={result} download="enhanced.jpg">Download Enhanced Photo</a>
        </section>}
      </section>
      <style jsx global>{`
        *{box-sizing:border-box} body{margin:0;background:#0b0b0d;color:#fff;font-family:Inter,Arial,sans-serif}
        .page{min-height:100vh;padding:60px 20px;background:radial-gradient(circle at 50% 0,#222 0,#0b0b0d 45%)}
        .hero{max-width:900px;margin:auto;text-align:center}.badge{font-size:12px;letter-spacing:3px;opacity:.65}
        h1{font-size:clamp(42px,7vw,82px);line-height:.95;margin:18px 0}h1 span{opacity:.5}
        p{color:#aaa;margin-bottom:35px}.drop{display:flex;align-items:center;justify-content:center;min-height:280px;border:1px dashed #555;border-radius:24px;background:#121216;overflow:hidden;cursor:pointer}
        .drop input{display:none}.drop img{width:100%;max-height:520px;object-fit:contain}.drop b,.drop small{display:block}.drop small{color:#777;margin-top:8px}
        button,.download{display:inline-block;margin-top:22px;padding:15px 28px;border:0;border-radius:999px;background:#fff;color:#111;font-weight:700;text-decoration:none;cursor:pointer}
        button:disabled{opacity:.4;cursor:not-allowed}.error{margin-top:15px;color:#ff7d7d}.result{margin-top:45px}.grid{display:grid;grid-template-columns:1fr 1fr;gap:18px}.grid>div{background:#121216;border-radius:18px;padding:12px}.grid img{width:100%;max-height:500px;object-fit:contain;border-radius:12px;margin-top:8px}.grid small{color:#888;font-size:10px;letter-spacing:2px}
        @media(max-width:700px){.grid{grid-template-columns:1fr}.page{padding-top:30px}}
      `}</style>
    </main>
  );
}
