// ================================================
//  ET AI CONCIERGE  Conversation Engine
// ================================================

const TYPING_DELAY_BASE = 800;
const CHAR_SPEED = 16;

// Async Translation & Speak
async function translateAndSpeak(html, btn) {
  if (!window.speechSynthesis) return;
  const rawText = html.replace(/<[^>]*>?/gm, ''); // clean HTML
  
  const select = document.getElementById('lang-select');
  const transLang = select ? select.value : 'en';
  const voiceLangMap = {
    'en': 'en-US',
    'hi': 'hi-IN',
    'bn': 'bn-IN',
    'te': 'te-IN',
    'mr': 'mr-IN',
    'ta': 'ta-IN',
    'gu': 'gu-IN',
    'kn': 'kn-IN',
    'ml': 'ml-IN'
  };
  let voiceLang = voiceLangMap[transLang] || 'en-US';
  
  if (transLang === 'en') {
    speakText(rawText, voiceLang);
    return;
  }
  
  // Provide visual loading feedback
  const originalIcon = btn.textContent;
  btn.textContent = '⏳';
  btn.style.opacity = '1';
  
  try {
    const res = await fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(rawText)}&langpair=en|${transLang}`);
    const data = await res.json();
    let translatedText = data.responseData.translatedText;
    
    // Fallback if quota exceeded or error
    if (!translatedText || data.responseStatus !== 200 || translatedText.includes("MYMEMORY")) {
      translatedText = rawText;
      voiceLang = 'en-US';
    }
    
    speakText(translatedText, voiceLang);
  } catch(e) {
    console.error(e);
    speakText(rawText, 'en-US'); 
  } finally {
    btn.textContent = originalIcon;
    btn.style.opacity = '';
  }
}

// Speak Function
function speakText(text, voiceLangCode = 'en-US') {
  if (!window.speechSynthesis) return;
  window.speechSynthesis.cancel(); // Stop any currently playing audio
  const cleanText = text.replace(/<[^>]*>?/gm, ''); 
  const utterance = new SpeechSynthesisUtterance(cleanText);
  utterance.lang = voiceLangCode;
  
  if (voiceLangCode.startsWith('en')) {
    utterance.pitch = 1.2; 
    utterance.rate = 1.05; 
  } else {
    // Other languages sound more natural slightly slowed down
    utterance.pitch = 1.0; 
    utterance.rate = 0.95; 
  }
  
  let voices = window.speechSynthesis.getVoices();
  let voiceNode;
  
  if (voiceLangCode.startsWith('en')) {
     voiceNode = voices.find(v => v.name.includes('Google US English') || v.name.includes('Premium')) || voices.find(v => v.lang === voiceLangCode);
  } else {
     voiceNode = voices.find(v => v.lang === voiceLangCode) || voices.find(v => v.lang.includes(voiceLangCode.split('-')[0]));
  }
  
  if (voiceNode) utterance.voice = voiceNode;
  
  window.speechSynthesis.speak(utterance);
}

// User Profile Object
const userProfile = {
  id: null,
  name: null,
  profession: null,
  ageGroup: null,
  incomeLevel: null,
  investmentExp: null,
  goals: [],
  interests: [],
  immediateNeed: null,
};

let currentStage = 0;
let conversationStep = 0;
let isTyping = false;
let profileCompletion = 0;
let lastSpokenText = '';
let lastSpokenBtn = null;

// Conversation Script
const NEW_USER_CONVERSATION = [
  {
    key: 'greeting',
    aiText: () => `Hello, <strong>${userProfile.name || 'there'}</strong>! I am <strong>ET Concierge</strong>, your personal guide to everything <span style="color:var(--red)">Economic Times</span>.<br><br>I will take just a few minutes to understand who you are, then map the entire ET ecosystem to your life.<br><br>To begin, what best describes your current role or profession?`,
    inputType: 'chips',
    options: [
      { label: 'Corporate Professional', value: 'corporate professional' },
      { label: 'Entrepreneur / Founder', value: 'entrepreneur' },
      { label: 'Investor / Trader', value: 'investor' },
      { label: 'Student', value: 'student' },
      { label: 'Government / PSU', value: 'government professional' },
      { label: 'Doctor / Lawyer / CA', value: 'professional' },
      { label: 'Retired', value: 'retired' },
      { label: 'Other', value: 'other professional' },
    ],
    extract: (val) => { userProfile.profession = val; updateProfileField('profession', 'Profession', val); return true; },
  },
  {
    key: 'ageGroup',
    aiText: () => `Got it. And your age group?`,
    inputType: 'chips',
    options: [
      { label: '18 to 25', value: '18-25' },
      { label: '26 to 35', value: '26-35' },
      { label: '36 to 45', value: '36-45' },
      { label: '45 and above', value: '45+' },
    ],
    extract: (val) => { userProfile.ageGroup = val; updateProfileField('age', 'Age Group', val); return true; },
  },
  {
    key: 'income',
    aiText: () => `What is your approximate annual income? This helps us match the right financial products.`,
    inputType: 'chips',
    options: [
      { label: 'Under Rs 5 LPA', value: 'entry' },
      { label: 'Rs 5 to 15 LPA', value: 'mid' },
      { label: 'Rs 15 to 50 LPA', value: 'upper-mid' },
      { label: 'Rs 50 LPA and above', value: 'high' },
      { label: 'Prefer not to say', value: 'mid' },
    ],
    extract: (val) => {
      userProfile.incomeLevel = val;
      const labels = { entry: 'Under Rs 5 LPA', mid: 'Rs 5 to 15 LPA', 'upper-mid': 'Rs 15 to 50 LPA', high: 'Rs 50 LPA+' };
      updateProfileField('income', 'Income Range', labels[val] || val);
      return true;
    },
  },
  {
    key: 'investmentExp',
    aiText: () => `How would you describe your investment experience?`,
    inputType: 'chips',
    options: [
      { label: 'Just Starting Out', value: 'beginner' },
      { label: 'Some Experience (SIPs, FDs)', value: 'intermediate' },
      { label: 'Stocks and Mutual Funds', value: 'experienced' },
      { label: 'Advanced (PMS, Derivatives)', value: 'expert' },
    ],
    extract: (val) => {
      userProfile.investmentExp = val;
      updateProfileField('invest', 'Investment Level', val.charAt(0).toUpperCase() + val.slice(1));
      return true;
    },
  },
  {
    key: 'goals',
    aiText: () => `What are your top financial goals right now? Select all that apply.`,
    inputType: 'multi-chips',
    options: [
      { label: 'Buy a Home', value: 'home loan' },
      { label: 'Grow Wealth', value: 'investing' },
      { label: 'Education Planning', value: 'learning' },
      { label: 'Get Insured', value: 'insurance' },
      { label: 'Better Credit Card', value: 'credit card' },
      { label: 'Retirement Planning', value: 'retirement' },
      { label: 'Grow My Business', value: 'business loan' },
      { label: 'Save on Taxes', value: 'tax saving' },
    ],
    extract: (val) => {
      userProfile.goals = val;
      updateProfileTags('goals', val);
      return true;
    },
  },
  {
    key: 'interests',
    aiText: () => `Almost done. What topics interest you most? Select your favourites.`,
    inputType: 'multi-chips',
    options: [
      { label: 'Business News', value: 'news' },
      { label: 'Global Economy', value: 'economy' },
      { label: 'Startups and Tech', value: 'startups' },
      { label: 'Stock Markets', value: 'stocks' },
      { label: 'Finance Education', value: 'learning' },
      { label: 'Industry Events', value: 'events' },
      { label: 'Networking', value: 'networking' },
      { label: 'Policy and Regulation', value: 'policy' },
    ],
    extract: (val) => {
      userProfile.interests = val;
      updateProfileTags('interests', val, true);
      return true;
    },
  },
  {
    key: 'immediateNeed',
    aiText: () => `One last question, ${userProfile.name}. Is there something specific you are looking for right now?`,
    inputType: 'chips',
    options: [
      { label: 'Just Exploring ET', value: 'explore' },
      { label: 'A Financial Product', value: 'financial product' },
      { label: 'Better Business Content', value: 'content' },
      { label: 'A Course or Masterclass', value: 'learning' },
      { label: 'Events and Networking', value: 'events' },
      { label: 'Market Tools', value: 'stocks' },
    ],
    extract: (val) => { userProfile.immediateNeed = val; return true; },
  },
  {
    key: 'result',
    aiText: () => generateResultMessage(),
    inputType: 'result',
  },
];

const RETURNING_CONVERSATION = [
  {
    key: 'welcomeBack',
    aiText: () => `Welcome back, <strong>${userProfile.name}</strong>!<br><br>As a <strong>${(userProfile.profession || 'professional').toLowerCase()}</strong> focused on <strong>${(userProfile.goals[0] || 'growth').toLowerCase()}</strong>, you've been actively exploring ET. Given the current market, would you like to explore <strong>Loans Against Mutual Funds</strong> to maintain liquidity, or see upcoming <strong>ET Edge Summits</strong> tailored for you?`,
    inputType: 'chips',
    options: [
      { label: 'Loans Against MFs', value: 'loan' },
      { label: 'Upcoming Edge Summits', value: 'events' },
      { label: 'Show me my ET Map', value: 'map' },
      { label: 'I need something else', value: 'other' }
    ],
    extract: (val) => { userProfile.immediateNeed = val; return true; },
  },
  {
    key: 'action',
    aiText: () => {
      if (userProfile.immediateNeed === 'loan') {
        return `Smart choice. Using ET Money, you can borrow against your mutual funds at low rates without breaking your SIPs.<br><br><a href="https://etmoney.com" target="_blank" style="color:var(--red);text-decoration:underline">Check your loan eligibility &rarr;</a><br><br>I've also refreshed your full ET map below.`;
      } else if (userProfile.immediateNeed === 'events') {
        return `Excellent. The ET NOW Global Business Summit and the ET Startup Awards are coming up—tailored for founders like you.<br><br><a href="https://et-edge.com" target="_blank" style="color:var(--red);text-decoration:underline">View the calendar &rarr;</a><br><br>I've refreshed your full ET map below.`;
      } else if (userProfile.immediateNeed === 'map') {
        return `Of course. I've refreshed your full ET map below. You can ask me anything about these products at any time.`;
      } else {
        return `No problem. I've refreshed your full ET map below. Feel free to ask me about any specific ET product or financial service you need today.`;
      }
    },
    inputType: 'result',
  }
];

