export default function SectionHeading({ eyebrow, title, subtitle, align = 'center', light = false }) {
  const alignment = align === 'center' ? 'mx-auto text-center' : 'text-left';
  return (
    <div className={`mb-10 max-w-2xl sm:mb-14 ${alignment}`}>
      {eyebrow && (
        <span className="mb-3 inline-block rounded-full bg-brand-500/10 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-brand-600">
          {eyebrow}
        </span>
      )}
      <h2 className={`text-3xl font-bold sm:text-4xl ${light ? '!text-white' : ''}`}>{title}</h2>
      <div className={`mt-4 h-1 w-16 rounded-full bg-brand-500 ${align === 'center' ? 'mx-auto' : ''}`} />
      {subtitle && (
        <p className={`mt-4 text-base leading-relaxed ${light ? 'text-white/80' : 'text-slate-600'}`}>{subtitle}</p>
      )}
    </div>
  );
}
