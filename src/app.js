// Supabase Project URL and Publishable Key
const SUPABASE_URL = 'https://kevtmhhsmcyolrscmdyr.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_ebsiVNsBSotAWtnEZHXEBg_ql9NYH0P';

const { createClient } = supabase;
const db = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

let allIssues = [];
let isAdmin = false;
let currentLang = localStorage.getItem('locallens_lang') || 'en';

// Multilingual Dictionary (English, Hindi, Kannada)
const translations = {
  en: {
    tagline: 'Community Civic Infrastructure Reporting & Tracking',
    adminActive: 'Admin Mode Active',
    adminLogin: 'Admin Login',
    logout: 'Logout',
    disclaimer: 'Notice: For non-emergency neighborhood infrastructure issues only. For life-threatening emergencies, contact local emergency services immediately.',
    formTitle: 'Report an Issue',
    formSubtitle: 'Log a local problem in under 60 seconds—no account needed.',
    labelTitle: 'Issue Title *',
    placeholderTitle: 'e.g., Flickering streetlight near Gate 2',
    labelCategory: 'Category *',
    catStreetlight: 'Streetlight / Electrical',
    catPothole: 'Road Pothole / Damage',
    catSanitation: 'Garbage / Sanitation',
    catWater: 'Water Leak / Drainage',
    catOther: 'Other Infrastructure',
    labelLocation: 'Ward / Landmark Location *',
    placeholderLocation: 'e.g., Ward 14, 4th Cross Main Road',
    labelDescription: 'Description *',
    placeholderDescription: 'Briefly describe severity or safety impact...',
    labelPhoto: 'Photo Evidence (Optional, Max 5MB)',
    submitBtn: 'Submit Report',
    submittingBtn: 'Submitting...',
    submitSuccess: 'Report submitted successfully!',
    statTotalLabel: 'Total Reports',
    statProgressLabel: 'In Progress',
    statResolvedLabel: 'Resolved',
    feedTitle: 'Live Neighborhood Feed',
    allCategories: 'All Categories',
    catShortStreetlight: 'Streetlight',
    catShortPothole: 'Pothole',
    catShortSanitation: 'Sanitation',
    catShortWater: 'Water/Drainage',
    catShortOther: 'Other',
    allStatuses: 'All Statuses',
    statusSubmitted: 'Submitted',
    statusInProgress: 'In Progress',
    statusResolved: 'Resolved',
    loadingText: 'Loading community reports...',
    emptyFeed: 'No civic reports match the current filters.',
    locationPrefix: 'Location',
    updateStateLabel: 'Update State:',
    deleteBtn: 'Delete',
    confirmDelete: 'Remove this report permanently?',
    modalTitle: 'Municipal Admin Login',
    modalEmail: 'Admin Email',
    modalPassword: 'Password',
    modalSignIn: 'Sign In as Admin'
  },
  hi: {
    tagline: 'सामुदायिक नागरिक बुनियादी ढांचा रिपोर्टिंग और ट्रैकिंग',
    adminActive: 'एडमिन मोड सक्रिय',
    adminLogin: 'एडमिन लॉगिन',
    logout: 'लॉगआउट',
    disclaimer: 'सूचना: केवल गैर-आपातकालीन मोहल्ले की समस्याओं के लिए। किसी भी आपात स्थिति में तुरंत आपातकालीन सेवाओं से संपर्क करें।',
    formTitle: 'समस्या दर्ज करें',
    formSubtitle: 'बिना किसी खाते के 60 सेकंड में स्थानीय समस्या की रिपोर्ट करें।',
    labelTitle: 'समस्या का शीर्षक *',
    placeholderTitle: 'जैसे: गेट 2 के पास खराब स्ट्रीटलाइट',
    labelCategory: 'श्रेणी *',
    catStreetlight: 'स्ट्रीटलाइट / बिजली',
    catPothole: 'सड़क पर गड्ढा / क्षति',
    catSanitation: 'कचरा / स्वच्छता',
    catWater: 'पानी का रिसाव / जल निकासी',
    catOther: 'अन्य बुनियादी ढांचा',
    labelLocation: 'वार्ड / स्थान का पता *',
    placeholderLocation: 'जैसे: वार्ड 14, चौथा क्रॉस मेन रोड',
    labelDescription: 'विवरण *',
    placeholderDescription: 'समस्या की गंभीरता या सुरक्षा प्रभाव का संक्षिप्त विवरण दें...',
    labelPhoto: 'फोटो प्रमाण (वैकल्पिक, अधिकतम 5MB)',
    submitBtn: 'रिपोर्ट जमा करें',
    submittingBtn: 'जमा हो रहा है...',
    submitSuccess: 'रिपोर्ट सफलतापूर्वक दर्ज की गई!',
    statTotalLabel: 'कुल रिपोर्ट',
    statProgressLabel: 'प्रगति पर',
    statResolvedLabel: 'समाधान हो गया',
    feedTitle: 'लाइव मोहल्ला फ़ीड',
    allCategories: 'सभी श्रेणियां',
    catShortStreetlight: 'स्ट्रीटलाइट',
    catShortPothole: 'गड्ढा',
    catShortSanitation: 'स्वच्छता',
    catShortWater: 'पानी/निकासी',
    catShortOther: 'अन्य',
    allStatuses: 'सभी स्थितियां',
    statusSubmitted: 'दर्ज किया गया',
    statusInProgress: 'प्रगति पर',
    statusResolved: 'समाधान हो गया',
    loadingText: 'सामुदायिक रिपोर्ट लोड हो रही हैं...',
    emptyFeed: 'वर्तमान फ़िल्टर से कोई रिपोर्ट मेल नहीं खाती।',
    locationPrefix: 'स्थान',
    updateStateLabel: 'स्थिति बदलें:',
    deleteBtn: 'हटाएं',
    confirmDelete: 'क्या आप इस रिपोर्ट को स्थायी रूप से हटाना चाहते हैं?',
    modalTitle: 'नगरपालिका एडमिन लॉगिन',
    modalEmail: 'एडमिन ईमेल',
    modalPassword: 'पासवर्ड',
    modalSignIn: 'एडमिन के रूप में साइन इन करें'
  },
  kn: {
    tagline: 'ಸಮುದಾಯ ನಾಗರಿಕ ಮೂಲಸೌಕರ್ಯ ದೂರು ಮತ್ತು ಟ್ರ್ಯಾಕಿಂಗ್ ವ್ಯವಸ್ಥೆ',
    adminActive: 'ನಿರ್ವಾಹಕ ಮೋಡ್ ಸಕ್ರಿಯವಾಗಿದೆ',
    adminLogin: 'ಅಡ್ಮಿನ್ ಲಾಗಿನ್',
    logout: 'ಲಾಗ್ಔಟ್',
    disclaimer: 'ಸೂಚನೆ: ತುರ್ತು ಅಲ್ಲದ ಸ್ಥಳೀಯ ಮೂಲಸೌಕರ್ಯ ಸಮಸ್ಯೆಗಳಿಗೆ ಮಾತ್ರ. ತುರ್ತು ಪರಿಸ್ಥಿತಿಗಳಿಗೆ ತಕ್ಷಣ ತುರ್ತು ಸೇವೆಗಳನ್ನು ಸಂಪರ್ಕಿಸಿ.',
    formTitle: 'ಸಮಸ್ಯೆಯನ್ನು ವರದಿ ಮಾಡಿ',
    formSubtitle: 'ಯಾವುದೇ ಖಾತೆಯ ಅಗತ್ಯವಿಲ್ಲದೆ 60 ಸೆಕೆಂಡುಗಳಲ್ಲಿ ಸ್ಥಳೀಯ ಸಮಸ್ಯೆಯನ್ನು ದಾಖಲಿಸಿ.',
    labelTitle: 'ಸಮಸ್ಯೆಯ ಶೀರ್ಷಿಕೆ *',
    placeholderTitle: 'ಉದಾ: ಗೇಟ್ 2 ಬಳಿ ಕೆಟ್ಟಿರುವ ಬೀದಿ ದೀಪ',
    labelCategory: 'ವರ್ಗ *',
    catStreetlight: 'ಬೀದಿ ದೀಪ / ವಿದ್ಯುತ್',
    catPothole: 'ರಸ್ತೆ ಗುಂಡಿ / ಹಾನಿ',
    catSanitation: 'ಕಸ / ನೈರ್ಮಲ್ಯ',
    catWater: 'ನೀರಿನ ಸೋರಿಕೆ / ಒಳಚರಂಡಿ',
    catOther: 'ಇತರ ಮೂಲಸೌಕರ್ಯ',
    labelLocation: 'ವಾರ್ಡ್ / ಸ್ಥಳದ ವಿಳಾಸ *',
    placeholderLocation: 'ಉದಾ: ವಾರ್ಡ್ 14, 4ನೇ ಕ್ರಾಸ್ ಮುಖ್ಯ ರಸ್ತೆ',
    labelDescription: 'ವಿವರಣೆ *',
    placeholderDescription: 'ಸಮಸ್ಯೆಯ ತೀವ್ರತೆ ಅಥವಾ ಸುರಕ್ಷತಾ ಪರಿಣಾಮವನ್ನು ಸಂಕ್ಷಿಪ್ತವಾಗಿ ವಿವರಿಸಿ...',
    labelPhoto: 'ಫೋಟೋ ಪುರಾವೆ (ಐಚ್ಛಿಕ, ಗರಿಷ್ಠ 5MB)',
    submitBtn: 'ವರದಿ ಸಲ್ಲಿಸಿ',
    submittingBtn: 'ಸಲ್ಲಿಸಲಾಗುತ್ತಿದೆ...',
    submitSuccess: 'ವರದಿಯನ್ನು ಯಶಸ್ವಿಯಾಗಿ ಸಲ್ಲಿಸಲಾಗಿದೆ!',
    statTotalLabel: 'ಒಟ್ಟು ವರದಿಗಳು',
    statProgressLabel: 'ಪ್ರಗತಿಯಲ್ಲಿದೆ',
    statResolvedLabel: 'ಪರಿಹರಿಸಲಾಗಿದೆ',
    feedTitle: 'ನೇರ ನೆರೆಹೊರೆಯ ಫೀಡ್',
    allCategories: 'ಎಲ್ಲಾ ವರ್ಗಗಳು',
    catShortStreetlight: 'ಬೀದಿ ದೀಪ',
    catShortPothole: 'ರಸ್ತೆ ಗುಂಡಿ',
    catShortSanitation: 'ನೈರ್ಮಲ್ಯ',
    catShortWater: 'ನೀರು/ಚರಂಡಿ',
    catShortOther: 'ಇತರೆ',
    allStatuses: 'ಎಲ್ಲಾ ಸ್ಥಿತಿಗಳು',
    statusSubmitted: 'ಸಲ್ಲಿಸಲಾಗಿದೆ',
    statusInProgress: 'ಪ್ರಗತಿಯಲ್ಲಿದೆ',
    statusResolved: 'ಪರಿಹರಿಸಲಾಗಿದೆ',
    loadingText: 'ಸಮುದಾಯ ವರದಿಗಳನ್ನು ಲೋಡ್ ಮಾಡಲಾಗುತ್ತಿದೆ...',
    emptyFeed: 'ಪ್ರಸ್ತುತ ಫಿಲ್ಟರ್‌ಗಳಿಗೆ ಯಾವುದೇ ವರದಿಗಳು ಹೊಂದಿಕೆಯಾಗುವುದಿಲ್ಲ.',
    locationPrefix: 'ಸ್ಥಳ',
    updateStateLabel: 'ಸ್ಥಿತಿ ನವೀಕರಿಸಿ:',
    deleteBtn: 'ಅಳಿಸಿ',
    confirmDelete: 'ಈ ವರದಿಯನ್ನು ಶಾಶ್ವತವಾಗಿ ತೆಗೆದುಹಾಕಬೇಕೇ?',
    modalTitle: 'ಪುರಸಭೆ ಅಡ್ಮಿನ್ ಲಾಗಿನ್',
    modalEmail: 'ಅಡ್ಮಿನ್ ಇಮೇಲ್',
    modalPassword: 'ಪಾಸ್‌ವರ್ಡ್',
    modalSignIn: 'ಅಡ್ಮಿನ್ ಆಗಿ ಸೈನ್ ಇನ್ ಮಾಡಿ'
  }
};