let activeConversation = NEW_USER_CONVERSATION;

function generateResultMessage() {
  const firstName = userProfile.name || 'there';
  return `Thank you, <strong>${firstName}</strong>! I have analysed your profile against the entire ET ecosystem.<br><br>Based on your background as a <em>${userProfile.profession || 'professional'}</em>, your goals, and your interests, here is your <strong style="color:var(--red)">personalised ET roadmap</strong> below. Products are ranked by relevance to you.`;
}

// Profile card helpers
function updateProfileField(id, label, value) {
  // Show fields section, hide empty hint
  const emptyHint = document.getElementById('profile-empty-hint');
  const fieldsSection = document.getElementById('profile-fields-section');
  if (emptyHint) emptyHint.style.display = 'none';
  if (fieldsSection) fieldsSection.style.display = 'block';

  const field = document.getElementById(`pf-${id}`);
  if (field) {
    field.querySelector('.field-value').textContent = value;
    field.classList.add('visible');
  } else {
    const container = document.getElementById('profile-fields');
    if (!container) return;
    const el = document.createElement('div');
    el.className = 'profile-field';
    el.id = `pf-${id}`;
    el.innerHTML = `<div class="field-info"><div class="field-label">${label}</div><div class="field-value">${value}</div></div>`;
    container.appendChild(el);
    setTimeout(() => el.classList.add('visible'), 50);
  }
  updateCompletion();
}

