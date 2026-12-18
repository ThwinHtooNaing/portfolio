import type {Locale} from './site.ts'

export interface Story {
 title: string
 problem: string
 decision: string
 check: string
 flows: [string, [string,string][]][]
}
export interface Project {
 slug:string
 anchor:string
 name:string
 repo:string
 tags:string[]
 demo?:string
 summaries:Record<Locale,string>
 stories:{en:Story} & Partial<Record<Exclude<Locale,'en'>,Story>>
 articles?:{title:string,url:string}[]
}

export const projects:Project[]=[
 {
  slug:'unispace',anchor:'unispace',name:'UniSpace',repo:'UniSpace-Backend',tags:['Spring Boot','Flutter','Cloudflare R2','Java 21','MySQL','ClamAV'],
  summaries:{
   en:'A private workspace for university channels to share videos, slides and study materials.',
   ja:'大学のチャンネルで動画やスライド、教材を共有する非公開のワークスペースです。',
   th:'พื้นที่ส่วนตัวสำหรับแบ่งปันวิดีโอ สไลด์ และเอกสารการเรียนในแต่ละช่องของมหาวิทยาลัย'
  },
  stories:{en:{
   title:'Keeping a file private until it’s ready',
   problem:'A student uploads a lecture video from a phone. The connection drops, the upload resumes, and the scanner might be busy. A classmate should only see the file once the system has verified it.',
   decision:'I separated the transfer of file bytes from access decisions. Spring Boot checks the channel and tracks the upload in MySQL. Flutter sends parts directly to private R2 storage using short-lived signed URLs. Completing a transfer moves the file into verification.',
   check:'A useful failure case is an unavailable scanner. During staging checks, the file stayed unpublished until the scanner recovered and verification succeeded. Download access still requires a separate permission check.',
   flows:[
    ['Sign in',[['Flutter','The user chooses their university Google account.'],['Spring Boot','The API verifies the Google identity and account status.'],['Device check','A new device must complete verification before gaining access.'],['Session','The app receives an access token and a rotating refresh token.']]],
    ['Upload video',[['Flutter','Start or resume the upload from the device.'],['Spring Boot','Check membership and issue signed part URLs.'],['Private R2','The phone uploads parts directly to object storage.'],['Verification','Check the format and scan the file with ClamAV. An unavailable verdict keeps it private.'],['Publication','Only a clean, validated file becomes visible to authorized members.']]],
    ['Download',[['Member','Select a file in the channel.'],['API','Recheck access and confirm the file is active.'],['Signed URL','Issue a temporary grant for this object.'],['Private R2','The client fetches the file while the grant is valid.']]]
   ]
  },ja:{
   title:'検証が終わるまでファイルを非公開にする',
   problem:'学生がスマートフォンから講義動画を送る途中で通信が切れたり、検査が遅れたりしても、確認が済むまで他の学生にはファイルを公開できません。',
   decision:'Spring Bootで権限を確認し、MySQLで進捗を管理します。Flutterから有効期限の短い署名付きURLで非公開のR2に直接分割アップロードし、転送後に検査します。',
   check:'ステージング環境で検査サービスが停止した際は、ファイルが非公開のまま保たれました。復旧後に検査を通過すると公開され、取得時にも権限を確認します。',
   flows:[
    ['ログイン',[['Flutter','大学のGoogleアカウントを選択します。'],['API','本人確認とアカウント状態の確認を行います。'],['端末認証','新しい端末では追加認証が必要です。'],['セッション','アクセストークンと更新トークンを受け取ります。']]],
    ['動画の送信',[['Flutter','転送を開始または再開します。'],['Spring Boot','参加権限を確認し、署名付きURLを発行します。'],['R2','端末から非公開領域へ直接送信します。'],['検査','形式を確認し、ClamAVでスキャンします。'],['公開','検査に合格したファイルだけをメンバーに公開します。']]],
    ['ダウンロード',[['メンバー','ファイルを選びます。'],['API','権限と公開状態を確認します。'],['署名付きURL','短時間のみ有効なURLを発行します。'],['R2','有効期限内に取得します。']]]
   ]
  }}
 },
 {
  slug:'city-star',anchor:'clinic',name:'City Star Clinic',repo:'cityStar',tags:['Java 21','Spring Boot','MySQL','Thymeleaf','Spring Data JPA'],
  summaries:{en:'A clinic booking system that keeps patients, doctors and staff on the same schedule.',ja:'患者、医師、スタッフの予定をつなぐ診療予約システムです。',th:'ระบบนัดหมายที่ช่วยให้ผู้ป่วย แพทย์ และเจ้าหน้าที่เห็นตารางตรงกัน'},
  stories:{en:{
   title:'One appointment, two connected writes',
   problem:'When a doctor confirms a booking, the patient needs to see the same status the clinic sees. A notification that disagrees with the schedule would leave the patient unsure whether to visit.',
   decision:'In DoctorService.updateStatus I update the appointment and create its patient notification inside a transactional service method. The dashboard queries the next three pending appointments for that doctor within the day’s time range.',
   check:'A regression test should force the notification write to fail and verify the appointment change rolls back. I would also check the ordering of four pending bookings and a fifth one just outside the day boundary.',
   flows:[['Confirm booking',[['Patient','Request a free appointment slot.'],['Doctor','Choose a pending appointment and confirm it.'],['Service','Set the new status and create the patient notification in one transaction.'],['MySQL','Commit both changes together.'],['Patient','Check the updated appointment history.']]]]
  },th:{
   title:'หนึ่งนัดหมายกับการบันทึกสองรายการ',
   problem:'เมื่อแพทย์ยืนยันนัด ผู้ป่วยต้องเห็นสถานะเดียวกับคลินิก หากข้อความแจ้งเตือนไม่ตรงกับตาราง ผู้ป่วยอาจไม่แน่ใจว่าควรมาเมื่อใด',
   decision:'ผมใช้ธุรกรรมเดียวใน DoctorService.updateStatus เพื่อบันทึกสถานะนัดและสร้างการแจ้งเตือนให้ผู้ป่วย ส่วนหน้าหลักของแพทย์จะแสดงสามนัดที่รอยืนยันถัดไปของวันนั้น',
   check:'ควรทดสอบกรณีบันทึกข้อความแจ้งเตือนไม่สำเร็จว่าระบบย้อนสถานะนัดกลับหรือไม่ รวมถึงตรวจลำดับนัดและช่วงเวลาข้ามวัน',
   flows:[['ยืนยันนัด',[['ผู้ป่วย','เลือกช่วงเวลาที่ว่าง'],['แพทย์','ตรวจสอบและยืนยันนัดหมาย'],['บริการ','เปลี่ยนสถานะและสร้างการแจ้งเตือนในธุรกรรมเดียว'],['MySQL','บันทึกสองรายการพร้อมกัน'],['ผู้ป่วย','ดูสถานะใหม่ในประวัติการนัด']]]]
  }}
 },
 {
  slug:'khine-myanmar',anchor:'khine',name:'Khine Myanmar',repo:'KhineMyanmar-THN-',demo:'https://youtu.be/hrvLo_q8H3k',tags:['Java','Spring Security','MySQL','Spring Boot','JUnit'],
  summaries:{en:'A multi-vendor marketplace connecting independent shops, customers and delivery teams.',ja:'店舗、購入者、配送員をつなぐ電子商取引のプラットフォームです。',th:'ตลาดออนไลน์สำหรับร้านค้าหลายร้าน ลูกค้า และทีมจัดส่ง'},
  stories:{en:{
   title:'Following an order from cart to doorstep',
   problem:'Several people work on one order. A customer selects products, a shop handles the order, an administrator assigns a courier, and the courier updates its progress. Each person needs different controls.',
   decision:'I used Spring Security to separate responsibilities by role. Shop owners manage products and orders, while administrators control assignments. Order history gives customers a way to follow the delivery after checkout.',
   check:'I worked on checkout, sales reporting and delivery assignment tests. A particularly useful boundary is a delivery account trying to act on an order assigned to somebody else.',
   flows:[['Order lifecycle',[['Customer','Choose products and place an order.'],['Shop','Review the order for fulfillment.'],['Admin','Assign the delivery to a courier.'],['Courier','Update the delivery status.'],['History','The customer can follow the order from their account.']]]]
  }}
 },
 {
  slug:'university-intranet',anchor:'intranet',name:'University Intranet',repo:'intranet_backend',tags:['Spring MVC','JWT','JUnit','JPA'],
  summaries:{en:'A course enrollment API with authenticated access and paginated student records.',ja:'認証とページ分割に対応した大学の履修登録APIです。',th:'API ลงทะเบียนเรียนที่ตรวจสอบสิทธิ์และแบ่งหน้ารายชื่อนักศึกษา'},
  stories:{en:{
   title:'Two ways to read an enrollment',
   problem:'Students need their own course list. Staff need the roster for a specific course offering. Returning every enrollment to answer either question would make both views harder to use.',
   decision:'I provided paginated queries scoped by student or course offering. The Spring MVC layer handles the request, the service applies the operation, and the repository supplies a page of results.',
   check:'Login tests cover correct credentials, an unknown user and an incorrect password. For enrollment queries I would check an empty roster, a partial final page and records belonging to another offering.',
   flows:[['Read a roster',[['Client','Request one course offering and page number.'],['API','Authenticate the request and parse paging parameters.'],['Repository','Fetch the requested slice of enrollment data.'],['Response','Return the page of results to the caller.']]]]
  }}
 },
 {
  slug:'thai-english-translator',anchor:'translator',name:'Thai–English Translator',repo:'Bayesian-Translation-Model-Simple',demo:'https://bayesian-stastictical-thwin.streamlit.app/',tags:['Python','Streamlit','Statistical NLP'],
  summaries:{en:'A statistical translation experiment that ranks sentence candidates using beam search.',ja:'ビームサーチで翻訳候補を比較する統計的機械翻訳の実験です。',th:'การทดลองแปลเชิงสถิติที่ใช้บีมเสิร์ชเพื่อจัดอันดับประโยค'},
  stories:{en:{
   title:'Why keep several translations in play?',
   problem:'The locally most likely translation for one word can lead to an awkward sentence. I wanted to see how earlier words could influence the choice of the next one.',
   decision:'I trained a statistical model on paired Thai and English sentences. The decoder uses a bigram language model to score word pairs and beam search to keep a limited set of promising partial translations.',
   check:'A wider beam explores more alternatives and takes more work. Comparing a narrow and wide beam on the same ambiguous sentence can show when the extra candidates change the result.',
   flows:[['Decode a sentence',[['Input','Start with a source sentence.'],['Candidates','Expand the current partial translations.'],['Scoring','Use word-pair probabilities to rank candidates.'],['Beam','Keep the best candidates and repeat until complete.'],['Result','Show the highest-ranked finished translation.']]]]
  }}
 }
]
