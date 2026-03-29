// ================================================
//  ET AI CONCIERGE  Product Catalog (Real Data)
//  Updated with official ET ecosystem products
// ================================================

const ET_PRODUCTS = [
  {
    id: 'et-prime',
    name: 'ET Prime',
    category: 'Content Subscription',
    tagline: 'India\'s premier business journalism platform',
    desc: 'In-depth reports on 4,000+ stocks, stories across 20+ sectors, daily investment ideas, exclusive newsletters, Big Bull Portfolio tracker, ET ePaper & digital edition, Wealth weekly money management guide. Ad-lite reading experience, access to ET Print Edition, exclusive community conversations. Annual includes FREE Times Prime membership, Docubay (documentaries), TOI+ subscription.',
    badge: 'Most Popular',
    url: 'https://economictimes.indiatimes.com/prime',
    pricing: 'Rs 1,999/year (Rs 167/month)',
    matchTags: ['news', 'business', 'stocks', 'investment', 'portfolio', 'research'],
    matchProfessions: ['investor', 'finance professional', 'decision-maker', 'executive', 'manager'],
    score: 80,
  },
  {
    id: 'et-markets',
    name: 'ET Markets',
    category: 'Markets and Trading',
    tagline: 'Your complete stock market companion',
    desc: 'Live NSE/BSE stock prices, Watchlist with real-time data, Advanced Stock Screener, Portfolio tracker, 4,000+ Stock Reports, Big Bull Portfolio, Market Mood, Market Pulse. Portfolio Manager for stocks/mutual funds/ETFs, Financial Goals planner (retirement, child\'s education, home purchase). IPO tracker, derivatives data, crypto, forex, commodities, bonds.',
    badge: 'Free to Start',
    url: 'https://economictimes.indiatimes.com/markets',
    pricing: 'Free (premium features with ET Prime)',
    matchTags: ['stocks', 'investing', 'trading', 'crypto', 'forex', 'commodities', 'market', 'portfolio'],
    matchProfessions: ['investor', 'trader', 'market watcher'],
    score: 0,
  },
  {
    id: 'et-money',
    name: 'ET Money',
    category: 'Personal Finance App',
    tagline: 'Zero-commission investing and financial planning',
    desc: 'Mutual Funds (direct, zero commission), SIFs, Fixed Deposits from Bajaj Finance/Shriram Finance/Suryoday SF Bank, Bonds (up to 11% returns), NPS (save up to Rs 62,400/year in taxes), Smallcases, PMS & AIFs, Loans Against Mutual Funds, ET Money Cash (instant personal loans), Insurance (life, health, term). ET Money Select, Portfolio Health Check, Portfolio Breakdown, Portfolio Fix, Mutual Fund Strategies. Free credit score check.',
    badge: 'Zero Commission',
    url: 'https://etmoney.com',
    pricing: 'Free app',
    matchTags: ['mutual funds', 'sip', 'tax saving', 'nps', 'bonds', 'loan', 'insurance', 'portfolio'],
    matchProfessions: ['salaried professional', 'investor', 'tax-saver'],
    score: 0,
  },
  {
    id: 'et-edge',
    name: 'ET Edge',
    category: 'Conferences and Events',
    tagline: 'Where India\'s business leaders connect',
    desc: 'ET NOW Global Business Summit (GBS), SDG Summit, Supply Chain Summit, CX Summit, Best Brands series, FemTech Summit, BFSI Leadership Summit, GCC Summit, Sustainable Manufacturing Expo, Doctors Day Conclave, India-Gulf Summit, Data & Analytics Summit. ET Awards for Corporate Excellence, ET Startup Awards, ET Women\'s Forum, ET MSME Day. Formats include keynotes, panel discussions, roundtables, and speed networking.',
    badge: 'B2B Networking',
    url: 'https://et-edge.com',
    pricing: 'Varies by event',
    matchTags: ['networking', 'events', 'leadership', 'corporate', 'b2b', 'summit', 'conference', 'awards'],
    matchProfessions: ['cxo', 'policy maker', 'entrepreneur', 'corporate'],
    score: 0,
  },
  {
    id: 'et-now',
    name: 'ET Now',
    category: 'Business TV and Digital',
    tagline: 'Real-time business news across TV and digital',
    desc: 'English-language business and finance news channel owned by Times Group, covers politics, governance, environment, and technology. Hindi counterpart is ET Now Swadesh. Flagship Shows include The Market, First Trades, Closing Trades, South Central, The Interview with Ayesha Faridi. Newer shows include All About Your Company, Deep Dive, BrandVerse.',
    badge: 'Live Coverage',
    url: 'https://etnow.in',
    pricing: 'Free',
    matchTags: ['news', 'market', 'business', 'current affairs', 'tv', 'video'],
    matchProfessions: ['professional', 'market watcher', 'news consumer'],
    score: 0,
  },
  {
    id: 'et-wealth',
    name: 'ET Wealth',
    category: 'Personal Finance',
    tagline: 'Your weekly personal finance guide',
    desc: 'Coverage includes personal finance, tax planning, mutual funds, insurance, real estate, and retirement planning. Published every Monday.',
    badge: 'Free Access',
    url: 'https://economictimes.indiatimes.com/wealth',
    pricing: 'Free digital; bundled with ET Prime annual plans',
    matchTags: ['personal finance', 'tax', 'insurance', 'real estate', 'retirement', 'wealth'],
    matchProfessions: ['saver', 'hni', 'tax-conscious'],
    score: 0,
  },
  {
    id: 'et-brand-equity',
    name: 'ET Brand Equity',
    category: 'Marketing Intelligence',
    tagline: 'India\'s leading marketing and advertising platform',
    desc: 'Coverage includes marketing, advertising, media industry news, brand strategy, and campaigns.',
    badge: 'For Marketers',
    url: 'https://brandequity.economictimes.com',
    pricing: 'Free (B2B/advertising audience)',
    matchTags: ['marketing', 'advertising', 'brand', 'media', 'campaigns'],
    matchProfessions: ['marketer', 'brand manager', 'agency executive'],
    score: 0,
  },
  {
    id: 'et-rise',
    name: 'ET Rise / ET SME',
    category: 'MSME and Startup',
    tagline: 'Business intelligence for small and growing businesses',
    desc: 'Coverage includes MSME financing, startup stories, government schemes for small business, GST, and export guidance.',
    badge: 'For Founders',
    url: 'https://economictimes.indiatimes.com/small-biz',
    pricing: 'Free',
    matchTags: ['startup', 'msme', 'small business', 'gst', 'export', 'funding'],
    matchProfessions: ['small business owner', 'entrepreneur', 'msme'],
    score: 0,
  },
  {
    id: 'et-hrworld',
    name: 'ET HRWorld',
    category: 'HR and Workplace',
    tagline: 'People, leadership, and workplace strategy',
    desc: 'Coverage includes HR strategy, talent management, workplace trends, and leadership.',
    badge: 'For HR Leaders',
    url: 'https://hr.economictimes.com',
    pricing: 'Free',
    matchTags: ['hr', 'talent', 'leadership', 'workplace', 'people management'],
    matchProfessions: ['hr professional', 'chro', 'people manager'],
    score: 0,
  },
  {
    id: 'et-regional',
    name: 'Regional ET Editions',
    category: 'Regional Language',
    tagline: 'ET in your language',
    desc: 'Regional editions available in ET Hindi, ET Gujarati, ET Marathi, ET Bengali, ET Tamil, ET Malayalam, ET Telugu, and ET Kannada.',
    badge: '8 Languages',
    url: 'https://economictimes.indiatimes.com',
    pricing: 'Free',
    matchTags: ['regional', 'hindi', 'gujarati', 'marathi', 'bengali', 'tamil', 'malayalam', 'telugu', 'kannada', 'news'],
    matchProfessions: ['any'],
    score: 0,
  },
];

