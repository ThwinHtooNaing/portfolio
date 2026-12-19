export const origin = 'https://www.thwinhtoonaing.me'
export const owner = 'Thwin Htoo Naing'
export const tabTitle = (page?: string) => (page ? page + ' | ' : '') + 'Thwin H. Naing'
export const github = 'https://github.com/ThwinHtooNaing'
export const linkedin = 'https://www.linkedin.com/in/thwin-htoo-naing-a5075b17b/'
export const skillSets = [
  { key: 'backend', items: ['Java', 'Spring Boot', 'Spring Security', 'JPA', 'Python'] },
  { key: 'data', items: ['MySQL', 'SQL', 'Cloudflare R2', 'Linux'] },
  {
    key: 'web',
    items: [
      'Flutter',
      'Dart',
      'JavaScript',
      'React',
      'Next.js',
      'CSS Modules',
      'Thymeleaf',
      'Streamlit',
    ],
  },
  { key: 'testing', items: ['JUnit', 'Mockito', 'Maven', 'Git'] },
] as const

export const techIcons: Partial<Record<string, string>> = {
  'Next.js': 'nextjs',
  React: 'react',
  'CSS Modules': 'cssmodules',
  mysql2: 'mysql',
  bcrypt: 'bcrypt',
  jsPDF: 'jspdf',
  qrcode: 'qrcode',
  Java: 'java',
  'Java 21': 'java',
  'Spring Boot': 'springboot',
  'Spring Security': 'springsecurity',
  'Spring MVC': 'spring',
  'Spring Data JPA': 'spring',
  JPA: 'database',
  SQL: 'database',
  MySQL: 'mysql',
  'Cloudflare R2': 'cloudflare',
  Linux: 'linux',
  Flutter: 'flutter',
  Dart: 'dart',
  JavaScript: 'javascript',
  Thymeleaf: 'thymeleaf',
  Python: 'python',
  Streamlit: 'streamlit',
  JUnit: 'junit',
  Mockito: 'mockito',
  Maven: 'maven',
  Git: 'git',
  ClamAV: 'shield',
  JWT: 'jsonwebtokens',
  'Statistical NLP': 'language',
}