function updateProfileTags(id, values, extraSection = false) {
  const sectionId = extraSection ? 'profile-interests' : 'profile-goals';
  const section = document.getElementById(sectionId);
  if (!section) return;
  section.innerHTML = '';
  values.forEach((v, i) => {
    const tag = document.createElement('span');
    tag.className = 'profile-tag';
    tag.textContent = v;
    section.appendChild(tag);
    setTimeout(() => tag.classList.add('visible'), i * 80);
  });
  const sectionWrap = extraSection ? document.getElementById('profile-interests-section') : document.getElementById('profile-goals-section');
  if (sectionWrap) sectionWrap.style.display = 'block';
  updateCompletion();
}

function updateCompletion() {
  profileCompletion = Math.min(profileCompletion + 14, 100);
  const fill = document.querySelector('.completion-ring .fill');
  const pct = document.querySelector('.completion-pct');
  const circumference = 201;
  if (fill) fill.style.strokeDashoffset = circumference - (circumference * profileCompletion / 100);
  if (pct) pct.textContent = profileCompletion + '%';
  const nameEl = document.querySelector('.profile-name');
  if (nameEl && userProfile.name) nameEl.textContent = userProfile.name;
  const titleEl = document.querySelector('.profile-title');
  if (titleEl && userProfile.profession) titleEl.textContent = userProfile.profession;
}

// Stage bar
function updateStageBar(step) {
  const total = activeConversation.length;
  const stageSize = Math.ceil(total / 3);
  const stageIdx = Math.min(Math.floor(step / stageSize), 2);

  [0, 1, 2].forEach(i => {
    const dot = document.getElementById(`stage-${i}`);
    const lbl = document.getElementById(`stage-lbl-${i}`);
    if (!dot || !lbl) return;
    if (i < stageIdx) { dot.classList.remove('active'); dot.classList.add('done'); dot.textContent = '✓'; lbl.classList.remove('active'); }
    else if (i === stageIdx) { dot.classList.add('active'); dot.classList.remove('done'); lbl.classList.add('active'); }
    else { dot.classList.remove('active', 'done'); lbl.classList.remove('active'); }
  });

  const pct = Math.round((step / (total - 1)) * 100);
  const bar = document.getElementById('progress-fill');
  if (bar) bar.style.width = pct + '%';
}

// Chat rendering
function scrollChat() {
  const msgs = document.getElementById('chat-messages');
  if (msgs) msgs.scrollTop = msgs.scrollHeight;
}

