import {
  AlertCircle,
  Briefcase,
  Check,
  Clapperboard,
  Gift,
  Heart,
  HelpCircle,
  Info,
  Laptop,
  Mail,
  MessageCircle,
  Package,
  Play,
  Scale,
  Search,
  Smartphone,
  Sparkles,
  TrendingUp,
  Zap,
} from 'lucide-react';
import {
  BRAND,
  getFullDescription,
  getProductSpecs,
  type EditableProductConfig,
} from '../data/product';
import { SafeImage } from './SafeImage';

interface ProductDescriptionSectionsProps {
  productConfig: EditableProductConfig;
  onInspectSlide: (slideIndex: number) => void;
}

export function ProductDescriptionSections({
  productConfig,
  onInspectSlide,
}: ProductDescriptionSectionsProps) {
  const brandName = productConfig.brandName?.trim() || BRAND.name;
  const contactEmail = productConfig.contactEmail?.trim() || BRAND.contactEmail;
  const productSpecs = getProductSpecs(brandName);
  const {
    introHeading,
    introLead,
    introParagraphs,
    whatsIncluded,
    exploreCollection,
    whereToUse,
    whoIsItFor,
    makeItYourOwn,
    howToAccess,
    licenseInfo,
    instantAccess,
    exclusiveBonus,
    importantInfo,
    contentJourney,
    needHelp,
    searchKeywords,
  } = getFullDescription(brandName);

  const firstSlide = productConfig.gallery[0];
  const thirdSlide = productConfig.gallery[2] ?? firstSlide;
  const fourthSlide = productConfig.gallery[3] ?? firstSlide;

  return (
    <div id="product-details">
      {/* INTRODUCTORY OVERVIEW + ARCHITECTURAL SPECS BAR */}
      <section className="py-16 sm:py-24 bg-white border-t border-[#D9EBFF]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#EDF6FF] border border-[#D4E6FA] text-[12px] font-semibold uppercase tracking-[0.08em] text-[#2563B0]">
                <Heart className="w-3.5 h-3.5 fill-[#CFE5FC] text-[#2563B0]" aria-hidden="true" />
                <span>{brandName} Collection Overview</span>
              </div>

              <h2 className="mt-4 text-[1.5rem] sm:text-[1.75rem] leading-[1.24] font-bold tracking-[-0.015em] text-[#123461]">
                {introHeading}
              </h2>

              <p className="mt-4 text-[17px] sm:text-[18px] font-semibold leading-[1.58] text-[#123461]">
                {introLead}
              </p>

              <div className="mt-4 space-y-4 text-[15.5px] leading-[1.75] text-[#405975]">
                {introParagraphs.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
            </div>

            {/* Clean Architectural Specification Table (Moved cleanly out of top buy box) */}
            <div className="lg:col-span-5 rounded-3xl bg-[#F6FAFF] border border-[#D4E6FA] p-6 sm:p-7 shadow-[var(--shadow-card)]">
              <h3 className="text-[12.5px] font-bold uppercase tracking-[0.08em] text-[#2563B0] pb-4 border-b border-[#DCEBFF]">
                Collection Specifications
              </h3>
              <dl className="divide-y divide-[#E4F0FD]">
                {productSpecs.map((spec) => (
                  <div
                    key={spec.id}
                    className="py-3 flex items-baseline justify-between gap-4 text-[13.5px]"
                  >
                    <dt className="text-[#667E99] shrink-0">{spec.label}</dt>
                    <dd className="font-semibold text-[#123461] text-right">
                      {spec.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 1 (WHAT'S INCLUDED) & SECTION 2 (EXPLORE THE ROMANCE COLLECTION) */}
      <section
        id="whats-included"
        className="py-16 sm:py-24 bg-[#EEF6FF] border-t border-[#D9EBFF]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            {/* 1. What's Included */}
            <div className="lg:col-span-7 rounded-3xl bg-white border border-[#D4E6FA] p-6 sm:p-9 shadow-[var(--shadow-card)] flex flex-col">
              <div className="flex items-center gap-3">
                <span className="w-10 h-10 rounded-xl bg-[#DCEEFF] text-[#123461] flex items-center justify-center shrink-0">
                  <Package className="w-5 h-5 text-[#2563B0]" aria-hidden="true" />
                </span>
                <h2 className="text-[1.3rem] sm:text-[1.45rem] leading-[1.26] font-bold tracking-[-0.015em] text-[#123461]">
                  {whatsIncluded.heading}
                </h2>
              </div>

              <ul className="mt-6 space-y-3.5 flex-1">
                {whatsIncluded.items.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-3 text-[15px] leading-[1.6] text-[#2B4360]"
                  >
                    <span className="mt-1 w-5 h-5 rounded-full bg-[#123461] text-white flex items-center justify-center shrink-0">
                      <Check className="w-3 h-3 stroke-[2.7]" aria-hidden="true" />
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-7 rounded-2xl bg-[#F2F8FF] border border-[#CFE5FC] p-4 flex items-start gap-3">
                <Info className="w-4 h-4 text-[#2563B0] shrink-0 mt-0.5" aria-hidden="true" />
                <p className="text-[13.5px] leading-[1.65] text-[#405975]">
                  <strong className="font-semibold text-[#123461]">
                    {whatsIncluded.noteLabel}
                  </strong>{' '}
                  {whatsIncluded.noteText}
                </p>
              </div>
            </div>

            {/* 2. Explore the Romance Collection */}
            <div className="lg:col-span-5 rounded-3xl bg-white border border-[#D4E6FA] p-6 sm:p-9 shadow-[var(--shadow-card)] flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-3">
                  <span className="w-10 h-10 rounded-xl bg-[#DCEEFF] text-[#2563B0] flex items-center justify-center shrink-0">
                    <Clapperboard className="w-5 h-5" aria-hidden="true" />
                  </span>
                  <h2 className="text-[1.3rem] sm:text-[1.45rem] leading-[1.26] font-bold tracking-[-0.015em] text-[#123461]">
                    {exploreCollection.heading}
                  </h2>
                </div>

                <div className="mt-5 space-y-4 text-[15px] leading-[1.7] text-[#405975]">
                  {exploreCollection.paragraphs.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </div>
              </div>

              {thirdSlide && (
                <button
                  type="button"
                  onClick={() => onInspectSlide(2)}
                  aria-label={`Inspect ${brandName} sample video and vertical format preview`}
                  className="group relative mt-6 block w-full max-w-[340px] mx-auto aspect-square rounded-2xl overflow-hidden bg-[#F6FAFF] border border-[#D4E6FA] shadow-sm transition-transform duration-200 hover:scale-[1.01]"
                >
                  <SafeImage
                    src={
                      thirdSlide.mediaType === 'video'
                        ? thirdSlide.poster || '/mockups/buildup-03-platforms.svg'
                        : thirdSlide.src
                    }
                    alt={thirdSlide.alt}
                    fallbackTitle={`${brandName} Romance Collection`}
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                  {thirdSlide.mediaType === 'video' && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-0 bg-[#0F3057]/28 group-hover:bg-[#0F3057]/38 transition-colors flex flex-col items-center justify-center gap-2"
                    >
                      <span className="w-14 h-14 rounded-full bg-white text-[#123461] flex items-center justify-center shadow-lg">
                        <Play className="w-6 h-6 fill-[#123461] ml-0.5" />
                      </span>
                      <span className="px-3 py-1 rounded-full bg-[#0F3057]/90 text-white text-[11.5px] font-semibold tracking-[0.04em]">
                        Watch Sample Video
                      </span>
                    </span>
                  )}
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3 (WHERE CAN YOU USE) & SECTION 4 (WHO IS THIS BUNDLE FOR) */}
      <section className="py-16 sm:py-24 bg-white border-t border-[#D9EBFF]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8 items-stretch">
            {/* 3. Where Can You Use These Videos? */}
            <div className="rounded-3xl bg-[#F6FAFF] border border-[#D4E6FA] p-6 sm:p-8 shadow-[var(--shadow-card)] flex flex-col">
              <div className="flex items-center gap-3">
                <span className="w-10 h-10 rounded-xl bg-white border border-[#D4E6FA] text-[#2563B0] flex items-center justify-center shrink-0">
                  <Smartphone className="w-5 h-5" aria-hidden="true" />
                </span>
                <h2 className="text-[1.3rem] sm:text-[1.45rem] leading-[1.26] font-bold tracking-[-0.015em] text-[#123461]">
                  {whereToUse.heading}
                </h2>
              </div>

              <p className="mt-4 text-[14.5px] font-medium text-[#405975]">
                {whereToUse.lead}
              </p>

              <ul className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5 flex-1">
                {whereToUse.platforms.map((platform) => (
                  <li
                    key={platform}
                    className="rounded-xl bg-white border border-[#D9EBFF] px-3.5 py-3 flex items-center gap-2.5 text-[14px] font-medium text-[#123461]"
                  >
                    <Check className="w-4 h-4 text-[#2563B0] shrink-0" aria-hidden="true" />
                    <span>{platform}</span>
                  </li>
                ))}
              </ul>

              <p className="mt-5 pt-4 border-t border-[#DCEBFF] text-[13.5px] leading-[1.65] text-[#667E99]">
                {whereToUse.closingNote}
              </p>
            </div>

            {/* 4. Who Is This Bundle For? */}
            <div className="rounded-3xl bg-[#F6FAFF] border border-[#D4E6FA] p-6 sm:p-8 shadow-[var(--shadow-card)] flex flex-col">
              <div className="flex items-center gap-3">
                <span className="w-10 h-10 rounded-xl bg-white border border-[#D4E6FA] text-[#2563B0] flex items-center justify-center shrink-0">
                  <Briefcase className="w-5 h-5" aria-hidden="true" />
                </span>
                <h2 className="text-[1.3rem] sm:text-[1.45rem] leading-[1.26] font-bold tracking-[-0.015em] text-[#123461]">
                  {whoIsItFor.heading}
                </h2>
              </div>

              <p className="mt-4 text-[14.5px] font-medium text-[#405975]">
                {whoIsItFor.lead}
              </p>

              <ul className="mt-4 space-y-2.5 flex-1">
                {whoIsItFor.audiences.map((audience) => (
                  <li
                    key={audience}
                    className="rounded-xl bg-white border border-[#D9EBFF] px-4 py-3 flex items-center gap-3 text-[14px] font-medium text-[#123461]"
                  >
                    <span className="w-5 h-5 rounded-full bg-[#DCEEFF] flex items-center justify-center shrink-0">
                      <Check className="w-3 h-3 text-[#2563B0] stroke-[2.7]" aria-hidden="true" />
                    </span>
                    <span>{audience}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 5: MAKE THE CONTENT YOUR OWN */}
      <section className="py-16 sm:py-24 bg-[#EEF6FF] border-t border-[#D9EBFF]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-6">
              <div className="flex items-center gap-3">
                <span className="w-10 h-10 rounded-xl bg-white border border-[#D4E6FA] text-[#2563B0] flex items-center justify-center shrink-0">
                  <Sparkles className="w-5 h-5" aria-hidden="true" />
                </span>
                <h2 className="text-[1.5rem] sm:text-[1.75rem] leading-[1.24] font-bold tracking-[-0.015em] text-[#123461]">
                  {makeItYourOwn.heading}
                </h2>
              </div>

              <p className="mt-4 text-[16px] font-semibold text-[#123461] leading-relaxed">
                {makeItYourOwn.lead}
              </p>
              <p className="mt-2 text-[14.5px] text-[#405975] leading-relaxed">
                {makeItYourOwn.sublead}
              </p>

              <ul className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
                {makeItYourOwn.items.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-[14px] font-medium text-[#123461] rounded-xl bg-white border border-[#D4E6FA] px-4 py-3 shadow-[0_6px_18px_-12px_rgba(18,52,97,0.12)]"
                  >
                    <Check className="w-4 h-4 text-[#2563B0] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <p className="mt-5 text-[13px] text-[#667E99] leading-relaxed">
                {makeItYourOwn.closingNote}
              </p>
            </div>

            <div className="lg:col-span-6 flex justify-center">
              {fourthSlide && (
                <button
                  type="button"
                  onClick={() => onInspectSlide(3)}
                  aria-label={`Inspect ${brandName} creative customization preview`}
                  className="block w-full max-w-[460px] aspect-square rounded-3xl overflow-hidden bg-white border border-[#CDE3FC] shadow-[var(--shadow-soft)] transition-transform duration-200 hover:scale-[1.01]"
                >
                  <SafeImage
                    src={fourthSlide.src}
                    alt={fourthSlide.alt}
                    fallbackTitle="Make the Content Your Own"
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 6: HOW TO ACCESS YOUR COLLECTION (6 CLEAR STEPS) */}
      <section
        id="how-to-access"
        className="py-16 sm:py-24 bg-white border-t border-[#D9EBFF]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mx-auto text-center">
            <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#EDF6FF] border border-[#D4E6FA] text-[12px] font-semibold uppercase tracking-[0.08em] text-[#2563B0]">
              <Zap className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Step-by-Step Digital Delivery</span>
            </span>
            <h2 className="mt-3.5 text-[1.5rem] sm:text-[1.75rem] leading-[1.24] font-bold tracking-[-0.015em] text-[#123461]">
              {howToAccess.heading}
            </h2>
            <p className="mt-2.5 text-[15px] text-[#405975]">{howToAccess.lead}</p>
          </div>

          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {howToAccess.steps.map((item, idx) => (
              <div
                key={item.step}
                className="rounded-2xl bg-[#F6FAFF] border border-[#D4E6FA] p-6 shadow-[var(--shadow-card)] flex flex-col justify-between transition-all duration-150 hover:border-[#8CBDF5] hover:bg-white"
              >
                <div>
                  <span className="tabular-nums inline-flex items-center justify-center px-3 py-1 rounded-lg bg-[#123461] text-white text-[11.5px] font-bold tracking-[0.06em]">
                    {item.step}
                  </span>
                  <p className="mt-4 text-[15px] font-medium leading-[1.6] text-[#123461]">
                    {item.text}
                  </p>
                </div>
                <div className="mt-5 pt-3 border-t border-[#E2EFFC] text-[12px] font-medium text-[#667E99]">
                  Step {idx + 1} of {howToAccess.steps.length}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 7 (PLR + MRR LICENSE), SECTION 8 (INSTANT DIGITAL ACCESS), SECTION 9 (EXCLUSIVE BONUS) */}
      <section
        id="license-info"
        className="py-16 sm:py-24 bg-[#EEF6FF] border-t border-[#D9EBFF]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* 7. PLR + MRR License Information */}
            <div className="lg:col-span-7 rounded-3xl bg-white border border-[#D4E6FA] p-6 sm:p-8 shadow-[var(--shadow-card)] flex flex-col">
              <div className="flex items-center gap-3">
                <span className="w-10 h-10 rounded-xl bg-[#DCEEFF] text-[#2563B0] flex items-center justify-center shrink-0">
                  <Scale className="w-5 h-5" aria-hidden="true" />
                </span>
                <h2 className="text-[1.3rem] sm:text-[1.45rem] leading-[1.26] font-bold tracking-[-0.015em] text-[#123461]">
                  {licenseInfo.heading}
                </h2>
              </div>

              <p className="mt-4 text-[15px] leading-[1.7] text-[#405975]">
                {licenseInfo.intro}
              </p>

              <p className="mt-4 text-[14px] font-semibold text-[#123461]">
                {licenseInfo.listLead}
              </p>

              <ul className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {licenseInfo.permissions.map((perm) => (
                  <li
                    key={perm}
                    className="rounded-xl bg-[#F6FAFF] border border-[#D9EBFF] px-3.5 py-2.5 flex items-center gap-2.5 text-[14px] font-medium text-[#123461]"
                  >
                    <Check className="w-4 h-4 text-[#2563B0] shrink-0" aria-hidden="true" />
                    <span>{perm}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-5 pt-4 border-t border-[#E2EFFC] space-y-3 text-[13.5px] leading-[1.65] text-[#405975]">
                {licenseInfo.closingParagraphs.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
            </div>

            {/* Right Stack: 8. Instant Digital Access + 9. Exclusive Bonus */}
            <div className="lg:col-span-5 flex flex-col gap-6">
              {/* 8. Instant Digital Access */}
              <div className="rounded-3xl bg-white border border-[#D4E6FA] p-6 sm:p-8 shadow-[var(--shadow-card)] flex-1">
                <div className="flex items-center gap-3">
                  <span className="w-10 h-10 rounded-xl bg-[#DCEEFF] text-[#2563B0] flex items-center justify-center shrink-0">
                    <Laptop className="w-5 h-5" aria-hidden="true" />
                  </span>
                  <h2 className="text-[1.3rem] sm:text-[1.45rem] leading-[1.26] font-bold tracking-[-0.015em] text-[#123461]">
                    {instantAccess.heading}
                  </h2>
                </div>

                <div className="mt-4 space-y-3 text-[14.5px] leading-[1.68] text-[#405975]">
                  {instantAccess.paragraphs.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </div>

                <div className="mt-5 rounded-2xl bg-[#F2F8FF] border border-[#CFE5FC] p-4 text-[13.5px] leading-[1.6] text-[#123461]">
                  <strong className="font-bold">
                    {instantAccess.recommendedLabel}
                  </strong>{' '}
                  {instantAccess.recommendedText}
                </div>
              </div>

              {/* 9. Exclusive Bonus (Signature Powder Baby Blue Accent Card) */}
              <div className="rounded-3xl bg-gradient-to-br from-[#DCEEFF] via-[#EAF5FF] to-white border border-[#B8D9FA] p-6 sm:p-8 shadow-[var(--shadow-card)]">
                <div className="flex items-center gap-3">
                  <span className="w-10 h-10 rounded-xl bg-white border border-[#C6DFFA] text-[#2563B0] flex items-center justify-center shrink-0">
                    <Gift className="w-5 h-5" aria-hidden="true" />
                  </span>
                  <h2 className="text-[1.3rem] sm:text-[1.45rem] leading-[1.26] font-bold tracking-[-0.015em] text-[#123461]">
                    {exclusiveBonus.heading}
                  </h2>
                </div>

                <div className="mt-4 space-y-2.5 text-[14.5px] leading-[1.65] text-[#2B4360]">
                  {exclusiveBonus.paragraphs.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 10 (IMPORTANT INFO), SECTION 11 (CONTENT JOURNEY), SECTION 12 (NEED HELP), SECTION 13 (SEARCH KEYWORDS) */}
      <section className="py-16 sm:py-24 bg-[#F6FAFF] border-t border-[#D9EBFF]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* 10. Important Information Before Purchase */}
            <div className="lg:col-span-6 rounded-3xl bg-white border border-[#D4E6FA] p-6 sm:p-8 shadow-[var(--shadow-card)] flex flex-col">
              <div className="flex items-center gap-3">
                <span className="w-10 h-10 rounded-xl bg-[#DCEEFF] text-[#2563B0] flex items-center justify-center shrink-0">
                  <HelpCircle className="w-5 h-5" aria-hidden="true" />
                </span>
                <h2 className="text-[1.3rem] sm:text-[1.45rem] leading-[1.26] font-bold tracking-[-0.015em] text-[#123461]">
                  {importantInfo.heading}
                </h2>
              </div>

              <ul className="mt-5 space-y-3 flex-1">
                {importantInfo.items.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-3 text-[14.5px] leading-[1.6] text-[#2B4360]"
                  >
                    <AlertCircle
                      className="w-4 h-4 text-[#2563B0] shrink-0 mt-1"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Right Stack: 11. Content Journey + 12. Need Help? */}
            <div className="lg:col-span-6 flex flex-col gap-6">
              {/* 11. A Resource for Your Content Journey */}
              <div className="rounded-3xl bg-white border border-[#D4E6FA] p-6 sm:p-8 shadow-[var(--shadow-card)]">
                <div className="flex items-center gap-3">
                  <span className="w-10 h-10 rounded-xl bg-[#DCEEFF] text-[#2563B0] flex items-center justify-center shrink-0">
                    <TrendingUp className="w-5 h-5" aria-hidden="true" />
                  </span>
                  <h2 className="text-[1.3rem] sm:text-[1.45rem] leading-[1.26] font-bold tracking-[-0.015em] text-[#123461]">
                    {contentJourney.heading}
                  </h2>
                </div>

                <div className="mt-4 space-y-3 text-[14.5px] leading-[1.68] text-[#405975]">
                  {contentJourney.paragraphs.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </div>
              </div>

              {/* 12. Need Help? (Deep Royal Sapphire Contrast Card) */}
              <div className="rounded-3xl bg-[#0F3057] text-white p-6 sm:p-8 flex-1 shadow-[var(--shadow-soft)]">
                <div className="flex items-center gap-3">
                  <span className="w-10 h-10 rounded-xl bg-white/12 text-[#A9D4FF] flex items-center justify-center shrink-0">
                    <MessageCircle className="w-5 h-5" aria-hidden="true" />
                  </span>
                  <h2 className="text-[1.3rem] sm:text-[1.45rem] leading-[1.26] font-bold tracking-[-0.015em] text-white">
                    {needHelp.heading}
                  </h2>
                </div>

                <div className="mt-4 space-y-2.5 text-[14.5px] leading-[1.68] text-[#DCEEFF]">
                  {needHelp.paragraphs.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </div>

                <div className="mt-5 pt-4 border-t border-white/15">
                  <p className="text-[15px] font-bold text-white">
                    {needHelp.thankYou}
                  </p>
                  <p className="mt-1 text-[13.5px] text-[#A9D4FF]">
                    {needHelp.closing}
                  </p>
                  <a
                    href={`mailto:${contactEmail}`}
                    className="mt-3.5 inline-flex items-center gap-2 text-[13.5px] font-semibold text-white hover:text-[#A9D4FF] transition-colors"
                  >
                    <Mail className="w-4 h-4 text-[#8CC4FF]" aria-hidden="true" />
                    <span>{contactEmail}</span>
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* 13. Search Keywords (Unboxed editorial metadata) */}
          <div className="rounded-2xl bg-white border border-[#D4E6FA] p-6 sm:p-7">
            <div className="flex items-center gap-2 text-[12.5px] font-bold uppercase tracking-[0.06em] text-[#123461]">
              <Search className="w-3.5 h-3.5 text-[#2563B0]" aria-hidden="true" />
              <h2>{searchKeywords.heading}</h2>
            </div>
            <p className="mt-3 text-[13.5px] leading-[1.9] text-[#667E99]">
              {searchKeywords.keywords.map((keyword, idx) => (
                <span key={keyword}>
                  <span className="text-[#405975]">{keyword}</span>
                  {idx < searchKeywords.keywords.length - 1 && (
                    <span aria-hidden="true" className="mx-2 text-[#B8D9FA]">
                      ·
                    </span>
                  )}
                </span>
              ))}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
