import type { NextConfig } from "next";

// إعدادات البناء والتشغيل التي يقرأها Next.js لهذا المشروع.
const nextConfig: NextConfig = {
  /* config options here */
  // تفعيل مسار ملاحظات أدوات Next.js المخصص لوكلاء التطوير.
  experimental: {
    agentFeedback: true,
  },
  // خيارات الإطار المتعلقة بذاكرة المكوّنات وجلب أجزاء الصفحات مسبقاً.
  cacheComponents: true,
  partialPrefetching: true,
  // قاعدة Turbopack لمعالجة ملفات CSS بواسطة محمّل Tailwind.
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