function showTyping() {
  const msgs = document.getElementById('chat-messages');
  if (!msgs) return;
  const row = document.createElement('div');
  row.className = 'typing-row';
  row.id = 'typing-indicator';
  row.innerHTML = `
    <div class="msg-avatar ai-avatar">ET</div>
    <div class="typing-bubble">
      <div class="typing-dot"></div>
      <div class="typing-dot"></div>
      <div class="typing-dot"></div>
    </div>`;
  msgs.appendChild(row);
  scrollChat();
}

function removeTyping() {
  const ti = document.getElementById('typing-indicator');
  if (ti) ti.remove();
}

function appendMessage(html, fromAI = true, isAlert = false) {
  const msgs = document.getElementById('chat-messages');
  if (!msgs) return;
  const row = document.createElement('div');
  row.className = 'message-row' + (fromAI ? '' : ' user');

  if (fromAI) {
    row.innerHTML = `
      <div class="msg-avatar ai-avatar">ET</div>
      <div class="msg-bubble ai-bubble" ${isAlert ? 'style="border:1px solid var(--red);background:rgba(235,15,29,0.1);color:var(--white)"' : ''}></div>
      <button class="tts-btn" title="Listen">🔊</button>`;
      
    setTimeout(() => {
      const btn = row.querySelector('.tts-btn');
      if (btn) {
        lastSpokenText = html;
        lastSpokenBtn = btn;
        btn.addEventListener('click', () => {
          lastSpokenText = html;
          lastSpokenBtn = btn;
          translateAndSpeak(html, btn);
        });
      }
    }, 50);
  } else {
    row.innerHTML = `
      <div class="msg-avatar user-avatar">You</div>
      <div class="msg-bubble user-bubble">${html}</div>`;
  }
  msgs.appendChild(row);
  if (fromAI) {
    typewriterEffect(row.querySelector('.ai-bubble'), html);
  }
  scrollChat();
  return row;
}

function typewriterEffect(el, html) {
  el.innerHTML = '';
  let i = 0;
  const full = html;
  const interval = setInterval(() => {
    i += 3;
    if (i >= full.length) {
      el.innerHTML = full;
      clearInterval(interval);
      scrollChat();
    } else {
      el.innerHTML = full.substring(0, i) + '<span class="typewriter-cursor"></span>';
    }
    scrollChat();
  }, CHAR_SPEED);
}

// Quick reply chips
function renderChips(options, multiSelect = false) {
  const msgs = document.getElementById('chat-messages');
  if (!msgs) return;

  const wrap = document.createElement('div');
  wrap.className = 'quick-replies';
  wrap.id = 'chip-container';

  let selected = [];

  options.forEach(opt => {
    const chip = document.createElement('button');
    chip.className = 'quick-chip';
    chip.textContent = opt.label;
    chip.dataset.value = opt.value;

    chip.addEventListener('click', () => {
      if (!multiSelect) {
        chip.classList.add('selected');
        wrap.querySelectorAll('.quick-chip').forEach(c => { if (c !== chip) c.disabled = true; });
        setTimeout(() => {
          wrap.remove();
          handleUserResponse(opt.value, opt.label);
        }, 250);
      } else {
        chip.classList.toggle('selected');
        if (chip.classList.contains('selected')) {
          selected.push(opt.value);
        } else {
          selected = selected.filter(v => v !== opt.value);
        }
      }
    });
    wrap.appendChild(chip);
  });

  if (multiSelect) {
    const confirmBtn = document.createElement('button');
    confirmBtn.className = 'btn-primary';
    confirmBtn.style.cssText = 'padding: 10px 24px; font-size: 13px; border-radius: 30px; margin-top: 4px; box-shadow: none;';
    confirmBtn.textContent = 'Continue';
    confirmBtn.addEventListener('click', () => {
      if (selected.length === 0) return;
      const labels = Array.from(wrap.querySelectorAll('.quick-chip.selected')).map(c => c.textContent).join(', ');
      wrap.remove();
      handleUserResponse(selected, labels);
    });
    wrap.appendChild(confirmBtn);
  }

  msgs.appendChild(wrap);
  scrollChat();
}

function enableInput(placeholder = 'Type your answer...') {
  const input = document.getElementById('chat-input');
  const sendBtn = document.getElementById('send-btn');
  if (input) { input.disabled = false; input.placeholder = placeholder; input.focus(); }
  if (sendBtn) sendBtn.disabled = false;
}

function disableInput() {
  const input = document.getElementById('chat-input');
  const sendBtn = document.getElementById('send-btn');
  if (input) { input.disabled = true; input.placeholder = 'Choose an option above...'; }
  if (sendBtn) sendBtn.disabled = true;
}