function t(key) {
  return (translations[currentLang] && translations[currentLang][key]) || translations.en[key] || key;
}

// DOM Elements
const langSelect = document.getElementById('langSelect');
const issueForm = document.getElementById('issueForm');
const submitBtn = document.getElementById('submitBtn');
const formFeedback = document.getElementById('formFeedback');
const issuesContainer = document.getElementById('issuesContainer');
const filterCategory = document.getElementById('filterCategory');
const filterStatus = document.getElementById('filterStatus');

// Admin Modal Elements
const adminModal = document.getElementById('adminModal');
const toggleAdminModalBtn = document.getElementById('toggleAdminModalBtn');
const closeAdminModalBtn = document.getElementById('closeAdminModalBtn');
const adminLoginForm = document.getElementById('adminLoginForm');
const logoutBtn = document.getElementById('logoutBtn');
const adminBadge = document.getElementById('adminBadge');
const loginError = document.getElementById('loginError');

// Apply selected language across static and dynamic UI
function applyLanguage(lang) {
  currentLang = lang;
  localStorage.setItem('locallens_lang', lang);
  langSelect.value = lang;

  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    if (translations[lang] && translations[lang][key]) {
      el.textContent = translations[lang][key];
    }
  });

  document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
    const key = el.getAttribute('data-i18n-placeholder');
    if (translations[lang] && translations[lang][key]) {
      el.placeholder = translations[lang][key];
    }
  });

  renderIssues();
}

