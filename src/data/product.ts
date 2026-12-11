export interface GallerySlide {
  id: string;
  mediaType?: 'image' | 'video';
  src: string;
  poster?: string;
  alt: string;
  label: string;
  caption: string;
  isIllustrativeMockup?: boolean;
}

export interface ProductSpecItem {
  id: string;
  label: string;
  value: string;
  iconName:
    | 'package'
    | 'award'
    | 'download'
    | 'heart'
    | 'film'
    | 'layers'
    | 'smartphone'
    | 'file-badge';
}

export interface EditableProductConfig {
  brandName: string;
  brandLogoUrl: string;
  contactEmail: string;
  title: string;
  shortDescription: string;
  /**
   * External SuperProfile payment & checkout URL.
   * Managed privately via the owner-only /admin page on the backend.
   */
  superProfileUrl: string;
  /**
   * Leave as null until the owner sets the final selling price via /admin.
   * Never invent a placeholder price or fake discount.
   */
  sellingPrice: number | null;
  originalPrice: number | null;
  currency: string;
  salesPopupEnabled: boolean;
  salesPopupIntervalSeconds: number;
  gallery: GallerySlide[];
}

export const DEFAULT_SUPERPROFILE_CHECKOUT_URL: string =
  (typeof import.meta !== 'undefined' &&
    typeof import.meta.env?.VITE_SUPERPROFILE_CHECKOUT_URL === 'string' &&
    import.meta.env.VITE_SUPERPROFILE_CHECKOUT_URL.trim()) ||
  '';

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const BRAND = {
  name: 'Bluebloom',
  wordmark: 'BLUEBLOOM',
  tagline:
    'Digital resources, creator tools, and organized content bundles crafted by Bluebloom.',
  supportNote: 'Contact the Bluebloom support team via the details supplied with your order.',
  contactEmail: 'support@bluebloom.online',
  copyrightYear: 2026,
};

export function getBrandTagline(brandName: string): string {
  const safeName = brandName.trim() || BRAND.name;
  return `Digital resources, creator tools, and organized content bundles crafted by ${safeName}.`;
}

export const DEFAULT_PRODUCT_CONFIG: EditableProductConfig = {
  brandName: BRAND.name,
  brandLogoUrl: '',
  contactEmail: BRAND.contactEmail,
  title:
    '1500+ Romance Short Drama Videos Bundle | 15+ Mini Series, Vertical Episodes for TikTok, Instagram Reels & YouTube Shorts | PLR + MRR',
  shortDescription: '',
  superProfileUrl: DEFAULT_SUPERPROFILE_CHECKOUT_URL,
  sellingPrice: null,
  originalPrice: null,
  currency: 'USD',
  salesPopupEnabled: true,
  salesPopupIntervalSeconds: 25,
  gallery: [
    {
      id: 'bluebloom-bundle-cover',
      mediaType: 'image',
      src: '/mockups/buildup-01-bundle.svg',
      alt: 'Bluebloom 1500+ Romance Short Drama Videos Bundle illustrative branded product mockup',
      label: 'Bundle Overview',
      caption:
        'Illustrative branded mockup — 1,500+ Romance Short Drama Videos Bundle (9:16 Vertical, PLR + MRR).',
      isIllustrativeMockup: true,
    },
    {
      id: 'bluebloom-whats-included',
      mediaType: 'image',
      src: '/mockups/buildup-02-whats-included.svg',
      alt: 'Illustrative graphic summarizing 1,500+ episodes across 15+ mini-series and PLR + MRR rights',
      label: "What's Included",
      caption:
        'Illustrative overview of 1,500+ individual episodes across 15+ romance mini-series (approx. 52–100 episodes per series).',
      isIllustrativeMockup: true,
    },
    {
      id: 'bluebloom-sample-video',
      mediaType: 'video',
      src: '',
      poster: '/mockups/buildup-03-platforms.svg',
      alt: 'Vertical 9:16 romance short drama sample video preview',
      label: 'Sample Video',
      caption:
        'Watch a sample vertical 9:16 romance short drama episode from the bundle.',
      isIllustrativeMockup: false,
    },
    {
      id: 'bluebloom-customization',
      mediaType: 'image',
      src: '/mockups/buildup-04-customization.svg',
      alt: 'Illustrative creative customization diagram showing intros, captions, logos, transitions, and voiceovers',
      label: 'Make It Your Own',
      caption:
        'Illustrative workflow graphic showing custom intros, captions, logos, edits, and voiceovers where permitted.',
      isIllustrativeMockup: true,
    },
    {
      id: 'bluebloom-license-delivery',
      mediaType: 'image',
      src: '/mockups/buildup-05-license-delivery.svg',
      alt: 'Illustrative PLR + MRR license overview and instant digital access delivery card',
      label: 'PLR + MRR & Access',
      caption:
        'Illustrative overview of PLR + MRR license scope and instant digital collection link delivery.',
      isIllustrativeMockup: true,
    },
    {
      id: 'bluebloom-how-to-access',
      mediaType: 'image',
      src: '/mockups/buildup-06-how-to-access.svg',
      alt: 'Illustrative 6-step guide explaining how to access and download the collection',
      label: '6-Step Access',
      caption:
        'Illustrative 6-step overview from confirmed checkout to downloading your selected folders.',
      isIllustrativeMockup: true,
    },
  ],
};

