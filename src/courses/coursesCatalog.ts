/**
 * src/courses/coursesCatalog.ts
 * Dữ liệu khung (Phần thô / Scaffold) cho Phân hệ Khóa Học Orbit.
 * Tự động đồng bộ thời gian thực (Runtime Sync) từ:
 *   https://raw.githubusercontent.com/DaiVietForWork-81/khoahoc/main/data/courses.json
 *
 * Người phụ trách phát triển Khóa Học chỉ cần làm việc trên repo độc lập:
 *   https://github.com/DaiVietForWork-81/khoahoc
 */

import { CourseItem, CourseLesson, CoursesCatalogPayload } from './types';

const YT_ID_RE = /^[\w-]{6,20}$/;

export function toSafeYoutubeEmbedUrl(raw?: string): string | null {
  if (!raw) return null;
  try {
    const u = new URL(raw);
    if (u.protocol !== 'https:') return null;
    const host = u.hostname.toLowerCase();
    let id: string | null = null;
    if (host === 'youtu.be') {
      id = u.pathname.slice(1).split('/')[0] || null;
    } else if (
      host === 'youtube.com' ||
      host === 'www.youtube.com' ||
      host === 'm.youtube.com' ||
      host === 'www.youtube-nocookie.com'
    ) {
      if (u.pathname === '/watch') id = u.searchParams.get('v');
      else if (u.pathname.startsWith('/embed/') || u.pathname.startsWith('/shorts/')) {
        id = u.pathname.split('/')[2] || null;
      }
    }
    return id && YT_ID_RE.test(id) ? `https://www.youtube-nocookie.com/embed/${id}` : null;
  } catch {
    return null;
  }
}

export function isSafeHttpUrl(raw?: string): boolean {
  if (!raw) return false;
  try {
    const u = new URL(raw);
    return u.protocol === 'https:' || u.protocol === 'http:';
  } catch {
    return false;
  }
}

export function isValidQuizLesson(lesson: CourseLesson): boolean {
  const q = lesson.quiz;
  if (!q || !Array.isArray(q.questions) || q.questions.length === 0) return false;
  return q.questions.every(
    (item) =>
      item &&
      typeof item.id === 'string' &&
      typeof item.question === 'string' &&
      typeof item.answer === 'string' &&
      Array.isArray(item.options) &&
      item.options.length >= 2 &&
      item.options.every((o) => o && typeof o.key === 'string' && typeof o.text === 'string') &&
      item.options.some((o) => o.key === item.answer),
  );
}

export function isLessonUsable(lesson: CourseLesson): boolean {
  if (lesson.type === 'video') return Boolean(toSafeYoutubeEmbedUrl(lesson.videoUrl));
  if (lesson.type === 'document') return isSafeHttpUrl(lesson.documentUrl);
  if (lesson.type === 'quiz') return isValidQuizLesson(lesson);
  return false;
}

export function hasUsableLessons(course: CourseItem): boolean {
  return Array.isArray(course.chapters) && course.chapters.some((ch) => Array.isArray(ch.lessons) && ch.lessons.some(isLessonUsable));
}

function sanitizeCatalogPayload(data: unknown): CoursesCatalogPayload | null {
  if (!data || typeof data !== 'object') return null;
  const raw = data as Partial<CoursesCatalogPayload>;
  if (!Array.isArray(raw.courses) || !Array.isArray(raw.subjects)) return null;
  const paths = Array.isArray(raw.paths)
    ? raw.paths.filter(
        (p) =>
          p &&
          typeof p.id === 'string' &&
          typeof p.title === 'string' &&
          Array.isArray(p.courseIds) &&
          p.courseIds.every((cid) => typeof cid === 'string'),
      )
    : undefined;
  const courses = raw.courses
    .filter((c): c is CourseItem => Boolean(c) && typeof c === 'object' && typeof c.id === 'string')
    .map((c) => ({
      ...c,
      chapters: Array.isArray(c.chapters)
        ? c.chapters
            .filter((ch) => Boolean(ch) && typeof ch === 'object' && typeof ch.id === 'string')
            .map((ch) => ({
              ...ch,
              lessons: Array.isArray(ch.lessons)
                ? ch.lessons
                    .filter((ls) => Boolean(ls) && typeof ls === 'object' && typeof ls.id === 'string')
                    .map((ls) =>
                      ls.type === 'quiz' && !isValidQuizLesson(ls) ? { ...ls, quiz: undefined } : ls,
                    )
                : [],
            }))
        : [],
    }));
  return {
    version: typeof raw.version === 'string' ? raw.version : '1.0.0',
    updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : '',
    repoUrl: typeof raw.repoUrl === 'string' ? raw.repoUrl : KHOAHOC_REPO_URL,
    subjects: raw.subjects,
    courses,
    ...(paths ? { paths } : {}),
  };
}

