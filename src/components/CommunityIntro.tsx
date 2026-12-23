import React from 'react';
import { Award, MessageSquare, Check, ArrowUpRight, GraduationCap, Database } from 'lucide-react';
import { Reveal } from './hh/Reveal';
import { SpotSurface } from './hh/Controls';

const KHOAHOC_URL = 'https://github.com/DaiVietForWork-81/khoahoc';

const SIDE_PILLARS = [
  {
    icon: Award,
    badge: 'Đóng góp học thuật',
    title: 'Chia sẻ & ghi nhận tác giả',
    desc: 'Tài liệu do thành viên cùng chia sẻ và sắp xếp trong cộng đồng để mọi người ôn tập nhanh và rõ nguồn.',
    features: ['Ghi nhận người đóng góp', 'Phân loại rõ ràng', 'Miễn phí 100%'],
    tone: 'pink',
    preset: 'slide-r' as const,
  },
  {
    icon: Database,
    badge: 'Kiểm duyệt tài liệu',
    title: 'Học liệu chuẩn hóa',
    desc: 'Hướng tới sắp xếp đề thi và chuyên đề theo môn học, khối lớp, năm học và trường/sở bám chương trình GDPT 2018.',
    features: ['Bám cấu trúc 2025', 'Đầy đủ khối lớp', 'Theo môn & chuyên đề'],
    tone: 'cyan',
    preset: 'slide-r' as const,
  },
];

export const CommunityIntro: React.FC = () => {
  return (
    <section id="community-intro" className="hh-section" aria-labelledby="eco-title">
      <div className="hh-section-head">
        <Reveal as="h3" id="eco-title" preset="fade" className="hh-section-title">
          Orbit — LEARN · CHILL · CONNECT
        </Reveal>
        <Reveal as="p" preset="fade" delay={80} className="hh-section-sub">
          Mỗi người có một quỹ đạo riêng, nhưng chúng ta gặp nhau tại Orbit để học hỏi, giữ nhịp thư giãn hợp lý và đồng hành qua mùa thi.
        </Reveal>
      </div>

      <div className="hh-eco-grid">
        <Reveal preset="panel" className="hh-eco-main-wrap">
          <SpotSurface className="hh-card hh-card--hero hh-eco-main hh-lift" data-ui="orbit-courses" spotColor="rgba(255, 60, 166, 0.16)">
            <div className="hh-card-top">
              <span className="hh-icon-tile hh-tone-violet">
                <GraduationCap className="w-6 h-6 hh-nudge" aria-hidden="true" />
              </span>
              <h4 className="hh-card-title hh-card-title--lg">Kho Khóa Học Mở (KhoaHoc)</h4>
            </div>
            <p className="hh-card-text">
              Phân hệ khóa học được tách thành repo độc lập để dễ đóng góp nội dung bài đọc, lộ trình A00/D01 và quiz luyện tập chuẩn 2018.
            </p>
            <ul className="hh-checks">
              <li><Check aria-hidden="true" />Lộ trình học theo khối &amp; môn trọng tâm</li>
              <li><Check aria-hidden="true" />Bài đọc ngắn gọn kèm quiz tự chấm</li>
              <li><Check aria-hidden="true" />Mã nguồn mở, miễn phí hoàn toàn</li>
            </ul>
            <div className="hh-vault" aria-hidden="true">
              {Array.from({ length: 24 }, (_, i) => (
                <span key={i} style={{ ['--i' as string]: i }} />
              ))}
            </div>
            <div className="hh-eco-main-foot">
              <p className="hh-eco-stat hh-eco-stat--muted">Triển khai tách biệt tại repo KhoaHoc</p>
              <a
                href={KHOAHOC_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="hh-inline-cta"
              >
                Mở repo KhoaHoc
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                <span className="sr-only"> (mở tab mới)</span>
              </a>
            </div>
          </SpotSurface>
        </Reveal>

        <div className="hh-eco-side">
          {SIDE_PILLARS.map((p, i) => {
            const Icon = p.icon;
            return (
              <Reveal key={p.title} preset={p.preset} delay={120 + i * 90}>
                <SpotSurface className="hh-card hh-lift" data-ui="orbit-pillar" spotColor={p.tone === 'pink' ? 'rgba(255,79,203,0.16)' : 'rgba(95,214,240,0.14)'}>
                  <div className="hh-card-top">
                    <span className={`hh-icon-tile hh-tone-${p.tone}`}>
                      <Icon className="w-5 h-5 hh-nudge" aria-hidden="true" />
                    </span>
                    <h4 className="hh-card-title">{p.title}</h4>
                  </div>
                  <p className="hh-card-text">{p.desc}</p>
                  <ul className="hh-checks hh-checks--inline">
                    {p.features.map((f) => (
                      <li key={f}><Check aria-hidden="true" />{f}</li>
                    ))}
                  </ul>
                </SpotSurface>
              </Reveal>
            );
          })}
        </div>

        <Reveal preset="rise" delay={80} className="hh-eco-strip-wrap">
          <SpotSurface className="hh-card hh-eco-strip hh-lift" data-ui="orbit-community" spotColor="rgba(255, 179, 150, 0.16)">
            <span className="hh-icon-tile hh-tone-amber">
              <MessageSquare className="w-5 h-5 hh-nudge" aria-hidden="true" />
            </span>
            <div className="hh-eco-strip-body">
              <h4 className="hh-card-title">Cộng đồng ôn thi Discord &amp; Messenger</h4>
              <p className="hh-card-text">
                Đặt câu hỏi bài tập, trao đổi cách giải và giữ tinh thần học thoải mái — máy chủ Discord đang trong quá trình hoàn thiện.
              </p>
            </div>
            <ul className="hh-checks hh-checks--inline">
              <li><Check aria-hidden="true" />Hỏi bài lịch sự, rõ ràng</li>
              <li><Check aria-hidden="true" />Tán gẫu nhẹ nhàng, văn minh</li>
              <li><Check aria-hidden="true" />Discord đang hoàn thiện</li>
            </ul>
          </SpotSurface>
        </Reveal>
      </div>

      <div className="hh-metrics-band">
        <Reveal preset="fade" className="hh-metrics" as="dl" data-ui="orbit-metrics">
          <div>
            <dt>Học liệu mở</dt>
            <dd>100%</dd>
            <dd className="hh-metric-sub">Miễn phí vì học sinh Việt Nam</dd>
          </div>
          <div>
            <dt>Môn &amp; Phân ban</dt>
            <dd>10+</dd>
            <dd className="hh-metric-sub">THCS, THPT, HSG &amp; ĐGNL</dd>
          </div>
          <div>
            <dt>Tinh thần</dt>
            <dd>3 chữ</dd>
            <dd className="hh-metric-sub">LEARN · CHILL · CONNECT</dd>
          </div>
        </Reveal>

        <Reveal preset="fade" delay={120} className="hh-eco-plate">
          <img
            src="/orbit_logo_transparent.png"
            alt="Biểu trưng quỹ đạo tri thức Orbit | Vietnam"
            width={140}
            height={140}
            loading="lazy"
            decoding="async"
            className="hh-eco-banner-img"
          />
          <div className="hh-mission-copy" data-ui="orbit-mission">
            <p className="hh-mission-quote">“Không ai phải bước vào phòng thi một mình.”</p>
            <p className="hh-mission-sub">
              Dù bạn ôn thi vào 10 hay Tốt nghiệp THPT, theo đuổi thuật toán hay Toán, Văn, Ngoại ngữ, Orbit luôn đồng hành cùng bạn.
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
};

export default CommunityIntro;