export function getProductSpecs(brandName: string): ProductSpecItem[] {
  const safeName = brandName.trim() || BRAND.name;
  return [
    {
      id: 'product-name',
      label: 'Product Name',
      value: '1500+ Romance Short Drama Videos Bundle',
      iconName: 'package',
    },
    {
      id: 'brand',
      label: 'Brand',
      value: safeName,
      iconName: 'award',
    },
    {
      id: 'product-type',
      label: 'Product Type',
      value: 'Digital Download',
      iconName: 'download',
    },
    {
      id: 'collection',
      label: 'Collection',
      value: 'Romance Short Drama',
      iconName: 'heart',
    },
    {
      id: 'video-quantity',
      label: 'Video Quantity',
      value: '1,500+ Individual Episodes',
      iconName: 'film',
    },
    {
      id: 'mini-series',
      label: 'Mini Series',
      value: '15+',
      iconName: 'layers',
    },
    {
      id: 'video-format',
      label: 'Video Format',
      value: 'Vertical 9:16',
      iconName: 'smartphone',
    },
    {
      id: 'license',
      label: 'License',
      value: 'PLR + MRR (subject to included license terms)',
      iconName: 'file-badge',
    },
  ];
}

export const PURCHASE_META = {
  ctaLabel: 'GET INSTANT ACCESS',
  checkoutProviderNotice:
    'Payment and checkout are securely handled through SuperProfile.',
  trustItems: [
    'Instant Digital Access',
    'Secure Checkout via SuperProfile',
    'Digital Product – No Physical Shipping',
  ],
};

