// Supabase Project URL and Publishable Key
const SUPABASE_URL = 'https://kevtmhhsmcyolrscmdyr.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_ebsiVNsBSotAWtnEZHXEBg_ql9NYH0P';

const { createClient } = supabase;
const db = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const MAX_PHOTO_BYTES = 5 * 1024 * 1024;
const MAX_PHOTO_SIDE = 4096;
const PHOTO_TYPES = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };
const PAGE_SIZE = 1000;
const DATE_LOCALES = { en: 'en-IN', hi: 'hi-IN', kn: 'kn-IN' };

let allIssues = [];
let isAdmin = false;
let currentLang = localStorage.getItem('locallens_lang') || 'en';
let feedState = 'loading'; // 'loading' | 'ready' | 'error'
let feedErrorDetail = '';
let formMessage = null; // { key, colorClass, detail }
let loginMessage = null; // { key, detail }
let isSubmitting = false;
let isSigningIn = false;
let uploadedPhoto = null; // { file, url }: reused if saving the report has to be retried

// Multilingual Dictionary (English, Hindi, Kannada)
const translations = {
  en: {
    pageTitle: 'LocalLens | Civic Infrastructure Issue Reporter',
    skipLink: 'Skip to main content',
    selectLanguage: 'Select language',
    tagline: 'Community Civic Infrastructure Reporting & Tracking',
    adminActive: 'Admin Mode Active',
    adminLogin: 'Admin Login',
    logout: 'Logout',
    disclaimer: 'Notice: For non-emergency neighborhood infrastructure issues only. For life-threatening emergencies, dial 112 immediately.',
    call112: 'Call 112',
    formTitle: 'Report an Issue',
    formSubtitle: 'Log a local problem in under 60 seconds. No account needed.',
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
    photoHint: 'JPG, PNG or WebP. Location and camera data are removed before upload. Avoid faces and number plates.',
    publicNotice: 'Your report and photo will be visible to the public.',
    submitBtn: 'Submit Report',
    submittingBtn: 'Submitting...',
    submitSuccess: 'Report submitted successfully!',
    errSubmit: 'Submission failed.',
    errImageType: 'Photo must be a JPG, PNG or WebP image.',
    errImageSize: 'Image must be smaller than 5 MB.',
    errImageProcess: 'This photo could not be processed. Choose a different image.',
    statTotalLabel: 'Total Reports',
    statSubmittedLabel: 'Submitted',
    statProgressLabel: 'In Progress',
    statResolvedLabel: 'Resolved',
    feedTitle: 'Live Neighborhood Feed',
    filterCategoryLabel: 'Filter by category',
    filterStatusLabel: 'Filter by status',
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
    errLoad: 'Error loading reports.',
    locationPrefix: 'Location',
    photoAlt: 'Photo for report',
    openPhoto: 'Open full photo in a new tab',
    updateStateLabel: 'Update State:',
    deleteBtn: 'Delete',
    confirmDelete: 'Remove this report permanently?',
    errUpdate: 'Update failed.',
    errDelete: 'Delete failed.',
    errNoChange: 'No report was changed. Check your admin permissions; the report may also have been removed already.',
    warnPhotoKept: 'The report was deleted, but its photo file was not removed from storage.',
    modalTitle: 'Municipal Admin Login',
    modalEmail: 'Admin Email',
    modalPassword: 'Password',
    modalSignIn: 'Sign In as Admin',
    signingIn: 'Signing in...',
    errLogin: 'Sign in failed.',
    closeLabel: 'Close',
    footerNote: 'Student or demo project. Not an official municipal service.',
    legalNav: 'Legal',
    privacyLink: 'Privacy Policy',
    termsLink: 'Terms of Use',
    ppAboutHead: 'About this project',
    ppAbout: 'LocalLens is a student or demo project. It is not an official service of any municipal corporation or government body.',
    ppAccountsHead: 'No resident accounts',
    ppAccounts: 'You do not need an account to report an issue. The report form does not ask for your name, email address or phone number.',
    ppDataHead: 'What a report stores',
    ppData: 'A report stores its title, category, location, description, optional photo, status and time of submission. Reports and photos are publicly visible. Do not include personal information about yourself or others.',
    ppPhotoHead: 'Photo guidelines',
    ppPhoto: 'Before upload, your browser re-saves the photo to remove embedded data such as GPS location and camera details. Large photos may be resized. Nothing visible in the picture is blurred or hidden, so avoid faces, vehicle number plates, documents and the inside of homes. Photos uploaded before this safeguard was added may still contain embedded data.',
    ppBrowserHead: 'Administrator sign-in and browser storage',
    ppBrowser: 'Administrators sign in with an email address and password through Supabase Auth. Your language choice is saved in your browser. An administrator sign-in session is also stored in the browser used to sign in.',
    ppProvidersHead: 'Service providers',
    ppProviders: 'Supabase handles reports, photos and administrator sign-in. Page libraries are loaded from cdn.tailwindcss.com and cdn.jsdelivr.net. These providers and the website host receive technical connection data such as your IP address, and may log it under their own policies. The LocalLens code adds no advertising or analytics trackers.',
    ppRemovalHead: 'Retention and removal',
    ppRemoval: 'Reports are not deleted automatically. When an administrator deletes a report, the report record is removed and the app also tries to delete its uploaded photo. If that fails, or if a report could not be saved after its photo was uploaded, the photo file may remain available through its direct link. No contact address is listed for removal requests.',
    tosDemoHead: 'Demo status',
    tosDemo: 'Submitting a report here does not file an official complaint. There is no guarantee that a report will be reviewed, acted on or resolved. Status labels are set by the administrators of this project.',
    tosEmergencyHead: 'Not for emergencies',
    tosEmergency: 'Do not use LocalLens for emergencies. If life or safety is at immediate risk, dial 112.',
    tosRulesHead: 'Acceptable reporting',
    tosRules: 'Report only real, non-emergency neighborhood infrastructure issues, as accurately as you can. Do not submit false, duplicate, spam, abusive, discriminatory or unlawful content, accusations against identifiable people, or personal information. Upload only photos that you took or have permission to share. Do not try to disrupt the service or access it without authorization.',
    tosModerationHead: 'Moderation',
    tosModeration: 'Administrators may change the status of any report or delete it.',
    tosAvailabilityHead: 'Availability',
    tosAvailability: 'The service is provided as is. It may change, become unavailable or lose data at any time. Do not rely on it as your only record of a problem.'
  },
  hi: {
    pageTitle: 'LocalLens | नागरिक बुनियादी ढांचा समस्या रिपोर्टर',
    skipLink: 'मुख्य सामग्री पर जाएं',
    selectLanguage: 'भाषा चुनें',
    tagline: 'सामुदायिक नागरिक बुनियादी ढांचा रिपोर्टिंग और ट्रैकिंग',
    adminActive: 'एडमिन मोड सक्रिय',
    adminLogin: 'एडमिन लॉगिन',
    logout: 'लॉगआउट',
    disclaimer: 'सूचना: केवल गैर-आपातकालीन मोहल्ले की बुनियादी ढांचा समस्याओं के लिए। जान को खतरा होने वाली आपात स्थिति में तुरंत 112 डायल करें।',
    call112: '112 पर कॉल करें',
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
    photoHint: 'JPG, PNG या WebP। अपलोड से पहले स्थान और कैमरा डेटा हटा दिया जाता है। चेहरे और नंबर प्लेट शामिल करने से बचें।',
    publicNotice: 'आपकी रिपोर्ट और फोटो सार्वजनिक रूप से दिखाई देंगी।',
    submitBtn: 'रिपोर्ट जमा करें',
    submittingBtn: 'जमा हो रहा है...',
    submitSuccess: 'रिपोर्ट सफलतापूर्वक दर्ज की गई!',
    errSubmit: 'रिपोर्ट जमा नहीं हो सकी।',
    errImageType: 'फोटो JPG, PNG या WebP प्रारूप में होनी चाहिए।',
    errImageSize: 'फोटो 5 MB से छोटी होनी चाहिए।',
    errImageProcess: 'इस फोटो को संसाधित नहीं किया जा सका। कोई दूसरी फोटो चुनें।',
    statTotalLabel: 'कुल रिपोर्ट',
    statSubmittedLabel: 'दर्ज किया गया',
    statProgressLabel: 'प्रगति पर',
    statResolvedLabel: 'समाधान हो गया',
    feedTitle: 'लाइव मोहल्ला फ़ीड',
    filterCategoryLabel: 'श्रेणी के अनुसार फ़िल्टर करें',
    filterStatusLabel: 'स्थिति के अनुसार फ़िल्टर करें',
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
    errLoad: 'रिपोर्ट लोड करने में त्रुटि हुई।',
    locationPrefix: 'स्थान',
    photoAlt: 'रिपोर्ट की फोटो',
    openPhoto: 'पूरी फोटो नए टैब में खोलें',
    updateStateLabel: 'स्थिति बदलें:',
    deleteBtn: 'हटाएं',
    confirmDelete: 'क्या आप इस रिपोर्ट को स्थायी रूप से हटाना चाहते हैं?',
    errUpdate: 'स्थिति अपडेट नहीं हो सकी।',
    errDelete: 'रिपोर्ट हटाई नहीं जा सकी।',
    errNoChange: 'किसी रिपोर्ट में बदलाव नहीं हुआ। अपनी एडमिन अनुमतियां जांचें; हो सकता है रिपोर्ट पहले ही हटाई जा चुकी हो।',
    warnPhotoKept: 'रिपोर्ट हटा दी गई, लेकिन उसकी फोटो फ़ाइल स्टोरेज से नहीं हटी।',
    modalTitle: 'नगरपालिका एडमिन लॉगिन',
    modalEmail: 'एडमिन ईमेल',
    modalPassword: 'पासवर्ड',
    modalSignIn: 'एडमिन के रूप में साइन इन करें',
    signingIn: 'साइन इन हो रहा है...',
    errLogin: 'साइन इन नहीं हो सका।',
    closeLabel: 'बंद करें',
    footerNote: 'छात्र या डेमो परियोजना। यह कोई आधिकारिक नगरपालिका सेवा नहीं है।',
    legalNav: 'कानूनी जानकारी',
    privacyLink: 'गोपनीयता नीति',
    termsLink: 'उपयोग की शर्तें',
    ppAboutHead: 'इस परियोजना के बारे में',
    ppAbout: 'LocalLens एक छात्र या डेमो परियोजना है। यह किसी नगर निगम या सरकारी संस्था की आधिकारिक सेवा नहीं है।',
    ppAccountsHead: 'निवासियों के लिए कोई खाता नहीं',
    ppAccounts: 'समस्या दर्ज करने के लिए खाते की आवश्यकता नहीं है। रिपोर्ट फ़ॉर्म आपका नाम, ईमेल पता या फ़ोन नंबर नहीं मांगता।',
    ppDataHead: 'रिपोर्ट में क्या सहेजा जाता है',
    ppData: 'रिपोर्ट में शीर्षक, श्रेणी, स्थान, विवरण, वैकल्पिक फोटो, स्थिति और जमा करने का समय सहेजा जाता है। रिपोर्ट और फोटो सार्वजनिक रूप से दिखाई देती हैं। अपनी या किसी और की निजी जानकारी शामिल न करें।',
    ppPhotoHead: 'फोटो संबंधी दिशानिर्देश',
    ppPhoto: 'अपलोड से पहले आपका ब्राउज़र फोटो को दोबारा सहेजता है, ताकि GPS स्थान और कैमरा विवरण जैसा अंतर्निहित डेटा हट जाए। बड़ी फोटो का आकार घटाया जा सकता है। फोटो में दिखाई देने वाली कोई चीज़ धुंधली या छिपाई नहीं जाती, इसलिए चेहरे, वाहन नंबर प्लेट, दस्तावेज़ और घरों के अंदर के दृश्य शामिल करने से बचें। यह सुरक्षा जोड़े जाने से पहले अपलोड की गई फोटो में अंतर्निहित डेटा अब भी हो सकता है।',
    ppBrowserHead: 'एडमिन साइन इन और ब्राउज़र स्टोरेज',
    ppBrowser: 'एडमिन Supabase Auth के माध्यम से ईमेल पते और पासवर्ड से साइन इन करते हैं। आपकी भाषा की पसंद आपके ब्राउज़र में सहेजी जाती है। एडमिन का साइन इन सत्र भी उसी ब्राउज़र में सहेजा जाता है जिससे साइन इन किया गया हो।',
    ppProvidersHead: 'सेवा प्रदाता',
    ppProviders: 'रिपोर्ट, फोटो और एडमिन साइन इन Supabase द्वारा संभाले जाते हैं। पेज की लाइब्रेरी cdn.tailwindcss.com और cdn.jsdelivr.net से लोड होती हैं। इन प्रदाताओं और वेबसाइट होस्ट को आपका IP पता जैसा तकनीकी कनेक्शन डेटा मिलता है, जिसे वे अपनी नीतियों के अनुसार दर्ज कर सकते हैं। LocalLens का कोड कोई विज्ञापन या एनालिटिक्स ट्रैकर नहीं जोड़ता।',
    ppRemovalHead: 'डेटा रखना और हटाना',
    ppRemoval: 'रिपोर्ट अपने आप नहीं हटाई जातीं। जब एडमिन कोई रिपोर्ट हटाता है, तो रिपोर्ट का रिकॉर्ड हट जाता है और ऐप उसकी अपलोड की गई फोटो को भी हटाने का प्रयास करता है। यदि यह विफल हो जाए, या फोटो अपलोड होने के बाद रिपोर्ट सहेजी न जा सके, तो फोटो फ़ाइल सीधे लिंक से उपलब्ध रह सकती है। हटाने के अनुरोध के लिए कोई संपर्क पता नहीं दिया गया है।',
    tosDemoHead: 'डेमो स्थिति',
    tosDemo: 'यहां रिपोर्ट जमा करने से कोई आधिकारिक शिकायत दर्ज नहीं होती। इस बात की कोई गारंटी नहीं है कि रिपोर्ट की समीक्षा, उस पर कार्रवाई या उसका समाधान होगा। स्थिति इस परियोजना के एडमिन तय करते हैं।',
    tosEmergencyHead: 'आपात स्थिति के लिए नहीं',
    tosEmergency: 'आपात स्थिति के लिए LocalLens का उपयोग न करें। यदि जान या सुरक्षा को तत्काल खतरा हो, तो 112 डायल करें।',
    tosRulesHead: 'स्वीकार्य रिपोर्टिंग',
    tosRules: 'केवल मोहल्ले के बुनियादी ढांचे की वास्तविक, गैर-आपातकालीन समस्याएं यथासंभव सही रूप में दर्ज करें। झूठी, दोहराई गई, स्पैम, अपमानजनक, भेदभावपूर्ण या गैरकानूनी सामग्री, पहचाने जा सकने वाले लोगों पर आरोप या निजी जानकारी जमा न करें। केवल वही फोटो अपलोड करें जो आपने खुद ली हो या जिसे साझा करने की अनुमति आपके पास हो। सेवा को बाधित करने या बिना अनुमति पहुंच पाने का प्रयास न करें।',
    tosModerationHead: 'सामग्री प्रबंधन',
    tosModeration: 'एडमिन किसी भी रिपोर्ट की स्थिति बदल सकते हैं या उसे हटा सकते हैं।',
    tosAvailabilityHead: 'उपलब्धता',
    tosAvailability: 'यह सेवा जैसी है वैसी ही उपलब्ध कराई जाती है। यह कभी भी बदल सकती है, अनुपलब्ध हो सकती है या डेटा खो सकता है। किसी समस्या के एकमात्र रिकॉर्ड के रूप में इस पर निर्भर न रहें।'
  },
  kn: {
    pageTitle: 'LocalLens | ನಾಗರಿಕ ಮೂಲಸೌಕರ್ಯ ಸಮಸ್ಯೆ ವರದಿ',
    skipLink: 'ಮುಖ್ಯ ವಿಷಯಕ್ಕೆ ಹೋಗಿ',
    selectLanguage: 'ಭಾಷೆ ಆಯ್ಕೆಮಾಡಿ',
    tagline: 'ಸಮುದಾಯ ನಾಗರಿಕ ಮೂಲಸೌಕರ್ಯ ದೂರು ಮತ್ತು ಟ್ರ್ಯಾಕಿಂಗ್ ವ್ಯವಸ್ಥೆ',
    adminActive: 'ನಿರ್ವಾಹಕ ಮೋಡ್ ಸಕ್ರಿಯವಾಗಿದೆ',
    adminLogin: 'ಅಡ್ಮಿನ್ ಲಾಗಿನ್',
    logout: 'ಲಾಗ್ಔಟ್',
    disclaimer: 'ಸೂಚನೆ: ತುರ್ತು ಅಲ್ಲದ ಸ್ಥಳೀಯ ಮೂಲಸೌಕರ್ಯ ಸಮಸ್ಯೆಗಳಿಗೆ ಮಾತ್ರ. ಜೀವಕ್ಕೆ ಅಪಾಯವಿರುವ ತುರ್ತು ಪರಿಸ್ಥಿತಿಯಲ್ಲಿ ತಕ್ಷಣ 112 ಗೆ ಕರೆ ಮಾಡಿ.',
    call112: '112 ಗೆ ಕರೆ ಮಾಡಿ',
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
    photoHint: 'JPG, PNG ಅಥವಾ WebP. ಅಪ್‌ಲೋಡ್ ಮಾಡುವ ಮೊದಲು ಸ್ಥಳ ಮತ್ತು ಕ್ಯಾಮೆರಾ ಮಾಹಿತಿಯನ್ನು ತೆಗೆದುಹಾಕಲಾಗುತ್ತದೆ. ಮುಖಗಳು ಮತ್ತು ನಂಬರ್ ಪ್ಲೇಟ್‌ಗಳನ್ನು ಸೇರಿಸಬೇಡಿ.',
    publicNotice: 'ನಿಮ್ಮ ವರದಿ ಮತ್ತು ಫೋಟೋ ಸಾರ್ವಜನಿಕವಾಗಿ ಕಾಣಿಸುತ್ತವೆ.',
    submitBtn: 'ವರದಿ ಸಲ್ಲಿಸಿ',
    submittingBtn: 'ಸಲ್ಲಿಸಲಾಗುತ್ತಿದೆ...',
    submitSuccess: 'ವರದಿಯನ್ನು ಯಶಸ್ವಿಯಾಗಿ ಸಲ್ಲಿಸಲಾಗಿದೆ!',
    errSubmit: 'ವರದಿ ಸಲ್ಲಿಕೆ ವಿಫಲವಾಗಿದೆ.',
    errImageType: 'ಫೋಟೋ JPG, PNG ಅಥವಾ WebP ಮಾದರಿಯಲ್ಲಿರಬೇಕು.',
    errImageSize: 'ಫೋಟೋ 5 MB ಗಿಂತ ಚಿಕ್ಕದಾಗಿರಬೇಕು.',
    errImageProcess: 'ಈ ಫೋಟೋವನ್ನು ಸಂಸ್ಕರಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ಬೇರೆ ಫೋಟೋ ಆಯ್ಕೆಮಾಡಿ.',
    statTotalLabel: 'ಒಟ್ಟು ವರದಿಗಳು',
    statSubmittedLabel: 'ಸಲ್ಲಿಸಲಾಗಿದೆ',
    statProgressLabel: 'ಪ್ರಗತಿಯಲ್ಲಿದೆ',
    statResolvedLabel: 'ಪರಿಹರಿಸಲಾಗಿದೆ',
    feedTitle: 'ನೇರ ನೆರೆಹೊರೆಯ ಫೀಡ್',
    filterCategoryLabel: 'ವರ್ಗದ ಪ್ರಕಾರ ಫಿಲ್ಟರ್ ಮಾಡಿ',
    filterStatusLabel: 'ಸ್ಥಿತಿಯ ಪ್ರಕಾರ ಫಿಲ್ಟರ್ ಮಾಡಿ',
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
    errLoad: 'ವರದಿಗಳನ್ನು ಲೋಡ್ ಮಾಡುವಾಗ ದೋಷ ಉಂಟಾಗಿದೆ.',
    locationPrefix: 'ಸ್ಥಳ',
    photoAlt: 'ವರದಿಯ ಫೋಟೋ',
    openPhoto: 'ಪೂರ್ಣ ಫೋಟೋವನ್ನು ಹೊಸ ಟ್ಯಾಬ್‌ನಲ್ಲಿ ತೆರೆಯಿರಿ',
    updateStateLabel: 'ಸ್ಥಿತಿ ನವೀಕರಿಸಿ:',
    deleteBtn: 'ಅಳಿಸಿ',
    confirmDelete: 'ಈ ವರದಿಯನ್ನು ಶಾಶ್ವತವಾಗಿ ತೆಗೆದುಹಾಕಬೇಕೇ?',
    errUpdate: 'ಸ್ಥಿತಿ ನವೀಕರಣ ವಿಫಲವಾಗಿದೆ.',
    errDelete: 'ವರದಿಯನ್ನು ಅಳಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.',
    errNoChange: 'ಯಾವುದೇ ವರದಿ ಬದಲಾಗಿಲ್ಲ. ನಿಮ್ಮ ಅಡ್ಮಿನ್ ಅನುಮತಿಗಳನ್ನು ಪರಿಶೀಲಿಸಿ; ವರದಿಯನ್ನು ಈಗಾಗಲೇ ತೆಗೆದುಹಾಕಿರಲೂಬಹುದು.',
    warnPhotoKept: 'ವರದಿಯನ್ನು ಅಳಿಸಲಾಗಿದೆ, ಆದರೆ ಅದರ ಫೋಟೋ ಫೈಲ್ ಸಂಗ್ರಹಣೆಯಿಂದ ತೆಗೆದುಹಾಕಲ್ಪಟ್ಟಿಲ್ಲ.',
    modalTitle: 'ಪುರಸಭೆ ಅಡ್ಮಿನ್ ಲಾಗಿನ್',
    modalEmail: 'ಅಡ್ಮಿನ್ ಇಮೇಲ್',
    modalPassword: 'ಪಾಸ್‌ವರ್ಡ್',
    modalSignIn: 'ಅಡ್ಮಿನ್ ಆಗಿ ಸೈನ್ ಇನ್ ಮಾಡಿ',
    signingIn: 'ಸೈನ್ ಇನ್ ಆಗುತ್ತಿದೆ...',
    errLogin: 'ಸೈನ್ ಇನ್ ವಿಫಲವಾಗಿದೆ.',
    closeLabel: 'ಮುಚ್ಚಿ',
    footerNote: 'ವಿದ್ಯಾರ್ಥಿ ಅಥವಾ ಡೆಮೊ ಯೋಜನೆ. ಇದು ಅಧಿಕೃತ ಪುರಸಭೆ ಸೇವೆಯಲ್ಲ.',
    legalNav: 'ಕಾನೂನು ಮಾಹಿತಿ',
    privacyLink: 'ಗೌಪ್ಯತಾ ನೀತಿ',
    termsLink: 'ಬಳಕೆಯ ನಿಯಮಗಳು',
    ppAboutHead: 'ಈ ಯೋಜನೆಯ ಬಗ್ಗೆ',
    ppAbout: 'LocalLens ಒಂದು ವಿದ್ಯಾರ್ಥಿ ಅಥವಾ ಡೆಮೊ ಯೋಜನೆ. ಇದು ಯಾವುದೇ ನಗರ ಪಾಲಿಕೆ ಅಥವಾ ಸರ್ಕಾರಿ ಸಂಸ್ಥೆಯ ಅಧಿಕೃತ ಸೇವೆಯಲ್ಲ.',
    ppAccountsHead: 'ನಿವಾಸಿಗಳಿಗೆ ಖಾತೆ ಇಲ್ಲ',
    ppAccounts: 'ಸಮಸ್ಯೆಯನ್ನು ವರದಿ ಮಾಡಲು ಖಾತೆಯ ಅಗತ್ಯವಿಲ್ಲ. ವರದಿ ನಮೂನೆಯು ನಿಮ್ಮ ಹೆಸರು, ಇಮೇಲ್ ವಿಳಾಸ ಅಥವಾ ಫೋನ್ ಸಂಖ್ಯೆಯನ್ನು ಕೇಳುವುದಿಲ್ಲ.',
    ppDataHead: 'ವರದಿಯಲ್ಲಿ ಏನನ್ನು ಸಂಗ್ರಹಿಸಲಾಗುತ್ತದೆ',
    ppData: 'ವರದಿಯಲ್ಲಿ ಶೀರ್ಷಿಕೆ, ವರ್ಗ, ಸ್ಥಳ, ವಿವರಣೆ, ಐಚ್ಛಿಕ ಫೋಟೋ, ಸ್ಥಿತಿ ಮತ್ತು ಸಲ್ಲಿಸಿದ ಸಮಯವನ್ನು ಸಂಗ್ರಹಿಸಲಾಗುತ್ತದೆ. ವರದಿಗಳು ಮತ್ತು ಫೋಟೋಗಳು ಸಾರ್ವಜನಿಕವಾಗಿ ಕಾಣಿಸುತ್ತವೆ. ನಿಮ್ಮ ಅಥವಾ ಇತರರ ವೈಯಕ್ತಿಕ ಮಾಹಿತಿಯನ್ನು ಸೇರಿಸಬೇಡಿ.',
    ppPhotoHead: 'ಫೋಟೋ ಮಾರ್ಗಸೂಚಿಗಳು',
    ppPhoto: 'ಅಪ್‌ಲೋಡ್ ಮಾಡುವ ಮೊದಲು, GPS ಸ್ಥಳ ಮತ್ತು ಕ್ಯಾಮೆರಾ ವಿವರಗಳಂತಹ ಅಡಕವಾಗಿರುವ ಮಾಹಿತಿಯನ್ನು ತೆಗೆದುಹಾಕಲು ನಿಮ್ಮ ಬ್ರೌಸರ್ ಫೋಟೋವನ್ನು ಮರು-ಉಳಿಸುತ್ತದೆ. ದೊಡ್ಡ ಫೋಟೋಗಳ ಗಾತ್ರವನ್ನು ಕಡಿಮೆ ಮಾಡಬಹುದು. ಚಿತ್ರದಲ್ಲಿ ಕಾಣುವ ಯಾವುದನ್ನೂ ಮಸುಕುಗೊಳಿಸುವುದಿಲ್ಲ ಅಥವಾ ಮರೆಮಾಡುವುದಿಲ್ಲ. ಆದ್ದರಿಂದ ಮುಖಗಳು, ವಾಹನ ನಂಬರ್ ಪ್ಲೇಟ್‌ಗಳು, ದಾಖಲೆಗಳು ಮತ್ತು ಮನೆಗಳ ಒಳಭಾಗವನ್ನು ಸೇರಿಸಬೇಡಿ. ಈ ರಕ್ಷಣೆಯನ್ನು ಸೇರಿಸುವ ಮೊದಲು ಅಪ್‌ಲೋಡ್ ಮಾಡಿದ ಫೋಟೋಗಳಲ್ಲಿ ಅಡಕ ಮಾಹಿತಿ ಇನ್ನೂ ಇರಬಹುದು.',
    ppBrowserHead: 'ಅಡ್ಮಿನ್ ಸೈನ್ ಇನ್ ಮತ್ತು ಬ್ರೌಸರ್ ಸಂಗ್ರಹಣೆ',
    ppBrowser: 'ಅಡ್ಮಿನ್‌ಗಳು Supabase Auth ಮೂಲಕ ಇಮೇಲ್ ವಿಳಾಸ ಮತ್ತು ಪಾಸ್‌ವರ್ಡ್ ಬಳಸಿ ಸೈನ್ ಇನ್ ಮಾಡುತ್ತಾರೆ. ನಿಮ್ಮ ಭಾಷೆಯ ಆಯ್ಕೆಯನ್ನು ನಿಮ್ಮ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಉಳಿಸಲಾಗುತ್ತದೆ. ಅಡ್ಮಿನ್ ಸೈನ್ ಇನ್ ಸೆಷನ್ ಅನ್ನು ಸಹ ಸೈನ್ ಇನ್ ಮಾಡಲು ಬಳಸಿದ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಸಂಗ್ರಹಿಸಲಾಗುತ್ತದೆ.',
    ppProvidersHead: 'ಸೇವಾ ಪೂರೈಕೆದಾರರು',
    ppProviders: 'ವರದಿಗಳು, ಫೋಟೋಗಳು ಮತ್ತು ಅಡ್ಮಿನ್ ಸೈನ್ ಇನ್ ಅನ್ನು Supabase ನಿರ್ವಹಿಸುತ್ತದೆ. ಪುಟದ ಲೈಬ್ರರಿಗಳನ್ನು cdn.tailwindcss.com ಮತ್ತು cdn.jsdelivr.net ನಿಂದ ಲೋಡ್ ಮಾಡಲಾಗುತ್ತದೆ. ಈ ಪೂರೈಕೆದಾರರು ಮತ್ತು ವೆಬ್‌ಸೈಟ್ ಹೋಸ್ಟ್ ನಿಮ್ಮ IP ವಿಳಾಸದಂತಹ ತಾಂತ್ರಿಕ ಸಂಪರ್ಕ ಮಾಹಿತಿಯನ್ನು ಪಡೆಯುತ್ತಾರೆ ಮತ್ತು ತಮ್ಮ ನೀತಿಗಳ ಪ್ರಕಾರ ಅದನ್ನು ದಾಖಲಿಸಬಹುದು. LocalLens ಕೋಡ್ ಯಾವುದೇ ಜಾಹೀರಾತು ಅಥವಾ ವಿಶ್ಲೇಷಣಾ ಟ್ರ್ಯಾಕರ್‌ಗಳನ್ನು ಸೇರಿಸುವುದಿಲ್ಲ.',
    ppRemovalHead: 'ಉಳಿಸಿಕೊಳ್ಳುವಿಕೆ ಮತ್ತು ತೆಗೆದುಹಾಕುವಿಕೆ',
    ppRemoval: 'ವರದಿಗಳು ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಅಳಿಸಲ್ಪಡುವುದಿಲ್ಲ. ಅಡ್ಮಿನ್ ವರದಿಯನ್ನು ಅಳಿಸಿದಾಗ ವರದಿಯ ದಾಖಲೆ ತೆಗೆದುಹಾಕಲ್ಪಡುತ್ತದೆ ಮತ್ತು ಆ್ಯಪ್ ಅದರ ಅಪ್‌ಲೋಡ್ ಮಾಡಿದ ಫೋಟೋವನ್ನು ಸಹ ಅಳಿಸಲು ಪ್ರಯತ್ನಿಸುತ್ತದೆ. ಅದು ವಿಫಲವಾದರೆ, ಅಥವಾ ಫೋಟೋ ಅಪ್‌ಲೋಡ್ ಆದ ನಂತರ ವರದಿಯನ್ನು ಉಳಿಸಲಾಗದಿದ್ದರೆ, ಫೋಟೋ ಫೈಲ್ ನೇರ ಲಿಂಕ್ ಮೂಲಕ ಲಭ್ಯವಿರಬಹುದು. ತೆಗೆದುಹಾಕುವ ವಿನಂತಿಗಳಿಗೆ ಯಾವುದೇ ಸಂಪರ್ಕ ವಿಳಾಸವನ್ನು ನೀಡಲಾಗಿಲ್ಲ.',
    tosDemoHead: 'ಡೆಮೊ ಸ್ಥಿತಿ',
    tosDemo: 'ಇಲ್ಲಿ ವರದಿ ಸಲ್ಲಿಸುವುದರಿಂದ ಅಧಿಕೃತ ದೂರು ದಾಖಲಾಗುವುದಿಲ್ಲ. ವರದಿಯನ್ನು ಪರಿಶೀಲಿಸಲಾಗುತ್ತದೆ, ಅದರ ಮೇಲೆ ಕ್ರಮ ಕೈಗೊಳ್ಳಲಾಗುತ್ತದೆ ಅಥವಾ ಪರಿಹರಿಸಲಾಗುತ್ತದೆ ಎಂಬ ಯಾವುದೇ ಖಾತರಿ ಇಲ್ಲ. ಸ್ಥಿತಿಯನ್ನು ಈ ಯೋಜನೆಯ ಅಡ್ಮಿನ್‌ಗಳು ನಿಗದಿಪಡಿಸುತ್ತಾರೆ.',
    tosEmergencyHead: 'ತುರ್ತು ಪರಿಸ್ಥಿತಿಗಳಿಗೆ ಅಲ್ಲ',
    tosEmergency: 'ತುರ್ತು ಪರಿಸ್ಥಿತಿಗಳಿಗೆ LocalLens ಬಳಸಬೇಡಿ. ಜೀವ ಅಥವಾ ಸುರಕ್ಷತೆಗೆ ತಕ್ಷಣದ ಅಪಾಯವಿದ್ದರೆ 112 ಗೆ ಕರೆ ಮಾಡಿ.',
    tosRulesHead: 'ಸ್ವೀಕಾರಾರ್ಹ ವರದಿ',
    tosRules: 'ನೆರೆಹೊರೆಯ ಮೂಲಸೌಕರ್ಯದ ನೈಜ ಮತ್ತು ತುರ್ತು ಅಲ್ಲದ ಸಮಸ್ಯೆಗಳನ್ನು ಮಾತ್ರ ಸಾಧ್ಯವಾದಷ್ಟು ನಿಖರವಾಗಿ ವರದಿ ಮಾಡಿ. ಸುಳ್ಳು, ನಕಲು, ಸ್ಪ್ಯಾಮ್, ನಿಂದನೀಯ, ತಾರತಮ್ಯದ ಅಥವಾ ಕಾನೂನುಬಾಹಿರ ವಿಷಯ, ಗುರುತಿಸಬಹುದಾದ ವ್ಯಕ್ತಿಗಳ ಮೇಲಿನ ಆರೋಪಗಳು ಅಥವಾ ವೈಯಕ್ತಿಕ ಮಾಹಿತಿಯನ್ನು ಸಲ್ಲಿಸಬೇಡಿ. ನೀವೇ ತೆಗೆದ ಅಥವಾ ಹಂಚಿಕೊಳ್ಳಲು ಅನುಮತಿ ಇರುವ ಫೋಟೋಗಳನ್ನು ಮಾತ್ರ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ. ಸೇವೆಗೆ ಅಡ್ಡಿಪಡಿಸಲು ಅಥವಾ ಅನುಮತಿಯಿಲ್ಲದೆ ಪ್ರವೇಶಿಸಲು ಪ್ರಯತ್ನಿಸಬೇಡಿ.',
    tosModerationHead: 'ನಿರ್ವಹಣೆ',
    tosModeration: 'ಅಡ್ಮಿನ್‌ಗಳು ಯಾವುದೇ ವರದಿಯ ಸ್ಥಿತಿಯನ್ನು ಬದಲಾಯಿಸಬಹುದು ಅಥವಾ ಅದನ್ನು ಅಳಿಸಬಹುದು.',
    tosAvailabilityHead: 'ಲಭ್ಯತೆ',
    tosAvailability: 'ಸೇವೆಯನ್ನು ಇರುವ ಸ್ಥಿತಿಯಲ್ಲೇ ಒದಗಿಸಲಾಗುತ್ತದೆ. ಅದು ಯಾವಾಗ ಬೇಕಾದರೂ ಬದಲಾಗಬಹುದು, ಲಭ್ಯವಿಲ್ಲದಿರಬಹುದು ಅಥವಾ ಮಾಹಿತಿ ಕಳೆದುಹೋಗಬಹುದು. ಸಮಸ್ಯೆಯ ಏಕೈಕ ದಾಖಲೆಯಾಗಿ ಇದನ್ನು ಅವಲಂಬಿಸಬೇಡಿ.'
  }
};

