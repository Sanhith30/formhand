// Shared by the popup and the options page.
// Everything is stored in chrome.storage.local: it stays on this computer.
const KEY = 'profile_v1';
const UKEY = 'unmatched_v1';
const SKEY = 'settings_v1';

const mk = (label, aliases = [], value = '', extra = {}) => ({
  id: crypto.randomUUID(),
  label,          // the name of the answer, also used for matching
  value,          // what gets typed into the form
  aliases,        // other ways forms word the same question
  alts: [],       // other values to try on choice questions, e.g. "CSE"
  sensitive: false,
  ...extra
});

function starterProfile() {
  return [
    // --- basics ---
    mk('Full name', ['name', 'candidate name', 'applicant name', 'student name', 'participant name', 'name of the candidate', 'name of the student']),
    mk('First name', ['first name', 'given name']),
    mk('Last name', ['last name', 'surname', 'family name']),
    mk('Email', ['email', 'email id', 'email address', 'e-mail', 'e-mail id', 'mail id', 'gmail']),
    mk('Phone', ['phone number', 'mobile number', 'mobile no', 'contact number', 'contact no', 'phone', 'mobile', 'phone no']),
    mk('WhatsApp number', ['whatsapp number', 'whatsapp no', 'whatsapp']),
    mk('Date of birth', ['date of birth', 'dob', 'birth date', 'birthday']),
    mk('Gender', ['gender', 'sex'], '', { alts: ['M', 'Man'] }),
    mk('Nationality', ['nationality']),
    mk('Blood group', ['blood group', 'blood type']),
    mk('Mother tongue', ['mother tongue', 'native language']),
    mk('Category', ['caste category', 'reservation category', 'social category', 'community', 'caste'], '', { sensitive: true }),
    // --- college ---
    mk('College', ['college name', 'college', 'institution', 'institute name', 'university', 'university name', 'name of the institution', 'name of the college']),
    mk('Degree', ['degree', 'qualification', 'course', 'highest qualification'], '', { alts: ['Bachelor of Technology'] }),
    mk('Branch', ['branch', 'department', 'specialization', 'stream', 'major'], '', { alts: ['CSE', 'CS'] }),
    mk('Year of graduation', ['year of graduation', 'graduation year', 'passing year', 'year of passing', 'passout year', 'batch']),
    mk('Current year of study', ['year of study', 'current year of study'], '', { alts: ['IV', 'Final year', '4'] }),
    mk('Current semester', ['semester', 'current semester', 'sem', 'current sem']),
    mk('CGPA', ['cgpa', 'gpa', 'current cgpa', 'cgpa percentage']),
    mk('Active backlogs', ['backlogs', 'active backlogs', 'current backlogs', 'number of backlogs', 'no of backlogs', 'standing arrears', 'arrears', 'any backlogs', 'any active backlogs', 'do you have any backlogs'], '', { alts: ['No', 'None', 'Nil'] }),
    mk('Gap in education', ['gap in education', 'education gap', 'any gap in education', 'do you have any education gap', 'year gap']),
    mk('Roll number', ['roll number', 'roll no', 'register number', 'registration number', 'reg no', 'enrollment number', 'student id']),
    mk('College email', ['college email', 'college email id', 'institutional email', 'university email', 'college mail id']),
    // --- 10th ---
    mk('10th school name', ['10th school name', '10th class school name', '10th school', '10th class school', 'ssc school name']),
    mk('10th percentage', ['10th percentage', '10th class percentage', '10th marks percentage', '10th percentage cgpa', '10th aggregate', '10th marks', 'ssc percentage']),
    mk('10th year of passing', ['10th year of passing', '10th passing year', '10th pass out year', 'ssc year of passing', '10th year']),
    mk('10th board', ['10th board', '10th board name', '10th class board', 'ssc board']),
    // --- 12th ---
    mk('12th school/college name', ['12th college name', '12th school name', '12th school college name', '12th class college name', '12th class school name', 'intermediate college name', 'junior college name', '12th institution name']),
    mk('12th percentage', ['12th percentage', '12th class percentage', '12th marks percentage', '12th percentage cgpa', '12th aggregate', '12th marks', 'intermediate percentage', 'hsc percentage']),
    mk('12th year of passing', ['12th year of passing', '12th passing year', '12th pass out year', 'intermediate year of passing', '12th year']),
    mk('12th board', ['12th board', '12th board name', '12th class board', 'intermediate board']),
    mk('12th stream', ['12th stream', '12th group', '12th class stream', 'intermediate group', 'intermediate stream']),
    // --- location ---
    mk('City', ['city', 'current city', 'city of residence', 'town']),
    mk('District', ['district', 'district name']),
    mk('State', ['state', 'state of residence']),
    mk('Country', ['country', 'country of residence']),
    mk('Pincode', ['pincode', 'pin code', 'postal code', 'zip code', 'zip']),
    mk('Address', ['address', 'current address', 'residential address', 'full address', 'communication address']),
    // --- online profiles ---
    mk('LinkedIn', ['linkedin', 'linkedin url', 'linkedin profile', 'linkedin profile link']),
    mk('GitHub', ['github', 'github url', 'github profile', 'github profile link']),
    mk('LeetCode profile', ['leetcode', 'lead code', 'leetcode profile', 'leetcode url', 'leetcode link', 'leetcode profile link']),
    mk('LeetCode username', ['leetcode username', 'leetcode id', 'leetcode user id', 'lead code username']),
    mk('Codeforces', ['codeforces', 'codeforces profile', 'codeforces handle', 'codeforces username', 'codeforces link']),
    mk('CodeChef', ['codechef', 'codechef profile', 'codechef handle', 'codechef username', 'codechef link']),
    mk('HackerRank', ['hackerrank', 'hackerrank profile', 'hackerrank username', 'hackerrank link']),
    mk('Portfolio', ['portfolio', 'portfolio link', 'portfolio url', 'portfolio website', 'personal website']),
    mk('Resume link', ['resume link', 'resume url', 'cv link', 'resume drive link', 'link to resume']),
    // --- placements / internships ---
    mk('Skills', ['skills', 'technical skills', 'key skills']),
    mk('Languages known', ['languages known', 'languages', 'languages you know', 'known languages']),
    mk('Certifications', ['certifications', 'certification', 'certificates', 'relevant certifications', 'courses and certifications']),
    mk('Projects', ['projects', 'project details', 'your projects', 'key projects', 'academic projects']),
    mk('Achievements', ['achievements', 'hackathons', 'awards and achievements', 'achievements and awards', 'accomplishments']),
    mk('Self-introduction', ['self introduction', 'introduce yourself', 'tell us about yourself', 'about yourself', 'about me', 'brief introduction', 'short bio']),
    mk('Willing to relocate', ['willing to relocate', 'ready to relocate', 'open to relocation', 'relocation']),
    mk('Preferred location', ['preferred location', 'preferred work location', 'location preference', 'preferred city', 'job location preference']),
    mk('Joining availability', ['availability', 'when can you join', 'joining date', 'date of joining', 'available from', 'earliest start date']),
    // --- family / contact ---
    mk('Alternate email', ['alternate email', 'alternate email id', 'alternative email', 'alternative email id', 'secondary email', 'secondary email id']),
    mk('Father’s name', ['father name', 'name of the father', 'father full name']),
    mk('Mother’s name', ['mother name', 'name of the mother', 'mother full name']),
    mk('Parent contact', ['parent contact', 'parent contact number', 'parent phone number', 'parent mobile number', 'guardian contact number', 'guardian phone number', 'guardian mobile number', 'father phone number', 'father mobile number', 'father contact number', 'mother phone number', 'mother mobile number', 'mother contact number'])
  ];
}

