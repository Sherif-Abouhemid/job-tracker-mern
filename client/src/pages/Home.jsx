import { Link } from 'react-router-dom'
import {
  ArrowRight, SquareKanban, CalendarClock, Search, FileSpreadsheet, ShieldCheck, UserPlus, ClipboardList, Trophy, ChevronDown,
} from 'lucide-react'

const features = [
  { icon: SquareKanban, title: 'Kanban board', text: 'Drag each application from Applied to Interview, Offer or Rejected and see your whole search at a glance.' },
  { icon: CalendarClock, title: 'Interview calendar', text: 'Every round with its date, type and interviewer, plus a reminder when an interview is coming up.' },
  { icon: Search, title: 'Instant search', text: 'Find any application by company, position, location or notes, and filter by status in one click.' },
  { icon: FileSpreadsheet, title: 'Export to Excel', text: 'Download all your applications as a CSV file to share with a mentor or keep as a backup.' },
  { icon: ShieldCheck, title: 'Private and secure', text: 'Hashed passwords, login tokens and a password reset link. Nobody else can see your data.' },
]

const steps = [
  { icon: UserPlus, title: 'Create your free account', text: 'Sign up with your email in a few seconds.' },
  { icon: ClipboardList, title: 'Log every application', text: 'Type the company and position. We create the company for you.' },
  { icon: Trophy, title: 'Track it to the offer', text: 'Move it across the board, plan interviews and watch your progress.' },
]

const faqs = [
  { q: 'Is it free?', a: 'Yes. Create an account and start tracking right away.' },
  { q: 'Can other users see my applications?', a: 'No. Every company, application and interview belongs to your account only. Only an admin can see system statistics to manage the platform.' },
  { q: 'What if I forget my password?', a: 'Click "Forgot password?" on the login page and we email you a link to choose a new one.' },
  { q: 'Can I use it on my phone?', a: 'Yes. The whole app is responsive and has a mobile menu.' },
  { q: 'Can I get my data out?', a: 'Yes. The Applications page has an Export CSV button that opens in Excel or Google Sheets.' },
]

// little fake board used as the hero picture
const preview = [
  { title: 'Applied', dot: 'bg-stone-400', cards: [['Fawry', 'Backend Developer'], ['Instabug', 'Frontend Engineer']] },
  { title: 'Interview', dot: 'bg-amber-500', cards: [['Vodafone', 'Junior Web Developer'], ['Siemens', 'Graduate Engineer']] },
  { title: 'Offer', dot: 'bg-emerald-500', cards: [['Valeo', 'Software Intern']] },
]