// Advance conversation
async function advanceConversation(step) {
  if (step >= activeConversation.length) return;
  const node = activeConversation[step];
  updateStageBar(step);
  isTyping = true;
  disableInput();

  showTyping();
  const delayMs = TYPING_DELAY_BASE + Math.random() * 400;
  await sleep(delayMs);
  removeTyping();

  const txt = typeof node.aiText === 'function' ? node.aiText() : node.aiText;
  appendMessage(txt, true);

  await sleep(400);

  if (node.inputType === 'chips') {
    renderChips(node.options, false);
  } else if (node.inputType === 'multi-chips') {
    renderChips(node.options, true);
  } else if (node.inputType === 'text') {
    enableInput(node.placeholder || 'Type here...');
  } else if (node.inputType === 'result') {
    await sleep(800);
    
    // Save to backend database
    if (userProfile.id) {
       fetch('/api/profile', {
         method: 'POST', headers: { 'Content-Type': 'application/json'},
         body: JSON.stringify({ userId: userProfile.id, profileData: userProfile })
       }).then(r => r.json()).then(d => {
         localStorage.setItem('etUser', JSON.stringify(d.user));
       }).catch(e => console.error('Failed to save profile', e));
    }

    renderRecommendations();
    updateStageBar(activeConversation.length - 1);
  }

  isTyping = false;
}

async function handleUserResponse(value, displayLabel) {
  if (window.speechSynthesis) window.speechSynthesis.cancel();
  const node = activeConversation[conversationStep];
  if (!node) return;

  const label = displayLabel || (Array.isArray(value) ? value.join(', ') : value);
  appendMessage(label, false);

  const input = document.getElementById('chat-input');
  if (input) input.value = '';

  let ok = true;
  if (node.extract) ok = node.extract(value);
  if (!ok) return;

  conversationStep++;
  await sleep(300);
  advanceConversation(conversationStep);
}

// Recommendations
function renderRecommendations() {
  const scored = scoreProducts(userProfile);
  const top = scored.slice(0, 3);

  // Left panel
  const recSection = document.getElementById('rec-section');
  if (recSection) {
    recSection.style.display = 'block';
    const container = document.getElementById('rec-cards');
    if (container) {
      top.forEach((p, i) => {
        const card = document.createElement('div');
        card.className = 'rec-card';
        card.innerHTML = `
          <div class="rec-card-title">${p.name}</div>
          <div class="rec-card-sub">${p.tagline}</div>
          <div class="rec-card-badge">Match Score: ${p.score}%</div>
          <div class="score-bar-wrap">
            <div class="score-bar"><div class="score-fill" style="width:0%" data-width="${p.score}%"></div></div>
          </div>`;
        container.appendChild(card);
        setTimeout(() => {
          card.classList.add('visible');
          const fill = card.querySelector('.score-fill');
          if (fill) fill.style.width = fill.dataset.width;
        }, i * 200 + 300);
      });
    }
  }

  // Chat grid
  const msgs = document.getElementById('chat-messages');
  if (!msgs) return;

  const headerEl = document.createElement('div');
  headerEl.className = 'result-header';
  headerEl.innerHTML = `Your <span>Personalised ET Map</span>`;
  msgs.appendChild(headerEl);

  const grid = document.createElement('div');
  grid.className = 'products-grid';

  scored.forEach((p, i) => {
    const card = document.createElement('div');
    card.className = 'product-card' + (i < 3 ? ' featured' : '');
    card.style.animationDelay = `${i * 80}ms`;
    card.innerHTML = `
      <div class="product-cat">${p.category}</div>
      <div class="product-name">${p.name}</div>
      <div class="product-desc">${p.desc}</div>
      ${p.pricing ? `<div class="product-pricing">${p.pricing}</div>` : ''}
      <div class="product-badge">${p.badge}</div>
      <div class="score-bar-wrap" style="margin-top:10px">
        <div class="score-label"><span>Relevance for you</span><span>${p.score}%</span></div>
        <div class="score-bar"><div class="score-fill" style="width:0%" data-width="${p.score}%"></div></div>
      </div>`;
    card.addEventListener('click', () => {
      appendMessage(`Tell me more about ${p.name}`, false);
      setTimeout(() => {
        appendMessage(`<strong>${p.name}</strong> <span style="color:var(--white-60);font-size:12px">${p.category}</span><br><br>${p.desc}<br>${p.pricing ? `<br><strong>Pricing:</strong> ${p.pricing}` : ''}<br><br><a href="${p.url}" target="_blank" style="color:var(--red);text-decoration:underline;">Visit ${p.name} &rarr;</a>`, true);
      }, 1200);
    });
    grid.appendChild(card);
  });

  msgs.appendChild(grid);

  setTimeout(() => {
    grid.querySelectorAll('.score-fill').forEach(bar => {
      bar.style.width = bar.dataset.width;
    });
  }, 500);

  setTimeout(() => {
    appendMessage(`Feel free to ask me about any of these products, or type a question like <em>"Tell me about ET Markets"</em>, <em>"How do I invest in mutual funds?"</em>, or <em>"What insurance should I get?"</em>`, true);
    enableInput('Ask me anything about ET...');
    conversationStep = -1;
  }, 1500);

  scrollChat();
}

