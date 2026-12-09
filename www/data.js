/* Kitab bawaan (cuplikan) */
const DEFAULT_KITAB = [
  {
    id: "fathul-qarib",
    arab: "فتح القريب المجيب",
    latin: "Fathul Qarib al-Mujib",
    pengarang: "Syekh Ibnu Qasim al-Ghazzi",
    fan: "Fikih",
    pages: [
      {
        hal: 1,
        bab: "كتاب الطهارة — أقسام المياه",
        arab: "بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ. الْحَمْدُ لِلَّهِ تَبَرُّكًا بِفَاتِحَةِ الْكِتَابِ الْعَزِيزِ. (كِتَابُ أَحْكَامِ الطَّهَارَةِ) الْمِيَاهُ الَّتِي يَجُوزُ التَّطْهِيرُ بِهَا سَبْعُ مِيَاهٍ: مَاءُ السَّمَاءِ وَمَاءُ الْبَحْرِ وَمَاءُ النَّهْرِ وَمَاءُ الْبِئْرِ وَمَاءُ الْعَيْنِ وَمَاءُ الثَّلْجِ وَمَاءُ الْبَرَدِ.",
        makna: "Ngawiti ingsun kelawan nyebut asmane Allah kang Maha Welas tur Maha Asih. Utawi piro-piro banyu kang wenang opo sesuci kelawan banyu iku pitu piro-piro banyu: banyu udan, banyu segoro, banyu bengawan, banyu sumur, banyu sumber, banyu salju, lan banyu embun.",
        terjemah: "Air yang sah digunakan untuk bersuci ada tujuh macam: air hujan, air laut, air sungai, air sumur, air mata air, air salju, dan air embun."
      },
      {
        hal: 2,
        bab: "فروض الوضوء",
        arab: "(فَصْلٌ) وَفُرُوضُ الْوُضُوءِ سِتَّةُ أَشْيَاءَ: أَحَدُهَا النِّيَّةُ عِنْدَ غَسْلِ الْوَجْهِ، وَحَقِيقَةُ النِّيَّةِ شَرْعًا قَصْدُ الشَّيْءِ مُقْتَرِنًا بِفِعْلِهِ، فَإِنْ تَرَاخَى عَنْهُ سُمِّيَ عَزْمًا. وَالثَّانِي غَسْلُ الْوَجْهِ، وَالثَّالِثُ غَسْلُ الْيَدَيْنِ إِلَى الْمِرْفَقَيْنِ.",
        makna: "Utawi piro-piro fardhune wudhu iku enem piro-piro perkoro: utawi kang awal iku niat naliko mbasuh rai, utawi hakekate niat mungguh syara' iku nejo sewiji-wiji hale dibarengi kelawan penggaweane sewiji-wiji.",
        terjemah: "Fardhu wudhu ada enam: Pertama, niat ketika membasuh wajah. Hakikat niat menurut syariat adalah menyengaja sesuatu bersamaan dengan pelaksanaannya; jika mendahului perbuatan maka disebut azam. Kedua, membasuh wajah. Ketiga, membasuh kedua tangan hingga siku."
      }
    ]
  },
  {
    id: "safinatun-najah",
    arab: "سفينة النجاة",
    latin: "Safinatun Najah",
    pengarang: "Syekh Salim bin Sumair al-Hadlrami",
    fan: "Fikih",
    pages: [
      {
        hal: 1,
        bab: "أركان الإسلام وشروط الصلاة",
        arab: "أَرْكَانُ الْإِسْلَامِ خَمْسَةٌ: شَهَادَةُ أَنْ لَا إِلَهَ إِلَّا اللَّهُ وَأَنَّ مُحَمَّدًا رَسُولُ اللَّهِ، وَإِقَامُ الصَّلَاةِ، وَإِيتَاءُ الزَّكَاةِ، وَصَوْمُ رَمَضَانَ، وَحَجُّ الْبَيْتِ مَنِ اسْتَطَاعَ إِلَيْهِ سَبِيلًا.",
        makna: "Utawi piro-piro rukune Islam iku ono limo: nyekseni saktemene ora ono pangeran kang haq den sembah anging Allah lan saktemene Kanjeng Nabi Muhammad iku utusane Allah, ngedegake sholat, aweh zakat, poso wulan Ramadhan, lan munggah haji maring Baitullah sopo wonge kang kuoso maring dalan.",
        terjemah: "Rukun Islam ada lima: bersaksi bahwa tiada tuhan yang berhak disembah selain Allah dan Muhammad adalah utusan Allah, mendirikan shalat, menunaikan zakat, berpuasa Ramadhan, dan haji ke Baitullah bagi yang mampu."
      }
    ]
  },
  {
    id: "jurumiyah",
    arab: "متن الآجرومية",
    latin: "Matan al-Jurumiyah",
    pengarang: "Syekh Ibnu Ajurrum",
    fan: "Nahwu",
    pages: [
      {
        hal: 1,
        bab: "باب الكلام",
        arab: "الْكَلَامُ: هُوَ اللَّفْظُ الْمُرَكَّبُ الْمُفِيدُ بِالْوَضْعِ. وَأَقْسَامُهُ ثَلَاثَةٌ: اسْمٌ وَفِعْلٌ وَحَرْفٌ جَاءَ لِمَعْنًى.",
        makna: "Utawi kalam iku lafadz kang den susun kang maedahi kelawan sengojo (boso Arab). Utawi piro-piro bageane kalam iku telu: kalimat isim, lan kalimat fi'il, lan kalimat huruf kang teko opo huruf krono nuduhake makna.",
        terjemah: "Kalam adalah lafadz yang tersusun, memberikan faedah sempurna, dan disengaja memakai bahasa Arab. Pembagiannya tiga: Isim, Fi'il, dan Huruf yang datang karena suatu makna."
      },
      {
        hal: 2,
        bab: "علامات الاسم",
        arab: "فَالِاسْمُ يُعْرَفُ بِالْخَفْضِ وَالتَّنْوِينِ وَدُخُولِ الْأَلِفِ وَاللَّامِ وَحُرُوفِ الْخَفْضِ، وَهِيَ: مِنْ وَإِلَى وَعَنْ وَعَلَى وَفِي وَرُبَّ وَالْبَاءُ وَالْكَافُ وَاللَّامُ.",
        makna: "Mongko utawi kalimat isim iku den weruhi kelawan i'rob khofadh (jer), lan tanwin, lan manjing alif lam, lan piro-piro huruf khofadh.",
        terjemah: "Isim dapat dikenali dengan khafadh (jer), tanwin, kemasukan alif-lam, serta huruf-huruf khafadh: min, ila, 'an, 'ala, fi, rubba, ba', kaf, dan lam."
      }
    ]
  },
  {
    id: "imriti",
    arab: "نظم العمريطي",
    latin: "Nadham al-'Imrithi",
    pengarang: "Syekh Syarafuddin Yahya al-'Imrithi",
    fan: "Nahwu",
    pages: [
      {
        hal: 1,
        bab: "مقدمة النظم والكلام",
        arab: "فَاللَّفْظُ ذُو الْإِفَادَةِ الْكَلَامُ # وَحَيْثُ مِنْ وَضْعٍ لِذَاكَ دَامُوا # وَقَسَّمُوهُ لِاسْمٍ وَفِعْلٍ ثُمَّ # حَرْفٍ بِمَعْنَى كَالْهَلِ وَثُمَّ",
        makna: "Mongko utawi lafadz kang duweni faedah iku den arani kalam, naliko saking sengojo (wadha') iku netepi ulama nahwu. Lan mbagi ulama nahwu ing kalam maring isim lan fi'il, nuli huruf kang duweni makna koyo lafadz hal lan tsumma.",
        terjemah: "Lafadz yang berfaedah disebut kalam apabila memenuhi unsur wadha' (sengaja/bahasa Arab). Ulama membaginya menjadi isim, fi'il, lalu huruf bermakna seperti hal dan tsumma."
      }
    ]
  },
  {
    id: "tafsir-jalalain",
    arab: "تفسير الجلالين",
    latin: "Tafsir al-Jalalain",
    pengarang: "Imam Jalaluddin al-Mahalli & as-Suyuthi",
    fan: "Tafsir",
    pages: [
      {
        hal: 1,
        bab: "سورة الفاتحة — الآية ١-٢",
        arab: "بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ. الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ. أَيْ الثَّنَاءُ عَلَيْهِ بِمَا هُوَ لَهُ أَهْلٌ وَالْأَلِفُ وَاللَّامُ لِاسْتِغْرَاقِ جَمِيعِ مَحَامِدِ الْخَلْقِ، وَالرَّبُّ الْمَالِكُ وَالْعَالَمِينَ جَمْعُ عَالَمٍ وَهُوَ كُلُّ مَا سِوَى اللَّهِ مِنْ أَصْنَافِ الْمَخْلُوقَاتِ.",
        makna: "Tegese utawi puji iku tetep kagungane Allah kelawan perkoro kang ono opo Allah iku maring puji ahli. Utawi alif lan lam iku krono ngeliputi sekabehane puji-pujian. Utawi Robb iku kang nduweni, lan al-Alamin iku jamake lafadz alam, tegese sekabehane perkoro sakliyane Allah.",
        terjemah: "Segala puji bagi Allah, Tuhan seluruh alam: yakni pujian kepada-Nya dengan sifat yang layak bagi-Nya; alif-lam mencakup seluruh pujian; Rabb berarti Pemilik/Pengatur; dan alam mencakup seluruh makhluk selain Allah."
      }
    ]
  },
  {
    id: "arbain-nawawi",
    arab: "الأربعون النووية",
    latin: "Al-Arba'in an-Nawawiyah",
    pengarang: "Imam Yahya bin Syaraf an-Nawawi",
    fan: "Hadis",
    pages: [
      {
        hal: 1,
        bab: "الحديث الأول: الأعمال بالنيات",
        arab: "عَنْ أَمِيرِ الْمُؤْمِنِينَ أَبِي حَفْصٍ عُمَرَ بْنِ الْخَطَّابِ رَضِيَ اللَّهُ عَنْهُ قَالَ: سَمِعْتُ رَسُولَ اللَّهِ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ يَقُولُ: إِنَّمَا الْأَعْمَالُ بِالنِّيَّاتِ، وَإِنَّمَا لِكُلِّ امْرِئٍ مَا نَوَى.",
        makna: "Den riwayatake saking Amirul Mu'minin Umar bin Khattab RA dawuh sopo Umar: Krungu ingsun ing Rasulullah SAW dawuh sopo Rasul: Anging pestine sah lan sempurnane piro-piro amal iku kelawan piro-piro niat.",
        terjemah: "Dari Amirul Mukminin Umar bin al-Khattab RA, ia berkata: Aku mendengar Rasulullah SAW bersabda: Sesungguhnya amal perbuatan tergantung pada niatnya, dan setiap orang hanya mendapatkan sesuai dengan apa yang ia niatkan."
      },
      {
        hal: 2,
        bab: "الحديث الثاني: الإسلام والإيمان والإحسان",
        arab: "قَالَ: فَأَخْبِرْنِي عَنِ الْإِحْسَانِ. قَالَ: أَنْ تَعْبُدَ اللَّهَ كَأَنَّكَ تَرَاهُ، فَإِنْ لَمْ تَكُنْ تَرَاهُ فَإِنَّهُ يَرَاكَ.",
        makna: "Dawuh sopo malaikat Jibril: Mongko ngabarna sira maring ingsun saking ihsan. Dawuh sopo Kanjeng Nabi: Ihsan iku yen nyembah sira ing Allah seakan-akan sira iku ningali ing Allah, mongko lamun ora ono sira iku ningali ing Allah mongko saktemene Allah iku ningali ing sira.",
        terjemah: "Malaikat bertanya: Beritahukan kepadaku tentang ihsan. Nabi menjawab: Engkau menyembah Allah seolah-olah engkau melihat-Nya; jika engkau tidak melihat-Nya, maka sesungguhnya Dia melihatmu."
      }
    ]
  },
  {
    id: "al-hikam",
    arab: "الحكم العطائية",
    latin: "Al-Hikam al-'Atha'iyyah",
    pengarang: "Syekh Ibnu Atha'illah as-Sakandari",
    fan: "Tasawuf",
    pages: [
      {
        hal: 1,
        bab: "حكمة في الرجاء والتدبير والعمل",
        arab: "مِنْ عَلَامَاتِ الِاعْتِمَادِ عَلَى الْعَمَلِ: نُقْصَانُ الرَّجَاءِ عِنْدَ وُجُودِ الزَّلَلِ.",
        makna: "Setengahe saking piro-piro tondone wong kang nyandak (ngandelake) ingatase amal: iku kurangane pengarep-arep (roja') naliko anane kepleset (dosa).",
        terjemah: "Di antara tanda seseorang masih bergantung pada amalnya sendiri adalah berkurangnya harapan (raja') kepada rahmat Allah ketika ia tergelincir melakukan kesalahan."
      },
      {
        hal: 2,
        bab: "حكمة في إراحة القلب من التدبير",
        arab: "أَرِحْ نَفْسَكَ مِنَ التَّدْبِيرِ، فَمَا قَامَ بِهِ غَيْرُكَ عَنْكَ لَا تَقُمْ بِهِ لِنَفْسِكَ.",
        makna: "Ngleremna sira ing awakira saking ngatur-ngatur (tadbir), mongko perkoro kang wis jumeneng kelawan liyane sira saking awakira mongko ojo jumeneng sira kelawan perkoro krono awakira.",
        terjemah: "Tenangkan dirimu dari sibuk mengatur urusan (tadbir); sebab apa yang telah diuruskan oleh selain dirimu untukmu, tidak perlu engkau paksakan mengaturnya sendiri."
      }
    ]
  },
  {
    id: "ta'lim-muta'allim",
    arab: "تعليم المتعلم طريق التعلم",
    latin: "Ta'lim al-Muta'allim",
    pengarang: "Syekh Burhanuddin az-Zarnuji",
    fan: "Tasawuf",
    pages: [
      {
        hal: 1,
        bab: "فصل في ماهية العلم وفضل علم الحال",
        arab: "طَلَبُ الْعِلْمِ فَرِيضَةٌ عَلَى كُلِّ مُسْلِمٍ وَمُسْلِمَةٍ. أَفْضَلُ الْعِلْمِ عِلْمُ الْحَالِ وَأَفْضَلُ الْعَمَلِ حِفْظُ الْحَالِ.",
        makna: "Utawi nuntut ilmu iku den fardhuake ingatase saben-saben wong Islam lanang lan wadon. Utawi utamane ilmu iku ilmu hal lan utamane amal iku ngreksa hal.",
        terjemah: "Menuntut ilmu wajib bagi setiap muslim dan muslimah. Ilmu yang paling utama adalah ilmu hal (ilmu yang dibutuhkan saat beramal), dan amal yang paling utama adalah menjaga hal tersebut."
      }
    ]
  },
  {
    id: "aqidatul-awam",
    arab: "عقيدة العوام",
    latin: "Nadham Aqidatul Awam",
    pengarang: "Syekh Ahmad al-Marzuqi",
    fan: "Tauhid",
    pages: [
      {
        hal: 1,
        bab: "مقدمة العقيدة والصفات الواجبة",
        arab: "أَبْدَأُ بِاسْمِ اللَّهِ وَالرَّحْمَنِ # وَبِالرَّحِيمِ دَائِمِ الْإِحْسَانِ # فَاللَّهُ مَوْجُودٌ قَدِيمٌ بَاقِي # مُخَالِفٌ لِلْخَلْقِ بِالْإِطْلَاقِ",
        makna: "Angawiti ingsun kelawan asmane Allah lan dzat kang Maha Welas lan kelawan dzat kang Maha Asih kang langgeng kasaenane. Mongko utawi Allah iku maujud, qodim, baqi, lan nyulayani maring makhluk kelawan mutlak.",
        terjemah: "Aku memulai dengan menyebut nama Allah, Ar-Rahman dan Ar-Rahim yang senantiasa melimpahkan kebaikan. Allah itu Maujud (ada), Qadim (terdahulu), Baqi (kekal), dan berbeda secara mutlak dengan seluruh makhluk."
      }
    ]
  }
];

