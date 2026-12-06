import "./globals.css";
import "./practice.css";
import fontCharacters from "@/lib/font-characters.json";
import { assetUrl } from "@/lib/config";

export const metadata = {
  title: "养元小筑 · 年轻人的能量空间",
  description: "循生辰识星宿，依四象观居所。汉代星宿壁画 × 流年紫白，给年轻人的第一堂能量空间课。",
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#10242a",
};

export default function RootLayout({ children }) {
  const chunks = Array.from(fontCharacters).join("").match(/[\s\S]{1,220}/gu) || [];
  return (
    <html lang="zh-CN">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Serif+SC:wght@400;600;700;900&display=swap" />
        {chunks.map((chunk, index) => (
          <link key={index} rel="stylesheet" href={`https://cloud.sinotype.com.cn/webfont_b64.css?text=${encodeURIComponent(chunk)}&name=STZhongsongWeb&font=STZhongsong`} />
        ))}
      </head>
      <body style={{ "--sky-mural": `url("${assetUrl("assets/gens/sky-mural.jpg")}")` }}>{children}</body>
    </html>
  );
}
