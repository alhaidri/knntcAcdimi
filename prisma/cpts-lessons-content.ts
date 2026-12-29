import type { LessonContentSeed } from './sqli-lesson-content'

function makeTable(
  title: string | undefined,
  headers: string[],
  rows: string[][]
): Omit<LessonContentSeed, 'order'> {
  return {
    type: 'table',
    content: JSON.stringify({ title, headers, rows }),
  }
}

const agreementsBlocks: Omit<LessonContentSeed, 'order'>[] = [
  { type: 'heading', heading: 'H2', content: 'مقدمة في الاتفاقيات والامتثالات القانونية' },
  {
    type: 'info',
    content:
      'القاعدة الذهبية في اختبار الاختراق: الفرق الوحيد بين مختبر الاختراق المحترف والمخترق المخالف للقانون هو وجود إذن خطي رسمي وموقّع يحدد النطاق والصلاحيات والمدة الزمنية بدقة.',
  },
  {
    type: 'heading',
    heading: 'H3',
    content: 'لماذا نبدأ بالاتفاقيات قبل أي أداة فحص؟',
  },
  {
    type: 'text',
    content:
      '• حماية مختبر الاختراق من المساءلة القانونية أثناء تنفيذ الفحص والاستغلال.\n• حماية بيانات العميل السرية وضمان عدم تسريبها أو إساءة استخدامها.\n• توضيح حدود العمل (Scope) بدقة لتجنب إيقاف خدمات الإنتاج أو فحص أنظمة غير مصرح بها.\n• تنظيم قنوات التواصل وإجراءات الطوارئ إذا اكتُشفت ثغرة حرجة أو حدث عطل غير متوقع.',
  },
  { type: 'heading', heading: 'H3', content: 'أهم الاتفاقيات والوثائق الأساسية' },
  makeTable('وثائق ما قبل اختبار الاختراق', ['الوثيقة', 'الاختصار', 'الوظيفة الأساسية'], [
    ['اتفاقية عدم الإفصاح', 'NDA', 'تُلزم الطرفين بالحفاظ على سرية المعلومات والثغرات وبيانات العميل'],
    ['الاتفاقية الإطارية للخدمات', 'MSA', 'تحدد الشروط القانونية العامة والتجارية للعلاقة بين الشركة ومقدم الخدمة'],
    ['بيان نطاق العمل', 'SoW', 'يحدد المهام المطلوبة، المخرجات، الجدول الزمني، والتقارير المتوقعة'],
    ['قواعد الاشتباك', 'RoE', 'تحدد المسموح والممنوع فنياً: الأهداف، أوقات الاختبار، الأدوات، والتصعيد عند الطوارئ'],
    ['رسالة التفويض', 'Authorization Letter', 'تصريح رسمي خطي يؤكد أن الفحص قانوني ومصرح به (مهم أيضاً لمزودي الاستضافة والسحابة)'],
  ]),
  { type: 'heading', heading: 'H3', content: 'ما الذي يجب أن تتضمنه قواعد الاشتباك (RoE)؟' },
  {
    type: 'text',
    content:
      '• النطاق المصرح به (In-Scope): النطاقات وعناوين IP والتطبيقات المسموح اختبارها.\n• خارج النطاق (Out-of-Scope): الأنظمة الحساسة أو التابعة لأطراف ثالثة الممنوع لمسها.\n• نوع الاختبار: Black Box أو Gray Box أو White Box.\n• السياسات الممنوعة مثل هجمات حجب الخدمة DoS أو الهندسة الاجتماعية ما لم يُنص عليها صراحة.\n• أوقات الفحص وجهات الاتصال في حالات الطوارئ (Emergency Contacts).',
  },
  { type: 'heading', heading: 'H3', content: 'أبرز معايير الامتثال والأطر الأمنية' },
  makeTable('معايير الامتثال الشائعة في عالم الأمن السيبراني', ['المعيار', 'المجال / الهدف'], [
    ['ISO/IEC 27001', 'معيار دولي لإدارة أمن المعلومات (ISMS) وتقييم المخاطر والضوابط'],
    ['PCI DSS', 'معيار أمان بيانات بطاقات الدفع للمؤسسات التي تعالج البطاقات البنكية'],
    ['GDPR', 'لائحة حماية البيانات والخصوصية للمستخدمين في الاتحاد الأوروبي'],
    ['SOC 2', 'ضوابط تدقيق الأمان والتوافر والسرية والخصوصية لمزودي الخدمات السحابية'],
    ['HIPAA', 'حماية خصوصية وأمن البيانات الصحية والطبية في الولايات المتحدة'],
    ['NIST CSF', 'إطار عمل عملي لإدارة مخاطر الأمن السيبراني وتحسين الجاهزية الدفاعية'],
  ]),
  {
    type: 'info',
    content:
      'الخلاصة قبل الانتقال إلى جمع المعلومات: لا تبدأ أي فحص نشط أو محاولة دخول على أي نظام قبل التأكد خطياً من أن الهدف داخل النطاق (In-Scope) ومغطّى بالتفويض الرسمي.',
  },
]

