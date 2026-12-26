import React from 'react';
import { ExternalLink } from 'lucide-react';
import { PixelMark } from './hh/PixelMark';
import { PixelButton } from './hh/Controls';
import { Reveal } from './hh/Reveal';
import { DiscordGlyph } from './hh/BrandGlyphs';

const LINKS = [
  { href: '#hero', label: 'Trang chủ' },
  { href: '#chapter-learn', label: 'Lịch thi' },
  { href: '#community-intro', label: 'Giới thiệu' },
  { href: '#community-channels', label: 'Cộng đồng' },
  { href: '#co-founders', label: 'Đồng sáng lập' },
];

export const Footer: React.FC = () => (
  <footer className="hh-footer">
    <div className="hh-footer-cta">
      <Reveal as="p" preset="rise" className="hh-footer-cta-title">
        Những con đường khác nhau. Cùng một quỹ đạo.
      </Reveal>
      <Reveal preset="fade" delay={200}>
        <PixelButton
          variant="primary"
          magnetic
          href="https://discord.gg/D34HX87bGe"
          target="_blank"
          rel="noopener noreferrer"
          icon={<DiscordGlyph className="w-4 h-4" />}
          trailing={<ExternalLink className="w-4 h-4" aria-hidden="true" />}
        >
          Tham gia Discord (đang hoàn thiện)
          <span className="sr-only"> (mở tab mới)</span>
        </PixelButton>
      </Reveal>
    </div>

    <div className="hh-footer-base">
      <div className="hh-footer-brand">
        <div className="hh-footer-brand-row">
          <PixelMark className="hh-footer-mark" />
          <span className="hh-footer-name">Orbit</span>
        </div>
        <p className="hh-footer-tagline">
          <span className="hh-word-learn">LEARN</span> · <span className="hh-word-chill">CHILL</span> ·{' '}
          <span className="hh-word-connect">CONNECT</span>
        </p>
        <p className="hh-fine">Different paths. One orbit. · Đồng sáng lập: Dai Viet, GithuZ</p>
      </div>

      <nav aria-label="Liên kết chân trang">
        <ul className="hh-footer-links">
          {LINKS.map((l) => (
            <li key={l.href}>
              <a href={l.href} className="hh-link">
                {l.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <p className="hh-footer-copy">
        © 2026 Orbit. Phụng sự thế hệ sĩ tử Việt Nam.
      </p>
    </div>
  </footer>
);

export default Footer;