export const KHOAHOC_REPO_URL = 'https://github.com/DaiVietForWork-81/khoahoc';
export const KHOAHOC_RAW_JSON_URL =
  'https://raw.githubusercontent.com/DaiVietForWork-81/khoahoc/main/data/courses.json';

const STORAGE_CACHE_KEY = 'orbit_khoahoc_catalog_v1';

export const DEFAULT_COURSES_CATALOG: CoursesCatalogPayload = {
  "version": "1.0.0-scaffold",
  "updatedAt": "2026-12-20",
  "repoUrl": "https://github.com/DaiVietForWork-81/khoahoc",
  "paths": [
    {
      "id": "thpt-a00",
      "title": "Ôn thi A00 · Toán – Lí – Hóa",
      "courseIds": [
        "course-toan-12-2025",
        "course-ly-12-2025",
        "course-hoa-12-iupac"
      ]
    },
    {
      "id": "thpt-d01",
      "title": "Ôn thi D01 · Toán – Văn – Anh",
      "courseIds": [
        "course-toan-12-2025",
        "course-van-12-doc-hieu",
        "course-anh-12-chuyen"
      ]
    }
  ],
  "subjects": [
    {
      "id": "TOAN",
      "name": "Toán học",
      "shortName": "Toán",
      "accentColor": "#FF4FCB",
      "description": "Giải tích, Hình học không gian, Xác suất thống kê & Toán Chuyên.",
      "gradeRange": "Lớp 6–12 · THPT 2025",
      "totalCourses": 2
    },
    {
      "id": "VAN",
      "name": "Ngữ văn",
      "shortName": "Ngữ văn",
      "accentColor": "#F472B6",
      "description": "Đọc hiểu văn bản ngoài SGK, Nghị luận xã hội & Nghị luận văn học.",
      "gradeRange": "Lớp 6–12 · GDPT 2018",
      "totalCourses": 1
    },
    {
      "id": "ANH",
      "name": "Tiếng Anh",
      "shortName": "Tiếng Anh",
      "accentColor": "#38BDF8",
      "description": "Ngữ pháp trọng tâm, Từ vựng học thuật, Đọc hiểu & Luyện thi Chuyên Anh.",
      "gradeRange": "Lớp 6–12 · IELTS / THPT",
      "totalCourses": 1
    },
    {
      "id": "LY",
      "name": "Vật lí",
      "shortName": "Vật lí",
      "accentColor": "#60A5FA",
      "description": "Vật lí nhiệt, Khí lí tưởng, Từ trường & Vật lí hạt nhân chuẩn 2025.",
      "gradeRange": "Lớp 10–12 · HSG",
      "totalCourses": 1
    },
    {
      "id": "HOA",
      "name": "Hóa học",
      "shortName": "Hóa học",
      "accentColor": "#34D399",
      "description": "Danh pháp IUPAC mới, Ester - Lipid, Hợp chất chứa Nitrogen & Điện phân.",
      "gradeRange": "Lớp 10–12 · HSG",
      "totalCourses": 1
    },
    {
      "id": "TIN",
      "name": "Tin học & Thuật toán",
      "shortName": "Tin học",
      "accentColor": "#FBBF24",
      "description": "Cấu trúc dữ liệu, Quy hoạch động, Đồ thị C++ & Tin học ứng dụng.",
      "gradeRange": "THCS – Chuyên Tin",
      "totalCourses": 1
    },
    {
      "id": "SINH",
      "name": "Sinh học",
      "shortName": "Sinh học",
      "accentColor": "#A78BFA",
      "description": "Cơ chế di truyền phân tử, Quy luật di truyền, Tiến hóa & Sinh thái.",
      "gradeRange": "Lớp 10–12 · THPT",
      "totalCourses": 1
    },
    {
      "id": "SU_DIA",
      "name": "Lịch sử & Địa lí",
      "shortName": "Sử - Địa",
      "accentColor": "#FB923C",
      "description": "Lịch sử Việt Nam hiện đại, Địa lí tự nhiên & Kinh tế - xã hội.",
      "gradeRange": "Lớp 6–12 · THPT",
      "totalCourses": 1
    }
  ],
  "courses": [
    {
      "id": "course-toan-12-2025",
      "slug": "toan-12-chinh-phuc-cau-truc-2025",
      "title": "Toán 12 · Chinh Phục Đề Thi Cấu Trúc Mới 3 Phần (GDPT 2018)",
      "subjectId": "TOAN",
      "grade": "12",
      "level": "Vận dụng",
      "instructor": "Ban Chuyên Môn Toán Orbit (Khung Thô)",
      "durationHours": 36,
      "lessonsCount": 24,
      "status": "draft",
      "summary": "Khung khóa học mẫu môn Toán 12: Khảo sát hàm số, Nguyên hàm - Tích phân ứng dụng thực tế, Hình Oxyz và Xác suất có điều kiện.",
      "tags": [
        "Toán 12",
        "Chuẩn 2025",
        "Đúng/Sai",
        "Trả lời ngắn"
      ],
      "updatedAt": "2026-11-01",
      "chapters": [
        {
          "id": "ch-toan-1",
          "title": "Chương 1: Ứng dụng đạo hàm để khảo sát hàm số & Bài toán thực tế",
          "lessons": [
            {
              "id": "ls-toan-1",
              "index": 1,
              "title": "Bài 1: Tính đơn điệu và cực trị của hàm số (Khung bài giảng mẫu)",
              "durationMinutes": 45,
              "type": "video",
              "isFreePreview": true
            },
            {
              "id": "ls-toan-2",
              "index": 2,
              "title": "Bài 2: Tối ưu hóa thực tiễn với Giá trị lớn nhất - nhỏ nhất",
              "durationMinutes": 50,
              "type": "document"
            },
            {
              "id": "ls-toan-3",
              "index": 3,
              "title": "Bài 3: Luyện tập cụm câu hỏi Đúng/Sai & Trả lời ngắn Chương 1",
              "durationMinutes": 30,
              "type": "quiz",
              "quiz": {
                "passScorePercent": 75,
                "questions": [
                  {
                    "id": "t1",
                    "question": "Đạo hàm của hàm số f(x) = x³ − 3x + 2 là:",
                    "options": [
                      {
                        "key": "A",
                        "text": "3x² − 3"
                      },
                      {
                        "key": "B",
                        "text": "3x² + 2"
                      },
                      {
                        "key": "C",
                        "text": "x² − 3"
                      },
                      {
                        "key": "D",
                        "text": "3x − 3"
                      }
                    ],
                    "answer": "A",
                    "explanation": "Áp dụng (xⁿ)′ = n·xⁿ⁻¹ và đạo hàm hằng số bằng 0."
                  },
                  {
                    "id": "t2",
                    "question": "Hàm số y = −x³ + 3x đạt cực đại tại điểm nào?",
                    "options": [
                      {
                        "key": "A",
                        "text": "x = −1"
                      },
                      {
                        "key": "B",
                        "text": "x = 0"
                      },
                      {
                        "key": "C",
                        "text": "x = 1"
                      },
                      {
                        "key": "D",
                        "text": "x = 3"
                      }
                    ],
                    "answer": "C",
                    "explanation": "y′ = −3x² + 3 = 0 ⇔ x = ±1; vì y″(1) = −6 < 0 nên x = 1 là cực đại."
                  },
                  {
                    "id": "t3",
                    "question": "Đường tiệm cận đứng của đồ thị y = (2x + 1)/(x − 3) là:",
                    "options": [
                      {
                        "key": "A",
                        "text": "y = 2"
                      },
                      {
                        "key": "B",
                        "text": "x = 3"
                      },
                      {
                        "key": "C",
                        "text": "x = −1/2"
                      },
                      {
                        "key": "D",
                        "text": "x = −3"
                      }
                    ],
                    "answer": "B",
                    "explanation": "Mẫu số bằng 0 khi x = 3 và tử số khác 0 tại x = 3."
                  },
                  {
                    "id": "t4",
                    "question": "Giá trị của tích phân ∫₀¹ 2x dx bằng:",
                    "options": [
                      {
                        "key": "A",
                        "text": "0"
                      },
                      {
                        "key": "B",
                        "text": "1/2"
                      },
                      {
                        "key": "C",
                        "text": "2"
                      },
                      {
                        "key": "D",
                        "text": "1"
                      }
                    ],
                    "answer": "D",
                    "explanation": "Nguyên hàm của 2x là x², nên [x²]₀¹ = 1² − 0² = 1."
                  }
                ]
              }
            }
          ]
        },
        {
          "id": "ch-toan-2",
          "title": "Chương 2: Vectơ và Hệ trục tọa độ trong không gian Oxyz",
          "lessons": [
            {
              "id": "ls-toan-4",
              "index": 4,
              "title": "Bài 4: Phương trình mặt phẳng, đường thẳng và mặt cầu",
              "durationMinutes": 45,
              "type": "video"
            }
          ]
        }
      ]
    },
    {
      "id": "course-van-12-doc-hieu",
      "slug": "ngu-van-12-doc-hieu-nghi-luan",
      "title": "Ngữ Văn 12 · Tư Duy Đọc Hiểu Ngữ Liệu Ngoài SGK & Viết Nghị Luận",
      "subjectId": "VAN",
      "grade": "12",
      "level": "Vận dụng",
      "instructor": "Ban Chuyên Môn Ngữ Văn Orbit (Khung Thô)",
      "durationHours": 24,
      "lessonsCount": 16,
      "status": "draft",
      "summary": "Khung khóa học mẫu môn Ngữ Văn: Phương pháp giải nhanh 5 câu Đọc hiểu theo thể loại và kỹ thuật viết đoạn văn 200 chữ / bài văn 600 chữ.",
      "tags": [
        "Ngữ văn 12",
        "Ngữ liệu mới",
        "Nghị luận văn học"
      ],
      "updatedAt": "2026-11-01",
      "chapters": [
        {
          "id": "ch-van-1",
          "title": "Chuyên đề 1: Ma trận Đọc hiểu theo đặc trưng thể loại (Thơ, Truyện, Ký, Kịch)",
          "lessons": [
            {
              "id": "ls-van-1",
              "index": 1,
              "title": "Bài 1: Nhận diện thi pháp và biện pháp tu từ trong ngữ liệu mới",
              "durationMinutes": 40,
              "type": "video",
              "isFreePreview": true
            },
            {
              "id": "ls-van-2",
              "index": 2,
              "title": "Bài 2: Cấu trúc đoạn văn Nghị luận xã hội 200 chữ đạt điểm tối đa",
              "durationMinutes": 35,
              "type": "document"
            },
            {
              "id": "ls-van-3",
              "index": 3,
              "title": "Bài 3: Luyện tập Đọc hiểu ngữ liệu mới & Kỹ thuật viết NLXH 200 chữ",
              "durationMinutes": 25,
              "type": "quiz",
              "quiz": {
                "passScorePercent": 75,
                "questions": [
                  {
                    "id": "v1",
                    "question": "Biện pháp tu từ nào nổi bật trong câu thơ: \"Mặt trời của bắp thì nằm trên đồi / Mặt trời của mẹ, em nằm trên lưng\"?",
                    "options": [
                      {
                        "key": "A",
                        "text": "So sánh"
                      },
                      {
                        "key": "B",
                        "text": "Ẩn dụ"
                      },
                      {
                        "key": "C",
                        "text": "Hoán dụ"
                      },
                      {
                        "key": "D",
                        "text": "Nói quá"
                      }
                    ],
                    "answer": "B",
                    "explanation": "\"Mặt trời của mẹ\" là ẩn dụ chỉ đứa con — nguồn sáng, niềm tin và hi vọng của người mẹ."
                  },
                  {
                    "id": "v2",
                    "question": "Người kể chuyện xưng \"tôi\" và chỉ biết những gì mình trực tiếp chứng kiến thuộc kiểu điểm nhìn/ngôi kể nào?",
                    "options": [
                      {
                        "key": "A",
                        "text": "Ngôi thứ nhất, điểm nhìn hạn tri"
                      },
                      {
                        "key": "B",
                        "text": "Ngôi thứ nhất, điểm nhìn toàn tri"
                      },
                      {
                        "key": "C",
                        "text": "Ngôi thứ ba, điểm nhìn toàn tri"
                      },
                      {
                        "key": "D",
                        "text": "Ngôi thứ hai, điểm nhìn bên ngoài"
                      }
                    ],
                    "answer": "A",
                    "explanation": "Xưng \"tôi\" là ngôi thứ nhất; chỉ kể trong giới hạn nhận thức của nhân vật là điểm nhìn hạn tri."
                  },
                  {
                    "id": "v3",
                    "question": "Trong đoạn văn nghị luận xã hội 200 chữ, phần nào giúp làm rõ vấn đề và thuyết phục người đọc bằng thực tế?",
                    "options": [
                      {
                        "key": "A",
                        "text": "Câu mở đoạn"
                      },
                      {
                        "key": "B",
                        "text": "Giải thích từ khóa"
                      },
                      {
                        "key": "C",
                        "text": "Dẫn chứng cụ thể và phân tích"
                      },
                      {
                        "key": "D",
                        "text": "Câu kết đoạn"
                      }
                    ],
                    "answer": "C",
                    "explanation": "Dẫn chứng tiêu biểu gắn với lí lẽ phân tích tạo sức thuyết phục cao nhất cho lập luận."
                  },
                  {
                    "id": "v4",
                    "question": "Thao tác lập luận dùng để bác bỏ một quan điểm lệch lạc, thiếu căn cứ là:",
                    "options": [
                      {
                        "key": "A",
                        "text": "Phân tích"
                      },
                      {
                        "key": "B",
                        "text": "Bình luận"
                      },
                      {
                        "key": "C",
                        "text": "Bác bỏ"
                      },
                      {
                        "key": "D",
                        "text": "So sánh"
                      }
                    ],
                    "answer": "C",
                    "explanation": "Bác bỏ là thao tác dùng lí lẽ và bằng chứng để chỉ ra chỗ sai, từ đó khẳng định quan điểm đúng."
                  }
                ]
              }
            }
          ]
        }
      ]
    },
    {
      "id": "course-anh-12-chuyen",
      "slug": "tieng-anh-12-luyen-thi-thpt-chuyen",
      "title": "Tiếng Anh 12 & Chuyên Anh · Reading Comprehension, Collocations & Word Form",
      "subjectId": "ANH",
      "grade": "12",
      "level": "Vận dụng cao & HSG",
      "instructor": "Ban Chuyên Môn Ngoại Ngữ Orbit (Khung Thô)",
      "durationHours": 30,
      "lessonsCount": 20,
      "status": "draft",
      "summary": "Khung khóa học mẫu môn Tiếng Anh: Đọc điền khuyết thông báo/tờ rơi, sắp xếp hội thoại, đọc hiểu học thuật 8–10 câu và Word Formation.",
      "tags": [
        "Tiếng Anh 12",
        "Chuyên Anh",
        "Word Form",
        "Reading"
      ],
      "updatedAt": "2026-11-01",
      "chapters": [
        {
          "id": "ch-anh-1",
          "title": "Module 1: Cloze Test & Sắp xếp đoạn hội thoại / thư tín chuẩn đề minh họa 2025",
          "lessons": [
            {
              "id": "ls-anh-1",
              "index": 1,
              "title": "Bài 1: Chiến thuật xử lý bài đọc thông báo & quảng cáo (Announcement/Leaflet)",
              "durationMinutes": 40,
              "type": "video",
              "isFreePreview": true
            },
            {
              "id": "ls-anh-2",
              "index": 2,
              "title": "Bài 2: 200 cụm Collocations & Phrasal Verbs trọng tâm Lớp 12",
              "durationMinutes": 45,
              "type": "document"
            },
            {
              "id": "ls-anh-3",
              "index": 3,
              "title": "Bài 3: Practice Quiz — Collocations, Phrasal Verbs & Word Form",
              "durationMinutes": 25,
              "type": "quiz",
              "quiz": {
                "passScorePercent": 75,
                "questions": [
                  {
                    "id": "a1",
                    "question": "Choose the best collocation: Regular exercise can ____ a significant difference to your mental health.",
                    "options": [
                      {
                        "key": "A",
                        "text": "do"
                      },
                      {
                        "key": "B",
                        "text": "make"
                      },
                      {
                        "key": "C",
                        "text": "take"
                      },
                      {
                        "key": "D",
                        "text": "give"
                      }
                    ],
                    "answer": "B",
                    "explanation": "The fixed collocation is \"make a difference (to sth/sb)\"."
                  },
                  {
                    "id": "a2",
                    "question": "The committee decided to ____ the outdoor event until next Sunday because of the heavy storm.",
                    "options": [
                      {
                        "key": "A",
                        "text": "put off"
                      },
                      {
                        "key": "B",
                        "text": "turn up"
                      },
                      {
                        "key": "C",
                        "text": "give in"
                      },
                      {
                        "key": "D",
                        "text": "carry out"
                      }
                    ],
                    "answer": "A",
                    "explanation": "\"put off\" means to postpone something to a later time."
                  },
                  {
                    "id": "a3",
                    "question": "Word form: The new solar system is both affordable and environmentally ____.",
                    "options": [
                      {
                        "key": "A",
                        "text": "sustain"
                      },
                      {
                        "key": "B",
                        "text": "sustainability"
                      },
                      {
                        "key": "C",
                        "text": "sustainable"
                      },
                      {
                        "key": "D",
                        "text": "sustainably"
                      }
                    ],
                    "answer": "C",
                    "explanation": "After linking verb \"is\" and parallel with adjective \"affordable\", an adjective (\"sustainable\") is required."
                  },
                  {
                    "id": "a4",
                    "question": "____ his tight schedule, Minh still sets aside thirty minutes every evening for vocabulary review.",
                    "options": [
                      {
                        "key": "A",
                        "text": "Although"
                      },
                      {
                        "key": "B",
                        "text": "Despite"
                      },
                      {
                        "key": "C",
                        "text": "Because"
                      },
                      {
                        "key": "D",
                        "text": "However"
                      }
                    ],
                    "answer": "B",
                    "explanation": "\"Despite\" is followed by a noun phrase (\"his tight schedule\"), whereas \"Although\" requires a clause."
                  }
                ]
              }
            }
          ]
        }
      ]
    },
    {
      "id": "course-ly-12-2025",
      "slug": "vat-li-12-nhiet-khi-hat-nhan",
      "title": "Vật Lí 12 · Vật Lí Nhiệt, Khí Lí Tưởng, Từ Trường & Hạt Nhân",
      "subjectId": "LY",
      "grade": "12",
      "level": "Vận dụng",
      "instructor": "Ban Chuyên Môn KHTN Orbit (Khung Thô)",
      "durationHours": 28,
      "lessonsCount": 18,
      "status": "draft",
      "summary": "Khung khóa học mẫu môn Vật Lí 12 theo chương trình mới: Nhiệt học, Phương trình trạng thái khí lí tưởng và cảm ứng điện từ.",
      "tags": [
        "Vật lí 12",
        "Vật lí nhiệt",
        "Khí lí tưởng"
      ],
      "updatedAt": "2026-11-01",
      "chapters": [
        {
          "id": "ch-ly-1",
          "title": "Chương 1: Vật lí nhiệt & Nội năng",
          "lessons": [
            {
              "id": "ls-ly-1",
              "index": 1,
              "title": "Bài 1: Định luật I Nhiệt động lực học và nhiệt dung riêng",
              "durationMinutes": 45,
              "type": "video",
              "isFreePreview": true
            },
            {
              "id": "ls-ly-2",
              "index": 2,
              "title": "Quiz nhanh: Vật lí nhiệt, Khí & Hạt nhân",
              "durationMinutes": 10,
              "type": "quiz",
              "isFreePreview": true,
              "quiz": {
                "passScorePercent": 75,
                "questions": [
                  {
                    "id": "l1",
                    "question": "Biểu thức định luật I nhiệt động lực học (vật nhận công A, nhận nhiệt lượng Q) là:",
                    "options": [
                      {
                        "key": "A",
                        "text": "ΔU = A + Q"
                      },
                      {
                        "key": "B",
                        "text": "ΔU = A − Q"
                      },
                      {
                        "key": "C",
                        "text": "ΔU = Q − A"
                      },
                      {
                        "key": "D",
                        "text": "ΔU = A · Q"
                      }
                    ],
                    "answer": "A",
                    "explanation": "Độ biến thiên nội năng bằng tổng công và nhiệt lượng vật nhận được."
                  },
                  {
                    "id": "l2",
                    "question": "Trong quá trình đẳng nhiệt của một lượng khí lí tưởng xác định, đại lượng không đổi là:",
                    "options": [
                      {
                        "key": "A",
                        "text": "p / T"
                      },
                      {
                        "key": "B",
                        "text": "p · V"
                      },
                      {
                        "key": "C",
                        "text": "V / T"
                      },
                      {
                        "key": "D",
                        "text": "p · T"
                      }
                    ],
                    "answer": "B",
                    "explanation": "Theo định luật Boyle, khi nhiệt độ không đổi thì tích p·V là hằng số."
                  },
                  {
                    "id": "l3",
                    "question": "Đơn vị đo cảm ứng từ B trong hệ SI là:",
                    "options": [
                      {
                        "key": "A",
                        "text": "Weber (Wb)"
                      },
                      {
                        "key": "B",
                        "text": "Ampere (A)"
                      },
                      {
                        "key": "C",
                        "text": "Tesla (T)"
                      },
                      {
                        "key": "D",
                        "text": "Volt (V)"
                      }
                    ],
                    "answer": "C",
                    "explanation": "Cảm ứng từ có đơn vị Tesla (T); Weber là đơn vị từ thông."
                  },
                  {
                    "id": "l4",
                    "question": "Hạt nhân ¹⁴₆C có bao nhiêu neutron?",
                    "options": [
                      {
                        "key": "A",
                        "text": "6"
                      },
                      {
                        "key": "B",
                        "text": "14"
                      },
                      {
                        "key": "C",
                        "text": "20"
                      },
                      {
                        "key": "D",
                        "text": "8"
                      }
                    ],
                    "answer": "D",
                    "explanation": "Số neutron N = A − Z = 14 − 6 = 8."
                  }
                ]
              }
            }
          ]
        }
      ]
    },
    {
      "id": "course-hoa-12-iupac",
      "slug": "hoa-hoc-12-danh-phap-iupac-huu-co",
      "title": "Hóa Học 12 · Ester - Lipid, Amine - Amino Acid & Phức Chất (IUPAC)",
      "subjectId": "HOA",
      "grade": "12",
      "level": "Vận dụng",
      "instructor": "Ban Chuyên Môn Hóa Học Orbit (Khung Thô)",
      "durationHours": 28,
      "lessonsCount": 18,
      "status": "draft",
      "summary": "Khung khóa học mẫu môn Hóa Học 12: Chuẩn hóa danh pháp tiếng Anh IUPAC, bài toán thực nghiệm xà phòng hóa, pin điện và phức chất.",
      "tags": [
        "Hóa học 12",
        "IUPAC",
        "Hữu cơ & Phức chất"
      ],
      "updatedAt": "2026-11-01",
      "chapters": [
        {
          "id": "ch-hoa-1",
          "title": "Chương 1: Ester – Lipid và Chất giặt rửa",
          "lessons": [
            {
              "id": "ls-hoa-1",
              "index": 1,
              "title": "Bài 1: Danh pháp IUPAC và phản ứng thủy phân Ester",
              "durationMinutes": 45,
              "type": "video",
              "isFreePreview": true
            },
            {
              "id": "ls-hoa-2",
              "index": 2,
              "title": "Quiz nhanh: Ester, Carbohydrate & Amine",
              "durationMinutes": 10,
              "type": "quiz",
              "isFreePreview": true,
              "quiz": {
                "passScorePercent": 75,
                "questions": [
                  {
                    "id": "h1",
                    "question": "Công thức cấu tạo thu gọn của ethyl acetate là:",
                    "options": [
                      {
                        "key": "A",
                        "text": "HCOOC₂H₅"
                      },
                      {
                        "key": "B",
                        "text": "CH₃COOC₂H₅"
                      },
                      {
                        "key": "C",
                        "text": "CH₃COOCH₃"
                      },
                      {
                        "key": "D",
                        "text": "C₂H₅COOCH₃"
                      }
                    ],
                    "answer": "B",
                    "explanation": "Ethyl (C₂H₅−) kết hợp gốc acetate (CH₃COO−) tạo CH₃COOC₂H₅."
                  },
                  {
                    "id": "h2",
                    "question": "Chất nào sau đây thuộc loại monosaccharide?",
                    "options": [
                      {
                        "key": "A",
                        "text": "Glucose"
                      },
                      {
                        "key": "B",
                        "text": "Saccharose"
                      },
                      {
                        "key": "C",
                        "text": "Tinh bột"
                      },
                      {
                        "key": "D",
                        "text": "Cellulose"
                      }
                    ],
                    "answer": "A",
                    "explanation": "Glucose (C₆H₁₂O₆) là monosaccharide; saccharose là disaccharide."
                  },
                  {
                    "id": "h3",
                    "question": "Dung dịch nào sau đây làm quỳ tím chuyển sang màu xanh?",
                    "options": [
                      {
                        "key": "A",
                        "text": "Acetic acid"
                      },
                      {
                        "key": "B",
                        "text": "Ethanol"
                      },
                      {
                        "key": "C",
                        "text": "Methylamine"
                      },
                      {
                        "key": "D",
                        "text": "Glucose"
                      }
                    ],
                    "answer": "C",
                    "explanation": "Methylamine (CH₃NH₂) có tính base yếu nên làm quỳ tím hóa xanh."
                  },
                  {
                    "id": "h4",
                    "question": "Tên gọi thay thế theo IUPAC của ester HCOOCH₃ là:",
                    "options": [
                      {
                        "key": "A",
                        "text": "Ethyl methanoate"
                      },
                      {
                        "key": "B",
                        "text": "Methyl ethanoate"
                      },
                      {
                        "key": "C",
                        "text": "Methyl acetate"
                      },
                      {
                        "key": "D",
                        "text": "Methyl methanoate"
                      }
                    ],
                    "answer": "D",
                    "explanation": "Gốc ancol CH₃− (methyl) + gốc acid HCOO− (methanoate)."
                  }
                ]
              }
            }
          ]
        }
      ]
    },
    {
      "id": "course-tin-hsg-cpp",
      "slug": "tin-hoc-thuat-toan-quy-hoach-dong-do-thi",
      "title": "Chuyên Tin & HSG · Quy Hoạch Động, Đồ Thị C++ & Cấu Trúc Dữ Liệu",
      "subjectId": "TIN",
      "grade": "CHUYEN",
      "level": "Vận dụng cao & HSG",
      "instructor": "Ban Thuật Toán Orbit (Khung Thô)",
      "durationHours": 40,
      "lessonsCount": 25,
      "status": "draft",
      "summary": "Khung khóa học mẫu môn Tin Học: Độ phức tạp thuật toán, Quy hoạch động trạng thái, Segment Tree, Dijkstra và ôn thi Chuyên Tin / HSG Tỉnh.",
      "tags": [
        "Chuyên Tin",
        "C++",
        "Quy hoạch động",
        "Đồ thị"
      ],
      "updatedAt": "2026-11-01",
      "chapters": [
        {
          "id": "ch-tin-1",
          "title": "Chuyên đề 1: Quy hoạch động cơ bản đến nâng cao (Dynamic Programming)",
          "lessons": [
            {
              "id": "ls-tin-1",
              "index": 1,
              "title": "Bài 1: Tư duy công thức truy hồi & Tối ưu bộ nhớ O(N)",
              "durationMinutes": 55,
              "type": "video",
              "isFreePreview": true
            }
          ]
        }
      ]
    },
    {
      "id": "course-toan-9-vao-10",
      "slug": "toan-9-luyen-thi-vao-10-va-chuyen",
      "title": "Toán 9 Ôn Thi Vào 10 · Hệ Phương Trình, Định Lí Viète & Hình Học Đường Tròn",
      "subjectId": "TOAN",
      "grade": "THCS",
      "level": "Vận dụng",
      "instructor": "Ban Chuyên Môn THCS Orbit (Khung Thô)",
      "durationHours": 32,
      "lessonsCount": 20,
      "status": "coming_soon",
      "summary": "Khung khóa học mẫu ôn thi vào 10 công lập và chuyên: Rút gọn căn thức, bài toán thực tế, định lí Viète và tứ giác nội tiếp.",
      "tags": [
        "Toán 9",
        "Ôn thi vào 10",
        "Hình học đường tròn"
      ],
      "updatedAt": "2026-11-01",
      "chapters": [
        {
          "id": "ch-toan9-1",
          "title": "Chuyên đề 1: Phương trình bậc hai & Hệ thức Viète",
          "lessons": [
            {
              "id": "ls-toan9-1",
              "index": 1,
              "title": "Bài 1: Biến đổi biểu thức đối xứng giữa hai nghiệm x1, x2",
              "durationMinutes": 45,
              "type": "video"
            }
          ]
        }
      ]
    },
    {
      "id": "course-sinh-12-di-truyen",
      "slug": "sinh-hoc-12-co-che-di-truyen-bien-di",
      "title": "Sinh Học 12 · Di Truyền Phân Tử, Phả Hệ & Quần Thể",
      "subjectId": "SINH",
      "grade": "12",
      "level": "Vận dụng",
      "instructor": "Ban Chuyên Môn Sinh Học Orbit (Khung Thô)",
      "durationHours": 24,
      "lessonsCount": 16,
      "status": "coming_soon",
      "summary": "Khung khóa học mẫu môn Sinh học 12: Tái bản DNA, phiên mã - dịch mã, điều hòa biểu hiện gene Operon Lac và bài toán di truyền quần thể.",
      "tags": [
        "Sinh học 12",
        "Di truyền phân tử",
        "Operon Lac"
      ],
      "updatedAt": "2026-11-01",
      "chapters": []
    },
    {
      "id": "course-su-dia-12-2025",
      "slug": "lich-su-dia-li-12-trong-tam-2025",
      "title": "Lịch Sử & Địa Lí 12 · Trọng Tâm Tổ Hợp KHXH Kỳ Thi Tốt Nghiệp THPT",
      "subjectId": "SU_DIA",
      "grade": "12",
      "level": "Cơ bản",
      "instructor": "Ban Chuyên Môn KHXH Orbit (Khung Thô)",
      "durationHours": 22,
      "lessonsCount": 15,
      "status": "coming_soon",
      "summary": "Khung khóa học mẫu tổ hợp KHXH: Thế giới trong và sau Chiến tranh lạnh, ASEAN, Lịch sử đối ngoại Việt Nam và Địa lí các vùng kinh tế.",
      "tags": [
        "Lịch sử 12",
        "Địa lí 12",
        "Tổ hợp KHXH"
      ],
      "updatedAt": "2026-11-01",
      "chapters": []
    }
  ]
};