const ddgrDeepDive = {
  badge: 'دليل تفاعلي لأداة ddgr',
  buttonLabel: 'دليل أداة ddgr للبحث المتقدم من الطرفية',
  buttonHint: 'اضغط لعرض جميع البارامترات، معاملات البحث المتقدم، وتطبيقات عملية + اختبار سريع',
  title: 'دليل أداة ddgr للبحث المخصص من الطرفية',
  expression: 'ddgr -n 15 -t w -w github.com "Nmap security scripts"',
  intro:
    'أداة ddgr هي أداة سطر أوامر للبحث عبر محرك DuckDuckGo مباشرة من الطرفية مع دعم معاملات البحث المتقدم والتصفية حسب الموقع والفترة الزمنية وإخراج JSON.',
  sections: [
    {
      title: 'أولاً: بارامترات أداة ddgr',
      items: [
        {
          kind: 'table',
          headers: ['البارامتر', 'الوظيفة', 'مثال'],
          rows: [
            ['-n', 'تحديد عدد النتائج', 'ddgr -n 20 "Kali Linux"'],
            ['-r', 'تحديد المنطقة واللغة', 'ddgr -r us-en "Cybersecurity"'],
            ['-t', 'تحديد الفترة الزمنية', 'ddgr -t w "Malware Analysis"'],
            ['-w', 'تحديد موقع البحث', 'ddgr -w github.com "Nmap"'],
            ['-x', 'توسيع الروابط الكاملة', 'ddgr -x "Metasploit"'],
            ['-C', 'تعطيل الألوان في المخرجات', 'ddgr -C "Linux Security"'],
            ['-j', 'فتح أول نتيجة في المتصفح', 'ddgr -j "Kali Linux"'],
            ['-c', 'نسخ أول نتيجة إلى الحافظة', 'ddgr -c "Nmap tutorial"'],
            ['--json', 'إخراج النتائج بصيغة JSON', 'ddgr --json "Cybersecurity"'],
            ['--debug', 'عرض معلومات التصحيح', 'ddgr --debug "Linux"'],
            ['--noprompt', 'تعطيل المطالبة التفاعلية', 'ddgr --noprompt "Python"'],
            ['--noua', 'عدم استخدام User-Agent مخصص', 'ddgr --noua "Linux"'],
            ['--help', 'عرض المساعدة والخيارات المتاحة', 'ddgr --help'],
          ],
        },
        {
          kind: 'table',
          headers: ['القيمة مع -t', 'الفترة الزمنية'],
          rows: [
            ['d', 'آخر يوم'],
            ['w', 'آخر أسبوع'],
            ['m', 'آخر شهر'],
            ['y', 'آخر سنة'],
          ],
        },
        {
          kind: 'code',
          language: 'bash',
          label: 'أمثلة الفترة الزمنية (-t)',
          code: `ddgr -t d "Cybersecurity News"
ddgr -t w "New CVE vulnerabilities"
ddgr -t m "Linux privilege escalation"
ddgr -t y "Active Directory attacks"`,
        },
      ],
    },
    {
      title: 'ثانياً: معاملات البحث المتقدم في DuckDuckGo',
      items: [
        {
          kind: 'text',
          text: 'هذه المعاملات تُكتب داخل عبارة البحث نفسها، وليست خيارات خاصة بسطر أوامر ddgr:',
        },
        {
          kind: 'code',
          language: 'bash',
          label: 'site / filetype / exact phrase / intitle / inurl / exclude',
          code: `# 1. Search inside a specific site
ddgr "site:github.com penetration testing"
ddgr "site:tryhackme.com Linux privilege escalation"

# 2. Search by file type
ddgr "filetype:pdf ethical hacking"
ddgr "filetype:pptx cybersecurity"
ddgr "filetype:docx network security"

# 3. Exact phrase match
ddgr '"Linux Privilege Escalation"'
ddgr '"Windows Active Directory"'

# 4. Search inside page title
ddgr "intitle:malware analysis"
ddgr "intitle:penetration testing"

# 5. Search inside page URL
ddgr "inurl:training cybersecurity"
ddgr "inurl:labs Linux"

# 6. Exclude a word from results
ddgr "Python programming -jobs"
ddgr "Kali Linux tools -installation"

# 7. Combine multiple operators
ddgr "site:github.com filetype:pdf malware analysis"
ddgr "site:tryhackme.com intitle:Linux privilege escalation"`,
        },
      ],
    },
    {
      title: 'ثالثاً: تطبيقات عملية تجمع البارامترات',
      items: [
        {
          kind: 'code',
          language: 'bash',
          label: 'Practical combinations',
          code: `# 15 results from last week inside GitHub
ddgr -n 15 -t w -w github.com "Nmap security scripts"

# 20 PDF research files from the last year
ddgr -n 20 -t y "filetype:pdf malware analysis"

# Recent CVE vulnerability analysis
ddgr -t w "CVE vulnerability analysis"

# 10 pentesting tools on GitHub
ddgr -n 10 -w github.com "penetration testing tools"`,
        },
      ],
    },
    {
      title: 'رابعاً: ملخص سريع وملاحظة الإصدار',
      items: [
        {
          kind: 'code',
          language: 'bash',
          label: 'Quick Reference',
          code: `ddgr -n 20 "Kali Linux"
ddgr -t w "CVE"
ddgr -w github.com "Nmap"
ddgr "site:github.com Metasploit"
ddgr "filetype:pdf ethical hacking"
ddgr '"Linux privilege escalation"'
ddgr "intitle:malware analysis"
ddgr "inurl:labs cybersecurity"
ddgr "Python -jobs"
ddgr --json "Network Security"`,
        },
        {
          kind: 'callout',
          tone: 'warning',
          title: 'ملاحظة مهمة عن الإصدار',
          text: 'بعض الخيارات مثل -c قد تختلف وظيفتها أو لا تكون متوفرة حسب إصدار ddgr المثبت لديك. اعتمد دائماً على الأمر ddgr --help للتحقق من الخيارات المدعومة فعلياً.',
        },
      ],
    },
  ],
  quiz: {
    title: 'اختبر فهمك لأداة ddgr',
    question: 'أي أمر مما يلي يعرض 15 نتيجة فقط من آخر أسبوع داخل موقع github.com؟',
    options: [
      'ddgr -n 15 -t m -w github.com "Nmap"',
      'ddgr -n 15 -t w -w github.com "Nmap"',
      'ddgr -n 15 -t d -r github.com "Nmap"',
      'ddgr -c 15 -t w -w github.com "Nmap"',
    ],
    correctIndex: 1,
    explanation:
      'الخيار -n 15 يحدد عدد النتائج، والخيار -t w يحدد آخر أسبوع (week)، والخيار -w github.com يحصر البحث داخل github.com.',
  },
}