export function getFullDescription(brandName: string) {
  const safeName = brandName.trim() || BRAND.name;
  return {
    introHeading: `1500+ Romance Short Drama Videos Bundle – ${safeName}`,
    introLead: `Bring emotional storytelling to your content with ${safeName}'s Romance Short Drama Collection!`,
    introParagraphs: [
      'Discover a collection of 1,500+ romance-themed short drama video episodes across 15+ mini-series. Featuring love stories, emotional relationships, unexpected twists and engaging storytelling, this bundle gives content creators a ready-made library of vertical drama content for their social media platforms.',
      `Whether you're building a faceless content page, managing social media accounts or creating short-form entertainment content, ${safeName} brings multiple storytelling resources together in one convenient digital collection.`,
    ],

    // 1. What's Included
    whatsIncluded: {
      heading: "What's Included",
      items: [
        '1,500+ individual short drama video episodes',
        '15+ romance-themed mini drama series',
        'Multiple episodes with connected storylines',
        'Vertical 9:16 video format',
        'Series containing approximately 52–100 episodes each',
        'Digital access instructions',
        'PLR + MRR rights, subject to the included license terms',
      ],
      noteLabel: 'Please Note:',
      noteText:
        'The 1,500+ quantity refers to individual video episodes, not complete series. The number and length of episodes vary across collections.',
    },

    // 2. Explore the Romance Collection
    exploreCollection: {
      heading: 'Explore the Romance Collection',
      paragraphs: [
        'Explore stories built around love, relationships, emotional moments and unexpected developments.',
        'Instead of working with unrelated video clips, you can organize connected episodes into storytelling sequences and create a consistent theme for your content page.',
        'Each series offers an opportunity to build an ongoing storytelling experience for your audience.',
      ],
    },

    // 3. Where Can You Use These Videos?
    whereToUse: {
      heading: 'Where Can You Use These Videos?',
      lead: 'Create and organize content for:',
      platforms: [
        'TikTok storytelling accounts',
        'Instagram Reels pages',
        'YouTube Shorts channels',
        'Facebook Reels',
        'Faceless entertainment pages',
        'Short-form drama communities',
        'Social media content projects',
      ],
      closingNote:
        'The vertical video format makes the collection suitable for short-form content workflows, subject to the applicable usage rights and platform policies.',
    },

    // 4. Who Is This Bundle For?
    whoIsItFor: {
      heading: 'Who Is This Bundle For?',
      lead: 'This collection is designed for:',
      audiences: [
        'Faceless content creators',
        'Romance storytelling pages',
        'Social media managers',
        'Video editors',
        'Short-form video creators',
        'Digital entrepreneurs',
        'Digital product sellers with applicable resale permissions',
      ],
    },

    // 5. Make the Content Your Own
    makeItYourOwn: {
      heading: 'Make the Content Your Own',
      lead: 'Build a recognizable content identity using your own creative presentation.',
      sublead: 'Where permitted by the included license, you can customize your content with:',
      items: [
        'Branded introductions',
        'Captions and text overlays',
        'Subtitles and storytelling hooks',
        'Your own logos and visual identity',
        'Creative editing and transitions',
        'Voiceovers and commentary',
      ],
      closingNote:
        'Always check the individual file permissions before modifying or redistributing content.',
    },

    // 6. How to Access Your Collection
    howToAccess: {
      heading: 'How to Access Your Collection',
      lead: 'Getting started is simple:',
      steps: [
        {
          step: 'STEP 1',
          text: `Purchase the ${safeName} digital product.`,
        },
        {
          step: 'STEP 2',
          text: 'Download the access instructions after your payment is confirmed.',
        },
        {
          step: 'STEP 3',
          text: 'Open the provided collection link.',
        },
        {
          step: 'STEP 4',
          text: 'Browse the available folders and select your preferred episodes.',
        },
        {
          step: 'STEP 5',
          text: 'Download your videos and review the included license.',
        },
        {
          step: 'STEP 6',
          text: 'Start organizing and creating your content according to the permitted usage rights.',
        },
      ],
    },

    // 7. PLR + MRR License Information
    licenseInfo: {
      heading: 'PLR + MRR License Information',
      intro:
        'This collection is offered with PLR (Private Label Rights) and MRR (Master Resell Rights), subject to the specific license supplied with the purchase.',
      listLead: 'The included license determines the permissions for:',
      permissions: [
        'Content editing and customization',
        'Branding and presentation',
        'Commercial usage',
        'Redistribution',
        'Reselling and resale rights',
      ],
      closingParagraphs: [
        'Please read the included license carefully before using, modifying, sharing or reselling any files.',
        'Purchasing this collection does not automatically grant ownership of the original underlying copyrights or permissions beyond those expressly provided by the rights holder.',
      ],
    },

    // 8. Instant Digital Access
    instantAccess: {
      heading: 'Instant Digital Access',
      paragraphs: [
        'This is a digital product. No physical product will be shipped.',
        'Because the collection contains a large number of video files, access instructions and a collection link will be provided instead of attaching every video individually.',
      ],
      recommendedLabel: 'Recommended:',
      recommendedText:
        'Use a laptop or desktop computer and a stable internet connection for easier downloading and file organization.',
    },

    // 9. Exclusive Bonus
    exclusiveBonus: {
      heading: 'Exclusive Bonus',
      paragraphs: [
        `${safeName} may include additional bonus resources with selected purchases.`,
        'Check the product images and purchase details to see which bonuses are included with your order.',
      ],
    },

    // 10. Important Information Before Purchase
    importantInfo: {
      heading: 'Important Information Before Purchase',
      items: [
        'This bundle contains 1,500+ individual romance drama episodes.',
        'The collection includes 15+ mini-series.',
        'Episode counts vary by series.',
        'Some related collections may contain overlapping resources.',
        'Internet access is required to download the files.',
        'Review the supplied license before commercial use or resale.',
        'No physical item will be delivered.',
      ],
    },

    // 11. A Resource for Your Content Journey
    contentJourney: {
      heading: 'A Resource for Your Content Journey',
      paragraphs: [
        `${safeName} provides digital resources designed to support creators in building their online content projects.`,
        'This bundle is a content resource, not a guarantee of views, followers, engagement, monetization or income. Your results depend on content quality, audience preferences, consistency and platform requirements.',
      ],
    },

    // 12. Need Help?
    needHelp: {
      heading: 'Need Help?',
      paragraphs: [
        `If you experience any difficulty accessing your collection or downloading your files, contact the ${safeName} support team through the contact details provided with your purchase.`,
        "We're here to help you get started!",
      ],
      thankYou: `Thank you for choosing ${safeName}.`,
      closing: `Discover more digital resources, creator tools and content bundles with ${safeName}.`,
    },

    // 13. Search Keywords
    searchKeywords: {
      heading: 'Search Keywords',
      keywords: [
        'Romance Short Drama',
        '1500 Drama Videos',
        'Love Story Videos',
        'Romantic Mini Series',
        'Vertical Drama Bundle',
        'TikTok Drama Videos',
        'Instagram Reels Content',
        'YouTube Shorts Bundle',
        'Facebook Reels Videos',
        'Faceless Content Bundle',
        'PLR MRR Videos',
        'Short Drama Episodes',
        'Storytelling Video Collection',
        'Digital Video Bundle',
        'Romance Series',
      ],
    },
  };
}

