import React from 'react';

const FOUNDERS = [
  {
    initials: 'DV',
    name: 'Dai Viet',
    role: 'Sáng lập viên',
    quote: 'Công nghệ sinh ra là để phụng sự việc học, mở ra cơ hội bình đẳng cho mọi sĩ tử.',
    fbUrl: 'https://www.facebook.com/profile.php?id=61593642533783',
  },
  {
    initials: 'GZ',
    name: 'GithuZ',
    role: 'Đồng sáng lập',
    quote: 'Tối ưu từng dòng mã để mang lại cho học sinh trải nghiệm học tập mượt mà nhất.',
    fbUrl: 'https://www.facebook.com/dai.viet.358321/',
  },
];

export const CoFounders: React.FC = () => (
  <section id="co-founders" className="hh-section" aria-labelledby="founders-title">
    <div className="hh-founder-row">
      {FOUNDERS.map((f) => (
        <div key={f.initials} className="hh-founder-card">
          <div className="hh-founder-initials">{f.initials}</div>
          <h4 className="hh-founder-name">{f.name}</h4>
          <p className="hh-founder-role">{f.role}</p>
          <a href={f.fbUrl} target="_blank" rel="noopener noreferrer" className="hh-founder-fb">
            [Facebook]({f.fbUrl})
          </a>
          <blockquote className="hh-founder-quote">“{f.quote}”</blockquote>
        </div>
      ))}
    </div>
  </section>
);

export default CoFounders;