langSelect.addEventListener('change', (e) => {
  applyLanguage(e.target.value);
});

// Initialize App
document.addEventListener('DOMContentLoaded', async () => {
  applyLanguage(currentLang);
  await checkAdminSession();
  await fetchIssues();
});

// Check if an Admin is already logged in
async function checkAdminSession() {
  const { data: { session } } = await db.auth.getSession();
  isAdmin = !!session;
  updateAdminUI();
}

function updateAdminUI() {
  if (isAdmin) {
    adminBadge.classList.remove('hidden');
    logoutBtn.classList.remove('hidden');
    toggleAdminModalBtn.classList.add('hidden');
  } else {
    adminBadge.classList.add('hidden');
    logoutBtn.classList.add('hidden');
    toggleAdminModalBtn.classList.remove('hidden');
  }
  renderIssues();
}

// Fetch all issues from Supabase
async function fetchIssues() {
  const { data, error } = await db
    .from('issues')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    issuesContainer.innerHTML = `<p class="text-sm text-rose-600 text-center py-6">Error loading reports: ${error.message}</p>`;
    return;
  }

  allIssues = data || [];
  updateStats();
  renderIssues();
}

function updateStats() {
  document.getElementById('statTotal').textContent = allIssues.length;
  document.getElementById('statProgress').textContent = allIssues.filter(i => i.status === 'In Progress').length;
  document.getElementById('statResolved').textContent = allIssues.filter(i => i.status === 'Resolved').length;
}

