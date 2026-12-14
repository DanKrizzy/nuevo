import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BadgeCheck,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  ShieldCheck,
} from 'lucide-react';
import Page from '../components/motion/Page.jsx';
import Reveal from '../components/motion/Reveal.jsx';
import { usePageTitle } from '../hooks/usePageTitle.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { getApiError } from '../services/api.js';
import { inquiriesApi } from '../services/index.js';
import { cn, fullName } from '../lib/utils.js';

const TOPICS = [
  {
    icon: MessageSquare,
    title: 'Property questions',
    body: 'Ask about a specific listing, neighbourhood or document status.',
  },
  {
    icon: CalendarDays,
    title: 'Viewing requests',
    body: 'Open any property and use “Request a viewing” to propose a time.',
  },
  {
    icon: ShieldCheck,
    title: 'Verification & documents',
    body: 'Ask what the badge means or how the private document workflow operates.',
  },
  {
    icon: BadgeCheck,
    title: 'Listing support',
    body: 'Owners and agents can ask about drafts, review and verification.',
  },
];

export default function Contact() {
  usePageTitle('Contact');
  const { user } = useAuth();
  const { toast } = useToast();
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    message: '',
  });
  const [errors, setErrors] = useState({});
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setErrors({});
    const next = {};
    if (!form.name.trim()) next.name = 'Please add your name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) next.email = 'Enter a valid email address.';
    if (form.message.trim().length < 10) next.message = 'Add a little more detail (10+ characters).';
    if (Object.keys(next).length) {
      setErrors(next);
      return;
    }
    setSending(true);
    try {
      const response = await inquiriesApi.create({
        ...form,
        name: user ? fullName(user) : form.name,
        type: 'contact',
        source: 'contact-page',
      });
      toast(response?.message || 'Your message has been received.', 'success');
      setSent(true);
    } catch (err) {
      const parsed = getApiError(err);
      setErrors(parsed.errors);
      toast(parsed.message, 'error');
    } finally {
      setSending(false);
    }
  };

  return (
    <Page className="page-shell">
      <div className="container-page">
        <Reveal className="max-w-3xl">
          <span className="eyebrow">Contact</span>
          <h1 className="mt-3 text-4xl leading-tight text-forest-950 sm:text-5xl">
            Ask the question you’re actually holding.
          </h1>
          <p className="mt-4 max-w-xl text-sm leading-7 text-charcoal/55">
            Whether it’s a listing detail, verification status, or a listing you want to publish, send
            a message and we’ll point you in the right direction.
          </p>
        </Reveal>

        <div className="mt-10 grid gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:gap-12">
          <div className="space-y-4">
            <Reveal>
              <div className="rounded-3xl border border-forest-900/10 bg-white/65 p-6">
                <h2 className="font-display text-2xl text-forest-950">Urugo workspace</h2>
                <div className="mt-4 space-y-3 text-sm text-charcoal/60">
                  <p className="flex items-center gap-3">
                    <MapPin className="h-4 w-4 text-gold-dark" /> Kigali, Rwanda
                  </p>
                  <p className="flex items-center gap-3">
                    <Mail className="h-4 w-4 text-gold-dark" /> Messages received through this form
                  </p>
                  <p className="flex items-center gap-3">
                    <Clock3 className="h-4 w-4 text-gold-dark" /> Replies during Kigali business hours
                  </p>
                </div>
                <p className="mt-4 rounded-xl bg-sand/60 px-4 py-3 text-[0.68rem] leading-5 text-charcoal/50">
                  This is a demonstration platform. There is no walk-in office or public phone line for
                  this project. Use the form so your message is stored with your account.
                </p>
              </div>
            </Reveal>

            <div className="grid gap-3 sm:grid-cols-2">
              {TOPICS.map((topic, index) => {
                const Icon = topic.icon;
                return (
                  <Reveal
                    key={topic.title}
                    delay={index * 0.05}
                    className="rounded-2xl border border-forest-900/10 bg-white/55 p-4"
                  >
                    <Icon className="h-4 w-4 text-gold-dark" />
                    <p className="mt-2 text-sm font-semibold text-forest-950">{topic.title}</p>
                    <p className="mt-1 text-[0.68rem] leading-5 text-charcoal/50">{topic.body}</p>
                  </Reveal>
                );
              })}
            </div>

            <Reveal className="rounded-2xl border border-forest-900/10 bg-forest-900 p-5 text-cream">
              <p className="text-[0.62rem] font-bold uppercase tracking-[0.18em] text-gold-light">
                Looking for a property?
              </p>
              <p className="mt-2 text-sm leading-6 text-cream/65">
                Browsing the catalogue is the fastest way to find a listing contact.
              </p>
              <Link to="/properties" className="btn-light btn-sm mt-4">
                Browse properties <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Reveal>
          </div>

          <Reveal delay={0.08}>
            {sent ? (
              <div className="rounded-3xl border border-emerald-200 bg-emerald-50/60 p-8 text-center sm:p-10">
                <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-700" />
                <h2 className="mt-4 font-display text-3xl text-forest-950">Message received.</h2>
                <p className="mx-auto mt-2 max-w-md text-sm leading-7 text-charcoal/60">
                  Your message is stored in the demo workspace. An administrator can review it from the
                  dashboard.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSent(false);
                    setForm({ name: '', email: '', phone: '', message: '' });
                  }}
                  className="btn-primary mt-6"
                >
                  Send another message
                </button>
              </div>
            ) : (
              <form
                onSubmit={submit}
                className="rounded-3xl border border-forest-900/10 bg-white/70 p-6 shadow-soft sm:p-8"
              >
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="label" htmlFor="contact-name">
                      Name
                    </label>
                    <input
                      id="contact-name"
                      value={form.name}
                      onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
                      className={cn('field', errors.name && 'border-red-400')}
                      placeholder="Your name"
                    />
                    {errors.name && <p className="mt-1 text-[0.68rem] text-red-600">{errors.name}</p>}
                  </div>
                  <div>
                    <label className="label" htmlFor="contact-phone">
                      Phone / WhatsApp
                    </label>
                    <input
                      id="contact-phone"
                      value={form.phone}
                      onChange={(event) => setForm((current) => ({ ...current, phone: event.target.value }))}
                      className="field"
                      placeholder="Optional"
                    />
                  </div>
                </div>

                <div className="mt-4">
                  <label className="label" htmlFor="contact-email">
                    Email
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    value={form.email}
                    onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
                    className={cn('field', errors.email && 'border-red-400')}
                    placeholder="you@example.com"
                  />
                  {errors.email && <p className="mt-1 text-[0.68rem] text-red-600">{errors.email}</p>}
                </div>

                <div className="mt-4">
                  <label className="label" htmlFor="contact-message">
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    value={form.message}
                    onChange={(event) => setForm((current) => ({ ...current, message: event.target.value }))}
                    className={cn('field min-h-[160px]', errors.message && 'border-red-400')}
                    placeholder="Tell us what you need help with."
                  />
                  {errors.message && <p className="mt-1 text-[0.68rem] text-red-600">{errors.message}</p>}
                </div>

                <button type="submit" disabled={sending} className="btn-primary mt-5 w-full">
                  {sending ? 'Sending…' : 'Send message'}
                </button>
                <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-[0.62rem] leading-5 text-charcoal/35">
                  <ShieldCheck className="h-3 w-3" /> Do not send identity or financial documents here.
                </p>
              </form>
            )}
          </Reveal>
        </div>
      </div>
    </Page>
  );
}