const WORKER_SRC = "// Maktabah Turats — Cloudflare Worker (proxy Gemini API)\n// Secret wajib : GEMINI_API_KEY\n// Opsional     : GEMINI_MODEL (default gemini-2.5-flash), ALLOWED_ORIGIN (default *)\nconst MAX_Q = 1000, MAX_CTX = 5, MAX_CTX_CHARS = 1500;\n\nexport default {\n  async fetch(request, env) {\n    const cors = {\n      \"Access-Control-Allow-Origin\": env.ALLOWED_ORIGIN || \"*\",\n      \"Access-Control-Allow-Methods\": \"GET, POST, OPTIONS\",\n      \"Access-Control-Allow-Headers\": \"Content-Type\",\n      \"Content-Type\": \"application/json; charset=utf-8\"\n    };\n    const json = (obj, status = 200) => new Response(JSON.stringify(obj), { status, headers: cors });\n\n    if (request.method === \"OPTIONS\") return new Response(null, { headers: cors });\n    if (request.method === \"GET\") {\n      return json({ status: \"online\", service: \"Maktabah Turats AI Worker\", hasApiKey: Boolean(env.GEMINI_API_KEY), model: env.GEMINI_MODEL || \"gemini-2.5-flash\" });\n    }\n    if (request.method !== \"POST\") return json({ error: \"Method not allowed\" }, 405);\n\n    try {\n      if (!env.GEMINI_API_KEY) return json({ error: \"GEMINI_API_KEY belum diatur di Cloudflare (Settings → Variables and Secrets).\" }, 500);\n\n      let body;\n      try { body = await request.json(); } catch { return json({ error: \"Body harus JSON.\" }, 400); }\n      const question = String(body.question || \"\").trim().slice(0, MAX_Q);\n      if (!question) return json({ error: \"Pertanyaan tidak boleh kosong.\" }, 400);\n\n      const contexts = (Array.isArray(body.contexts) ? body.contexts : []).slice(0, MAX_CTX);\n      const cut = (s) => String(s || \"-\").slice(0, MAX_CTX_CHARS);\n      const contextText = contexts.map((c, i) =>\n        `[Rujukan ${i + 1}: ${cut(c.kitab)} | ${cut(c.bab)} | Hal. ${cut(c.hal)}]\\nTeks Arab: ${cut(c.arab)}\\nMakna Gandul: ${cut(c.makna)}\\nTerjemah: ${cut(c.terjemah)}`\n      ).join(\"\\n\\n\");\n\n      const systemInstruction = `Anda adalah perumus Bahtsul Masail pesantren dan pakar literatur kitab turats (kuning). Jawab dalam bahasa Indonesia.\nFormat jawaban:\n1. **Rumusan Jawaban:** inti jawaban dan kesimpulan hukum/konsep.\n2. **Ibarat & Terjemah:** kutipan Arab yang relevan beserta terjemahnya.\n3. **Maraji':** nama kitab, bab, dan halaman.\nAturan:\n- Utamakan rujukan yang dikirim aplikasi dan sebutkan nomor halamannya.\n- Jangan mengarang teks Arab, nomor halaman, atau nama kitab. Jika tidak yakin, katakan terus terang.\n- Jika rujukan kurang, boleh melengkapi dengan pendapat mu'tabar secara umum dan tandai sebagai \"di luar rujukan aplikasi\".\n- Untuk perkara hukum yang rumit/khilafiyah, sarankan bertanya kepada kiai/ustadz yang kompeten.`;\n\n      const userPrompt = `REFERENSI KITAB DARI APLIKASI:\\n${contextText || \"(Tidak ada rujukan lokal yang cocok)\"}\\n\\nPERTANYAAN:\\n${question}`;\n      const model = env.GEMINI_MODEL || \"gemini-2.5-flash\";\n\n      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {\n        method: \"POST\",\n        headers: { \"Content-Type\": \"application/json\", \"x-goog-api-key\": env.GEMINI_API_KEY },\n        body: JSON.stringify({\n          systemInstruction: { parts: [{ text: systemInstruction }] },\n          contents: [{ role: \"user\", parts: [{ text: userPrompt }] }],\n          generationConfig: { temperature: 0.25, maxOutputTokens: 2048 }\n        })\n      });\n      const data = await res.json().catch(() => ({}));\n      if (!res.ok) return json({ error: data?.error?.message || \"Gagal memanggil API Gemini\" }, res.status);\n\n      if (data?.promptFeedback?.blockReason) return json({ error: \"Pertanyaan diblokir oleh filter: \" + data.promptFeedback.blockReason }, 400);\n      const parts = data?.candidates?.[0]?.content?.parts || [];\n      const answer = parts.map(p => p.text || \"\").join(\"\").trim();\n      return json({ answer: answer || \"Maaf, tidak ada jawaban dari AI.\" });\n    } catch (err) {\n      return json({ error: err.message || \"Kesalahan tak terduga\" }, 500);\n    }\n  }\n};\n";