export function getFaqItems(brandName: string): FaqItem[] {
  const safeName = brandName.trim() || BRAND.name;
  return [
    {
      id: 'what-will-i-receive',
      question: 'What will I receive after purchasing?',
      answer:
        'After payment is confirmed, you receive digital access instructions, the collection link to browse and download 1,500+ individual vertical 9:16 romance short drama video episodes across 15+ mini-series, and the supplied PLR + MRR license documentation.',
    },
    {
      id: 'how-do-i-download',
      question: 'How will I download the collection?',
      answer:
        'Because the collection includes 1,500+ video files, you download your access instructions first and open the provided collection link to browse organized folders and download your preferred episodes. We recommend using a laptop or desktop computer with a stable internet connection.',
    },
    {
      id: 'physical-or-digital',
      question: 'Is this a physical or digital product?',
      answer: `This is a 100% digital product from ${safeName}. No physical item will be shipped.`,
    },
    {
      id: 'episodes-vs-series',
      question: 'Does 1,500+ refer to individual episodes or complete series?',
      answer:
        'The 1,500+ quantity refers to individual short drama video episodes across 15+ romance mini-series (with series containing approximately 52–100 episodes each). Exact episode counts and lengths vary across collections.',
    },
    {
      id: 'plr-mrr-rights',
      question: 'How do the PLR + MRR license rights work?',
      answer:
        'This collection is offered with PLR (Private Label Rights) and MRR (Master Resell Rights), subject to the specific license supplied with your purchase. Please review the included license carefully before editing, branding, redistributing, or reselling any files.',
    },
    {
      id: 'need-help-support',
      question: 'What if I have trouble accessing or downloading my files?',
      answer: `If you experience any difficulty accessing your collection or downloading files, reach out to the ${safeName} support team using the contact details provided with your purchase and we will help you get started.`,
    },
  ];
}