const infoGatheringBlocks: Omit<LessonContentSeed, 'order'>[] = [
  { type: 'heading', heading: 'H2', content: 'جمع المعلومات والاستطلاع (Information Gathering)' },
  {
    type: 'info',
    content:
      'المحاضرة الأولى — اختبار الاختراق — المستوى الرابع — أمن سيبراني. هذه المرحلة تهدف إلى فهم البنية التقنية للهدف وجمع المؤشرات العامة (Passive & Active OSINT) ضمن نطاق التفويض القانوني فقط.',
  },
  {
    type: 'image',
    imageUrl: '/images/cpts/01-intro.png',
    content: 'نظرة عامة على مرحلة جمع المعلومات والاستطلاع (Information Gathering).',
  },

  // Email OSINT
  { type: 'heading', heading: 'H2', content: 'أولاً: استطلاع البريد الإلكتروني (Email OSINT)' },
  {
    type: 'text',
    content:
      'أداة Email OSINT هي خدمة مجانية للبحث عن البريد الإلكتروني ومعرفة المؤشرات المرتبطة به:\n• بدون الحاجة إلى تسجيل حساب.\n• تتيح 3 عمليات بحث يومياً مجاناً.',
  },
  {
    type: 'link',
    linkUrl: 'https://emailosint.org/',
    linkText: 'فتح موقع Email OSINT (emailosint.org)',
  },

  // OSRFramework
  { type: 'heading', heading: 'H2', content: 'ثانياً: أداة OSRFramework' },
  {
    type: 'text',
    content:
      'مجموعة أدوات متقدمة للبحث عن المعلومات والمصادر المفتوحة (OSINT) على Kali Linux. لتشغيلها نفعّل البيئة الافتراضية أولاً ثم نستعرض الأدوات الفرعية:',
  },
  {
    type: 'code',
    language: 'bash',
    code: `# Activate virtual environment
source ~/venvs/osrframework/bin/activate

# Inspect installed tools in osrframework
python -m pip show -f osrframework`,
  },
  {
    type: 'image',
    imageUrl: '/images/cpts/02-osrframework.png',
    content: 'تشغيل البيئة الافتراضية واستعراض أدوات OSRFramework.',
  },
  makeTable('أهم الأدوات الفرعية داخل OSRFramework', ['الأداة', 'الاستخدام'], [
    ['usufy -n', 'البحث عن حسابات مرتبطة باسم مستخدم عبر المنصات'],
    ['searchfy', 'البحث عن نتائج وملفات تعريف مرتبطة بعبارة بحث'],
    ['mailfy', 'الاستعلام عن معلومات مرتبطة بالبريد الإلكتروني'],
    ['phonefy', 'البحث عن معلومات مرتبطة بأرقام الهواتف في مصادر محددة'],
    ['domainfy', 'البحث عن نطاقات مبنية على كلمات أو أسماء مستخدمين'],
    ['checkfy', 'توليد عناوين بريد إلكتروني محتملة وفق نمط محدد'],
  ]),
  {
    type: 'code',
    language: 'bash',
    code: `# Search domains with WHOIS information
domainfy -n tesla --whois

# Search domains across country-code TLDs
domainfy -n tesla -t cc`,
  },
  {
    type: 'link',
    linkUrl: 'https://www.kali.org/tools/osrframework/',
    linkText: 'توثيق OSRFramework الرسمي على Kali Linux Tools',
  },

  // Interactive ddgr DeepDive
  { type: 'heading', heading: 'H2', content: 'ثالثاً: البحث المخصص عبر الطرفية (ddgr)' },
  {
    type: 'text',
    content:
      'لتسريع عمليات البحث المخصص (Dorks) مباشرةً من الطرفية دون مغادرة Kali Linux، نستخدم أداة ddgr:',
  },
  {
    type: 'deepdive',
    content: JSON.stringify(ddgrDeepDive),
  },

  // Shodan
  { type: 'heading', heading: 'H2', content: 'رابعاً: محرك البحث Shodan' },
  {
    type: 'text',
    content:
      'محرك بحث مخصص لاكتشاف الأجهزة والخوادم والخدمات المتصلة بالإنترنت ومنافذها المفتوحة وإصدارات برمجياتها.',
  },
  {
    type: 'code',
    language: 'bash',
    code: `# Basic search (Apache web servers)
shodan search apache

# Search in a specific country
shodan search 'apache country:FR'

# Devices exposing screenshots on port 554 (RTSP)
shodan search 'has_screenshot:true country:"US" port:"554"'

# Advanced search with multiple filters
shodan search "nginx country:BD city:Dhaka port:80"

# Search for FTP servers allowing anonymous login
shodan search 'port:21 anonymous user'`,
  },
  makeTable('أهم فلاتر البحث في Shodan', ['الفلتر', 'الوصف / المثال'], [
    ['country:', 'رمز الدولة مثل US أو FR أو BD'],
    ['city:', 'اسم المدينة مثل Dhaka'],
    ['port:', 'منفذ محدد مثل 80 أو 21 أو 554'],
    ['org:', 'اسم المؤسسة أو مزود الخدمة (ISP)'],
    ['hostname:', 'جزء من اسم النطاق (Domain)'],
    ['net:', 'نطاق عناوين IP مثل 192.168.1.0/24'],
  ]),
  { type: 'heading', heading: 'H3', content: 'مثال أوامر استكشاف خادم FTP (للدراسة المختبرية)' },
  {
    type: 'code',
    language: 'text',
    code: `ftp> pwd
ftp> ls -la
ftp> syst
ftp> feat`,
  },
  makeTable('وظيفة كل أمر في FTP', ['الأمر', 'الوظيفة'], [
    ['pwd', 'معرفة المسار الحالي على الخادم'],
    ['ls -la', 'استعراض جميع الملفات والمجلدات مع صلاحياتها'],
    ['syst', 'معرفة نظام تشغيل خادم FTP'],
    ['feat', 'معرفة الميزات والأوامر التي يدعمها الخادم'],
  ]),
  {
    type: 'info',
    content:
      'ملاحظة مهمة: عند عودة رسالة Anonymous user logged in، نحتاج إلى استكشاف ما يسمح الخادم بعرضه فقط (ضمن تفويض قانوني)، ولا يمكن اعتبار اسم مستخدم ظاهر مثل ali حساباً فعلياً لنظام التشغيل.',
  },
  {
    type: 'link',
    linkUrl: 'http://shodan.io/host/192.185.198.86',
    linkText: 'مثال مرجعي لنتيجة Host على Shodan (للمشاهدة فقط)',
  },

  // Wayback Machine
  { type: 'heading', heading: 'H2', content: 'خامساً: الأرشيف الرقمي (Wayback Machine)' },
  {
    type: 'text',
    content:
      'من خلال أرشيف الإنترنت يمكننا استرجاع نسخ قديمة من مواقع الشركات والبحث عن صفحات أو حسابات سابقة مثل صفحة Tesla القديمة على تويتر.',
  },
  {
    type: 'image',
    imageUrl: '/images/cpts/03-wayback.png',
    content: 'استعراض نسخة مؤرشفة عبر Wayback Machine.',
  },
  {
    type: 'link',
    linkUrl: 'https://web.archive.org/web/20260000000000*/https://www.tesla.com/',
    linkText: 'أرشيف موقع Tesla على Wayback Machine',
  },
  {
    type: 'link',
    linkUrl: 'https://web.archive.org/web/20230323050327/https://mobile.twitter.com/tesla',
    linkText: 'مثال مباشر لصفحة Twitter المؤرشفة (2023)',
  },

  // SpiderFoot & theHarvester
  { type: 'heading', heading: 'H2', content: 'سادساً: SpiderFoot و theHarvester' },
  {
    type: 'text',
    content:
      'أدوات مؤتمتة لجمع المعلومات العامة وربط البيانات حول النطاق المستهدف (مع إمكانية البحث الإضافي أيضاً عبر محرك Censys).',
  },
  {
    type: 'code',
    language: 'bash',
    code: `# Launch SpiderFoot web interface locally
cd /usr/share/spiderfoot
sudo -H python3 sf.py -l 127.0.0.1:5001

# Comprehensive recon scan with theHarvester
theHarvester -d example.com \\
  -b all \\
  -l 1000 \\
  -f /tmp/recon/example_all`,
  },

  // DNS & Zone Transfer
  { type: 'heading', heading: 'H2', content: 'الجزء الثاني: استكشاف DNS و Zone Transfer' },
  {
    type: 'text',
    content:
      'نستخدم Whois لمعرفة معلومات تسجيل الدومين، وأداة dig لاستكشاف سجلات DNS المختلفة مثل A (عنوان IP)، و MX (البريد)، و CNAME (الأسماء المستعارة)، و NS (خوادم الأسماء).',
  },
  {
    type: 'code',
    language: 'bash',
    code: `# Domain registration info
whois zonetransfer.me

# Query DNS records with dig
dig zonetransfer.me A      # IPv4 address
dig zonetransfer.me MX     # Mail servers
dig zonetransfer.me CNAME  # Alias records
dig zonetransfer.me NS     # Name servers`,
  },
  {
    type: 'link',
    linkUrl: 'https://hackertarget.com/zone-transfer/',
    linkText: 'أداة فحص Zone Transfer عبر HackerTarget',
  },
  {
    type: 'image',
    imageUrl: '/images/cpts/04-zone-transfer.png',
    content: 'نتيجة فحص Zone Transfer والكشف عن السجلات الفرعية للنطاق.',
  },
  makeTable('ماذا نستفيد من السجلات المكشوفة في DNS؟', ['السجل / الاسم الفرعي', 'الفائدة في الاستطلاع'], [
    ['www', 'معرفة خادم الموقع الرئيسي'],
    ['vpn', 'تحديد خدمة VPN لمراجعة إعداداتها الأمنية'],
    ['mail', 'معرفة مزودي وخوادم البريد الإلكتروني'],
    ['staging', 'تحديد بيئة الاختبار ومراجعة حمايتها'],
    ['internal', 'معرفة وجود منطقة DNS أو خدمات داخلية'],
    ['dc-office', 'مؤشر على وجود خادم أو موقع مهم داخل المؤسسة'],
  ]),
  {
    type: 'quote',
    content:
      'بدلاً من أن تبدأ الاختبار وأنت لا تعرف شيئاً عن الشركة، أصبح لديك تصور أولي عن بنيتها التقنية. أنت لا تسرق الباب؛ أنت تُثبت أنه غير مقفل.',
  },
  {
    type: 'code',
    language: 'bash',
    code: `# Fingerprint web technologies
whatweb https://$TARGET

# Inspect robots.txt for listed paths (manual check)
curl -s https://$TARGET/robots.txt`,
  },

  // Public Info Gathering (Subdomains, ZoomEye, FOFA)
  { type: 'heading', heading: 'H2', content: 'سابعاً: جمع المعلومات العامة (Subdomains و ZoomEye و FOFA)' },
  {
    type: 'text',
    content:
      'يمكن اكتشاف النطاقات الفرعية (Subdomains) عبر الخدمات المتاحة على الإنترنت أو باستخدام أداة subfinder. ولبناء صورة أشمل عن الهدف نستخدم محركات مثل ZoomEye و FOFA للبحث عن الأصول المكشوفة ومتغيراتها.',
  },
  {
    type: 'link',
    linkUrl: 'https://www.zoomeye.ai/',
    linkText: 'محرك البحث ZoomEye (zoomeye.ai)',
  },
  {
    type: 'image',
    imageUrl: '/images/cpts/05-zoomeye.png',
    content: 'واجهة نتائج البحث في ZoomEye لبناء تصور شامل عن الهدف.',
  },

  // Google Dorks
  { type: 'heading', heading: 'H2', content: 'ثامناً: تقنيات Google Dorks' },
  {
    type: 'code',
    language: 'text',
    code: `# Look for accounts / comments on Instagram
site:instagram.com "ahmed"

# Search forums, comments, threads, or discussions
"alsd.w" (intitle:"forum" OR intitle:"comment" OR intitle:"thread" OR intitle:"discussion") site:instagram.com

# Discover exposed phpinfo() pages
ext:php | intitle:phpinfo "published by the PHP Group"

# Search across social networks for a username or email
(site:facebook.com OR site:x.com OR site:twitter.com OR site:instagram.com OR site:linkedin.com) ("kaisv" OR "target@domain.com")`,
  },
  {
    type: 'image',
    imageUrl: '/images/cpts/06-google-dork-phpinfo.png',
    content: 'أمثلة نتائج البحث عن صفحات phpinfo المكشوفة في Google.',
  },
  { type: 'heading', heading: 'H3', content: 'تحليل المخاطر الظاهرة في النتائج السابقة' },
  {
    type: 'text',
    content:
      '• كشف الإصدار ونظام التشغيل معاً (Fingerprinting): ظهور PHP Version 5.2.0-8+etch13 مثلاً لا يكشف إصدار PHP القديم فقط، بل يشير أيضاً إلى توزيعة Debian 4.0 (Etch) القديمة جداً.\n• إصدارات خارج الدعم (EOL): ظهور PHP 4.1.1 و PHP 4.3.8 يعني برمجيات مهجورة ومليئة بثغرات معروفة مسبقاً (CVEs).\n• بروتوكول غير مشفر: استخدام http:// بدلاً من https:// يعرّض البيانات للاعتراض.',
  },
  {
    type: 'info',
    content:
      'ما الخطر الحقيقي لو فُتحت صفحة phpinfo()؟ (لا ننقر على الروابط الحقيقية دون تصريح):\n• كشف المسارات الداخلية مثل DOCUMENT_ROOT و SCRIPT_FILENAME مما يسهّل استغلال ثغرات LFI و Path Traversal.\n• تسريب المتغيرات البيئية (Environment Variables) التي قد تحوي مفاتيح API أو كلمات مرور قواعد البيانات.\n• كشف إعدادات الحماية والدوال المعطلة مثل disable_functions و allow_url_include.',
  },
  {
    type: 'image',
    imageUrl: '/images/cpts/07-exposed-consoles.png',
    content: 'أمثلة على لوحات تحكم وواجهات إدارة مكشوفة على الإنترنت.',
  },
  { type: 'heading', heading: 'H3', content: 'مخاطر لوحات التحكم المكشوفة للإنترنت (Exposed Admin Consoles)' },
  {
    type: 'text',
    content:
      '• أمثلة شائعة: منفذ Hadoop YARN (:8088/cluster/apps)، و /app/kibana#، و /phpmyadmin/user_password.php، و WildFly، و Odoo database selector.\n• الخطورة: هذه واجهات يفترض أن تعمل على شبكة داخلية (Internal / VPN) فقط. كشفها للإنترنت مع كلمات مرور افتراضية أو غياب مصادقة قد يؤدي مباشرة إلى تنفيذ أوامر عن بُعد (RCE) أو حذف قواعد البيانات.',
  },

  // Defensive summary & Ethics & Reporting
  { type: 'heading', heading: 'H2', content: 'تاسعاً: الخلاصة الدفاعية والحد الأخلاقي وتوثيق النتائج' },
  {
    type: 'text',
    content:
      '• عطّل فهرسة المجلدات فوراً: Options -Indexes في Apache، و autoindex off; في Nginx.\n• اعزل لوحات الإدارة (phpMyAdmin و Kibana ومنفذ 8088) خلف VPN أو IP Whitelisting.\n• نظّف بيئة الإنتاج (Production Hardening): عطّل DEBUG و Xdebug و display_errors، واحذف ملفات phpinfo والنسخ الاحتياطية من مجلد الويب.\n• احذر فخ robots.txt: وضع مسار سري داخله ليس حماية، بل هو مجرد طلب لمحركات البحث بينما يعمل كخريطة للمهاجم الذي يقرأ الملف يدوياً.\n• الخط الأحمر القانوني: البحث السلبي في جوجل (Passive) مسموح، لكن النقر على لوحة إدارة مكشوفة ومحاولة الدخول أو التعديل دون تصريح رسمي (Scope / Authorization) يُعد جريمة اختراق.',
  },
  {
    type: 'text',
    content:
      'أثناء العمل الميداني، احرص دائماً على توثيق نتائج جمع المعلومات بشكل منظم كما في نموذج التقرير التالي:',
  },
  {
    type: 'image',
    imageUrl: '/images/cpts/08-reporting-sample.png',
    content: 'نموذج توثيق نتائج جمع المعلومات للاستخدام في التقرير النهائي.',
  },
]

export const cptsAgreementsLessonContent: LessonContentSeed[] = agreementsBlocks.map(
  (block, index) => ({
    ...block,
    order: index,
  })
)

export const cptsInfoGatheringLessonContent: LessonContentSeed[] = infoGatheringBlocks.map(
  (block, index) => ({
    ...block,
    order: index,
  })
)