function t(key) {
  return (translations[currentLang] && translations[currentLang][key]) || translations.en[key] || key;
}

// Inline SVG icons (static markup only)
function icon(paths, sizeClass = 'w-4 h-4') {
  return `<svg class="${sizeClass} shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${paths}</svg>`;
}

const ICON_PIN = '<path d="M12 21s7-6.2 7-11.5a7 7 0 0 0-14 0C5 14.8 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/>';
const ICON_TRASH = '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>';
const ICON_ALERT = '<circle cx="12" cy="12" r="9"/><path d="M12 7v6M12 17h.01"/>';

const STATUS_VIEW = {
  'Submitted': {
    badge: 'bg-slate-100 text-slate-800 border-slate-500',
    accent: 'border-l-slate-500',
    icon: '<circle cx="12" cy="12" r="9"/>'
  },
  'In Progress': {
    badge: 'bg-amber-100 text-amber-900 border-amber-600',
    accent: 'border-l-amber-500',
    icon: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'
  },
  'Resolved': {
    badge: 'bg-emerald-100 text-emerald-900 border-emerald-700',
    accent: 'border-l-emerald-700',
    icon: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>'
  }
};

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
const loginSubmitBtn = document.getElementById('loginSubmitBtn');
const logoutBtn = document.getElementById('logoutBtn');
const adminBadge = document.getElementById('adminBadge');
const loginError = document.getElementById('loginError');

