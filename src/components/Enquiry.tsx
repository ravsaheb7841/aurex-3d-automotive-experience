import { useState, type FormEvent } from 'react';
import { ArrowRight, Check, Clock, MapPin, Phone, Mail } from 'lucide-react';
import SectionHeading from '@/components/ui/SectionHeading';
import { vehicles } from '@/data/content';
import { useReveal } from '@/hooks/useReveal';

const inputClasses =
  'w-full border-b border-carbon-600 bg-transparent py-3 text-[15px] text-silver placeholder:text-graphite-400 outline-none transition-colors duration-300 focus:border-racing';

const studios = [
  { id: 'pune', label: 'Pune — Koregaon Park' },
  { id: 'mumbai', label: 'Mumbai — Bandra West' },
  { id: 'bengaluru', label: 'Bengaluru — Indiranagar' },
  { id: 'hyderabad', label: 'Hyderabad — Jubilee Hills' },
  { id: 'delhi', label: 'New Delhi — Golf Links' },
] as const;

const contacts = [
  {
    icon: MapPin,
    label: 'Studio',
    value: 'North Main Road, Koregaon Park, Pune 411001',
    href: 'https://maps.google.com/?q=Koregaon+Park,+Pune',
  },
  {
    icon: Phone,
    label: 'Telephone',
    value: '+91 20 0000 0000',
    href: 'tel:+912000000000',
  },
  {
    icon: Mail,
    label: 'Email',
    value: 'studio.pune@aurex.example',
    href: 'mailto:studio.pune@aurex.example',
  },
] as const;