/**
 * Đọc bản cache gần nhất từ localStorage (nếu đã từng đồng bộ từ repo `khoahoc`),
 * nếu chưa có thì trả về DEFAULT_COURSES_CATALOG.
 */
export function getInitialCoursesCatalog(): CoursesCatalogPayload {
  if (typeof window === 'undefined') return DEFAULT_COURSES_CATALOG;
  try {
    const raw = window.localStorage.getItem(STORAGE_CACHE_KEY);
    if (raw) {
      const parsed = sanitizeCatalogPayload(JSON.parse(raw));
      if (parsed) {
        return parsed;
      }
    }
  } catch {
    /* ignore */
  }
  return DEFAULT_COURSES_CATALOG;
}

/**
 * Đồng bộ trực tiếp danh mục khóa học từ repo độc lập:
 *   https://github.com/DaiVietForWork-81/khoahoc (nhánh main -> data/courses.json)
 */
export async function fetchRemoteCoursesCatalog(): Promise<{
  catalog: CoursesCatalogPayload;
  syncedFromRemote: boolean;
}> {
  try {
    const res = await fetch(`${KHOAHOC_RAW_JSON_URL}?t=${Date.now()}`, {
      signal: AbortSignal.timeout(6000),
    });
    if (res.ok) {
      const clean = sanitizeCatalogPayload(await res.json());
      if (clean) {
        try {
          window.localStorage.setItem(STORAGE_CACHE_KEY, JSON.stringify(clean));
        } catch {
          /* ignore */
        }
        return { catalog: clean, syncedFromRemote: true };
      }
    }
  } catch {
    /* fallback to local scaffold */
  }
  return { catalog: getInitialCoursesCatalog(), syncedFromRemote: false };
}