// Financial services partner offers (cross-sell)
const ET_FINANCIAL_SERVICES = [
  {
    id: 'fixed-deposits',
    name: 'Fixed Deposits via ET Money',
    category: 'Fixed Income',
    tagline: 'Book FDs from trusted NBFCs at competitive rates',
    desc: 'Book Fixed Deposits from Bajaj Finance, Shriram Finance, and Suryoday SF Bank directly via ET Money. Fully digital, no branch visit required.',
    badge: 'Up to 9% Returns',
    partners: ['Bajaj Finance', 'Shriram Finance', 'Suryoday SF Bank'],
    matchTags: ['fd', 'fixed deposit', 'safe investment', 'capital protection', 'senior citizen'],
    matchProfessions: ['retired', 'salaried', 'professional'],
  },
  {
    id: 'insurance-hub',
    name: 'Insurance via ET Money',
    category: 'Insurance',
    tagline: 'Protect what matters with the right cover',
    desc: 'Compare and buy term life, health, and other insurance products through ET Money, in partnership with HDFC Life, HDFC Ergo, Bharti AXA, Kotak Life, Apollo Munich, and Tata AIG.',
    badge: 'Compare Free',
    partners: ['HDFC Life', 'HDFC Ergo', 'Bharti AXA', 'Kotak Life', 'Apollo Munich', 'Tata AIG'],
    matchTags: ['insurance', 'health', 'life insurance', 'term', 'family', 'protection'],
    matchProfessions: ['salaried', 'professional', 'executive', 'entrepreneur', 'parent'],
  },
  {
    id: 'personal-loans',
    name: 'Loans via ET Money and RBL Bank',
    category: 'Credit',
    tagline: 'Instant personal loans when you need them',
    desc: 'ET Money Cash offers instant personal loans. RBL Bank provides personal loans and credit cards through ET\'s partner network.',
    badge: 'Instant Disbursal',
    partners: ['RBL Bank', 'ET Money Cash'],
    matchTags: ['loan', 'personal loan', 'credit', 'financing'],
    matchProfessions: ['salaried', 'professional', 'entrepreneur'],
  },
  {
    id: 'mutual-fund-partners',
    name: 'Investment Products',
    category: 'Investment',
    tagline: 'Trusted wealth solutions',
    desc: 'In partnership with 360 ONE WAM (now owns ET Money) and Nippon India Mutual Fund to provide cutting-edge wealth solutions.',
    badge: 'Premium Wealth',
    partners: ['360 ONE WAM', 'Nippon India Mutual Fund'],
    matchTags: ['wealth management', 'mutual funds', 'investing'],
    matchProfessions: ['investor', 'professional', 'executive', 'entrepreneur', 'hni'],
  },
];

