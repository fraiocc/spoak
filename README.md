<div align="center">
<pre>
  ███████╗██████╗  ██████╗  █████╗ ██╗  ██╗
  ██╔════╝██╔══██╗██╔═══██╗██╔══██╗██║ ██╔╝
  ███████╗██████╔╝██║   ██║███████║█████╔╝ 
  ╚════██║██╔═══╝ ██║   ██║██╔══██║██╔═██╗ 
  ███████║██║     ╚██████╔╝██║  ██║██║  ██╗
  ╚══════╝╚═╝      ╚═════╝ ╚═╝  ╚═╝╚═╝  ╚═╝
</pre>

# Spoak Frontend (v0.4.0)

**Modern, estetik ve akıcı bir Minecraft araç koleksiyonu.**  
Next.js 16 ile "Glassmorphism / Bento Box" 2.0 estetik tasarım standartlarında geliştirildi. Şu an **İngilizce, Türkçe ve Rusça (EN/TR/RU)** dil desteği sunmaktadır.

[![GitHub](https://img.shields.io/badge/GitHub-spoakk%2Fbackend-181717?logo=github)](https://github.com/spoakk/backend) [![React](https://img.shields.io/badge/Next.js-16.2.1-black?logo=next.js)](https://nextjs.org/)

</div>

---

## 🚀 İçerdiği Araçlar

| Araç | Açıklama |
|------|----------|
| **Server Jars** | Leaf, Paper gibi güncel sunucu dosyalarını (jar) hızlıca indir. |
| **BAT Generator** | Sunucu başlatmak için optimize edilmiş `.bat` ve `.sh` scriptleri oluştur. |
| **MC Ping** | Canlı Minecraft sunucularını ping'le, faviconları, MOTD'leri ve oyuncuları listele. |
| **MiniMessage** | Modern Paper/Purpur renk formatlarını interaktif olarak önizle ve düzenle. |
| **Small Text** | Sunucu isimleri için unicode küçük harf (small text) dönüştürücü. |
| **Nether Coords** | Overworld ↔ Nether koordinatlarını anında hesapla. |
| **Player Profile** | UUID'leri sorgula, 3D interaktif modelde skin ve pelerinleri önizle. |
| **Server Icon** | Sunucunuz için 64×64 ikon oluştur ve sunucu listesinde nasıl duracağını test et. |
| **Give Command** | Eşya isimleriyle özel renkli ve büyü basılı `/give` komutları üret. |
| **Seed Map** | Çok çekirdekli zero-copy C entegrasyonu sayesinde devasa dünya haritalarını ve yapıları tara. |
| **Advancement Generator** | Kendi özel başarımlarınızı (advancement) oluşturun ve anında Datapack JSON olarak dışa aktarın. |

---

## 🛠 Kurulum ve Çalıştırma

Gereksinimler: **Node.js (v20+)** ve npm.

```bash
# 1. Projeyi indirin
git clone https://github.com/spoakk/frontend.git
cd frontend

# 2. Gerekli kütüphaneleri yükleyin
npm install

# 3. Ortam değişkenlerini ayarlayın (api url vb.)
cp .env.example .env.local

# 4. Geliştirme sunucusunu başlatın
npm run dev
```

Production için derlemek ve çalıştırmak isterseniz:
```bash
npm run build
npm run start
```

---

## 🎨 Tasarım Estetiği (UI 2.0)
Spoak Frontend, **Tailwind CSS v4** ve **Framer Motion** tabanlı, pürüzsüz animasyonlar (squishy buttons) ve yarı saydam "Bento Box" kart yapısıyla donatılmıştır. Minimalist, premium siyah/gri zemin üzerinde canlı \#6f51da (Mor) ve \#F472B6 (Pembe) tonlarını kullanır.

## 🔗 İlgili Bağlantılar
- **Web Sitesi:** [spoak.cc](https://spoak.cc)
- **Topluluk:** [Discord Sunucumuz](https://discord.gg/SBbU3rCtGe)
- **Backend:** [spoak-backend (Rust)](https://github.com/spoakk/backend)
