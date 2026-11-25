export const CONTACT = 'support@beforth.in';
export const UPDATED = '25 November 2026';

// Keep this in step with the privacy screen inside the app.
export const POLICY = [
  {
    title: '',
    items: [
      'CardSnap scans business cards and keeps them in a contact book on your phone. This page says what the app handles.',
    ],
  },
  {
    title: 'What stays on your phone',
    items: [
      'Card photos. Photos of cards are stored only on your device. They are never uploaded.',
      'Text recognition. Reading a card happens on the phone, using Google ML Kit.',
    ],
    list: true,
  },
  {
    title: 'What we store on our server',
    items: [
      'Your account: your name, email address and a hashed password (or your Google or Apple account id if you sign in that way), and the times you signed in.',
      'Codes: we email you a 6-digit code to confirm your email or reset your password. Codes are not stored; they expire in minutes.',
    ],
    list: true,
  },
  {
    title: 'Optional cloud backup',
    lead: 'Cloud backup is off until you turn it on in the app, and you are asked to agree first.',
    items: [
      'What is uploaded: the text details of each card you have saved: name, company, job title, phone numbers, email addresses, website, address, notes, LinkedIn and Twitter details, tags, favourite mark and exhibition name. Photos are never uploaded.',
      'Why: so you can restore your cards on a new phone.',
      'Who can see it: only you, and the few people who run the service. Every time backed-up cards are opened, it is recorded in an access log.',
      'Withdraw consent: turn backup off in the app at any time. To erase what was uploaded, choose Delete cloud data. Your cards disappear from view at once and are permanently erased within 30 days.',
      'Single cards: deleting one card in the app removes its backup straight away.',
    ],
    list: true,
  },
  {
    title: 'Improving scanning',
    lead: 'To make card scanning more accurate, after you save a card the app sends us a small note about which fields you had to fix.',
    items: [
      'What is sent: for each field (name, company, job title, phones, emails, website, address) only whether it was correct, edited, added, removed or reformatted, how sure the scanner was, the app version, and whether one or both sides were scanned.',
      'What is never sent: the text on the card, names, numbers, email addresses or photos.',
      'Why: so we can see which parts of scanning are weakest and improve them for everyone.',
      'Your choice: turn it off any time in Settings under Help improve scanning.',
    ],
    list: true,
  },
  {
    title: 'Optional AI parsing',
    items: [
      "If you turn on AI parsing and enter your own API key, the text read from a card is sent from your phone straight to the AI provider you chose (for example Groq or OpenAI) to be sorted into fields. The key stays on your phone in secure storage. We never see the key or that text. The provider's own privacy policy applies to it.",
    ],
  },
  {
    title: 'Permissions',
    items: [
      'Camera to photograph cards.',
      "Contacts only if you choose to save a card to your phone's address book.",
      'Notifications to remind you to follow up.',
    ],
    list: true,
  },
  {
    title: 'What we do not do',
    items: ['No ads, no tracking, no selling or sharing of your data.'],
  },
  {
    title: 'Delete your data',
    items: [
      'You can delete your account inside the app (Settings, then Delete account). Deleting removes your account at once, hides any backed-up cards at once and erases them for good within 30 days. The app also erases everything it kept on your phone.',
      `What we keep after you delete your account: so we can count sign-ups and deletions, we keep your name, email address, sign-in method, sign-up date, last sign-in date and number of sign-ins. Nothing else. To have that erased too, email ${CONTACT} from the address on the account.`,
    ],
  },
  { title: 'Contact', items: [`Questions: ${CONTACT}`] },
];

export const FEATURES = [
  ['Scan in seconds', 'Point the camera at a card. CardSnap outlines it, cuts it out and reads the name, company, phone, email and website. Scan the back too, or skip it.'],
  ['Check, then save', 'You see the scanned photos and the details side by side, fix anything, and save. Possible duplicates are caught before they pile up.'],
  ['Private by design', 'Photos and your contact book stay on your phone. Optional backup uploads card text only, never photos.'],
  ['Follow up', 'Add notes, favourites and reminders, search your cards, and export to vCard or CSV.'],
];