function translateCategory(cat) {
  const map = {
    'Streetlight': 'catShortStreetlight',
    'Pothole': 'catShortPothole',
    'Sanitation': 'catShortSanitation',
    'Water/Drainage': 'catShortWater',
    'Other': 'catShortOther'
  };
  return t(map[cat] || cat);
}

function translateStatus(status) {
  const map = {
    'Submitted': 'statusSubmitted',
    'In Progress': 'statusInProgress',
    'Resolved': 'statusResolved'
  };
  return t(map[status] || status);
}

// Render filtered issue cards
function renderIssues() {
  const catFilter = filterCategory.value;
  const statFilter = filterStatus.value;

  const filtered = allIssues.filter(item => {
    const matchCat = catFilter === 'All' || item.category === catFilter;
    const matchStat = statFilter === 'All' || item.status === statFilter;
    return matchCat && matchStat;
  });

  if (filtered.length === 0) {
    issuesContainer.innerHTML = `<div class="bg-white p-8 rounded-xl border border-slate-200 text-center text-sm text-slate-500">${escapeHTML(t('emptyFeed'))}</div>`;
    return;
  }

  issuesContainer.innerHTML = filtered.map(issue => {
    const statusStyles = {
      'Submitted': 'bg-slate-100 text-slate-700 border-slate-300',
      'In Progress': 'bg-amber-100 text-amber-800 border-amber-300',
      'Resolved': 'bg-emerald-100 text-emerald-800 border-emerald-300'
    };
    const badgeClass = statusStyles[issue.status] || statusStyles['Submitted'];
    const formattedDate = new Date(issue.created_at).toLocaleDateString('en-IN', {
      day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
    });

    // Admin State Transition Controls
    const adminControls = isAdmin ? `
      <div class="mt-4 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 bg-slate-50 p-2.5 rounded-lg">
        <span class="text-xs font-semibold text-slate-600">${escapeHTML(t('updateStateLabel'))}</span>
        <div class="flex flex-wrap gap-1.5">
          <button onclick="updateStatus(${issue.id}, 'Submitted')" class="text-xs px-2 py-1 rounded border bg-white hover:bg-slate-100">${escapeHTML(t('statusSubmitted'))}</button>
          <button onclick="updateStatus(${issue.id}, 'In Progress')" class="text-xs px-2 py-1 rounded border border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100">${escapeHTML(t('statusInProgress'))}</button>
          <button onclick="updateStatus(${issue.id}, 'Resolved')" class="text-xs px-2 py-1 rounded border border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100">${escapeHTML(t('statusResolved'))}</button>
          <button onclick="deleteIssue(${issue.id})" class="text-xs px-2 py-1 rounded bg-rose-600 text-white hover:bg-rose-700 ml-2">${escapeHTML(t('deleteBtn'))}</button>
        </div>
      </div>
    ` : '';

    return `
      <article class="bg-white p-5 rounded-xl border border-slate-200 shadow-sm transition hover:shadow-md">
        <div class="flex flex-wrap items-start justify-between gap-2 mb-2">
          <div>
            <span class="inline-block text-xs font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded mr-2">${escapeHTML(translateCategory(issue.category))}</span>
            <span class="text-xs text-slate-400">#${issue.id} • ${formattedDate}</span>
          </div>
          <span class="text-xs font-bold px-2.5 py-1 rounded-full border ${badgeClass}">
            ${escapeHTML(translateStatus(issue.status))}
          </span>
        </div>

        <h3 class="text-base font-bold text-slate-900">${escapeHTML(issue.title)}</h3>
        <p class="text-xs font-medium text-slate-500 mt-0.5 mb-2">${escapeHTML(t('locationPrefix'))}: ${escapeHTML(issue.location)}</p>
        <p class="text-sm text-slate-700 leading-relaxed">${escapeHTML(issue.description)}</p>

        ${issue.image_url ? `<img src="${escapeHTML(issue.image_url)}" alt="Issue photo" class="mt-3 rounded-lg max-h-56 w-full object-cover border border-slate-200" />` : ''}

        ${adminControls}
      </article>
    `;
  }).join('');
}

