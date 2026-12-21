'use client';

import { useState } from 'react';
import { usePortfolioStore } from '@/store/usePortfolioStore';
import { Mail, Linkedin, MapPin, Send, MessageSquare } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

export default function ContactSection() {
  const { t, language, getColors, fontFamily, setActiveSection } = usePortfolioStore();
  const colors = getColors();
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.message) return;
    setSending(true);
    try {
      await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      setSent(true);
      setForm({ name: '', email: '', message: '' });
      setTimeout(() => setSent(false), 3000);
    } catch { /* */ }
    setSending(false);
  };

  const contactInfo = [
    { icon: <Mail className="w-4 h-4" />, label: t('E-mail', 'البريد'), value: 'alhaidri33@gmail.com' },
    { icon: <Linkedin className="w-4 h-4" />, label: 'LinkedIn', value: 'Jalal Al-Haidri' },
    { icon: <MapPin className="w-4 h-4" />, label: t('Location', 'الموقع'), value: t('In the middle of Earth', 'في منتصف الأرض') },
  ];

  return (
    <div className="px-6 sm:px-10 py-8" dir={language === 'ar' ? 'rtl' : 'ltr'}>
      {/* Back button */}
      <button
        onClick={() => setActiveSection('home')}
        className="text-xs text-[#666] hover:text-[#aaa] font-mono mb-4 flex items-center gap-1 transition-colors"
      >
        <span>{'<'}</span> {t('BACK', 'رجوع')}
      </button>

      {/* Section header */}
      <div className="flex items-center gap-2 mb-1">
        <span className="text-[10px] px-2 py-0.5 rounded font-mono font-bold tracking-wider" style={{ backgroundColor: `${colors.primary}15`, color: colors.primary }}>INITIALIZING CHRONOS LINK...</span>
      </div>
      <h2 className={`text-2xl sm:text-3xl font-bold text-white mb-1 ${fontFamily === 'DECORATIVE' ? 'font-mono' : ''}`}>
        {t('Contact', 'تواصل')}
      </h2>
      <p className="text-sm text-[#666] mb-6">
        {t(
          'Technician or Pentester? Let\'s discuss technology, opportunities, or simply Active Directory. Or anything related to life, consider me your friend.',
          'فني أو مختبر اختراق؟ لنتحدث عن التكنولوجيا والفرص أو ببساطة عن Active Directory. أو أي شيء متعلق بالحياة، اعتبرني صديقك.'
        )}
      </p>

      <div className="flex items-center gap-2 mb-6 text-xs font-mono text-[#555]">
        <span style={{ color: colors.primary }}><MessageSquare className="w-3.5 h-3.5" /></span>
        <span>/usr/bin/message</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Contact Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-[10px] text-[#555] mb-1.5 block font-mono tracking-wider">NAME</label>
            <Input
              value={form.name}
              onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
              placeholder={t('Your name', 'اسمك')}
              className="bg-[#111] border-[#333] font-mono text-sm h-10 text-white placeholder:text-[#555] rounded-lg focus-visible:ring-[var(--primary)]"
              required
            />
          </div>
          <div>
            <label className="text-[10px] text-[#555] mb-1.5 block font-mono tracking-wider">E-MAIL</label>
            <Input
              type="email"
              value={form.email}
              onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
              placeholder={t('Your email', 'بريدك')}
              className="bg-[#111] border-[#333] font-mono text-sm h-10 text-white placeholder:text-[#555] rounded-lg focus-visible:ring-[var(--primary)]"
              required
            />
          </div>
          <div>
            <label className="text-[10px] text-[#555] mb-1.5 block font-mono tracking-wider">MESSAGE</label>
            <Textarea
              value={form.message}
              onChange={e => setForm(p => ({ ...p, message: e.target.value }))}
              placeholder={t('Your message...', 'رسالتك...')}
              className="bg-[#111] border-[#333] font-mono text-sm min-h-[100px] resize-none text-white placeholder:text-[#555] rounded-lg focus-visible:ring-[var(--primary)]"
              required
            />
          </div>
          <Button
            type="submit"
            disabled={sending}
            className="w-full h-10 font-mono text-xs uppercase tracking-wider transition-all rounded-lg"
            style={{
              backgroundColor: colors.primary,
              color: '#fff',
            }}
          >
            {sent ? t('SENT ✓', 'تم الإرسال ✓') : sending ? t('SENDING...', 'جاري الإرسال...') : t('Contact Me', 'تواصل معي')}
          </Button>
        </form>

        {/* Contact Info */}
        <div className="space-y-3">
          {contactInfo.map((info) => (
            <div
              key={info.label}
              className="rounded-xl p-4 flex items-center gap-3"
              style={{
                background: '#161616',
                border: '1px solid #2a2a2a',
              }}
            >
              <div
                className="flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center"
                style={{ backgroundColor: `${colors.primary}10` }}
              >
                <span style={{ color: colors.primary }}>{info.icon}</span>
              </div>
              <div>
                <div className="text-[10px] text-[#555] uppercase tracking-wider font-mono">{info.label}</div>
                <div className="text-sm text-white font-medium">{info.value}</div>
              </div>
            </div>
          ))}

          {/* Decorative terminal */}
          <div className="rounded-xl p-4 mt-4" style={{
            background: 'rgba(20, 20, 20, 0.6)',
            border: '1px solid #333',
          }}>
            <div className="font-mono text-xs space-y-1.5">
              <div style={{ color: colors.primary }}>&gt; {t('Awaiting connection...', 'في انتظار الاتصال...')}</div>
              <div className="text-green-400">&gt; {t('Status: Online ✓', 'الحالة: متصل ✓')}</div>
              <div className="flex items-center text-[#555]">
                <span>&gt; _</span>
                <span className="cursor-blink ml-0.5" style={{ color: colors.primary }}>█</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