// Free-form Q&A post-profiling
function handleFreeform(query) {
  const q = query.toLowerCase();
  appendMessage(query, false);

  const scored = scoreProducts(userProfile);
  let response = '';

  if (q.includes('prime')) {
    const p = ET_PRODUCTS.find(x => x.id === 'et-prime');
    response = `<strong>${p.name}</strong> is ET's flagship content subscription.<br><br>${p.desc}<br><br><a href="${p.url}" target="_blank" style="color:var(--red)">Start your free trial &rarr;</a>`;
  } else if (q.includes('money') || q.includes('sip') || q.includes('mutual fund')) {
    const p = ET_PRODUCTS.find(x => x.id === 'et-money');
    response = `<strong>${p.name}</strong> is your best starting point for zero-commission investing.<br><br>${p.desc}<br><br><a href="${p.url}" target="_blank" style="color:var(--red)">Open ET Money &rarr;</a>`;
  } else if (q.includes('market') || q.includes('stock') || q.includes('nse') || q.includes('bse')) {
    const p = ET_PRODUCTS.find(x => x.id === 'et-markets');
    response = `<strong>${p.name}</strong> is free to use and covers everything from live prices to IPO tracking.<br><br>${p.desc}<br><br><a href="${p.url}" target="_blank" style="color:var(--red)">Open ET Markets &rarr;</a>`;
  } else if (q.includes('insurance') || q.includes('term') || q.includes('health cover')) {
    const p = ET_FINANCIAL_SERVICES.find(x => x.id === 'insurance-hub');
    response = `<strong>${p.name}</strong><br><br>${p.desc}<br><br>Compare plans from: ${p.partners.join(', ')}.`;
  } else if (q.includes('fd') || q.includes('fixed deposit')) {
    const p = ET_FINANCIAL_SERVICES.find(x => x.id === 'fixed-deposits');
    response = `<strong>${p.name}</strong><br><br>${p.desc}<br><br>Partner banks: ${p.partners.join(', ')}.`;
  } else if (q.includes('loan') || q.includes('borrow') || q.includes('credit')) {
    const p = ET_FINANCIAL_SERVICES.find(x => x.id === 'personal-loans');
    response = `<strong>${p.name}</strong><br><br>${p.desc}<br><br>Partners: ${p.partners.join(', ')}.`;
  } else if (q.includes('event') || q.includes('summit') || q.includes('network') || q.includes('conference')) {
    const p = ET_PRODUCTS.find(x => x.id === 'et-edge');
    response = `<strong>${p.name}</strong><br><br>${p.desc}<br><br><a href="${p.url}" target="_blank" style="color:var(--red)">View upcoming events &rarr;</a>`;
  } else if (q.includes('now') || q.includes('tv') || q.includes('channel') || q.includes('watch')) {
    const p = ET_PRODUCTS.find(x => x.id === 'et-now');
    response = `<strong>${p.name}</strong><br><br>${p.desc}<br><br><a href="${p.url}" target="_blank" style="color:var(--red)">Watch ET Now &rarr;</a>`;
  } else if (q.includes('wealth')) {
    const p = ET_PRODUCTS.find(x => x.id === 'et-wealth');
    response = `<strong>${p.name}</strong><br><br>${p.desc}<br><br><a href="${p.url}" target="_blank" style="color:var(--red)">Read ET Wealth &rarr;</a>`;
  } else if (q.includes('startup') || q.includes('msme') || q.includes('sme') || q.includes('small business')) {
    const p = ET_PRODUCTS.find(x => x.id === 'et-rise');
    response = `<strong>${p.name}</strong><br><br>${p.desc}<br><br><a href="${p.url}" target="_blank" style="color:var(--red)">Read ET Rise &rarr;</a>`;
  } else if (q.includes('hr') || q.includes('hiring') || q.includes('talent') || q.includes('people')) {
    const p = ET_PRODUCTS.find(x => x.id === 'et-hrworld');
    response = `<strong>${p.name}</strong><br><br>${p.desc}<br><br><a href="${p.url}" target="_blank" style="color:var(--red)">Read ET HRWorld &rarr;</a>`;
  } else if (q.includes('regional') || q.includes('hindi') || q.includes('gujarati') || q.includes('marathi')) {
    const p = ET_PRODUCTS.find(x => x.id === 'et-regional');
    response = `<strong>${p.name}</strong><br><br>${p.desc}`;
  } else if (q.includes('marketing') || q.includes('brand') || q.includes('advertising') || q.includes('agency')) {
    const p = ET_PRODUCTS.find(x => x.id === 'et-brand-equity');
    response = `<strong>${p.name}</strong><br><br>${p.desc}<br><br><a href="${p.url}" target="_blank" style="color:var(--red)">Read ET Brand Equity &rarr;</a>`;
  } else {
    const topPick = scored[0];
    response = `Based on your profile, I recommend starting with <strong>${topPick.name}</strong>: ${topPick.tagline}.<br><br>You can also ask me specifically about: <em>ET Prime, ET Markets, ET Money, ET Now, ET Wealth, ET Edge Events, ET Brand Equity, ET Rise, HRWorld, Insurance, FDs, or Loans</em>.`;
  }

  setTimeout(() => appendMessage(response, true), 1200);
}

