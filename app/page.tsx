"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";

// يحدد هذا النوع شكل كل عنصر في القائمة؛ استخدامه يساعد TypeScript على اكتشاف القيم غير المتوافقة.
type MediaItem = {
  // معرّف ثابت يُستخدم لمطابقة العنصر وتحديده، حتى لو تغيّر عنوانه الظاهر.
  id: string;
  // الاسم الذي يظهر للمستخدم في البطاقة ولوحة التعديل.
  title: string;
  // نوع المحتوى محصور في هاتين القيمتين لتسهيل التصفية.
  type: "Series" | "Movie";
  // سنة إصدار المحتوى كما تُعرض ضمن بياناته.
  year: string;
  // رابط صورة الغلاف التي تظهر في البطاقة.
  poster: string;
  // تقييم رقمي من صفر إلى خمس نجوم.
  rating: number;
  // نص حر لتسجيل وقت المشاهدة؛ قد يبقى فارغاً قبل إدخاله.
  watchedDate: string;
  // ملاحظات شخصية عن العمل، وتبقى سلسلة فارغة إذا لم تُكتب.
  notes: string;
};

// بيانات البداية الافتراضية: تُستخدم في أول زيارة، وعند غياب البيانات الصالحة في التخزين.
const initialItems: MediaItem[] = [
  {
    id: "mr-robot",
    title: "Mr. Robot",
    type: "Series",
    year: "2015",
    poster: "https://placehold.co/400x600/0B1528/38BDF8?text=Mr.+Robot",
    rating: 5,
    watchedDate: "December 2026",
    notes: "أسلوب الإخراج والسايبر سكيورتي في المسلسل ممتاز جداً.",
  },
  {
    id: "dexter",
    title: "Dexterq",
    type: "Series",
    year: "2006",
    poster: "https://placehold.co/400x600/0B1528/38BDF8?text=Dexter",
    rating: 4.5,
    watchedDate: "November 2026",
    notes: "الموسم الأول والرابع من أفضل ما تابعت.",
  },
  {
    id: "daredevil",
    title: "Daredevil",
    type: "Series",
    year: "2015",
    poster: "https://placehold.co/400x600/0B1528/38BDF8?text=Daredevil",
    rating: 0.5,
    watchedDate: "",
    notes: "",
  },
  {
    id: "fury",
    title: "Fury",
    type: "Movie",
    year: "2014",
    poster: "https://placehold.co/400x600/0B1528/38BDF8?text=Fury",
    rating: 4,
    watchedDate: "",
    notes: "",
  },
];