export default function Enquiry() {
  const { ref, visible } = useReveal<HTMLDivElement>(0.2);
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    model: vehicles[0]?.id ?? '',
    studio: studios[0].id,
    message: '',
  });

  const update = (field: keyof typeof form, value: string) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!form.name.trim() || !form.email.trim()) return;
    setSubmitted(true);
  };

  const firstName = form.name.trim().split(/\s+/)[0];

  return (
    <section id="enquiry" className="relative overflow-hidden bg-carbon-900 py-28 md:py-36">
      <div
        className="pointer-events-none absolute -right-40 top-0 h-[600px] w-[600px] rounded-full opacity-20"
        style={{ background: 'radial-gradient(circle, rgba(196,30,42,0.35) 0%, transparent 70%)' }}
      />
      <div ref={ref} className="container-x relative">
        <div className="grid gap-16 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <SectionHeading
              label="Pune client office"
              title="Begin your enquiry"
              description="Write to the Koregaon Park studio. A specialist replies within one business day, India time."
            />

            <div className="mt-12 space-y-6">
              {contacts.map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.label} className="flex items-start gap-4">
                    <Icon size={18} strokeWidth={1.25} className="mt-1 shrink-0 text-racing" />
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.2em] text-graphite-400">
                        {item.label}
                      </p>
                      <a
                        href={item.href}
                        className="mt-1 block text-sm text-graphite-200 transition-colors hover:text-silver focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-racing"
                      >
                        {item.value}
                      </a>
                    </div>
                  </div>
                );
              })}
              <div className="flex items-start gap-4">
                <Clock size={18} strokeWidth={1.25} className="mt-1 shrink-0 text-racing" />
                <div>
                  <p className="text-[10px] uppercase tracking-[0.2em] text-graphite-400">Hours</p>
                  <p className="mt-1 text-sm text-graphite-200">Monday to Saturday, 10:00–18:30 IST</p>
                </div>
              </div>
            </div>
          </div>

          <div
            className={`lg:col-span-7 transition-all duration-1000 ${
              visible ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'
            }`}
          >
            {submitted ? (
              <div
                role="status"
                aria-live="polite"
                className="card-frame flex h-full min-h-[420px] flex-col items-center justify-center p-12 text-center"
              >
                <span className="flex h-16 w-16 items-center justify-center rounded-full border border-racing/50 bg-racing/10">
                  <Check size={26} strokeWidth={1.5} className="text-racing-bright" />
                </span>
                <h3 className="mt-8 font-display text-2xl font-light uppercase tracking-wide text-silver">
                  Enquiry received
                </h3>
                <p className="mt-4 max-w-sm text-sm leading-relaxed text-graphite-300">
                  Thank you{firstName ? `, ${firstName}` : ''}. The Koregaon Park studio will call or
                  write within one business day.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="mt-10 border-b border-carbon-500 pb-1 font-display text-[11px] uppercase tracking-widest2 text-graphite-200 transition-colors hover:border-racing hover:text-silver focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-racing"
                >
                  Send another enquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="card-frame p-8 md:p-12" aria-label="Enquiry">
                <div className="grid gap-8 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="name"
                      className="text-[10px] uppercase tracking-[0.2em] text-graphite-400"
                    >
                      Full name *
                    </label>
                    <input
                      id="name"
                      type="text"
                      required
                      autoComplete="name"
                      value={form.name}
                      onChange={(event) => update('name', event.target.value)}
                      placeholder="Rohit Sharma"
                      className={inputClasses}
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="email"
                      className="text-[10px] uppercase tracking-[0.2em] text-graphite-400"
                    >
                      Email *
                    </label>
                    <input
                      id="email"
                      type="email"
                      required
                      autoComplete="email"
                      value={form.email}
                      onChange={(event) => update('email', event.target.value)}
                      placeholder="rohit.sharma@example.com"
                      className={inputClasses}
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="phone"
                      className="text-[10px] uppercase tracking-[0.2em] text-graphite-400"
                    >
                      Mobile
                    </label>
                    <input
                      id="phone"
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      value={form.phone}
                      onChange={(event) => update('phone', event.target.value)}
                      placeholder="+91 98200 00000"
                      className={inputClasses}
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="model"
                      className="text-[10px] uppercase tracking-[0.2em] text-graphite-400"
                    >
                      Car
                    </label>
                    <div className="relative">
                      <select
                        id="model"
                        required
                        value={form.model}
                        onChange={(event) => update('model', event.target.value)}
                        className={`${inputClasses} appearance-none bg-transparent pr-8 scheme-dark`}
                      >
                        {vehicles.length === 0 && (
                          <option value="" disabled>
                            No cars listed
                          </option>
                        )}
                        {vehicles.map((vehicle) => (
                          <option key={vehicle.id} value={vehicle.id}>
                            {vehicle.name}
                          </option>
                        ))}
                      </select>
                      <span
                        aria-hidden
                        className="pointer-events-none absolute right-0 top-1/2 -translate-y-1/2 text-[10px] text-graphite-400"
                      >
                        ▾
                      </span>
                    </div>
                  </div>
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="studio"
                      className="text-[10px] uppercase tracking-[0.2em] text-graphite-400"
                    >
                      Preferred handover
                    </label>
                    <div className="relative">
                      <select
                        id="studio"
                        value={form.studio}
                        onChange={(event) => update('studio', event.target.value)}
                        className={`${inputClasses} appearance-none bg-transparent pr-8 scheme-dark`}
                      >
                        {studios.map((studio) => (
                          <option key={studio.id} value={studio.id}>
                            {studio.label}
                          </option>
                        ))}
                      </select>
                      <span
                        aria-hidden
                        className="pointer-events-none absolute right-0 top-1/2 -translate-y-1/2 text-[10px] text-graphite-400"
                      >
                        ▾
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-8">
                  <label
                    htmlFor="message"
                    className="text-[10px] uppercase tracking-[0.2em] text-graphite-400"
                  >
                    Message
                  </label>
                  <textarea
                    id="message"
                    rows={4}
                    value={form.message}
                    onChange={(event) => update('message', event.target.value)}
                    placeholder="A viewing in Bandra West this month, or a call at the Pune studio."
                    className={`${inputClasses} resize-none`}
                  />
                </div>

                <button
                  type="submit"
                  className="btn-primary group mt-10 w-full focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-racing sm:w-auto"
                >
                  Send enquiry
                  <ArrowRight
                    size={15}
                    strokeWidth={1.5}
                    className="transition-transform duration-300 group-hover:translate-x-1.5"
                  />
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}