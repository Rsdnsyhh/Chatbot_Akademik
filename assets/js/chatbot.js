/* MESIN CHATBOT (prototipe): memahami bahasa sehari-hari + pencarian dokumen resmi (RAG sederhana, tanpa LLM).
   Alur: obrolan ringan -> data pribadi -> pencarian dokumen (sinonim, typo, konteks) -> saran topik.
   Jawaban akademik HANYA dari dokumen aktif; bila tidak yakin, bot bertanya balik atau mengaku tidak tahu. */
const Bot = {
  /* ---------- Kamus ---------- */
  stop: new Set(
    (
      "yang dan di ke dari untuk apa apakah bagaimana cara saya aku dong dengan atau ini itu ada akan bisa mau tolong kak min admin bot " +
      "sih deh nih kok ya yah aja saja lagi dulu mohon kapan dimana siapa berapa kenapa mengapa tidak tentang soal mengenai seputar info informasi tanya bertanya " +
      "jelaskan kasih tahu tau ingin pengen minta butuh perlu kamu mas mba mbak pak bu bang sama juga masih sudah belum harus boleh cuma hanya " +
      "terus lalu tapi kalau jadi karena supaya agar pada oleh dalam sebuah suatu para banyak sangat banget sekali please pls plis buat membuat urus mengurus melakukan lakukan dapat mendapatkan memperoleh"
    ).split(" "),
  ),
  slang: {
    gak: "tidak",
    ga: "tidak",
    nggak: "tidak",
    ngga: "tidak",
    gk: "tidak",
    tdk: "tidak",
    tak: "tidak",
    enggak: "tidak",
    gimana: "bagaimana",
    gmn: "bagaimana",
    gmna: "bagaimana",
    bgmn: "bagaimana",
    kpn: "kapan",
    dmn: "dimana",
    dmna: "dimana",
    knp: "kenapa",
    yg: "yang",
    dgn: "dengan",
    dg: "dengan",
    utk: "untuk",
    sy: "saya",
    aq: "aku",
    ak: "aku",
    udh: "sudah",
    udah: "sudah",
    sdh: "sudah",
    blm: "belum",
    bs: "bisa",
    bsa: "bisa",
    klo: "kalau",
    kalo: "kalau",
    klw: "kalau",
    tp: "tapi",
    jd: "jadi",
    jgn: "jangan",
    trs: "terus",
    trus: "terus",
    lg: "lagi",
    org: "orang",
    mhs: "mahasiswa",
    mahasiswi: "mahasiswa",
    dsn: "dosen",
    brp: "berapa",
    bayr: "bayar",
    pake: "pakai",
    bikin: "buat",
    km: "kamu",
    lu: "kamu",
    kau: "kamu",
    anda: "kamu",
    krn: "karena",
    dr: "dari",
    sm: "sama",
    smpe: "sampai",
    sampe: "sampai",
    matkul: "mata kuliah",
    mksh: "makasih",
    thx: "makasih",
    thanks: "makasih",
    tengkyu: "makasih",
    trims: "terima kasih",
    terimakasih: "terima kasih",
    makasi: "makasih",
  },
  syn: [
    // frasa sehari-hari -> istilah di dokumen (dipakai untuk pertanyaan DAN dokumen)
    [/\b(skripsi|final project|ta)\b/g, "tugas akhir"],
    [
      /\b(spp|biaya kuliah|uang kuliah|bayar kuliah|uang semester|biaya semester)\b/g,
      "ukt pembayaran",
    ],
    [/\bkartu rencana studi\b/g, "krs"],
    [
      /\b(isi krs|ambil mata kuliah|pilih mata kuliah|daftar mata kuliah|ambil krs)\b/g,
      "krs pengisian",
    ],
    [
      /\b(doswal|dosen pa|dosen penasehat|dosen penasihat|dosen pembimbing akademik)\b/g,
      "dosen wali",
    ],
    [
      /\b(cuti kuliah|istirahat kuliah|berhenti sementara|nonaktif sementara)\b/g,
      "cuti akademik",
    ],
    [
      /\b(surat aktif|surat mahasiswa aktif|surat keterangan mahasiswa aktif|bukti aktif kuliah|sk aktif|ket aktif|surat kuliah)\b/g,
      "surat keterangan aktif kuliah",
    ],
    [
      /\b(jam buka|jam kerja|jam operasional|jadwal layanan|kapan buka|buka jam|tutup jam)\b/g,
      "jam layanan",
    ],
    [
      /\b(kantor akademik|loket akademik|baak|tata usaha)\b/g,
      "bagian akademik",
    ],
    [/\b(dosbing|pembimbing skripsi)\b/g, "dosen pembimbing"],
    [/\b(siakad|portal akademik|simak)\b/g, "sistem informasi akademik"],
  ],
  GREET: new Set(
    "halo hallo hai hi hei hey hello helo assalamualaikum assalamu alaikum wr wb salam permisi pagi siang sore malam selamat p tes test ping waalaikumsalam kak min admin bot".split(
      " ",
    ),
  ),
  ACAD: /\b(kuliah|mahasiswa|dosen|krs|ukt|semester|sks|ipk|ips|nilai|wisuda|yudisium|ijazah|transkrip|praktikum|magang|kkn|kerja praktek|mbkm|beasiswa|kampus|fakultas|prodi|jurusan|ujian|uas|uts|sidang|seminar|proposal|tugas akhir|kelas|jadwal|laboratorium|perpustakaan|registrasi|daftar ulang|cuti|pindah|mutasi|kalender|libur|ktm|legalisir|akademik|surat|bimbingan|pembimbing|remedial|mengulang|kurikulum|mata kuliah)\b/,
  OFF: /\b(cuaca|resep|masak|film|drakor|drama|lagu|musik|konser|bola|skor|liga|saham|kripto|crypto|bitcoin|forex|togel|judi|slot|pacar|jodoh|gebetan|zodiak|ramalan|horoskop|artis|selebriti|gosip|presiden|pilpres|politik|tiktok|instagram|youtube|netflix|tiket|hotel|wisata|liburan|kuliner|restoran|olahraga|gym|diet|skincare|game|gaming|ibukota|terjemah|translate|puisi|pantun|cerita|lelucon|joke|lucu)\b/,

  /* ---------- Teks dasar ---------- */
  norm(s) {
    s = String(s || "")
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9\s]/g, " ")
      .replace(/(.)\1{2,}/g, "$1")
      .replace(/\s+/g, " ")
      .trim();
    s = s
      .split(" ")
      .map((w) => Bot.slang[w] || w)
      .join(" ");
    for (const [re, to] of Bot.syn) s = s.replace(re, to);
    return s;
  },
  words(s) {
    return Bot.norm(s)
      .split(" ")
      .filter((w) => w.length > 2 && !Bot.stop.has(w));
  },
  stem(w) {
    if (w.length <= 4) return w;
    let r = w.replace(/(lah|kah|pun)$/, ""),
      m;
    if ((m = /^(meny|peny)(?=[aiueo])/.exec(r))) r = "s" + r.slice(m[1].length);
    else
      r = r.replace(
        /^(meng|men|mem|me|peng|pen|pem|per|pe|ber|ter|di|ke|se)(?=.{3})/,
        "",
      );
    if (r.length > 4) r = r.replace(/(kan|an|i|nya)$/, "");
    return r;
  },
  lev(a, b, max) {
    if (Math.abs(a.length - b.length) > max) return max + 1;
    let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
    for (let i = 1; i <= a.length; i++) {
      const cur = [i];
      let mn = i;
      for (let j = 1; j <= b.length; j++) {
        const v = Math.min(
          prev[j] + 1,
          cur[j - 1] + 1,
          prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1),
        );
        cur[j] = v;
        if (v < mn) mn = v;
      }
      if (mn > max) return max + 1;
      prev = cur;
    }
    return prev[b.length];
  },
  pick: (a) => a[Math.floor(Math.random() * a.length)],
  paras: (d) =>
    d.content
      .split(/\n\s*\n/)
      .map((x) => x.trim())
      .filter(Boolean),

  /* ---------- Indeks dokumen ---------- */
  index() {
    const docs = Store.arr("docs").filter(
      (d) =>
        d.active &&
        d.title &&
        typeof d.content === "string" &&
        d.content.trim(),
    );
    const units = [],
      df = new Map(),
      forms = (ws) => {
        const s = new Set();
        ws.forEach((w) => {
          s.add(w);
          s.add(Bot.stem(w));
        });
        return s;
      };
    for (const d of docs) {
      const tt = forms(Bot.words(d.title + " " + (d.cat || ""))),
        ps = Bot.paras(d);
      ps.forEach((p, i) => {
        const f = forms(Bot.words(p));
        units.push({ d, p, i, ps: f, tt });
        f.forEach((k) => df.set(k, (df.get(k) || 0) + 1));
      });
      tt.forEach((k) => {
        if (!df.has(k)) df.set(k, 1);
      });
    }
    return {
      docs,
      units,
      df,
      N: units.length,
      vocab: [...df.keys()].filter((v) => v.length >= 4),
    };
  },
  terms(q, ix) {
    const out = [],
      seen = new Set();
    for (const w of Bot.words(q)) {
      let keys = [...new Set([w, Bot.stem(w)])],
        dfw = Math.max(...keys.map((k) => ix.df.get(k) || 0));
      if (!dfw && w.length >= 5) {
        // toleransi salah ketik
        const max = w.length >= 9 ? 2 : 1;
        let best = null,
          bd = 99;
        for (const v of ix.vocab) {
          const d = Bot.lev(w, v, max);
          if (d < bd) {
            bd = d;
            best = v;
          }
        }
        if (best && bd <= max) {
          keys = [best];
          dfw = ix.df.get(best);
        }
      }
      const id = keys.join("|");
      if (seen.has(id)) continue;
      seen.add(id);
      out.push({ keys, idf: Math.log(1 + ix.N / Math.max(1, dfw)) });
    }
    return out;
  },
  score(u, T) {
    let s = 0,
      m = 0;
    for (const t of T) {
      const a = t.keys.some((k) => u.ps.has(k)),
        b = t.keys.some((k) => u.tt.has(k));
      if (a || b) m += t.idf;
      s += t.idf * ((a ? 1 : 0) + (b ? 1.5 : 0));
    }
    return { s, m };
  },
  search(ix, T, docId) {
    const total = T.reduce((a, t) => a + t.idf, 0) || 1;
    let best = null;
    for (const u of ix.units) {
      if (docId && u.d.id !== docId) continue;
      const r = Bot.score(u, T);
      if (!best || r.s > best.s) best = { u, s: r.s, m: r.m, cov: r.m / total };
    }
    return best;
  },
  related(ix, T, skipDoc, n = 2) {
    const per = new Map();
    for (const u of ix.units) {
      if (u.d === skipDoc) continue;
      const r = Bot.score(u, T);
      if (r.m > 0 && r.s > (per.get(u.d) || 0)) per.set(u.d, r.s);
    }
    return [...per.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, n)
      .map(([d]) => d.title);
  },
  ctx: null, // topik terakhir yang dijawab (untuk pertanyaan lanjutan)

  /* ---------- Jawaban ---------- */
  say(status, text, extra) {
    return Object.assign({ status, text, src: [] }, extra || {});
  },
  cite: (d) => [{ title: String(d.title), date: String(d.date || "-") }],
  topics: (ix, n = 6) => ix.docs.slice(0, n).map((d) => d.title),

  async api(q, user) {
    const ac = new AbortController(),
      to = setTimeout(() => ac.abort(), CONFIG.TIMEOUT_MS || 8000);
    try {
      const r = await fetch(CONFIG.API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: q, nim: user && user.id }),
        signal: ac.signal,
      });
      if (!r.ok) throw new Error("HTTP " + r.status);
      const j = await r.json();
      if (!j || typeof j.answer !== "string" || !j.answer.trim())
        throw new Error("Format respons API tidak valid");
      const src = Array.isArray(j.sources)
        ? j.sources
            .filter((s) => s && s.title)
            .map((s) => ({
              title: String(s.title),
              date: String(s.date || "-"),
            }))
        : [];
      return { status: "ok", text: j.answer.trim().slice(0, 4000), src };
    } catch (e) {
      console.warn("API gagal, memakai mesin lokal:", e.message);
      return null;
    } finally {
      clearTimeout(to);
    }
  },

  /* Obrolan ringan. Mengembalikan jawaban (status "chat", tidak dicatat di log), atau null bila pesan adalah pertanyaan akademik. */
  chat(n, user, ix) {
    const first = String((user && user.name) || "").split(" ")[0],
      nm = first ? ", " + first : "",
      W = Bot.words(n);
    const hit = (re) => n.search(re) >= 0,
      left = (re) => Bot.words(n.replace(re, " ")).length,
      has = (re, max = 1) => hit(re) && left(re) <= max;
    const T = () => Bot.topics(ix),
      say = (t, sug) => Bot.say("chat", t, sug && sug.length ? { sug } : {});

    if (
      hit(
        /\b(bunuh diri|mengakhiri hidup|akhiri hidup|ingin mati|pengen mati|tidak ingin hidup|menyakiti diri)\b/,
      )
    )
      return say(
        "Saya turut prihatin Anda sedang merasa seberat itu. Anda tidak sendirian. Mohon segera bicara dengan orang terdekat atau tenaga profesional. Di Indonesia, layanan kesehatan jiwa Kemenkes dapat dihubungi di 119 ekstensi 8. Jika Anda dalam bahaya sekarang, hubungi layanan darurat setempat.",
      );
    if (
      has(
        /\b(stres|stress|capek|lelah|sedih|galau|putus asa|depresi|cemas|burnout|menyerah|nyerah|overthinking|tertekan)\b/g,
        3,
      )
    )
      return say(
        "Terdengar berat, dan wajar kalau kuliah kadang melelahkan. Saya hanya chatbot layanan akademik, jadi tidak bisa menggantikan teman bicara. Cobalah berbagi dengan dosen wali, teman dekat, atau layanan konseling kampus bila tersedia. Kalau urusan akademiknya yang membuat bingung, saya siap bantu.",
        T(),
      );
    if (
      hit(
        /\b(bodoh|goblok|tolol|bego|payah|sampah|anjing|bangsat|brengsek|kampret|asu)\b/,
      )
    )
      return say(
        "Maaf kalau jawaban saya belum membantu. Coba tulis pertanyaannya dengan kata lain, atau hubungi bagian akademik untuk bantuan langsung.",
        T(),
      );
    if (has(/\b(makasih|terima kasih|syukron|suwun)\b/g))
      return say(
        Bot.pick([
          "Sama-sama! Kalau ada pertanyaan lain, silakan tanya lagi.",
          "Dengan senang hati. Ada lagi yang ingin ditanyakan?",
          "Sama-sama, semoga membantu!",
        ]),
      );
    if (
      has(
        /\b(dadah|daah|bye|bai|sampai jumpa|sampai ketemu|selamat tinggal|pamit|cukup dulu|sudah cukup)\b/g,
      )
    )
      return say(
        Bot.pick([
          "Sampai jumpa! Semoga urusan akademiknya lancar.",
          "Baik, sampai jumpa lagi!",
        ]),
      );
    if (
      has(
        /\b(apa kabar|kabar kamu|bagaimana kabar|lagi apa|sedang apa|lagi ngapain)\b/g,
      )
    )
      return say(
        "Baik, terima kasih sudah bertanya! Saya siap membantu urusan akademik Anda. Ada yang ingin ditanyakan?",
        T().slice(0, 4),
      );
    if (
      W.length <= 4 &&
      hit(
        /\b(bisa apa|dapat apa|bisa bantu apa|bisa membantu apa|bisa tanya apa|bisa bertanya apa|fitur|bantuan|help|menu|daftar topik|topik apa|kemampuan)\b/,
      )
    ) {
      const t = T();
      return say(
        t.length
          ? "Saya bisa menjawab seputar " +
              t.join(", ") +
              '. Tanyakan dengan bahasa sehari-hari saja, misalnya "gimana cara bayar ukt?". Saya juga ingat topik terakhir, jadi Anda bisa lanjut bertanya.'
          : "Saat ini belum ada dokumen akademik aktif sebagai sumber jawaban. Silakan hubungi bagian akademik.",
        t,
      );
    }
    if (
      W.length <= 4 &&
      hit(
        /\bsiapa (kamu|namamu|nama kamu)\b|\bnama (kamu|mu)\b|\bkamu (itu )?(siapa|apa|bot|robot|ai|manusia|orang|asli)\b|\bsiapa (yang )?(buat|membuat|bikin|menciptakan|pembuat|pencipta)\b|\b(dibuat|dibikin) (oleh )?siapa\b/,
      )
    )
      return say(
        "Saya Bot Akademik, chatbot layanan akademik Program Studi Informatika, Fakultas Teknik, Universitas Mulawarman. Saya bukan manusia: saya mencarikan jawaban dari dokumen akademik resmi yang dikelola admin, dan tidak mengakses data pribadi seperti nilai atau tagihan.",
        T().slice(0, 4),
      );
    if (/^(sekarang )?(jam|pukul) berapa( sekarang| saat ini| ini)?$/.test(n))
      return say(
        "Sekarang pukul " +
          new Date().toLocaleTimeString("id-ID", {
            hour: "2-digit",
            minute: "2-digit",
          }) +
          " (waktu perangkat Anda).",
      );
    if (
      /^(hari ini )?(hari apa|tanggal berapa)( sekarang| ini| hari ini)?$|^tanggal hari ini$/.test(
        n,
      )
    )
      return say(
        "Hari ini " +
          new Date().toLocaleDateString("id-ID", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric",
          }) +
          ".",
      );
    if (
      /^(oke|ok|okay|okey|siap|baik|baiklah|sip|mantap|noted|oh|ooh|owh|iya|ya|yap|yoi|y|hmm|hm|wah|wow|keren|bagus|good|nice|sudah|paham|mengerti|ngerti)( (kak|min|bot|deh|banget|sekali|kok))*$/.test(
        n,
      )
    )
      return say(
        Bot.pick([
          "Siap! Ada lagi yang ingin ditanyakan?",
          "Baik. Kalau ada pertanyaan lain, silakan.",
        ]),
      );
    if (
      n.split(" ").length <= 5 &&
      hit(
        /\b(salah|tidak nyambung|ngawur|tidak membantu|tidak paham|bukan itu|bukan begitu)\b/,
      )
    )
      return say(
        "Maaf jawabannya kurang tepat. Coba tulis pertanyaannya dengan kata lain, atau pilih topik di bawah. Untuk hal yang mendesak, hubungi bagian akademik langsung.",
        T().slice(0, 4),
      );
    if (
      /^(lanjut|lanjutkan|terus|selanjutnya|lagi|lebih lanjut|selengkapnya|lengkapnya|detail|detailnya|rinci|rincinya|jelaskan lagi|yang tadi|maksudnya|sisanya|ada lagi|apa lagi)( (dong|ya|kak|min))*$/.test(
        n,
      )
    ) {
      const c = Bot.ctx,
        d = c && ix.docs.find((x) => x.id === c.id);
      if (!d)
        return say(
          "Topik apa yang ingin Anda ketahui lebih lanjut? Silakan sebutkan, atau pilih salah satu di bawah.",
          T().slice(0, 4),
        );
      const rest = Bot.paras(d)
        .map((p, i) => [p, i])
        .filter(([, i]) => !c.shown.has(i))
        .slice(0, 3);
      if (!rest.length)
        return Bot.say(
          "chat",
          'Itu seluruh informasi yang ada di dokumen "' +
            d.title +
            '". Untuk hal yang lebih rinci, silakan hubungi bagian akademik.',
          { src: Bot.cite(d) },
        );
      rest.forEach(([, i]) => c.shown.add(i));
      return Bot.say("chat", rest.map(([p]) => p).join("\n\n"), {
        src: Bot.cite(d),
      });
    }
    /* sapaan murni (sapaan + pertanyaan: sapaan diabaikan, pertanyaan diteruskan) */
    const toks = n.split(" ");
    if (
      toks.some((w) => Bot.GREET.has(w)) &&
      !toks.filter((w) => !Bot.GREET.has(w) && !Bot.stop.has(w)).length
    ) {
      const sal = (n.match(/selamat (pagi|siang|sore|malam)/) || [])[0],
        t = T();
      const open = /assalam/.test(n)
        ? "Waalaikumsalam" + nm + "!"
        : sal
          ? sal[0].toUpperCase() + sal.slice(1) + nm + "!"
          : Bot.pick(["Halo", "Hai"]) + nm + "!";
      return say(
        open +
          " Saya Bot Akademik. Silakan tanyakan seputar layanan akademik" +
          (t.length ? ", misalnya " + t.slice(0, 3).join(", ") : "") +
          ".",
        t.slice(0, 4),
      );
    }
    if (!W.length)
      return say(
        'Saya belum menangkap maksud Anda. Coba tulis pertanyaannya dengan lebih lengkap, misalnya "bagaimana cara mengisi KRS?".',
        T().slice(0, 4),
      );
    return null;
  },

  async ask(q, user) {
    q = String(q || "")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 300);
    if (!q)
      return Bot.say("chat", "Silakan ketik pertanyaan Anda terlebih dahulu.");
    try {
      if (CONFIG.USE_API) {
        const a = await Bot.api(q, user);
        if (a) return a;
      }
      const ix = Bot.index(),
        n = Bot.norm(q);

      const c = Bot.chat(n, user, ix);
      if (c) return c;

      if (
        /(nilai|ipk|ips|tagihan|transkrip).*\b(saya|aku|ku)\b|\b(saya|aku)\b.*(nilai|ipk|ips|tagihan)/.test(
          n,
        )
      )
        return Bot.say(
          "scope",
          "Maaf, saya tidak dapat mengakses data pribadi seperti nilai atau tagihan. Silakan cek sistem informasi akademik atau hubungi bagian akademik.",
        );
      if (
        /\b(lupa|reset|ganti|ubah|hilang)\b.*\b(password|kata sandi|sandi)\b|\b(password|kata sandi)\b.*\b(lupa|reset|salah|hilang)\b|\bakun\b.*\b(terkunci|diblokir)\b/.test(
          n,
        )
      )
        return Bot.say(
          "scope",
          "Saya tidak dapat mengatur ulang password atau membuka akun. Silakan hubungi admin atau bagian akademik untuk bantuan akun.",
        );

      if (!ix.units.length)
        return Bot.say(
          "none",
          "Belum ada dokumen akademik aktif yang dapat dijadikan sumber jawaban. Silakan hubungi bagian akademik.",
        );

      const nq = n
          .split(" ")
          .filter((w) => !Bot.GREET.has(w))
          .join(" "),
        T = Bot.terms(nq, ix),
        CONF = 0.6,
        BORDER = 0.34;
      const follow =
        !!Bot.ctx &&
        /^(terus|lalu|lantas|kalau|jadi|dan|tadi|nah)\b|\btadi\b/.test(nq);
      let best = T.length ? Bot.search(ix, T) : null;
      if (Bot.ctx && T.length && (T.length <= 3 || follow)) {
        // pertanyaan lanjutan: utamakan topik terakhir
        const b2 = Bot.search(ix, T, Bot.ctx.id);
        if (
          b2 &&
          b2.cov >= CONF &&
          b2.m >= 0.8 &&
          (follow || !best || b2.s >= best.s * 0.85)
        )
          best = b2;
        else if (follow)
          return Bot.say(
            "none",
            'Di dokumen "' +
              Bot.ctx.title +
              '" tidak ada informasi tentang itu. Pertanyaan Anda dicatat agar admin dapat menambah dokumennya. Untuk sementara, silakan hubungi bagian akademik.',
            { sug: Bot.topics(ix, 4) },
          );
      }
      const okMatch = best && best.cov >= CONF && best.m >= 1,
        nearMatch = best && best.cov >= BORDER && best.m >= 0.8;

      if (okMatch) {
        const d = best.u.d,
          all = ix.units.filter((u) => u.d === d);
        const pick =
          Bot.norm(d.title) === nq
            ? all.slice(0, 4)
            : all
                .map((u) => ({ u, ...Bot.score(u, T) }))
                .filter(
                  (x) => x.u === best.u || (x.m > 0 && x.s >= best.s * 0.45),
                )
                .sort((a, b) => a.u.i - b.u.i)
                .slice(0, 3)
                .map((x) => x.u);
        Bot.ctx = {
          id: d.id,
          title: d.title,
          shown: new Set(pick.map((u) => u.i)),
        };
        return {
          status: "ok",
          text: pick.map((u) => u.p).join("\n\n"),
          src: Bot.cite(d),
          sug: Bot.related(ix, T, d),
        };
      }
      const known = T.some((t) => t.keys.some((k) => ix.df.has(k)));
      if (!Bot.ACAD.test(n) && (Bot.OFF.test(n) || !known))
        return Bot.say(
          "scope",
          "Maaf, saya belum bisa membantu hal itu. Saya fokus pada layanan akademik, seperti " +
            Bot.topics(ix).join(", ") +
            ".",
          { sug: Bot.topics(ix, 4) },
        );
      if (nearMatch)
        // mirip tapi belum yakin: tanya balik, jangan menebak
        return {
          status: "none",
          text: "Saya belum yakin maksud Anda. Apakah salah satu topik ini? Jika bukan, pertanyaan Anda dicatat agar admin dapat menambah dokumennya.",
          src: [],
          sug: [
            ...new Set([best.u.d.title, ...Bot.related(ix, T, best.u.d, 2)]),
          ],
        };
      return {
        status: "none",
        text: "Maaf, saya belum menemukan informasi itu di dokumen resmi yang tersedia. Pertanyaan Anda dicatat agar admin dapat menambah dokumennya. Untuk sementara, silakan hubungi bagian akademik.",
        src: [],
        sug: Bot.topics(ix, 4),
      };
    } catch (e) {
      console.error(e);
      return Bot.say(
        "error",
        "Maaf, terjadi gangguan pada chatbot. Silakan coba lagi sebentar lagi.",
      );
    }
  },
};
