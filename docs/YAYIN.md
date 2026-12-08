# Yayın (game.astakyon.com)

- Oyun iki yerde yayında: **GitHub Pages** (ayyildiz-kizilelma-game.github.io) ve **Hostinger** (game.astakyon.com/ay-yildiz).
- **Otomatik yayın (8 Aralık 2026):** bu deponun GitHub ayarlarında (Settings → Webhooks) Hostinger'ın dağıtım adresine giden bir webhook var. `main` dalına her gönderimde (push) Hostinger, `game/ay-yildiz` klasörünü kendiliğinden günceller. Elle bir şey yapmak gerekmez.
- Çalışmazsa: hPanel → Gelişmiş → Git → `game/ay-yildiz` satırındaki ⋮ → **Dağıt**.
- Kontrol: `https://game.astakyon.com/ay-yildiz/version.json` dosyasındaki sürüm, `version.json` ile aynı olmalı.