// Legal Modal Elements
const privacyModal = document.getElementById('privacyModal');
const termsModal = document.getElementById('termsModal');

// Apply selected language across static and dynamic UI
function applyLanguage(lang) {
  currentLang = translations[lang] ? lang : 'en';
  localStorage.setItem('locallens_lang', currentLang);
  langSelect.value = currentLang;
  document.documentElement.lang = currentLang;
  document.title = t('pageTitle');

  document.querySelectorAll('[data-i18n]').forEach(el => {
    el.textContent = t(el.getAttribute('data-i18n'));
  });

  document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
    el.placeholder = t(el.getAttribute('data-i18n-placeholder'));
  });

  document.querySelectorAll('[data-i18n-aria]').forEach(el => {
    el.setAttribute('aria-label', t(el.getAttribute('data-i18n-aria')));
  });

  // Keep in-flight and message states in the selected language
  if (isSubmitting) submitBtn.textContent = t('submittingBtn');
  if (isSigningIn) loginSubmitBtn.textContent = t('signingIn');
  renderFormMessage();
  renderLoginMessage();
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

// Fetch all issues from Supabase, page by page, so the row cap does not truncate the feed
async function fetchIssues() {
  const rows = new Map();
  let offset = 0;

  while (true) {
    const { data, error, count } = await db
      .from('issues')
      .select('*', { count: 'exact' })
      .order('created_at', { ascending: false })
      .order('id', { ascending: false })
      .range(offset, offset + PAGE_SIZE - 1);

    if (error) {
      feedState = 'error';
      feedErrorDetail = error.message;
      break;
    }

    // Keyed by id: a report added mid-fetch can shift a row onto the next page
    data.forEach(row => rows.set(row.id, row));
    offset += data.length;

    if (data.length === 0 || offset >= count) {
      feedState = 'ready';
      allIssues = [...rows.values()];
      break;
    }
  }

  updateStats();
  renderIssues();
}

