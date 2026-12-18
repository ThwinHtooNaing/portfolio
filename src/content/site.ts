export const owner = 'Thwin Htoo Naing'
export const github = 'https://github.com/ThwinHtooNaing'
export const linkedin = 'https://www.linkedin.com/in/thwin-htoo-naing-a5075b17b/'
export const languages = {en:'English',ja:'日本語',th:'ไทย'}
export type Locale = keyof typeof languages
export const copy = {
 en:{
  projects:'Projects',about:'About',contact:'Contact',intro:'Hey, I’m',role:'Java backend developer based in Thailand.',
  bio:'I build web and mobile apps with Spring Boot and Flutter, from university media sharing to clinic bookings.',
  explore:'View projects',cv:'Download CV',featured:'Selected projects',all:'All projects',read:'View case study',
  allIntro:'Five projects exploring file uploads, booking, commerce, course enrollment and language.',
  aboutTitle:'About me',aboutText:'I study Computer Science at Rangsit University in Thailand. I’m especially interested in what happens behind an app’s screen. How does a file stay private during an upload? What happens if a database write fails halfway through a booking?',
  aboutMore:'Outside class I’ve been working through Structure and Interpretation of Computer Programs. I built a circuit simulator to follow a signal through an adder and see where the delay comes from.',
  contactTitle:'Let’s get in touch.',contactText:'Message me on LinkedIn or explore my work on GitHub.',
  top:'Back to top',skip:'Skip to content',language:'Language',theme:'Appearance',system:'System',light:'Light',dark:'Dark',menu:'Menu',home:'Home',
  source:'Source code',demo:'Watch demo',open:'Open translator',gallery:'Screenshots',previous:'Previous',next:'Next',
  fallback:'This case study is currently available in English.',story:'Article language',walk:'Explore the flow',step:'Step',another:'Next project',detail:'Case study',
  back:'Back to projects',skills:['Backend','Data & cloud','Web & mobile','Testing & tools'],notes:'Further reading',
  labels:['University media','Clinic management','Marketplace','Course enrollment','Natural language processing']
 },
 ja:{
  projects:'プロジェクト',about:'自己紹介',contact:'お問い合わせ',intro:'こんにちは。',role:'タイを拠点に活動するJavaバックエンド開発者です。',
  bio:'Spring BootとFlutterを使って、大学の教材共有からクリニックの予約まで、ウェブ・モバイルアプリを開発しています。',
  explore:'制作実績を見る',cv:'履歴書（英語）',featured:'主なプロジェクト',all:'すべてのプロジェクト',read:'開発事例を読む',
  allIntro:'ファイル共有、予約、通販、履修登録、翻訳に取り組んだ5つの開発事例です。',
  aboutTitle:'自己紹介',aboutText:'タイのランシット大学でコンピュータサイエンスを学んでいます。ファイルを公開せずにアップロードするにはどうすればよいか、予約処理の途中で書き込みが失敗するとどうなるかなど、アプリの裏側に興味があります。',
  aboutMore:'授業のほかに『計算機プログラムの構造と解釈』を読み、加算器の中の信号と遅延を調べるため回路シミュレーターを作りました。',
  contactTitle:'お問い合わせ',contactText:'ご連絡はLinkedInまで。ソースコードはGitHubで公開しています。',
  top:'ページ上部へ',skip:'本文へ移動',language:'言語',theme:'外観',system:'端末の設定',light:'ライト',dark:'ダーク',menu:'メニュー',home:'ホーム',
  source:'ソースコード',demo:'動画を見る',open:'翻訳アプリを開く',gallery:'画面例',previous:'前へ',next:'次へ',
  fallback:'この開発事例は英語で表示しています。',story:'記事の言語',walk:'仕組みを見る',step:'ステップ',another:'次のプロジェクト',detail:'開発事例',back:'一覧へ戻る',skills:['バックエンド','データ・クラウド','ウェブ・モバイル','テスト・ツール'],notes:'関連記事',
  labels:['大学の教材共有','診療予約管理','マーケットプレイス','履修登録','自然言語処理']
 },
 th:{
  projects:'ผลงาน',about:'เกี่ยวกับฉัน',contact:'ติดต่อ',intro:'สวัสดีครับ ผมชื่อ',role:'นักพัฒนา Java ฝั่งแบ็กเอนด์ในประเทศไทย',
  bio:'ผมสร้างเว็บและแอปมือถือด้วย Spring Boot และ Flutter ตั้งแต่ระบบแบ่งปันสื่อการเรียนไปจนถึงระบบจองคิวคลินิก',
  explore:'ดูผลงาน',cv:'ดาวน์โหลด CV (อังกฤษ)',featured:'ผลงานเด่น',all:'ผลงานทั้งหมด',read:'อ่านกรณีศึกษา',
  allIntro:'ห้าโครงการเกี่ยวกับการอัปโหลดไฟล์ การจอง ซื้อขายสินค้า ลงทะเบียนเรียน และการแปลภาษา',
  aboutTitle:'เกี่ยวกับฉัน',aboutText:'ผมเรียนวิทยาการคอมพิวเตอร์ที่มหาวิทยาลัยรังสิต สนใจเบื้องหลังการทำงานของแอป เช่น ทำอย่างไรให้ไฟล์เป็นส่วนตัวขณะอัปโหลด และจะเกิดอะไรขึ้นหากบันทึกข้อมูลการจองไม่สำเร็จ',
  aboutMore:'นอกเวลาเรียน ผมอ่าน Structure and Interpretation of Computer Programs และสร้างเครื่องจำลองวงจรเพื่อติดตามสัญญาณและความล่าช้าในวงจรบวกเลข',
  contactTitle:'มาคุยกันครับ',contactText:'ส่งข้อความผ่าน LinkedIn หรือดูโค้ดของผมบน GitHub',
  top:'กลับด้านบน',skip:'ข้ามไปที่เนื้อหา',language:'ภาษา',theme:'ธีม',system:'ตามระบบ',light:'สว่าง',dark:'มืด',menu:'เมนู',home:'หน้าหลัก',
  source:'ซอร์สโค้ด',demo:'ดูวิดีโอ',open:'เปิดตัวแปลภาษา',gallery:'ภาพหน้าจอ',previous:'ก่อนหน้า',next:'ถัดไป',
  fallback:'กรณีศึกษานี้แสดงเป็นภาษาอังกฤษ',story:'ภาษาของบทความ',walk:'สำรวจขั้นตอน',step:'ขั้นตอน',another:'ผลงานถัดไป',detail:'กรณีศึกษา',back:'กลับไปที่ผลงาน',skills:['แบ็กเอนด์','ข้อมูลและคลาวด์','เว็บและมือถือ','การทดสอบและเครื่องมือ'],notes:'อ่านเพิ่มเติม',
  labels:['สื่อการเรียน','การจัดการคลินิก','ตลาดออนไลน์','ลงทะเบียนเรียน','การประมวลผลภาษา']
 }
}
export const skillSets = ['Java · Spring Boot · Spring Security · JPA','MySQL · SQL · Cloudflare R2 · Linux','Flutter · Dart · JavaScript · Thymeleaf','JUnit · Mockito · Maven · Git']
export const gallery = [
 ['dashboard','Admin dashboard'],['booking','Booking home'],['login','Sign in'],['register','Registration'],['clinic-about','About the clinic'],['availability','Doctor availability'],['doctor-list','Doctor appointments'],['admin-list','Admin appointments'],['history','Appointment history'],['profile','Patient profile']
]