// Utilities
function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

// Init
document.addEventListener('DOMContentLoaded', () => {
  const urlParams = new URLSearchParams(window.location.search);
  const isReturningUser = urlParams.get('returning') === 'true';
  const savedUser = localStorage.getItem('etUser');

  if (savedUser) {
    const parsed = JSON.parse(savedUser);
    userProfile.id = parsed.id;
    userProfile.name = parsed.name; // user's actual name!

    if (isReturningUser && parsed.profile && parsed.profile.profession) {
      activeConversation = RETURNING_CONVERSATION;
      Object.assign(userProfile, parsed.profile);

      setTimeout(() => {
        updateProfileField('profession', 'Profession', userProfile.profession);
        updateProfileField('age', 'Age Group', userProfile.ageGroup);
        updateProfileField('income', 'Income Range', userProfile.incomeLevel);
        updateProfileField('invest', 'Investment Level', userProfile.investmentExp);
        if(userProfile.goals) updateProfileTags('goals', userProfile.goals);
        if(userProfile.interests) updateProfileTags('interests', userProfile.interests, true);
        profileCompletion = 100;
        updateCompletion();
        
        const stageDot0 = document.getElementById('stage-0');
        if (stageDot0) { stageDot0.classList.remove('active'); stageDot0.classList.add('done'); stageDot0.textContent = '✓'; }
        const stageDot1 = document.getElementById('stage-1');
        if (stageDot1) { stageDot1.classList.remove('active'); stageDot1.classList.add('done'); stageDot1.textContent = '✓'; }
        const lbl0 = document.getElementById('stage-lbl-0');
        if (lbl0) lbl0.classList.remove('active');
        const lbl1 = document.getElementById('stage-lbl-1');
        if (lbl1) lbl1.classList.remove('active');
      }, 100);
    }
  }

  const input = document.getElementById('chat-input');
  const sendBtn = document.getElementById('send-btn');

  if (input) {
    input.addEventListener('input', () => {
      input.style.height = 'auto';
      input.style.height = Math.min(input.scrollHeight, 120) + 'px';
    });
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        submitInput();
      }
    });
  }
  if (sendBtn) sendBtn.addEventListener('click', submitInput);

  const langSelect = document.getElementById('lang-select');
  if (langSelect) {
    langSelect.addEventListener('change', () => {
      if (lastSpokenText && lastSpokenBtn) {
        translateAndSpeak(lastSpokenText, lastSpokenBtn);
      }
    });
  }

  // Breaking News Trigger (Ctrl + B)
  document.addEventListener('keydown', (e) => {
    if (e.key === 'b' && e.ctrlKey) {
      e.preventDefault(); // Stop browser's default Ctrl+B (bold) action
      if (window.hasTriggeredNews) return;
      window.hasTriggeredNews = true;

      // Show the breaking news toast banner
      const toast = document.createElement('div');
      toast.className = 'news-toast';
      toast.innerHTML = `<strong>🚨 BREAKING:</strong> RBI Announces Emergency 50bps Rate Cut — Markets Reacting NOW!`;
      document.body.appendChild(toast);
      setTimeout(() => toast.classList.add('active'), 100);

      // Fade out toast after 10s
      setTimeout(() => {
        toast.classList.remove('active');
        setTimeout(() => toast.remove(), 600);
        window.hasTriggeredNews = false;
      }, 10000);

      // Step 1 — Urgent alert message (1.8s delay)
      setTimeout(() => {
        const interruptMsg = `<strong>🚨 BREAKING NEWS — RBI Emergency Rate Cut</strong><br><br>The Reserve Bank of India has just announced an <strong>emergency 50bps repo rate cut</strong>. This is one of the most significant monetary policy moves in recent years.<br><br>📉 <strong>What this means for you right now:</strong><br>• Home loan EMIs are set to drop<br>• FD rates will likely fall — lock in high rates NOW<br>• Equity markets are surging — your portfolio may be impacted<br>• Debt mutual funds stand to gain significantly`;
        appendMessage(interruptMsg, true, true);

        if (!userProfile.interests) userProfile.interests = [];
        if (!userProfile.interests.includes('markets')) userProfile.interests.push('markets', 'investing');
      }, 1800);

      // Step 2 — Follow-up AI question with action chips (3.5s delay)
      setTimeout(async () => {
        showTyping();
        await sleep(1200);
        removeTyping();

        appendMessage(`Given this breaking development, what would you like to do right now? I can help you act fast.`, true, true);

        await sleep(400);

        // Render action chips inline
        const msgs = document.getElementById('chat-messages');
        const chipWrap = document.createElement('div');
        chipWrap.className = 'quick-replies';

        const newsActions = [
          { label: '📈 Track Live Market Impact', value: 'markets' },
          { label: '🔒 Lock in FD Rates Now', value: 'fd' },
          { label: '📰 Subscribe to ET Prime', value: 'prime' },
          { label: '💬 Talk to an Advisor', value: 'advisor' },
          { label: '🏠 Check My Home Loan EMI', value: 'homeloan' },
        ];

        newsActions.forEach(action => {
          const chip = document.createElement('button');
          chip.className = 'quick-chip';
          chip.textContent = action.label;
          chip.addEventListener('click', async () => {
            // Disable all chips
            chipWrap.querySelectorAll('.quick-chip').forEach(c => c.disabled = true);
            chip.classList.add('selected');
            chipWrap.remove();

            appendMessage(action.label, false);
            await sleep(300);

            showTyping();
            await sleep(1300);
            removeTyping();

            const responses = {
              markets: `Smart move. <strong>ET Markets Live</strong> is already tracking the Nifty and Sensex reaction in real time.<br><br>You can see bond yields, sector-by-sector impact, and analyst commentary — all updated live.<br><br><a href="https://economictimes.indiatimes.com/markets" target="_blank" style="color:var(--red);text-decoration:underline">Open ET Markets Live &rarr;</a><br><br>I've also updated your personalised ET Map to prioritise market tools at the top.`,
              fd: `Excellent instinct. When rates drop, banks slash FD rates within days. Locking in now could secure you a rate that lasts for 1–3 years.<br><br><strong>ET Money</strong> lets you compare and book FDs from HDFC, SBI, Bajaj Finance, and more — in under 5 minutes.<br><br><a href="https://www.etmoney.com/fixed-deposits" target="_blank" style="color:var(--red);text-decoration:underline">Compare & Book FDs on ET Money &rarr;</a>`,
              prime: `A 50bps rate cut is massive news that unfolds across days of analysis, expert reactions, and strategy guides. <strong>ET Prime</strong> gives you unlimited access to all of it — no paywalls, no limits.<br><br>New members get a <strong>30-day free trial</strong>. No credit card needed to start.<br><br><a href="https://prime.economictimes.indiatimes.com" target="_blank" style="color:var(--red);text-decoration:underline">Start Your Free ET Prime Trial &rarr;</a>`,
              advisor: `Good thinking. A rate cut can be a pivotal moment for your financial plan. <strong>ET Money Genius</strong> connects you with SEBI-registered advisors who can help you rebalance instantly.<br><br><a href="https://www.etmoney.com/money-manager" target="_blank" style="color:var(--red);text-decoration:underline">Talk to an ET Money Advisor &rarr;</a><br><br>Your first consultation is free.`,
              homeloan: `A 50bps rate cut could reduce your home loan EMI by <strong>₹2,000–₹5,000/month</strong> (on a ₹50L loan). But only if your bank passes it on.<br><br>Use the <strong>ET Money EMI Calculator</strong> to see your new projected EMI and find out if you should switch lenders.<br><br><a href="https://www.etmoney.com/loans/home-loan-emi-calculator" target="_blank" style="color:var(--red);text-decoration:underline">Calculate My New EMI &rarr;</a>`,
            };

            appendMessage(responses[action.value] || `Here's what I'd recommend based on the current news. Check ET Markets for the full picture.`, true, true);

            // Update the ET Map if profiling is done
            if (conversationStep === -1) {
              setTimeout(() => {
                const msgsEl = document.getElementById('chat-messages');
                msgsEl.querySelectorAll('.products-grid, .result-header').forEach(el => el.remove());
                renderRecommendations();
              }, 1000);
            }
          });
          chipWrap.appendChild(chip);
        });

        msgs.appendChild(chipWrap);
        scrollChat();
      }, 3500);
    }
  });

  // Prefetch voices
  if (window.speechSynthesis) window.speechSynthesis.getVoices();

  function submitInput() {
    if (!input || input.disabled) return;
    const val = input.value.trim();
    if (!val) return;

    if (conversationStep === -1) {
      handleFreeform(val);
      input.value = '';
    } else {
      const node = activeConversation[conversationStep];
      if (!node || node.inputType !== 'text') return;
      if (node.validation && !node.validation(val)) return;
      input.value = '';
      handleUserResponse(val, val);
    }
  }

  advanceConversation(0);
});