// ============================================================
//  SCORING ENGINE  maps user profile to product relevance
// ============================================================
function scoreProducts(profile) {
  const products = ET_PRODUCTS.map(p => ({ ...p }));

  products.forEach(product => {
    let score = 35; // base

    // Profession match
    if (profile.profession) {
      const prof = profile.profession.toLowerCase();
      const profWords = prof.split(' ');
      if (product.matchProfessions.includes('any') ||
          product.matchProfessions.some(mp =>
            profWords.some(w => mp.includes(w) || w.includes(mp))
          )) {
        score += 25;
      }
    }

    // Goal / interest tag match
    if (profile.goals && Array.isArray(profile.goals)) {
      profile.goals.forEach(goal => {
        const g = goal.toLowerCase();
        if (product.matchTags.some(t => g.includes(t) || t.includes(g))) {
          score += 15;
        }
      });
    }
    if (profile.interests && Array.isArray(profile.interests)) {
      profile.interests.forEach(interest => {
        const i = interest.toLowerCase();
        if (product.matchTags.some(t => i.includes(t) || t.includes(i))) {
          score += 10;
        }
      });
    }

    // Income-based boosts
    if (profile.incomeLevel === 'high') {
      if (['et-edge', 'et-prime', 'et-wealth'].includes(product.id)) score += 20;
    } else if (profile.incomeLevel === 'upper-mid') {
      if (['et-prime', 'et-markets', 'et-money'].includes(product.id)) score += 15;
    } else if (profile.incomeLevel === 'mid') {
      if (['et-markets', 'et-money', 'et-wealth'].includes(product.id)) score += 12;
    } else if (profile.incomeLevel === 'entry') {
      if (['et-money', 'et-prime', 'et-now'].includes(product.id)) score += 12;
    }

    // Experience-based boosts
    if (profile.investmentExp === 'expert') {
      if (['et-markets', 'et-edge', 'et-prime'].includes(product.id)) score += 20;
    } else if (profile.investmentExp === 'experienced') {
      if (['et-markets', 'et-money', 'et-prime'].includes(product.id)) score += 15;
    } else if (profile.investmentExp === 'beginner') {
      if (['et-money', 'et-wealth', 'et-prime'].includes(product.id)) score += 18;
    }

    // Age-based boosts
    if (profile.ageGroup === '45+') {
      if (['et-wealth', 'et-prime', 'et-markets'].includes(product.id)) score += 10;
    } else if (profile.ageGroup === '36-45') {
      if (['et-edge', 'et-prime', 'et-money'].includes(product.id)) score += 8;
    } else if (profile.ageGroup === '18-25') {
      if (['et-money', 'et-now', 'et-prime'].includes(product.id)) score += 12;
    }

    // Immediate need boost
    if (profile.immediateNeed) {
      const need = profile.immediateNeed.toLowerCase();
      if (product.matchTags.some(t => need.includes(t) || t.includes(need))) {
        score += 18;
      }
    }

    product.score = Math.min(Math.round(score), 100);
  });

  return products.sort((a, b) => b.score - a.score);
}