export function getLegalDocs(brandName: string, contactEmail: string) {
  const safeName = brandName.trim() || BRAND.name;
  const safeEmail = contactEmail.trim() || BRAND.contactEmail;
  return {
    privacy: {
      title: 'Privacy Policy',
      updated: `${safeName} · Effective 2026`,
      sections: [
        {
          heading: 'External Checkout via SuperProfile',
          body: `${safeName} does not collect or store payment card details on this website. All payments, billing information, and order checkout are securely processed externally by SuperProfile when you click "GET INSTANT ACCESS".`,
        },
        {
          heading: 'Order Delivery & Support',
          body: `Information you provide on SuperProfile during checkout is used to confirm your payment, deliver your digital access instructions, and assist you if you contact ${safeName} support.`,
        },
        {
          heading: 'Contact',
          body: `${safeName} does not sell or rent customer information. For privacy questions, contact ${safeName} support via the details supplied with your purchase or at ${safeEmail}.`,
        },
      ],
    },
    terms: {
      title: 'Terms & Conditions',
      updated: `${safeName} · Effective 2026`,
      sections: [
        {
          heading: 'Digital Product & License Scope',
          body: `The 1500+ Romance Short Drama Videos Bundle is offered by ${safeName} with PLR and MRR rights strictly subject to the specific license supplied with your purchase. Purchasing this collection does not automatically grant ownership of the original underlying copyrights or permissions beyond those expressly provided by the rights holder.`,
        },
        {
          heading: 'Platform Policies & Results Disclaimer',
          body: 'Use on TikTok, Instagram Reels, YouTube Shorts, Facebook Reels, and other platforms is subject to applicable usage rights and each platform’s policies. This bundle is a content resource and not a guarantee of views, followers, engagement, monetization, or income.',
        },
        {
          heading: 'Delivery & Requirements',
          body: 'No physical item will be shipped. An internet connection is required to access the collection link and download files; a laptop or desktop computer is recommended for smoother downloading and organization.',
        },
      ],
    },
    refund: {
      title: 'Refund Policy',
      updated: `${safeName} · Effective 2026`,
      sections: [
        {
          heading: 'Digital Delivery Policy',
          body: 'Because the 1500+ Romance Short Drama Videos Bundle is an instant-access digital download, orders generally cannot be refunded once digital access instructions and collection links have been delivered.',
        },
        {
          heading: `${safeName} Support Assistance`,
          body: `If you experience any technical issue accessing your collection, duplicate charges, or broken links, contact the ${safeName} support team through the contact details provided with your purchase and we will assist you promptly.`,
        },
      ],
    },
  };
}

export function formatMoney(amount: number, currency = 'USD'): string {
  const locale = currency === 'INR' ? 'en-IN' : 'en-US';
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function calculateDiscountPercent(
  sellingPrice: number | null,
  originalPrice: number | null
): number | null {
  if (
    sellingPrice === null ||
    originalPrice === null ||
    sellingPrice <= 0 ||
    originalPrice <= sellingPrice
  ) {
    return null;
  }
  return Math.round(((originalPrice - sellingPrice) / originalPrice) * 100);
}

export function getConciseProductName(fullTitle: string): string {
  const trimmed = fullTitle.trim();
  if (!trimmed) return 'Digital Product Bundle';
  const primarySegment = trimmed.split('|')[0]?.trim() || trimmed;
  return primarySegment.length > 56
    ? `${primarySegment.slice(0, 55).trimEnd()}…`
    : primarySegment;
}

export function formatIntervalLabel(seconds: number): string {
  const clamped = Math.max(10, Math.min(300, Math.round(seconds)));
  if (clamped < 60) return `${clamped} sec`;
  const mins = Math.floor(clamped / 60);
  const rem = clamped % 60;
  return rem === 0 ? `${mins} min` : `${mins} min ${rem} sec`;
}

/**
 * Validates that an external checkout URL uses http:// or https://
 * so unsafe schemes (e.g. javascript:) can never be injected into links.
 */
export function getSafeSuperProfileUrl(rawUrl: string | undefined | null): string | null {
  if (!rawUrl || typeof rawUrl !== 'string') return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}