const Home = () => {
  const user = JSON.parse(localStorage.getItem('user'))

  return (
    <div>
      {/* hero */}
      <section className="max-w-6xl mx-auto px-4 pt-16 pb-20 grid lg:grid-cols-2 gap-12 items-center">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-brand-50 dark:bg-night-800 dark:border-night-600 px-3 py-1 text-xs font-medium text-brand-800 dark:text-brand-200 mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-brand-500" /> Built for students and fresh graduates
          </span>
          <h1 className="font-display text-4xl md:text-5xl lg:text-6xl font-semibold tracking-tight leading-[1.1]">
            Your job search,<br /><span className="text-brand-700 dark:text-brand-400">finally organized.</span>
          </h1>
          <p className="text-lg muted mt-6 max-w-lg">
            Stop losing track of where you applied. Save every application, follow its status on a Kanban board
            and never miss an interview again.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 mt-8">
            {user ? (
              <Link to="/dashboard" className="btn-primary px-6 py-3 text-base">Go to my dashboard <ArrowRight className="w-4 h-4" /></Link>
            ) : (
              <>
                <Link to="/signup" className="btn-primary px-6 py-3 text-base">Get started free <ArrowRight className="w-4 h-4" /></Link>
                <Link to="/login" className="btn-secondary px-6 py-3 text-base">I have an account</Link>
              </>
            )}
          </div>
        </div>

        <div className="card p-4 md:p-5 rotate-0 lg:rotate-1">
          <div className="flex items-center gap-1.5 mb-4">
            <span className="w-3 h-3 rounded-full bg-rose-300" /><span className="w-3 h-3 rounded-full bg-amber-300" /><span className="w-3 h-3 rounded-full bg-emerald-300" />
            <span className="ml-3 text-xs muted">Kanban Board</span>
          </div>
          <div className="grid grid-cols-3 gap-3">
            {preview.map((col) => (
              <div key={col.title} className="rounded-lg bg-stone-50 dark:bg-night-800 p-2">
                <p className="flex items-center gap-1.5 text-xs font-semibold mb-2"><span className={`w-2 h-2 rounded-full ${col.dot}`} />{col.title}</p>
                <div className="space-y-2">
                  {col.cards.map(([c, p]) => (
                    <div key={p} className="rounded-md bg-white dark:bg-night-700 border border-stone-200 dark:border-night-600 p-2">
                      <p className="text-xs font-semibold truncate">{c}</p>
                      <p className="text-[11px] muted truncate">{p}</p>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <div className="mt-4 flex items-center gap-3 rounded-lg border border-amber-200 bg-amber-50 dark:bg-amber-900/20 dark:border-amber-800 p-3">
            <CalendarClock className="w-5 h-5 text-amber-600" />
            <p className="text-sm"><b>Technical interview</b> with Vodafone <span className="muted">in 2 days</span></p>
          </div>
        </div>
      </section>

      {/* numbers */}
      <section className="border-y border-stone-200 dark:border-night-700 bg-white dark:bg-night-900">
        <div className="max-w-6xl mx-auto px-4 py-8 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          {[['4', 'stages for every application'], ['1 click', 'export to Excel'], ['15 min', 'secure reset links'], ['100%', 'private to your account']].map(([n, t]) => (
            <div key={t}>
              <p className="text-3xl font-bold text-brand-700 dark:text-brand-400">{n}</p>
              <p className="muted text-sm mt-1">{t}</p>
            </div>
          ))}
        </div>
      </section>

      {/* how it works */}
      <section className="max-w-6xl mx-auto px-4 py-20">
        <h2 className="font-display text-3xl font-semibold tracking-tight text-center">How it works</h2>
        <p className="muted text-center mt-2 mb-12">Three steps from your first application to your first offer.</p>
        <div className="grid md:grid-cols-3 gap-6">
          {steps.map(({ icon: Icon, title, text }, i) => (
            <div key={title} className="card p-6 relative">
              <span className="absolute top-6 right-6 text-5xl font-extrabold text-stone-100 dark:text-night-700">{i + 1}</span>
              <div className="w-11 h-11 rounded-xl bg-brand-600 text-white flex items-center justify-center mb-4"><Icon className="w-5 h-5" /></div>
              <h3 className="font-semibold text-lg">{title}</h3>
              <p className="muted mt-1">{text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* features */}
      <section id="features" className="bg-white dark:bg-night-900 border-y border-stone-200 dark:border-night-700">
        <div className="max-w-6xl mx-auto px-4 py-20">
          <h2 className="font-display text-3xl font-semibold tracking-tight text-center">Everything you need, nothing you don&apos;t</h2>
          <p className="muted text-center mt-2 mb-12">Simple tools that keep a busy job search under control.</p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map(({ icon: Icon, title, text }) => (
              <div key={title} className="p-6 rounded-xl border border-stone-200 dark:border-night-700 hover:border-brand-300 dark:hover:border-brand-700 transition">
                <div className="w-11 h-11 rounded-xl bg-brand-50 dark:bg-night-700 flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5 text-brand-700 dark:text-brand-300" />
                </div>
                <h3 className="font-semibold">{title}</h3>
                <p className="muted text-sm mt-1">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* faq */}
      <section id="faq" className="max-w-3xl mx-auto px-4 py-20">
        <h2 className="font-display text-3xl font-semibold tracking-tight text-center mb-10">Frequently asked questions</h2>
        <div className="space-y-3">
          {faqs.map(({ q, a }) => (
            <details key={q} className="card p-5 group">
              <summary className="flex items-center justify-between cursor-pointer font-medium list-none">
                {q}
                <ChevronDown className="w-5 h-5 muted transition group-open:rotate-180" />
              </summary>
              <p className="muted mt-3">{a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* call to action */}
      <section className="max-w-6xl mx-auto px-4 pb-20">
        <div className="rounded-2xl bg-brand-900 text-brand-50 p-10 md:p-14 flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <h2 className="font-display text-3xl font-semibold">Ready to land your next job?</h2>
            <p className="text-brand-200 mt-2">Join now and get your job search under control today.</p>
          </div>
          <Link to={user ? '/dashboard' : '/signup'} className="btn bg-brand-50 text-brand-900 hover:bg-white px-6 py-3 text-base">{user ? 'Open dashboard' : 'Create free account'} <ArrowRight className="w-4 h-4" /></Link>
        </div>
      </section>
    </div>
  )
}

export default Home
