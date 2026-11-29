"use client";
/**
 * Free social media report: visitors share their handle and upload a few posts,
 * the Liro team reviews them and replies with a report.
 * Submissions go to Netlify Forms (form "social-media-report", defined
 * statically in public/__forms.html so Netlify can detect it at deploy time).
 */
import { useRef, useState } from "react";
import { BarChart3, CheckCircle2, Eye, Lightbulb, UploadCloud, X } from "lucide-react";

const MAX_FILES = 5;
const MAX_MB = 8; // Netlify Forms limit per submission

const reportItems = [
  { icon: Eye, title: "Profile audit", text: "Bio, highlights, grid and posting rhythm reviewed." },
  { icon: BarChart3, title: "Post performance", text: "What your uploaded posts do well, and where they lose people." },
  { icon: Lightbulb, title: "Action plan", text: "Five clear changes to try in the next 30 days." },
];

type Status = "idle" | "sending" | "sent" | "error";

const SocialMediaReport = () => {
  const [files, setFiles] = useState<File[]>([]);
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const addFiles = (list: FileList | null) => {
    if (!list) return;
    const picked = Array.from(list).filter((f) => f.type.startsWith("image/") || f.type.startsWith("video/"));
    const next = [...files, ...picked].slice(0, MAX_FILES);
    const totalMb = next.reduce((s, f) => s + f.size, 0) / 1024 / 1024;
    if (totalMb > MAX_MB) {
      setError(`Please keep uploads under ${MAX_MB} MB in total (now ${totalMb.toFixed(1)} MB).`);
      return;
    }
    setError("");
    setFiles(next);
  };

  const removeFile = (i: number) => setFiles((f) => f.filter((_, idx) => idx !== i));

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    data.delete("posts");
    files.forEach((f, i) => data.append(i === 0 ? "posts" : `posts-${i + 1}`, f));
    setStatus("sending");
    try {
      const res = await fetch("/__forms.html", { method: "POST", body: data });
      if (!res.ok) throw new Error(String(res.status));
      setStatus("sent");
      form.reset();
      setFiles([]);
    } catch {
      setStatus("error");
    }
  };

  return (
    <section className="sd-page smm-report" id="free-report" aria-labelledby="smm-report-title">
      <div className="sd-container smm-report-grid">
        <div className="smm-report-intro">
          <span className="sd-eyebrow">Free social media report</span>
          <h2 className="sd-h2" id="smm-report-title">Send us your posts. Get a report back.</h2>
          <p className="sd-lead">
            Share your page and upload a few recent posts. Our team reviews them and emails you a short report within 3 working days.
          </p>
          <ul className="smm-report-list">
            {reportItems.map(({ icon: Icon, title, text }) => (
              <li key={title}>
                <span className="smm-service-icon" aria-hidden="true"><Icon size={18} /></span>
                <div>
                  <strong>{title}</strong>
                  <span>{text}</span>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="smm-report-card">
          {status === "sent" ? (
            <div className="smm-report-done" role="status">
              <CheckCircle2 size={40} aria-hidden="true" />
              <h3>Thanks, we&apos;ve got your posts.</h3>
              <p>You&apos;ll hear from us within 3 working days.</p>
              <button type="button" className="sd-btn sd-btn-ghost" onClick={() => setStatus("idle")}>Send another</button>
            </div>
          ) : (
            <form
              name="social-media-report"
              method="POST"
              encType="multipart/form-data"
              data-netlify="true"
              netlify-honeypot="bot-field"
              onSubmit={handleSubmit}
              className="smm-form"
            >
              <input type="hidden" name="form-name" value="social-media-report" />
              <p hidden><label>Leave empty <input name="bot-field" /></label></p>

              <div className="smm-form-row">
                <label>
                  <span>Your name</span>
                  <input name="name" required minLength={2} autoComplete="name" />
                </label>
                <label>
                  <span>Email</span>
                  <input name="email" type="email" required autoComplete="email" />
                </label>
              </div>
              <div className="smm-form-row">
                <label>
                  <span>Page or handle</span>
                  <input name="handle" required placeholder="@yourbrand or link" />
                </label>
                <label>
                  <span>Main platform</span>
                  <select name="platform" defaultValue="Instagram">
                    <option>Instagram</option>
                    <option>Facebook</option>
                    <option>LinkedIn</option>
                    <option>YouTube</option>
                    <option>X (Twitter)</option>
                    <option>Other</option>
                  </select>
                </label>
              </div>

              <div
                className={`smm-drop ${dragging ? "is-dragging" : ""}`}
                onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
                onDragLeave={() => setDragging(false)}
                onDrop={(e) => { e.preventDefault(); setDragging(false); addFiles(e.dataTransfer.files); }}
              >
                <UploadCloud size={28} aria-hidden="true" />
                <p>
                  <button type="button" onClick={() => inputRef.current?.click()}>Upload posts</button> or drag them here
                </p>
                <small>Images or short videos · up to {MAX_FILES} files · {MAX_MB} MB total</small>
                <input
                  ref={inputRef}
                  type="file"
                  name="posts"
                  accept="image/*,video/*"
                  multiple
                  hidden
                  onChange={(e) => { addFiles(e.target.files); e.target.value = ""; }}
                />
              </div>
              {files.length > 0 && (
                <ul className="smm-files" aria-label="Selected posts">
                  {files.map((f, i) => (
                    <li key={`${f.name}-${i}`}>
                      <span>{f.name}</span>
                      <button type="button" onClick={() => removeFile(i)} aria-label={`Remove ${f.name}`}><X size={14} /></button>
                    </li>
                  ))}
                </ul>
              )}

              <label>
                <span>What would you like to improve? <em>(optional)</em></span>
                <textarea name="message" rows={3} placeholder="More reach, more enquiries, a fresher look..." />
              </label>

              {error && <p className="smm-form-error" role="alert">{error}</p>}
              {status === "error" && (
                <p className="smm-form-error" role="alert">
                  Something went wrong. Please try again, or email contact@lirostudios.com.
                </p>
              )}

              <button type="submit" className="sd-btn sd-btn-primary" disabled={status === "sending"}>
                {status === "sending" ? "Sending..." : "Get my free report"}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
};

export default SocialMediaReport;