function updateStats() {
  const count = status => allIssues.filter(i => i.status === status).length;
  const ready = feedState === 'ready';
  document.getElementById('statTotal').textContent = ready ? allIssues.length : '-';
  document.getElementById('statSubmitted').textContent = ready ? count('Submitted') : '-';
  document.getElementById('statProgress').textContent = ready ? count('In Progress') : '-';
  document.getElementById('statResolved').textContent = ready ? count('Resolved') : '-';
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

function formatDate(value) {
  return new Date(value).toLocaleString(DATE_LOCALES[currentLang] || 'en-IN', {
    day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
  });
}

function adminControlsHTML(issue) {
  if (!isAdmin) return '';

  const base = 'text-sm font-semibold px-3 py-1.5 rounded border transition-colors disabled:opacity-60 disabled:cursor-wait';
  const statusButton = status => {
    const active = issue.status === status;
    const style = active
      ? 'bg-slate-900 text-white border-slate-900'
      : 'bg-white text-slate-900 border-slate-500 hover:bg-slate-200';
    return `<button type="button" onclick="updateStatus(${issue.id}, '${status}')" aria-pressed="${active}" class="${base} ${style}">${escapeHTML(translateStatus(status))}</button>`;
  };

  return `
    <div class="border-t border-slate-200 bg-slate-50 px-4 py-3 flex flex-wrap items-center gap-x-3 gap-y-2">
      <span class="text-sm font-semibold text-slate-700">${escapeHTML(t('updateStateLabel'))}</span>
      <div class="flex flex-wrap gap-2">
        ${statusButton('Submitted')}
        ${statusButton('In Progress')}
        ${statusButton('Resolved')}
      </div>
      <button type="button" onclick="deleteIssue(${issue.id})" class="${base} ml-auto inline-flex items-center gap-1.5 bg-white text-red-700 border-red-700 hover:bg-red-700 hover:text-white">
        ${icon(ICON_TRASH)}<span>${escapeHTML(t('deleteBtn'))}</span>
      </button>
    </div>
  `;
}

function photoHTML(issue) {
  // Only web URLs are rendered, so a crafted database value cannot become a script link
  if (!issue.image_url || !/^https?:\/\//i.test(issue.image_url)) return '';
  const url = escapeHTML(issue.image_url);
  return `
    <a href="${url}" target="_blank" rel="noopener noreferrer" title="${escapeHTML(t('openPhoto'))}" class="block shrink-0 self-start w-full sm:w-40 rounded border border-slate-300 overflow-hidden hover:border-slate-900">
      <img src="${url}" alt="${escapeHTML(`${t('photoAlt')}: ${issue.title}`)}" loading="lazy" class="w-full h-48 sm:h-28 object-cover bg-slate-100" />
    </a>
  `;
}

function noticeHTML(content, classes) {
  return `<div class="bg-white p-8 rounded-md border text-center text-sm ${classes}">${content}</div>`;
}

// Render filtered issue cards
function renderIssues() {
  issuesContainer.setAttribute('aria-busy', String(feedState === 'loading'));

  if (feedState === 'loading') {
    issuesContainer.innerHTML = `
      <div class="flex items-center justify-center gap-3 py-10 text-sm text-slate-600">
        <span class="spinner" aria-hidden="true"></span>
        <p>${escapeHTML(t('loadingText'))}</p>
      </div>`;
    return;
  }

  if (feedState === 'error') {
    issuesContainer.innerHTML = noticeHTML(
      `<p class="flex items-center justify-center gap-2 font-semibold">${icon(ICON_ALERT, 'w-5 h-5')}<span>${escapeHTML(t('errLoad'))}</span></p>
       <p class="mt-1 break-words">${escapeHTML(feedErrorDetail)}</p>`,
      'border-red-700 text-red-800'
    );
    return;
  }

  const catFilter = filterCategory.value;
  const statFilter = filterStatus.value;

  const filtered = allIssues.filter(item => {
    const matchCat = catFilter === 'All' || item.category === catFilter;
    const matchStat = statFilter === 'All' || item.status === statFilter;
    return matchCat && matchStat;
  });

  if (filtered.length === 0) {
    issuesContainer.innerHTML = noticeHTML(escapeHTML(t('emptyFeed')), 'border-slate-300 text-slate-600');
    return;
  }

  issuesContainer.innerHTML = filtered.map(issue => {
    const view = STATUS_VIEW[issue.status] || STATUS_VIEW['Submitted'];

    return `
      <article data-issue-id="${escapeHTML(issue.id)}" class="bg-white rounded-md border border-slate-300 border-l-4 ${view.accent} overflow-hidden">
        <div class="p-4 sm:p-5">
          <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div class="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span class="text-xs font-semibold text-blue-900 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded-sm">${escapeHTML(translateCategory(issue.category))}</span>
              <time datetime="${escapeHTML(issue.created_at)}" class="text-xs text-slate-600">${escapeHTML(formatDate(issue.created_at))}</time>
            </div>
            <span class="inline-flex items-center gap-1.5 text-xs font-bold px-2 py-1 rounded-sm border ${view.badge}">
              ${icon(view.icon, 'w-3.5 h-3.5')}<span>${escapeHTML(translateStatus(issue.status))}</span>
            </span>
          </div>

          <div class="flex flex-col sm:flex-row gap-4">
            <div class="flex-1 min-w-0 break-words">
              <h3 class="text-lg font-bold leading-snug">${escapeHTML(issue.title)}</h3>
              <p class="flex items-start gap-1.5 text-sm text-slate-600 mt-1 mb-2">
                <span class="mt-0.5">${icon(ICON_PIN)}</span>
                <span class="min-w-0"><span class="font-semibold">${escapeHTML(t('locationPrefix'))}:</span> ${escapeHTML(issue.location)}</span>
              </p>
              <p class="text-sm text-slate-800 leading-relaxed whitespace-pre-line">${escapeHTML(issue.description)}</p>
            </div>
            ${photoHTML(issue)}
          </div>
        </div>
        ${adminControlsHTML(issue)}
      </article>
    `;
  }).join('');
}

// Error carrying a translation key, for problems detected in the browser
class FormError extends Error {
  constructor(key) {
    super(key);
    this.i18nKey = key;
  }
}

// Re-save the photo through a canvas so embedded metadata (GPS, camera details) is not uploaded.
// The original file is never uploaded: if processing fails, the submission stops.
async function stripPhotoMetadata(file) {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = objectUrl;
    await img.decode().catch(() => { throw new FormError('errImageProcess'); });

    let scale = Math.min(1, MAX_PHOTO_SIDE / Math.max(img.naturalWidth, img.naturalHeight));

    // Re-encoding can enlarge a file, so shrink until it fits the 5 MB limit
    for (let attempt = 0; attempt < 5; attempt++) {
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
      const context = canvas.getContext('2d');
      if (!context) throw new FormError('errImageProcess');
      context.drawImage(img, 0, 0, canvas.width, canvas.height);

      const blob = await new Promise(resolve => canvas.toBlob(resolve, file.type, 0.9));
      if (!blob || !PHOTO_TYPES[blob.type]) throw new FormError('errImageProcess');
      if (blob.size <= MAX_PHOTO_BYTES) return blob;
      scale *= 0.75;
    }
    throw new FormError('errImageSize');
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

function setSubmitting(active) {
  isSubmitting = active;
  submitBtn.disabled = active;
  submitBtn.setAttribute('aria-busy', String(active));
  submitBtn.textContent = t(active ? 'submittingBtn' : 'submitBtn');
}

// Handle New Issue Submission
issueForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  setSubmitting(true);
  formMessage = null;
  renderFormMessage();

  const title = document.getElementById('title').value.trim();
  const category = document.getElementById('category').value;
  const location = document.getElementById('location').value.trim();
  const description = document.getElementById('description').value.trim();
  const photoFile = document.getElementById('photo').files[0];

  let imageUrl = null;

  try {
    if (photoFile) {
      if (!PHOTO_TYPES[photoFile.type]) throw new FormError('errImageType');
      if (photoFile.size > MAX_PHOTO_BYTES) throw new FormError('errImageSize');

      if (uploadedPhoto?.file !== photoFile) {
        const cleanPhoto = await stripPhotoMetadata(photoFile);
        const fileName = `${Date.now()}-${Math.random().toString(36).substring(2, 8)}.${PHOTO_TYPES[cleanPhoto.type]}`;

        const { error: uploadError } = await db.storage
          .from('issue-images')
          .upload(fileName, cleanPhoto, { contentType: cleanPhoto.type });

        if (uploadError) throw uploadError;

        const { data: urlData } = db.storage
          .from('issue-images')
          .getPublicUrl(fileName);

        uploadedPhoto = { file: photoFile, url: urlData.publicUrl };
      }

      imageUrl = uploadedPhoto.url;
    }

    const { error: insertError } = await db
      .from('issues')
      .insert([{ title, category, location, description, image_url: imageUrl, status: 'Submitted' }]);

    if (insertError) throw insertError;

    uploadedPhoto = null;
    issueForm.reset();
    showFeedback('submitSuccess', 'text-emerald-800');
    await fetchIssues();
  } catch (err) {
    if (err.i18nKey) {
      showFeedback(err.i18nKey, 'text-red-700');
    } else {
      showFeedback('errSubmit', 'text-red-700', err.message);
    }
  } finally {
    setSubmitting(false);
  }
});

// Disable one card's admin buttons while its request is running
function setCardBusy(id, busy) {
  issuesContainer.querySelectorAll(`[data-issue-id="${CSS.escape(String(id))}"] button`)
    .forEach(button => { button.disabled = busy; });
}

// Admin State Transition Function
window.updateStatus = async (id, newStatus) => {
  setCardBusy(id, true);
  const { data, error } = await db
    .from('issues')
    .update({ status: newStatus })
    .eq('id', id)
    .select('id');

  if (error) {
    setCardBusy(id, false);
    alert(`${t('errUpdate')} ${error.message}`);
    return;
  }
  // Row Level Security can block a change without returning an error
  if (!data.length) alert(t('errNoChange'));
  await fetchIssues();
};

// Remove a deleted report's photo. Returns false if the file is still in storage.
async function removePhoto(report) {
  const bucket = db.storage.from('issue-images');
  const prefix = bucket.getPublicUrl('').data.publicUrl;
  const url = report.image_url;
  if (!url || !url.startsWith(prefix)) return true; // no photo in this bucket

  // Never delete a file that another report still shows
  if (allIssues.some(i => i.id !== report.id && i.image_url === url)) return false;

  const fileName = url.slice(prefix.length);
  if (!/^\d+-[^/?#]+$/.test(fileName)) return false;

  try {
    const { data, error } = await bucket.remove([decodeURIComponent(fileName)]);
    return !error && data.length > 0;
  } catch {
    return false;
  }
}

// Admin Moderation Delete Function
window.deleteIssue = async (id) => {
  if (!confirm(t('confirmDelete'))) return;
  setCardBusy(id, true);
  const { data, error } = await db.from('issues').delete().eq('id', id).select('id, image_url');
  if (error) {
    setCardBusy(id, false);
    alert(`${t('errDelete')} ${error.message}`);
    return;
  }
  if (!data.length) {
    alert(t('errNoChange'));
  } else if (!(await removePhoto(data[0]))) {
    alert(t('warnPhotoKept'));
  }
  await fetchIssues();
};

// Filter Event Listeners
filterCategory.addEventListener('change', renderIssues);
filterStatus.addEventListener('change', renderIssues);

// Modal handling: background is made inert, Escape closes, focus returns to the opener
let activeModal = null;
let modalOpener = null;

function setBackgroundInert(inert) {
  document.querySelectorAll('[data-page-region]').forEach(el => { el.inert = inert; });
  document.body.classList.toggle('overflow-hidden', inert);
}

function openModal(modal, focusTarget) {
  modalOpener = document.activeElement;
  activeModal = modal;
  modal.classList.remove('hidden');
  setBackgroundInert(true);
  focusTarget.focus();
}

function closeModal(modal) {
  modal.classList.add('hidden');
  setBackgroundInert(false);
  activeModal = null;
  if (modalOpener) modalOpener.focus();
}

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && activeModal) closeModal(activeModal);
});