// Handle New Issue Submission
issueForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  submitBtn.disabled = true;
  submitBtn.textContent = t('submittingBtn');
  formFeedback.classList.add('hidden');

  const title = document.getElementById('title').value.trim();
  const category = document.getElementById('category').value;
  const location = document.getElementById('location').value.trim();
  const description = document.getElementById('description').value.trim();
  const photoFile = document.getElementById('photo').files[0];

  let imageUrl = null;

  try {
    if (photoFile) {
      if (photoFile.size > 5 * 1024 * 1024) {
        throw new Error('Image must be smaller than 5 MB.');
      }
      const fileExt = photoFile.name.split('.').pop();
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(2, 8)}.${fileExt}`;

      const { error: uploadError } = await db.storage
        .from('issue-images')
        .upload(fileName, photoFile);

      if (uploadError) throw uploadError;

      const { data: urlData } = db.storage
        .from('issue-images')
        .getPublicUrl(fileName);

      imageUrl = urlData.publicUrl;
    }

    const { error: insertError } = await db
      .from('issues')
      .insert([{ title, category, location, description, image_url: imageUrl, status: 'Submitted' }]);

    if (insertError) throw insertError;

    issueForm.reset();
    showFeedback(t('submitSuccess'), 'text-emerald-600');
    await fetchIssues();
  } catch (err) {
    showFeedback(err.message || 'Submission failed.', 'text-rose-600');
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = t('submitBtn');
  }
});

// Admin State Transition Function
window.updateStatus = async (id, newStatus) => {
  const { error } = await db
    .from('issues')
    .update({ status: newStatus })
    .eq('id', id);

  if (error) {
    alert('Update failed: ' + error.message);
    return;
  }
  await fetchIssues();
};

// Admin Moderation Delete Function
window.deleteIssue = async (id) => {
  if (!confirm(t('confirmDelete'))) return;
  const { error } = await db.from('issues').delete().eq('id', id);
  if (error) {
    alert('Delete failed: ' + error.message);
    return;
  }
  await fetchIssues();
};

// Filter Event Listeners
filterCategory.addEventListener('change', renderIssues);
filterStatus.addEventListener('change', renderIssues);

// Admin Login & Logout Handlers
toggleAdminModalBtn.addEventListener('click', () => adminModal.classList.remove('hidden'));
closeAdminModalBtn.addEventListener('click', () => adminModal.classList.add('hidden'));

adminLoginForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  loginError.classList.add('hidden');
  const email = document.getElementById('adminEmail').value.trim();
  const password = document.getElementById('adminPassword').value;

  const { error } = await db.auth.signInWithPassword({ email, password });
  if (error) {
    loginError.textContent = error.message;
    loginError.classList.remove('hidden');
    return;
  }

  adminModal.classList.add('hidden');
  adminLoginForm.reset();
  await checkAdminSession();
});

logoutBtn.addEventListener('click', async () => {
  await db.auth.signOut();
  await checkAdminSession();
});

function showFeedback(message, colorClass) {
  formFeedback.textContent = message;
  formFeedback.className = `text-xs text-center font-medium ${colorClass}`;
  formFeedback.classList.remove('hidden');
}

function escapeHTML(str) {
  return String(str).replace(/[&<>"']/g, m => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[m]));
}