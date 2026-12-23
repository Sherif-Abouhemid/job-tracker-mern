import { Link } from 'react-router-dom'
import { ArrowRight, Lock, Feather, Compass } from 'lucide-react'

const values = [
  {
    icon: Feather,
    title: 'Simple on purpose',
    text: 'Job hunting is stressful enough. Every screen does one thing, and you can add an application in less time than it takes to fill in the job form itself.',
  },
  {
    icon: Lock,
    title: 'Your data stays yours',
    text: 'Your applications, salaries and notes are private to your account. We never share or sell them, and you can export everything or delete your account at any time.',
  },
  {
    icon: Compass,
    title: 'Made for real job hunts',
    text: 'Dozens of applications, second rounds, ghosting, last-minute interviews. We designed for the messy reality, not the perfect one.',
  },
]

const audience = [
  ['Students', 'Looking for an internship or a first job while juggling exams.'],
  ['Fresh graduates', 'Applying everywhere at once and trying to keep it all straight.'],
  ['Career switchers', 'Running a careful search next to a full-time job.'],
]

const About = () => {
  const user = JSON.parse(localStorage.getItem('user'))

  return (
    <div>
      <section className="max-w-3xl mx-auto px-4 pt-20 pb-12">
        <p className="text-sm font-medium text-brand-700 dark:text-brand-400 mb-4">About us</p>
        <h1 className="font-display text-4xl md:text-5xl font-semibold tracking-tight leading-tight">
          We built the job tracker we wished we had.
        </h1>
        <div className="mt-8 space-y-5 text-lg text-stone-600 dark:text-stone-300 leading-relaxed">
          <p>
            It started with a spreadsheet. Then a second one. Then a notes app full of company names, a screenshot of
            an interview time, and a chat with ourselves that said &ldquo;did I already apply here?&rdquo;
          </p>
          <p>
            When you are applying to twenty, thirty or fifty places, the hard part is not writing the CV. It is
            remembering who you sent it to, who answered, and when the next interview is. Things slip. You miss a
            follow-up, or you apply to the same company twice.
          </p>
          <p>
            jobtracker puts all of it in one calm place: every application, where it stands, and what is coming up
            next. Nothing more than you need, and nothing you have to learn.
          </p>
        </div>
      </section>

      <section className="bg-white dark:bg-night-900 border-y border-stone-200 dark:border-night-700">
        <div className="max-w-5xl mx-auto px-4 py-16">
          <h2 className="font-display text-3xl font-semibold tracking-tight mb-10">What we care about</h2>
          <div className="grid md:grid-cols-3 gap-10">
            {values.map(({ icon: Icon, title, text }) => (
              <div key={title}>
                <Icon className="w-6 h-6 text-brand-600 dark:text-brand-400 mb-4" />
                <h3 className="font-semibold text-lg">{title}</h3>
                <p className="muted mt-2 leading-relaxed">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-4 py-16">
        <h2 className="font-display text-3xl font-semibold tracking-tight mb-8">Who it is for</h2>
        <div className="divide-y divide-stone-200 dark:divide-night-700 border-y border-stone-200 dark:border-night-700">
          {audience.map(([who, what]) => (
            <div key={who} className="py-5 grid sm:grid-cols-3 gap-2">
              <p className="font-semibold">{who}</p>
              <p className="muted sm:col-span-2">{what}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-4 pb-20">
        <div className="rounded-2xl bg-brand-50 dark:bg-night-800 border border-brand-100 dark:border-night-700 p-10 md:p-12 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h2 className="font-display text-2xl md:text-3xl font-semibold">Your next job is out there.</h2>
            <p className="muted mt-2">Let us help you keep track of the way to it.</p>
          </div>
          <Link to={user ? '/dashboard' : '/signup'} className="btn-primary px-6 py-3 text-base self-start md:self-auto">
            {user ? 'Open your dashboard' : 'Start for free'} <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </div>
  )
}

export default About