[['openPrivacyBtn', privacyModal], ['openTermsBtn', termsModal]].forEach(([buttonId, modal]) => {
  const closeButton = modal.querySelector('[data-close-modal]');
  document.getElementById(buttonId).addEventListener('click', () => openModal(modal, closeButton));
  closeButton.addEventListener('click', () => closeModal(modal));
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal(modal);
  });
});

// Admin Login & Logout Handlers
toggleAdminModalBtn.addEventListener('click', () => openModal(adminModal, document.getElementById('adminEmail')));
closeAdminModalBtn.addEventListener('click', () => closeModal(adminModal));

function setSigningIn(active) {
  isSigningIn = active;
  loginSubmitBtn.disabled = active;
  loginSubmitBtn.setAttribute('aria-busy', String(active));
  loginSubmitBtn.textContent = t(active ? 'signingIn' : 'modalSignIn');
}

adminLoginForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  loginMessage = null;
  renderLoginMessage();
  setSigningIn(true);

  const email = document.getElementById('adminEmail').value.trim();
  const password = document.getElementById('adminPassword').value;

  const { error } = await db.auth.signInWithPassword({ email, password });
  setSigningIn(false);

  if (error) {
    loginMessage = { key: 'errLogin', detail: error.message };
    renderLoginMessage();
    return;
  }

  closeModal(adminModal);
  adminLoginForm.reset();
  await checkAdminSession();
  logoutBtn.focus();
});

logoutBtn.addEventListener('click', async () => {
  logoutBtn.disabled = true;
  await db.auth.signOut();
  logoutBtn.disabled = false;
  await checkAdminSession();
});

function withDetail(key, detail) {
  return detail ? `${t(key)} ${detail}` : t(key);
}

function renderFormMessage() {
  if (!formMessage) {
    formFeedback.classList.add('hidden');
    formFeedback.textContent = '';
    return;
  }
  formFeedback.textContent = withDetail(formMessage.key, formMessage.detail);
  formFeedback.className = `text-sm font-medium border-l-4 border-current pl-3 py-1 break-words ${formMessage.colorClass}`;
}

function renderLoginMessage() {
  loginError.classList.toggle('hidden', !loginMessage);
  loginError.textContent = loginMessage ? withDetail(loginMessage.key, loginMessage.detail) : '';
}

function showFeedback(key, colorClass, detail) {
  formMessage = { key, colorClass, detail };
  renderFormMessage();
}

function escapeHTML(str) {
  return String(str).replace(/[&<>"']/g, m => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[m]));
}