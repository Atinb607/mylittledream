import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { SmartImage } from '../components/SmartImage';

export function AboutPage() {
  const { store } = useStore();
  const { about } = store;

  return (
    <div className="bg-cream-100">
      {/* Header */}
      <section className="border-b border-line bg-cream-50 py-14 md:py-24">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-6">
            <span className="label-tracked text-ink-muted">{about.eyebrow}</span>
            <h1 className="mt-3 font-serif text-5xl leading-[1.08] text-ink sm:text-6xl">
              {about.title}
              <br />
              <span className="italic text-ink-soft">{about.titleItalic}</span>
            </h1>
            <p className="mt-6 text-base leading-relaxed text-ink-soft">{about.lead}</p>
          </div>
          <div className="lg:col-span-6">
            <div className="border border-line bg-cream-100 p-3">
              <SmartImage
                src={about.heroImageUrl}
                alt="About My Little Dream"
                aspectClass="aspect-[4/3]"
                bgColor="#F6E4E1"
                placeholderLabel="About Hero Image"
                placeholderSublabel="Upload founder / studio shot via Admin"
                width={900}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Story Body */}
      <section className="border-b border-line py-16 md:py-20">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-7 space-y-5 text-[15px] leading-relaxed text-ink-soft">
            {about.storyParagraphs.map((para, idx) => (
              <p key={idx}>{para}</p>
            ))}
          </div>
          <div className="lg:col-span-5">
            <div className="border border-line bg-cream-50 p-3">
              <SmartImage
                src={about.secondaryImageUrl}
                alt="Crochet studio details"
                aspectClass="aspect-[4/5]"
                bgColor="#E2ECE3"
                placeholderLabel="Studio Detail Slot"
                placeholderSublabel="Upload yarn / hands working photo via Admin"
                width={700}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="border-b border-line bg-sage-50 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-center font-serif text-4xl text-ink">{about.valuesTitle}</h2>
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {about.values.map((val, idx) => (
              <div key={idx} className="border border-line bg-cream-50 p-6">
                <span className="font-serif text-2xl italic text-ink-muted">0{idx + 1}</span>
                <h3 className="mt-2 font-serif text-2xl text-ink">{val.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-soft">{val.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* At a Glance Table */}
      <section className="py-16 md:py-20">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <h2 className="text-center font-serif text-4xl text-ink">At a Glance</h2>
          <div className="mt-8 border border-line bg-cream-50 divide-y divide-line">
            {about.atAGlance.map((row, idx) => (
              <div key={idx} className="grid grid-cols-3 gap-4 px-5 py-3.5 text-sm">
                <span className="label-tracked text-ink-muted self-center">{row.label}</span>
                <span className="col-span-2 text-ink">{row.value}</span>
              </div>
            ))}
          </div>
          <div className="mt-10 text-center">
            <Link
              to="/bestsellers"
              className="inline-block border border-ink bg-ink px-8 py-3.5 label-tracked text-cream-50 hover:bg-transparent hover:text-ink transition-colors"
            >
              Explore Our Pieces
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
