# دليل نشر منصة Kunntc | Deployment Guide

---

## المتطلبات الأساسية | Prerequisites

| الشيء | الإصدار | رابط التحميل |
|--------|---------|-------------|
| Bun | أحدث إصدار | https://bun.sh |
| Git | أي إصدار | https://git-scm.com |
| (للسيرفر) SSH | مفعّل | - |

---

## ============================================
## الطريقة الأولى: تشغيل محلي على الابتوب
## ============================================

### الخطوة 1: تثبيت Bun

**Linux / macOS:**
```bash
curl -fsSL https://bun.sh/install | bash
```

**Windows (PowerShell):**
```powershell
powershell -c "irm bun.sh/install.ps1 | iex"
```

**تحقق من التثبيت:**
```bash
bun --version
```

### الخطوة 2: نسخ المشروع

انسخ مجلد المشروع كامل إلى الابتوب. إذا عندك Git:
```bash
git clone <your-repo-url> kunntc-portfolio
cd kunntc-portfolio
```

### الخطوة 3: تشغيل سكربت الإعداد (أول مرة فقط)

```bash
chmod +x local-setup.sh
./local-setup.sh
```

هذا السكربت يقوم تلقائياً بـ:
- تثبيت المكتبات (`bun install`)
- إنشاء ملف `.env` من `.env.example`
- إنشاء قاعدة البيانات SQLite
- زرع البيانات الأولية (Writeups, Courses, Certs, Projects, Admin)

### الخطوة 4: تشغيل المشروع

**وضع التطوير (مع تحديث تلقائي):**
```bash
bun run dev
```
ثم افتح المتصفح على: **http://localhost:3000**

**وضع الإنتاج:**
```bash
bun run build
bun run start
```

### إعادة تعيين قاعدة البيانات

```bash
rm db/custom.db
bunx prisma db push --accept-data-loss
bunx prisma db seed
```

---

## ============================================
## الطريقة الثانية: نشر على Hostinger VPS
## ============================================

### المتطلبات

- سيرفر VPS من Hostinger (Ubuntu 22.04 أو 24.04)
- SSH متصل بالسيرفر
- دومين مربوط بالسيرفر (اختياري لكن مطلوب للإنتاج)

### الطريقة A: سكربت النشر التلقائي (من الابتوب)

هذه الطريقة تربط المشروع محلياً وترفعه للسيرفر:

```bash
# 1- أعطِ صلاحية التنفيذ
chmod +x deploy/deploy.sh deploy/setup-remote.sh

# 2- نفّذ السكربت مع بيانات السيرفر
./deploy/deploy.sh root@IP_ADDRESS
```

مثال:
```bash
./deploy/deploy.sh root@185.220.101.123
```

السكربت يقوم تلقائياً بـ:
1. بناء المشروع (build)
2. ضغط الملفات
3. رفعها للسيرفر (scp)
4. تثبيت المكتبات على السيرفر
5. إنشاء قاعدة البيانات وزرع البيانات
6. تثبيت systemd service (يشغل الموقع تلقائياً)

### الطريقة B: الإعداد اليدوي كامل على السيرفر

اتصل بالسيرفر:
```bash
ssh root@IP_ADDRESS
```

ثم نفّذ الأوامر التالية بالترتيب:

#### 1. تثبيت Bun
```bash
curl -fsSL https://bun.sh/install | bash
source ~/.bashrc
```

#### 2. إنشاء مجلد المشروع
```bash
mkdir -p /home/kunntc/portfolio
cd /home/kunntc/portfolio
```

#### 3. نسخ ملفات المشروع

من الابتوب، افتح نافذة ثانية ونفّذ:
```bash
# انسخ ملفات المشروع (بدون node_modules و .next و db)
rsync -avz --exclude='node_modules' \
  --exclude='.next' \
  --exclude='db/*.db' \
  --exclude='dev.log' \
  --exclude='server.log' \
  --exclude='tool-results' \
  --exclude='upload' \
  --exclude='screenshot-*.png' \
  --exclude='verify-*.png' \
  --exclude='.claude' \
  ./ root@IP_ADDRESS:/home/kunntc/portfolio/
```

أو بسحب من GitHub:
```bash
cd /home/kunntc/portfolio
git clone <your-repo-url> .
```

#### 4. تثبيت المكتبات
```bash
cd /home/kunntc/portfolio
bun install --production
```

#### 5. إعداد البيئة
```bash
cp .env.example .env
```

عدّل ملف `.env`:
```bash
nano .env
```

غيّر المسار لقاعدة البيانات:
```
DATABASE_URL=file:/home/kunntc/portfolio/db/custom.db
```

#### 6. بناء المشروع
```bash
bun run db:generate
bun run build
```

#### 7. إنشاء قاعدة البيانات
```bash
mkdir -p db
bunx prisma db push --accept-data-loss
bunx prisma db seed
```

#### 8. اختبار التشغيل
```bash
NODE_ENV=production PORT=3000 bun .next/standalone/server.js
```

لو اشتغل بدون أخطاء، اضغط `Ctrl+C` وركّب الخدمة:

#### 9. تثبيت systemd Service

```bash
cd /home/kunntc/portfolio

# عدّل المستخدم في ملف الخدمة لو مختلف
cp deploy/kunntc-portfolio.service /etc/systemd/system/

# لو المستخدم مختلف عن kunntc، عدّل الملف:
nano /etc/systemd/system/kunntc-portfolio.service

# فعّل الخدمة
systemctl daemon-reload
systemctl enable kunntc-portfolio
systemctl start kunntc-portfolio
```