// مكوّن الصفحة الرئيسي: يجمع البيانات، حالة التفاعل، وعرض القائمة ولوحة التعديل.
export default function SeriesPage() {
  // حالة القائمة المعروضة؛ تبدأ بنسخة البيانات الافتراضية ثم تُحمّل البيانات المحفوظة.
  const [items, setItems] = useState<MediaItem[]>(initialItems);
  // معرّف البطاقة المفتوحة للتعديل؛ null يعني أنه لا توجد بطاقة محددة.
  const [selectedId, setSelectedId] = useState<string | null>(null);
  // يحدد نوع العناصر الظاهرة في الشبكة: الكل أو المسلسلات أو الأفلام.
  const [filter, setFilter] = useState<"All" | "Series" | "Movie">("All");
  // يمنع الحفظ قبل انتهاء محاولة القراءة الأولى من localStorage.
  const [loaded, setLoaded] = useState(false);

  // عند فتح الصفحة، اقرأ القائمة السابقة من تخزين هذا المتصفح مرة واحدة.
  useEffect(() => {
    try {
      // localStorage يخزن نصوصاً؛ لذلك تُقرأ القيمة ثم تُحوّل من JSON أدناه.
      const saved = localStorage.getItem("my-watchlist-v1");
      if (saved) {
        const parsed = JSON.parse(saved);
        // لا نستبدل بيانات البداية ببيانات فارغة أو ببنية ليست قائمة.
        if (Array.isArray(parsed) && parsed.length > 0) {
          // ترحيل توافق قديم: إذا وُجد العنصر ذو المعرّف dexter، نأخذ عنوانه الحالي من بيانات البداية.
          // تُحفظ بقية خصائص العنصر كما هي، ويظل المعرّف dexter دون تغيير.
          setItems(parsed.map((item: MediaItem) => item?.id === "dexter" ? { ...item, title: initialItems.find((entry) => entry.id === item.id)?.title ?? item.title } : item));
        }
      }
    } catch {
      // إذا تعذّر فك JSON أو الوصول إلى التخزين، نرجع إلى القائمة الافتراضية.
      setItems(initialItems);
    }
    // بعد اكتمال القراءة (أو التعامل مع خطئها) يصبح حفظ التغييرات آمناً.
    setLoaded(true);
  }, []);

  // كلما تغيرت القائمة بعد التحميل، حوّلها إلى JSON واحفظها تلقائياً في المتصفح.
  useEffect(() => {
    if (loaded) {
      try {
        localStorage.setItem("my-watchlist-v1", JSON.stringify(items));
      } catch {
        // قد يكون التخزين معطلاً أو ممتلئاً؛ تجاهل الخطأ كي لا تتعطل الصفحة.
        // تجاهل خطأ التخزين المحلي إذا لم يكن متاحاً
      }
    }
  }, [items, loaded]);

  // حدّث خاصية واحدة للعنصر المطلوب مع إنشاء قائمة وكائن جديدين (تحديث غير مباشر للحالة).
  const updateItem = (
    id: string,
    field: keyof MediaItem,
    value: string | number
  ) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, [field]: value } : item))
    );
  };

  // حوّل موضع المؤشر إلى إحداثيات داخل البطاقة لتتبعهما هالة الإضاءة في CSS.
  const handleCardMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    e.currentTarget.style.setProperty("--spot-x", `${x}px`);
    e.currentTarget.style.setProperty("--spot-y", `${y}px`);
  };

  // جهّز القائمة المرئية وفق نوع التصفية الحالي، من دون تعديل القائمة الأصلية.
  const filteredItems = items.filter((item) =>
    filter === "All" ? true : item.type === filter
  );

  // ابحث في القائمة الكاملة عن العنصر المفتوح، أو استخدم null إذا لم يوجد اختيار.
  const selectedItem = items.find((item) => item.id === selectedId) || null;

  // يبدأ JSX من الغلاف العام، ثم تُبنى الأقسام داخله بحسب حالة React الحالية.
  return (
    <main
      dir="ltr"
      style={{
        backgroundColor: "#050508",
        backgroundImage:
          "linear-gradient(to right, rgba(56, 189, 248, 0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(56, 189, 248, 0.06) 1px, transparent 1px)",
        backgroundSize: "40px 40px",
      }}
      className="relative min-h-screen cyber-grid text-white text-left px-6 py-10 overflow-hidden"
    >
      {/* هالة خلفية للزينة فقط؛ aria-hidden وpointer-events-none يمنعانها من تعطيل التفاعل. */}
      {/* هالة إضاءة خلفية متحركة بنفس أسلوب DETROIT */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[560px] h-[280px] rounded-full bg-sky-500/15 blur-3xl animate-ambient"
      />

      <div className="relative z-10 max-w-5xl mx-auto">
        {/* يحتوي هذا الشريط على رابط الرجوع وشارة توضح أن البيانات محفوظة محلياً. */}
        {/* الشريط العلوي بنفس ستايل DETROIT */}
        <div className="flex items-center justify-between mb-6 text-xs">
          <Link
            href="https://main-interface.vercel.app/"
            className="flex items-center gap-2 bg-[#0B1528]/90 hover:bg-[#112240] border border-[#1E3A8A] hover:border-[#38BDF8] px-3.5 py-1.5 rounded-full text-slate-200 hover:text-[#38BDF8] transition-colors"
          >
            <span> ← Back to Main </span>
          </Link>

          <div className="flex items-center gap-2 bg-[#0B1528]/90 border border-[#1E3A8A] px-3.5 py-1.5 rounded-full text-slate-300">
            <span className="text-sky-400 font-semibold">ARCHIVE</span>
            <span className="font-mono text-white">LOCAL STORAGE</span>
          </div>
        </div>

        {/* قسم التعريف يعرض اسم الصفحة ونصيحة الاستخدام، ثم أزرار التصفية. */}
        {/* بطاقة الهيدر العلوية بنفس طابع بانر DETROIT */}
        <header className="relative overflow-hidden bg-[#0B1528]/90 border border-[#1E3A8A] rounded-2xl p-6 mb-10 backdrop-blur-sm">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#050508]/75 via-[#0B1528]/40 to-[#050508]/75"
          />

          <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-3xl font-extrabold text-white">
                  Series & Movies
                </h1>
                <span className="inline-flex items-center gap-1.5 text-xs font-medium bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 px-2.5 py-0.5 rounded-full">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                  Online
                </span>
              </div>

              <p className="text-slate-200 mt-2 text-sm sm:text-base">
                Personal log for watched shows and movies, ratings, dates, and notes.
              </p>

              <div className="mt-3 inline-flex items-center gap-2 text-xs text-sky-300 bg-[#112240]/90 border border-[#1E3A8A] px-3 py-1 rounded-lg">
                <span className="text-slate-400">Tip:</span>
                <span className="font-medium">Click any card to edit rating & notes</span>
              </div>
            </div>

            {/* لكل زر قيمة ثابتة؛ الضغط يبدّل الفلتر ويغلق أي محرر مفتوح. */}
            {/* أزرار الفلترة بأسلوب أزرار DETROIT */}
            <div className="flex items-center gap-2 shrink-0">
              {(["All", "Series", "Movie"] as const).map((tab) => {
                const active = filter === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => {
                      setFilter(tab);
                      setSelectedId(null);
                    }}
                    className={`px-3.5 py-2 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                      active
                        ? "bg-[#172d54] border-[#38BDF8] text-[#38BDF8]"
                        : "bg-[#112240]/90 hover:bg-[#172d54] border-[#1E3A8A] hover:border-[#38BDF8] text-slate-200 hover:text-[#38BDF8]"
                    }`}
                  >
                    {tab}
                  </button>
                );
              })}
            </div>
          </div>
        </header>

        {/* هذا العداد يعتمد على filteredItems، لذلك يتغير مباشرة مع الفلتر. */}
        {/* عنوان القسم وعدد العناصر بنفس أسلوب Main Sections */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-[#38BDF8]">Watchlist</h2>
          <span className="text-xs text-slate-400">
            {filteredItems.length} {filteredItems.length === 1 ? "title" : "titles"}
          </span>
        </div>

        {/* map يرسم بطاقة لكل عنصر ظاهر؛ الضغط على البطاقة يحددها أو يلغي تحديدها. */}
        {/* شبكة البطاقات بتوازن بصري يشبه بطاقات DETROIT */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {filteredItems.map((item) => {
            const isSelected = selectedId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onMouseMove={handleCardMouseMove}
                onClick={() => setSelectedId(isSelected ? null : item.id)}
                style={
                  {
                    "--spot-x": "50%",
                    "--spot-y": "50%",
                  } as React.CSSProperties
                }
                className={`group relative overflow-hidden flex flex-col justify-between text-left bg-[#0B1528]/95 border rounded-2xl p-4 transition-all duration-300 hover:-translate-y-1 cursor-pointer ${
                  isSelected
                    ? "border-[#38BDF8] ring-2 ring-[#38BDF8]/30 -translate-y-1"
                    : "border-[#1E3A8A] hover:border-[#38BDF8]"
                }`}
              >
                {/* القيمتان --spot-x و--spot-y تربطان موضع المؤشر بتأثير الإضاءة داخل البطاقة. */}
                {/* توهج يتبع مؤشر الماوس داخل البطاقة */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-px opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                  style={{
                    background:
                      "radial-gradient(240px circle at var(--spot-x) var(--spot-y), rgba(56, 189, 248, 0.16), transparent 70%)",
                  }}
                />

                <div className="relative z-10">
                  {/* صورة البوستر بحجم متوازن داخل البطاقة */}
                  <div className="aspect-[16/11] w-full rounded-xl bg-[#112240]/90 border border-[#1E3A8A]/80 overflow-hidden mb-4">
                    <img
                      src={item.poster}
                      alt={item.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>

                  {/* العنوان + بادج التقييم بنفس ستايل Ready / Soon */}
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <h3 className="text-lg font-bold text-white group-hover:text-[#38BDF8] transition-colors truncate">
                      {item.title}
                    </h3>
                    <span className="text-xs px-2.5 py-0.5 rounded-full font-medium bg-[#38BDF8]/15 text-[#38BDF8] border border-[#38BDF8]/40 shrink-0 font-mono">
                      ★ {item.rating}
                    </span>
                  </div>

                  <p className="text-slate-300 text-xs line-clamp-2 min-h-[2rem] mb-3">
                    {item.notes || "No notes added yet."}
                  </p>
                </div>

                {/* الفاصل السفلي بنفس أسلوب بطاقات DETROIT */}
                <div className="relative z-10 flex items-center justify-between text-xs text-sky-300/90 pt-3 border-t border-blue-900/50">
                  <span>
                    {item.type} • {item.year}
                  </span>
                  <span className="group-hover:translate-x-1 transition-transform">
                    {isSelected ? "Editing" : "Open →"}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* يظهر المحرر عند اختيار بطاقة؛ تحديث أي حقل يغيّر items ثم يحفظه التأثير السابق. */}
        {/* اللوح السفلي للتقييم، تاريخ المشاهدة، والملاحظات */}
        {selectedItem && (
          <div className="mt-8 bg-[#0B1528]/95 border border-[#38BDF8]/60 rounded-2xl p-6 backdrop-blur-sm">
            <div className="flex items-start justify-between gap-4 mb-5 pb-4 border-b border-blue-900/50">
              <div>
                <div className="flex items-center gap-2.5">
                  <h2 className="text-2xl font-bold text-white">
                    {selectedItem.title}
                  </h2>
                  <span className="text-xs px-3 py-1 rounded-full font-medium bg-[#38BDF8]/15 text-[#38BDF8] border border-[#38BDF8]/40">
                    {selectedItem.type}
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-1.5">
                  {selectedItem.year} • Auto-saved in browser localStorage
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedId(null)}
                className="px-3.5 py-2 rounded-xl bg-[#112240]/90 hover:bg-[#172d54] border border-[#1E3A8A] hover:border-[#38BDF8] text-xs font-semibold text-slate-200 hover:text-[#38BDF8] transition-all cursor-pointer"
              >
                Close ✕
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* يحوّل التغيير النص إلى رقم ثم يضمن بقاء التقييم بين 0 و5. */}
              <div>
                <label className="block text-xs text-sky-300 mb-1.5">
                  Rating (0 to 5)
                </label>
                <input
                  type="number"
                  min={0}
                  max={5}
                  step={0.5}
                  value={selectedItem.rating}
                  onChange={(e) => {
                    const raw = parseFloat(e.target.value);
                    const clamped = Number.isNaN(raw)
                      ? 0
                      : Math.min(5, Math.max(0, raw));
                    updateItem(selectedItem.id, "rating", clamped);
                  }}
                  className="w-full rounded-xl bg-[#050508] border border-[#1E3A8A] focus:border-[#38BDF8] outline-none px-3.5 py-2.5 text-sm text-white transition-colors"
                />
              </div>

              {/* يخزّن تاريخ المشاهدة كسلسلة نصية بدلاً من فرض تنسيق تاريخ محدد. */}
              <div>
                <label className="block text-xs text-sky-300 mb-1.5">
                  When did you watch it?
                </label>
                <input
                  type="text"
                  placeholder="Example: December 2026"
                  value={selectedItem.watchedDate}
                  onChange={(e) =>
                    updateItem(selectedItem.id, "watchedDate", e.target.value)
                  }
                  className="w-full rounded-xl bg-[#050508] border border-[#1E3A8A] focus:border-[#38BDF8] outline-none px-3.5 py-2.5 text-sm text-white transition-colors"
                />
              </div>
            </div>

            {/* حقل متعدد الأسطر للملاحظات، ويرتبط مباشرة بحالة العنصر المحدد. */}
            <div className="mt-4">
              <label className="block text-xs text-sky-300 mb-1.5">
                Notes
              </label>
              <textarea
                rows={4}
                placeholder="Write your thoughts, favorite episode, or notes..."
                value={selectedItem.notes}
                onChange={(e) =>
                  updateItem(selectedItem.id, "notes", e.target.value)
                }
                className="w-full rounded-xl bg-[#050508] border border-[#1E3A8A] focus:border-[#38BDF8] outline-none px-3.5 py-2.5 text-sm text-white resize-y transition-colors"
              />
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