// First run gives a blank starter list. Your own answers are imported from the options page
// (Import), from a file kept OUTSIDE this folder, so personal data never ships with the extension.
async function getProfile() {
  const r = await chrome.storage.local.get(KEY);
  if (Array.isArray(r[KEY])) return r[KEY];
  const p = starterProfile();
  await chrome.storage.local.set({ [KEY]: p });
  return p;
}

// ID/bank-looking answers count as sensitive even if you forget to tick the box:
// they are only filled when you tick "Include sensitive answers".
const SENSITIVE = /aadhaar|aadhar|\bpan\b|passport|\bbank\b|ifsc|account number|\bupi\b|\bssn\b|driving licen[cs]e|voter id|credit card|debit card|\bcard\b|\bcvv\b/i;
const isSens = e => !!e.sensitive || SENSITIVE.test([e.label, ...(e.aliases || [])].join(' | '));

const saveProfile = p => chrome.storage.local.set({ [KEY]: p });
const wipeProfile = () => chrome.storage.local.remove(KEY);

// Settings. logUnmatched: 'google' (default) | 'all' | 'off'
async function getSettings() {
  const r = await chrome.storage.local.get(SKEY);
  return { logUnmatched: 'google', ...(r[SKEY] || {}) };
}
const saveSettings = s => chrome.storage.local.set({ [SKEY]: s });

// Questions the extension could not match. Only the question text is kept, never your answers.
async function getUnmatched() {
  const r = await chrome.storage.local.get(UKEY);
  return Array.isArray(r[UKEY]) ? r[UKEY] : [];
}
const saveUnmatched = l => chrome.storage.local.set({ [UKEY]: l });

async function logUnmatched(questions) {
  const list = await getUnmatched();
  for (const q of questions) {
    const text = String(q).trim();
    if (!text || text.length > 200) continue;
    const hit = list.find(x => x.q.toLowerCase() === text.toLowerCase());
    if (hit) hit.n++; else list.push({ q: text, n: 1 });
  }
  await saveUnmatched(list.slice(-200));
}