#### 10. إعداد Nginx (لربط الدومين)

```bash
# تثبيت Nginx لو مش متثبت
apt install nginx -y

# نسخ إعدادات الموقع
cp /home/kunntc/portfolio/deploy/nginx.conf /etc/nginx/sites-available/kunntc-portfolio

# عدّل الدومين
nano /etc/nginx/sites-available/kunntc-portfolio
# غيّر yourdomain.com لدومينك الحقيقي

# تفعيل الموقع
ln -s /etc/nginx/sites-available/kunntc-portfolio /etc/nginx/sites-enabled/

# اختبار الإعدادات
nginx -t

# إعادة تحميل
systemctl reload nginx
```

#### 11. شهادة SSL مجانية (Let's Encrypt)

```bash
# تثبيت Certbot
apt install certbot python3-certbot-nginx -y

# إصدار الشهادة
certbot --nginx -d yourdomain.com -d www.yourdomain.com
```

---

## ============================================
## أوامر إدارة السيرفر
## ============================================

### تشغيل/إيقاف/إعادة تشغيل الموقع
```bash
sudo systemctl start kunntc-portfolio    # تشغيل
sudo systemctl stop kunntc-portfolio     # إيقاف
sudo systemctl restart kunntc-portfolio  # إعادة تشغيل
sudo systemctl status kunntc-portfolio   # حالة الخدمة
```

### مشاهدة السجلات (Logs)
```bash
# سجلات الخدمة (الحية)
sudo journalctl -u kunntc-portfolio -f

# آخر 100 سطر
sudo journalctl -u kunntc-portfolio -n 100
```

### تحديث الموقع (بعد تعديل الكود)

من الابتوب:
```bash
./deploy/deploy.sh root@IP_ADDRESS
```

أو يدوياً على السيرفر:
```bash
cd /home/kunntc/portfolio
# انسخ الملفات الجديدة هنا
bun run build
sudo systemctl restart kunntc-portfolio
```

### نسخ احتياطي لقاعدة البيانات
```bash
# نسخ ملف قاعدة البيانات
cp /home/kunntc/portfolio/db/custom.db /home/kunntc/backup-$(date +%Y%m%d).db
```

### إعادة تعيين قاعدة البيانات على السيرفر
```bash
cd /home/kunntc/portfolio
rm db/custom.db
bunx prisma db push --accept-data-loss
bunx prisma db seed
sudo systemctl restart kunntc-portfolio
```

---

## ============================================
## لوحة تحكم الأدمن
## ============================================

| الطريقة | الشرح |
|---------|-------|
| نقر مزدوج على ⚙️ Settings | في الشريط الجانبي الأيسر |
| `Ctrl + Shift + A` | اختصار لوحة المفاتيح |

**بيانات الدخول الافتراضية:**
- **Username:** `admin`
- **Password:** `admin123`

> **⚠️ غيّر كلمة المرور** بعد أول تسجيل دخول من خلال تعديلها في قاعدة البيانات أو إعادة تشغيل seed ببيانات جديدة.

---

## ============================================
## هيكل المشروع على السيرفر
## ============================================

```
/home/kunntc/portfolio/
├── .env                          # إعدادات البيئة (DATABASE_URL)
├── .next/
│   ├── standalone/server.js      # سيرفر الإنتاج
│   └── static/                   # ملفات ثابتة
├── db/
│   └── custom.db                 # قاعدة البيانات SQLite
├── public/
│   ├── profile.png               # صورة البروفايل
│   └── logo.svg                  # اللوغو
├── prisma/
│   ├── schema.prisma             # هيكل قاعدة البيانات
│   └── seed.ts                   # بيانات أولية
├── deploy/
│   ├── deploy.sh                 # سكربت النشر
│   ├── setup-remote.sh           # إعداد السيرفر
│   ├── kunntc-portfolio.service  # خدمة systemd
│   └── nginx.conf                # إعدادات Nginx
├── local-setup.sh                # إعداد محلي
└── DEPLOY.md                     # هذا الملف
```

---

## ============================================
## استكشاف الأخطاء | Troubleshooting
## ============================================

### المشكلة: `EACCES: permission denied`
```bash
# تأكد من صلاحيات المجلد
sudo chown -R $USER:$USER /home/kunntc/portfolio
```

### المشكلة: الموقع لا يعمل بعد النشر
```bash
# راجع السجلات
sudo journalctl -u kunntc-portfolio -n 50

# تأكد من بناء المشروع
bun run build

# أعد تشغيل الخدمة
sudo systemctl restart kunntc-portfolio
```

### المشكلة: قاعدة البيانات فارغة
```bash
cd /home/kunntc/portfolio
bunx prisma db push --accept-data-loss
bunx prisma db seed
```

### المشكلة: `port 3000 already in use`
```bash
# ابحث عن العملية
lsof -i :3000
# أو
ss -tlnp | grep 3000

# اقتل العملية
kill -9 <PID>
```

### المشكلة: Nginx يعرض 502 Bad Gateway
```bash
# تأكد أن الموقع يعمل
sudo systemctl status kunntc-portfolio

# تأكد من إعدادات Nginx
sudo nginx -t
```
