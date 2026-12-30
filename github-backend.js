/* =========================================================
   AN Creative — github-backend.js (GitHub online backend)
   -----------------------------------------
   Content Studio ko GitHub repo se jodta hai (bina kisi extra server ke):
   • content.json padhna / save karna (Contents API)
   • photo / video / PDF ko repo me upload karna (Git blobs)
   • ek hi Save me saari files + content.json ka ek commit banana

   Ye file browser me window.ANGitHub bankar load hoti hai
   aur Node.js me module.exports ke roop me bhi chal sakti hai (testing ke liye).
   ========================================================= */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.ANGitHub = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  const API = "https://api.github.com";
  const API_VERSION = "2022-11-28";
  const MAX_FILE_BYTES = 50 * 1024 * 1024; // 50 MB per file (GitHub ki limit 100 MB hai, par safe rehne ke liye 50 MB)

  class GhError extends Error {
    constructor(message, status, detail) {
      super(message);
      this.name = "GhError";
      this.status = status || 0;
      this.detail = detail || "";
    }
  }

  function friendly(status, raw, data) {
    const r = String(raw || "");
    if (status === 401) return "GitHub token गलत है या expire हो गया — 💾 Backup & Help tab में token दोबारा जोड़ें।";
    if (status === 403) {
      if (/rate limit/i.test(r) || (data && data.documentation_url && /rate-limit/i.test(data.documentation_url))) {
        return "GitHub की limit पूरी हो गई है — थोड़ी देर बाद try करें।";
      }
      return "इस token के पास ज़रूरी permission नहीं है (Contents: Read and write चाहिए) या GitHub ने request रोक दी है।";
    }
    if (status === 404) return "GitHub पर repo / branch / file नहीं मिली — owner, repo और branch जाँचें (private repo के लिए token ज़रूरी है)।";
    if (status === 409) return "GitHub पर conflict हो गया — page refresh करके फिर Save करें।";
    if (status === 413) return "File बहुत बड़ी है — GitHub ने accept नहीं की। छोटी file चुनें।";
    if (status === 422) {
      if (/fast forward|sha/i.test(r)) return "Website पर कहीं और से बदलाव हो गया — फिर से Save करें।";
      return "GitHub ने request accept नहीं की (validation failed): " + (r || "कारण अज्ञात");
    }
    if (status >= 500) return "GitHub पर अभी कुछ गड़बड़ है — 1–2 minute बाद फिर try करें।";
    return "GitHub error (" + status + "): " + (r || "कारण अज्ञात");
  }

  function encPath(path) {
    return String(path).split("/").map(encodeURIComponent).join("/");
  }

  function refPath(branch) {
    return String(branch || "main").split("/").map(encodeURIComponent).join("/");
  }

  function repoPath(cfg) {
    return "/repos/" + encodeURIComponent(cfg.owner) + "/" + encodeURIComponent(cfg.repo);
  }

  async function request(cfg, method, path, body) {
    const f = cfg.fetch || (typeof fetch !== "undefined" ? fetch.bind(typeof window !== "undefined" ? window : globalThis) : null);
    if (!f) throw new GhError("fetch उपलब्ध नहीं है।", 0);
    if (!cfg.owner || !cfg.repo) throw new GhError("GitHub owner और repo भरें।", 0);

    const headers = {
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": API_VERSION,
      "User-Agent": "AN-Creative-Content-Studio",
    };
    if (cfg.token) headers.Authorization = "Bearer " + cfg.token;

    const init = { method: method, headers: headers, cache: "no-store" };
    if (body !== undefined) {
      headers["Content-Type"] = "application/json";
      init.body = JSON.stringify(body);
    }

    let res;
    try {
      res = await f(API + path, init);
    } catch (e) {
      if (e && e.name === "GhError") throw e;
      throw new GhError("GitHub से connection नहीं हो पाया — internet check करके फिर try करें।", 0, String((e && e.message) || e));
    }

    const text = await res.text();
    let data = null;
    try { data = text ? JSON.parse(text) : null; } catch (e) { data = null; }

    if (!res.ok) {
      const raw = data && data.message ? data.message : (text || "").slice(0, 300);
      throw new GhError(friendly(res.status, raw, data || {}), res.status, raw);
    }
    return data;
  }

  /* ---------- base64 helpers (Unicode safe) ---------- */
  function bytesToBase64(bytes) {
    let bin = "";
    const chunk = 0x8000;
    for (let i = 0; i < bytes.length; i += chunk) {
      bin += String.fromCharCode.apply(null, bytes.subarray(i, Math.min(i + chunk, bytes.length)));
    }
    return btoa(bin);
  }

  function base64ToBytes(b64) {
    const bin = atob(String(b64 || "").replace(/\s+/g, ""));
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return bytes;
  }

  function utf8ToBase64(str) {
    return bytesToBase64(new TextEncoder().encode(String(str)));
  }

  function base64ToUtf8(b64) {
    return new TextDecoder("utf-8").decode(base64ToBytes(b64));
  }

  function contentToBase64(contentObj) {
    return utf8ToBase64(JSON.stringify(contentObj, null, 2) + "\n");
  }

  function base64ToContent(b64) {
    const txt = base64ToUtf8(b64);
    if (!txt || !txt.trim()) return {};
    return JSON.parse(txt);
  }

  /* ---------- connection check ---------- */
  async function verifyAccess(cfg) {
    const c = { owner: cfg.owner, repo: cfg.repo, branch: cfg.branch || "main", token: cfg.token, fetch: cfg.fetch };
    const user = await request(c, "GET", "/user");

    let repo;
    try {
      repo = await request(c, "GET", repoPath(c));
    } catch (e) {
      if (e.status === 404) {
        throw new GhError("Repo '" + cfg.owner + "/" + cfg.repo + "' नहीं मिली या token को उस तक access नहीं है। Fine-grained token में repository access में इसे चुनें।", 404);
      }
      throw e;
    }

    const canPush = !!(repo.permissions && repo.permissions.push);
    if (!canPush) {
      throw new GhError("Token को इस repo में लिखने की permission नहीं मिली — token की Contents permission 'Read and write' रखें।", 403);
    }

    const branch = c.branch || repo.default_branch || "main";
    try {
      await request(c, "GET", repoPath(c) + "/branches/" + refPath(branch));
    } catch (e) {
      if (e.status === 404) {
        throw new GhError("Branch '" + branch + "' repo में नहीं मिली — branch का नाम जाँचें (आम तौर पर main)।", 404);
      }
      throw e;
    }

    return {
      login: user.login,
      name: user.name || "",
      repo: repo.full_name,
      canPush: canPush,
      defaultBranch: repo.default_branch,
      branch: branch,
      htmlUrl: repo.html_url,
    };
  }

  /* ---------- content.json ---------- */
  async function getContent(cfg, path, branch) {
    const ref = branch || cfg.branch || "main";
    const p = path || "content.json";
    let data;
    try {
      data = await request(cfg, "GET", repoPath(cfg) + "/contents/" + encPath(p) + "?ref=" + encodeURIComponent(ref));
    } catch (e) {
      if (e.status === 404) return { exists: false, data: {}, sha: null };
      throw e;
    }
    if (Array.isArray(data)) throw new GhError("content.json की जगह folder मिला — path जाँचें।", 422);

    let parsed = {};
    if (data.content) {
      try { parsed = base64ToContent(data.content); } catch (e) { parsed = {}; }
    }
    return { exists: true, data: parsed, sha: data.sha || null, size: data.size };
  }

  async function putContent(cfg, contentObj, message, sha, branch) {
    const ref = branch || cfg.branch || "main";
    let curSha = sha;
    let refreshed = false;

    for (let attempt = 0; attempt < 3; attempt++) {
      const body = {
        message: message || "Studio: update content.json",
        content: contentToBase64(contentObj),
        branch: ref,
      };
      if (curSha) body.sha = curSha;

      try {
        const r = await request(cfg, "PUT", repoPath(cfg) + "/contents/content.json", body);
        return {
          commitSha: r && r.commit ? r.commit.sha : null,
          contentSha: r && r.content ? r.content.sha : null,
        };
      } catch (e) {
        const isConflict = e.status === 409 || (e.status === 422 && /sha|fast forward|does not match/i.test(e.detail || ""));
        if (isConflict && !refreshed) {
          refreshed = true;
          const info = await getContent(cfg, "content.json", ref);
          curSha = info.exists ? info.sha : null;
          continue;
        }
        throw e;
      }
    }
    throw new GhError("content.json save नहीं हो पाया — फिर try करें।", 409);
  }

  async function saveContent(cfg, contentObj, message) {
    const info = await getContent(cfg, "content.json");
    return putContent(cfg, contentObj, message, info.exists ? info.sha : null);
  }

  /* ---------- files + content ek hi commit me ---------- */
  async function createBlob(cfg, base64Content) {
    const r = await request(cfg, "POST", repoPath(cfg) + "/git/blobs", { content: base64Content, encoding: "base64" });
    return { sha: r.sha, size: r.size };
  }

  function makeUploadName(originalName) {
    const name = String(originalName || "file");
    const dot = name.lastIndexOf(".");
    let base = dot > 0 ? name.slice(0, dot) : name;
    let ext = dot > 0 ? name.slice(dot + 1) : "";

    try { base = base.normalize("NFKD"); } catch (e) { /* ignore */ }
    base = base.replace(/[^\w.-]+/g, "-").replace(/[-_.]{2,}/g, "-").replace(/^-+|-+$/g, "").toLowerCase().slice(0, 40) || "file";
    ext = ext.replace(/[^a-zA-Z0-9]/g, "").toLowerCase().slice(0, 8);

    const d = new Date();
    const pad = (n) => String(n).padStart(2, "0");
    const stamp = d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()) + "-" + pad(d.getHours()) + pad(d.getMinutes()) + pad(d.getSeconds());
    const rand = Math.random().toString(36).slice(2, 6);
    return stamp + "-" + rand + "-" + base + (ext ? "." + ext : "");
  }

  // files: [{ path, sha }] — pehle se bane hue blobs. content.json ka blob bhi yahin banta hai.
  async function commitFiles(cfg, contentObj, files, message) {
    const ref = cfg.branch || "main";
    const blobs = Array.isArray(files) ? files.slice() : [];

    if (!blobs.some((f) => f.path === "content.json")) {
      const c = await createBlob(cfg, contentToBase64(contentObj));
      blobs.push({ path: "content.json", sha: c.sha });
    }

    const tree = blobs.map((f) => ({ path: f.path, mode: "100644", type: "blob", sha: f.sha }));

    for (let attempt = 0; attempt < 2; attempt++) {
      const refData = await request(cfg, "GET", repoPath(cfg) + "/git/ref/heads/" + refPath(ref));
      const headSha = refData.object.sha;
      const commitData = await request(cfg, "GET", repoPath(cfg) + "/git/commits/" + headSha);
      const newTree = await request(cfg, "POST", repoPath(cfg) + "/git/trees", {
        base_tree: commitData.tree.sha,
        tree: tree,
      });
      const newCommit = await request(cfg, "POST", repoPath(cfg) + "/git/commits", {
        message: message || "Studio: website update",
        tree: newTree.sha,
        parents: [headSha],
      });

      try {
        await request(cfg, "PATCH", repoPath(cfg) + "/git/refs/heads/" + refPath(ref), {
          sha: newCommit.sha,
          force: false,
        });
        return { commitSha: newCommit.sha, files: blobs.map((f) => f.path) };
      } catch (e) {
        // Beech me kisi aur ne commit kar diya (non fast-forward) → latest head lekar ek baar phir try karein
        if (attempt === 0 && e.status === 422) continue;
        throw e;
      }
    }
    throw new GhError("GitHub पर commit नहीं हो पाया — फिर try करें।", 422);
  }

  return {
    API: API,
    MAX_FILE_BYTES: MAX_FILE_BYTES,
    GhError: GhError,
    verifyAccess: verifyAccess,
    getContent: getContent,
    putContent: putContent,
    saveContent: saveContent,
    createBlob: createBlob,
    commitFiles: commitFiles,
    makeUploadName: makeUploadName,
    utf8ToBase64: utf8ToBase64,
    base64ToUtf8: base64ToUtf8,
    contentToBase64: contentToBase64,
    base64ToContent: base64ToContent,
  };
});
