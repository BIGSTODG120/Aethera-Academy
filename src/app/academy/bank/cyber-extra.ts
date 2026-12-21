// Extra cyber-safety content for the cells that open thin: 3-5, 6-8 and 9-12.
//
// The original cyber set was banded by quartile, which split ~195 questions
// four ways and left 48 in the top band. These sets say their band outright so
// a grade-4 reader never meets a breach-response question.

import { draft as baseDraft, type Draft } from './core'

// Scenarios need an explicit task. Risk-identification cards and action cards
// ask different questions; neither should show only a fragment or statement.
function draft(...args: Parameters<typeof baseDraft>): Draft {
  const [key, prompt] = args
  if (!prompt.includes('?')) {
    const task = key.startsWith('social:') ? 'Which social-engineering tactic is illustrated?'
      : key.startsWith('supply:') ? 'Which supplier-related risk should be reviewed?'
      : 'What is the safest next step?'
    args[1] = `${prompt} ${task}`
  }
  return baseDraft(...args)
}

type Row = [prompt: string, answer: string]

type Band = '3-5' | '6-8' | '9-12'

function table(key: string, band: Band, rows: Row[], pool: string[], why: (answer: string) => string): Draft[] {
  const directions: Record<string, string> = {
    habit3: 'Which habit is safer?',
    pii3: 'Is this private information or a general preference that does not identify you?',
    flag3: 'Which warning sign does this message show?',
    safe3: 'What is the safest response?',
  }
  return rows.map(([prompt, answer], index) => ({
    ...draft(`${key}:${index}`, `${prompt} ${directions[key] ?? 'What is the best response?'}`, answer, pool, why(answer)),
    band,
  }))
}

// -------------------------------------------------------------------- 3-5

const STRONG = [
  'BlueRiver42!',
  'Maple$Otter7',
  'Rocket_Tiger29',
  'Canyon#Pixel5',
  'Falcon+Comet18',
  'Willow!Stone44',
  'Harbor*Cloud3',
  'Copper@Moon91',
  'Garden%Brave6',
  'Silver&Falcon2',
  'Jungle^River77',
  'Marble!Tiger31',
  'Pebble*Sunset8',
  'Velvet#Harbor5',
  'Orchid$Canyon9',
  'Thunder!Maple4',
  'Saffron&Orchid6',
  'Cedar+Comet3',
  'Lantern*Pebble2',
  'Biscuit#Willow8',
]

const WEAK = ['fox2012', '123456', 'password', 'Maple2024', 'qwerty', 'blue', 'football', 'abc123', 'iloveyou', '111111']

const ACCOUNTS = [
  'school portal',
  'email',
  'game account',
  'bank app',
  'video channel',
  'library account',
  'coding club',
  'photo backup',
  'tablet',
  'watch',
  'bike app',
  'music app',
  'chat app',
  'homework site',
  'chess club',
  'robot club',
  'art app',
  'calendar',
  'map app',
  'notes app',
]

const HABITS: Row[] = [
  ['Use the same password everywhere', 'Give every account its own password'],
  ['Write the password on the monitor', 'Keep passwords in a password manager'],
  ['Use your birthday as a password', 'Use a long random passphrase'],
  ['Share your password with a friend', 'Keep your password private'],
  ['Use 123456 for a game', 'Use a long random password'],
  ['Turn off security alerts', 'Read security alerts and act on them'],
  ['Click login links in emails', 'Open the app and log in there'],
  ['Accept every app permission', 'Allow only the permissions an app needs'],
  ['Use the same password for years', 'Change a password after a breach'],
  ['Save passwords in a public note', 'Use a locked password manager'],
  ['Stay signed in on a public computer', 'Sign out when you finish'],
  ['Ignore software updates for months', 'Install updates when they arrive'],
  ['Post your password hint publicly', 'Keep password hints private'],
  ['Use your pet’s name as a password', 'Use a random mix of words and symbols'],
  ['Give your password to a help-desk caller', 'Hang up and call the company yourself'],
  ['Use one short word for every account', 'Use four unrelated words plus a symbol'],
  ['Turn off two-factor because it is slow', 'Keep two-factor on for important accounts'],
  ['Email a password to yourself at work', 'Store it in the account’s password manager'],
]

const PII: Row[] = [
  ['Your home address', 'Personal information'],
  ['Your favorite color', 'Safe to share'],
  ['Your school name', 'Personal information'],
  ['Your full name and birthday', 'Personal information'],
  ['Your pet’s name used as an account recovery answer', 'Personal information'],
  ['A photo of your house', 'Personal information'],
  ['Your phone number', 'Personal information'],
  ['Your favorite book', 'Safe to share'],
  ['Your parents’ card number', 'Personal information'],
  ['Your city', 'Personal information'],
  ['Your favorite animal', 'Safe to share'],
  ['Your password', 'Personal information'],
  ['Your email address', 'Personal information'],
  ['Your class schedule', 'Personal information'],
  ['Your favorite sport', 'Safe to share'],
  ['The bus route you take', 'Personal information'],
  ['Your age', 'Personal information'],
  ['Your favorite food', 'Safe to share'],
]

const FLAGS: Row[] = [
  ['“Urgent! Act in 5 minutes or lose access!”', 'Extreme urgency'],
  ['“You have won a prize you never entered.”', 'An unverified prize claim'],
  ['“Reply with your password to confirm.”', 'A request for a password'],
  ['“Keep this secret from your parents.”', 'A request for secrecy'],
  ['“Pay a small fee to release your package.”', 'A payment demand'],
  ['“Click this link to verify your account.”', 'A login link in a message'],
  ['“This is the police, send gift cards.”', 'A false authority'],
  ['“Your account will be deleted today.”', 'A threat with a deadline'],
  ['The sender address is service@paypa1-help.top', 'A lookalike sender address'],
  ['The message says “Dear customer” with no name', 'A generic greeting'],
  ['The brand name is spelled “Amazoon”', 'A misspelled brand name'],
  ['An attachment arrives that you did not ask for', 'An unexpected attachment'],
  ['“We will pay you $500 to pass on a parcel.”', 'An offer that hides a crime'],
  ['“Your parcel is held; confirm your card details.”', 'A request for card details'],
  ['“Only one hour left to claim your refund.”', 'A countdown to force a choice'],
  ['A bank texts from an ordinary mobile number', 'A bank using a mobile number'],
]

const SITUATIONS: Row[] = [
  ['A stranger asks for your home address in a game chat.', 'Do not share it and tell a trusted adult'],
  ['A pop-up says you won a phone and must pay shipping.', 'Close the page and tell an adult'],
  ['A message says your account is locked and links to a login page.', 'Open the app yourself instead of using the link'],
  ['A website offers a free game download from an unknown site.', 'Skip it; unknown downloads can carry malware'],
  ['Someone online asks for a photo of your school.', 'Refuse and report the message'],
  ['You find a USB drive in the parking lot.', 'Give it to an adult; never plug it in'],
  ['A friend asks to borrow your password “just once.”', 'Say no and help them make their own account'],
  ['A calculator app asks for camera access.', 'Deny the permission'],
  ['A “teacher” emails asking you to confirm your password by reply.', 'Report it; staff never ask for passwords'],
  ['You see a mean post about a classmate.', 'Report it and support the classmate'],
  ['A shopping site has no lock icon and asks for a card.', 'Leave the site'],
  ['A stranger offers in-game currency for your login.', 'Refuse; it is a scam'],
  ['A friend posts a photo with your house number visible.', 'Ask them to take it down'],
  ['A free public Wi-Fi has no password.', 'Avoid signing in to accounts on it'],
  ['A text says a package needs a small fee.', 'Check the carrier’s official app instead'],
  ['A quiz asks for your mother’s maiden name.', 'Skip it; it is a security question'],
  ['You notice a login alert you do not recognize.', 'Change the password and tell an adult'],
  ['A download says “disable your antivirus to install.”', 'Do not install it'],
  ['Someone threatens to share a photo unless you pay.', 'Tell a trusted adult and report it immediately'],
  ['A site asks for your birthday to enter a free prize.', 'Close it; that is personal data'],
]

const DOMAINS: [string, string, string][] = [
  ['PayPal', 'paypa1.com', 'paypal.com'],
  ['Amazon', 'amaz0n.com', 'amazon.com'],
  ['Apple', 'apple-support.net', 'apple.com'],
  ['Google', 'g00gle.com', 'google.com'],
  ['Microsoft', 'micros0ft.com', 'microsoft.com'],
  ['Netflix', 'netflix-billing.com', 'netflix.com'],
  ['FedEx', 'fedex-delivery.net', 'fedex.com'],
  ['Walmart', 'walmart-login.example', 'walmart.com'],
  ['Instagram', 'instagram-login.net', 'instagram.com'],
  ['Chase Bank', 'chase-secure.net', 'chase.com'],
]

export function earlyCyberExtra(): Draft[] {
  const out: Draft[] = []

  out.push(
    ...ACCOUNTS.map((account, index) => ({
      ...draft(
        `pw3:${account}`,
        `Which sample has the most characters for this practice ${account}? Do not use a classroom example as a real password.`,
        STRONG[index],
        WEAK,
        `“${STRONG[index]}” has the most characters among these examples. A predictable sample is still not a good real password. Use a long, unique secret for each account and ask a trusted adult about a password manager.`,
      ),
      band: '3-5' as const,
    })),
  )

  out.push(...table('habit3', '3-5', HABITS, HABITS.map((row) => row[1]), (answer) => `${answer} is the safer habit.`))
  out.push(
    ...table(
      'pii3',
      '3-5',
      PII,
      ['Personal information', 'Safe to share', 'Both', 'Neither'],
      (answer) => `That is ${answer.toLowerCase()}.`,
    ),
  )
  out.push(...table('flag3', '3-5', FLAGS, FLAGS.map((row) => row[1]), (answer) => `That line is a classic sign: ${answer.toLowerCase()}.`))
  out.push(...table('safe3', '3-5', SITUATIONS, SITUATIONS.map((row) => row[1]), (answer) => `The safest choice: ${answer}.`))

  for (const [brand, fake, real] of DOMAINS) {
    out.push({
      ...draft(
        `domain3:${brand}`,
        `Your trusted reference lists ${real} for ${brand}. A message links to “${fake}”. Which address matches your reference?`,
        real,
        [fake, `www.${fake}`, `${fake}.example`],
        `The reference address is ${real}. Open that address independently rather than trusting a link in a message.`,
      ),
      band: '3-5',
    })
  }

  return out
}

// -------------------------------------------------------------------- 6-8

const MID_MAIL: Row[] = [
  ['A delivery email says you owe a fee and links to a card form.', 'It asks for card details by link'],
  ['A mail says your mailbox is full and links to a login page.', 'It asks you to log in from a link'],
  ['Your bank’s known domain is bank.example. An email claiming to be that bank comes from unrelated.top.', 'The address does not match the known bank domain'],
  ['An email offers a refund for a purchase you never made.', 'It invents a purchase to start a conversation'],
  ['A scam message falsely claims your password expires today to rush you.', 'It uses a false deadline'],
  ['The greeting reads “Dear valued client” with no name.', 'The greeting is generic'],
  ['A message asks you to open an invoice you did not request.', 'The attachment is unexpected'],
  ['The reply-to address differs from the sender.', 'Replies would go somewhere else'],
  ['A mail says “do not tell your teacher about this offer.”', 'It asks for secrecy'],
  ['A job offer asks for your bank details before an interview.', 'It asks for money details too early'],
  ['An attacker uses your address as the displayed From address in a scam email.', 'The sender is spoofed'],
  ['A message says “forward this to ten friends to win.”', 'It uses a chain-letter promise'],
  ['A charity mail pressures you to give within the hour.', 'It uses urgency to stop you checking'],
  ['A mail includes a link whose text and target differ.', 'The link text hides the real address'],
  ['A message says your device is infected and offers a download.', 'It offers a file that could be malware'],
  ['A supplier mail changes bank details without warning.', 'It quietly changes payment details'],
  ['A “principal” mail asks staff to buy gift cards.', 'It asks for gift cards'],
  ['An unsolicited email asks you to send your account password by reply.', 'It asks you to expose a secret credential'],
  ['A scam email invents a foreign-login alert and pressures you to use its link.', 'It uses fear to push an unverified login link'],
  ['A message offers a free grant and asks for a processing fee.', 'It asks you to pay to receive money'],
  ['The message has no signature or contact details.', 'It supplies no identifying contact details'],
  ['A mail says the link is “safe to click, we promise.”', 'It offers reassurance instead of evidence of identity'],
  ['An email copies a real newsletter layout exactly.', 'A copied layout proves nothing'],
  ['A message says “reply STOP to cancel” and asks for your number.', 'It collects a phone number'],
  ['An unexpected email offers a “security update” in an attachment from an unverified sender.', 'An unexpected attachment could contain malware'],
  ['A message warns that your account closes unless you call a number.', 'It pushes you to a phone number you cannot verify'],
  ['A mail says the sender is traveling and needs a favor.', 'It uses a familiar story to lower your guard'],
  ['A message says “this offer is only for people who act now.”', 'It rushes the decision'],
  ['An unverified email asks you to scan a QR code to “restore access.”', 'It asks you to follow an unverified QR link'],
  ['A scam email adds “Re:” to pretend it continues a conversation that did not happen.', 'It fakes an existing conversation'],
]

const MID_2FA: Row[] = [
  ['You sign in to your school account on a new laptop.', 'Approve the login only if you started it'],
  ['A code arrives that you did not request.', 'Do not share it; check your account through the official app'],
  ['An unsolicited caller asks for your account’s six-digit sign-in code.', 'Do not read your sign-in code to the caller'],
  ['You lose your authenticator phone but have securely stored recovery codes.', 'Use recovery codes through the official recovery process'],
  ['A site offers SMS codes or an authenticator app.', 'Choose the authenticator app'],
  ['You get five approval prompts in a row.', 'Deny them and change your password'],
  ['A friend asks to borrow your phone to “check a code.”', 'Say no and keep the screen private'],
  ['Your email offers “remember this device” on a shared computer.', 'Do not remember the device'],
  ['An unsolicited caller claiming to be support asks you to turn off two-factor sign-in.', 'Keep it on; contact official support independently'],
  ['You change your password after a breach.', 'Keep two-factor on and re-check your sessions'],
  ['A code is sent to an old phone number.', 'Update the number before you need it'],
  ['You started signing in through the official app, and it asks for the code it just sent you.', 'Enter the code only in that official app'],
  ['You use the same code for two different sites.', 'Each site needs its own code'],
  ['A backup code list is saved in your downloads folder.', 'Store backup codes somewhere private'],
  ['A message says your code was “reused” and asks for a new one.', 'Do not reply; that is a phishing script'],
  ['You are asked to approve a login from a country you are not in.', 'Deny it and report the attempt'],
  ['Your authenticator app is on the same phone as your email.', 'Add a second device or backup codes'],
  ['A login page asks for your password and your code together in one message.', 'Type each step only on the real site'],
  ['Your account shows a device you do not own.', 'Remove it and change the password'],
  ['A site sends codes by email only.', 'Prefer a code app where the site allows it'],
  ['A coworker asks you to approve their login remotely.', 'They should sign in themselves'],
  ['You are locked out after too many code attempts.', 'Wait and use the official recovery route'],
  ['A stranger offers to “fix” your two-factor for a fee.', 'Refuse; that is a scam'],
  ['Your code expires while you type it.', 'Request a fresh code on the site itself'],
  ['A caller asks for a recovery code that does not expire until used.', 'Keep recovery codes private; do not read it to the caller'],
]

const MID_PRIVACY: Row[] = [
  ['A new game app wants your contacts.', 'Deny the permission'],
  ['A photo app wants access to every photo.', 'Limit it to selected photos'],
  ['A social app asks to post publicly by default.', 'Set new posts to friends only'],
  ['A quiz asks for your school and birthday.', 'Skip the quiz'],
  ['A shopping app wants your location at all times.', 'Allow location only while using it'],
  ['A site asks to send notifications you did not request.', 'Block the notifications'],
  ['A browser offers to save your card for every site.', 'Decline and enter it when needed'],
  ['An app wants to read your text messages.', 'Deny the permission'],
  ['A profile asks for your full birth date.', 'Share only what the site needs'],
  ['A photo shows a street sign and your front door.', 'Do not post it publicly'],
  ['A site asks for your contacts to “find friends.”', 'Decline and search manually'],
  ['A form asks for your phone number for a newsletter.', 'Leave it blank if it is optional'],
  ['A game asks for your real name in a public chat.', 'Use a display name instead'],
  ['An app wants access to your microphone in the background.', 'Deny it'],
  ['A browser extension asks to read all sites you visit.', 'Do not install it'],
  ['A site asks you to allow camera access before you can read an article.', 'Leave the site'],
  ['A school project site asks for your home address.', 'Ask your teacher what is really needed'],
  ['A social post tags your home town and school.', 'Remove the location tag'],
  ['A free tool asks for your email to download.', 'Use a separate address or skip it'],
  ['An app wants to track you across other apps.', 'Turn tracking off'],
  ['A form asks for your parents’ income.', 'Do not fill it in'],
  ['A profile asks for a photo of your ID.', 'Refuse and ask why it is needed'],
  ['A site asks for your birthday to prove you are old enough.', 'Enter only the minimum required'],
  ['A chat app wants access to your files.', 'Deny unless you are sending one'],
  ['A store asks for your email at checkout.', 'Skip it if the purchase does not need it'],
]

const MID_WIFI: Row[] = [
  ['You join a café Wi-Fi named “Free_WiFi_Fast.”', 'Treat it as untrusted; avoid logins'],
  ['Two networks share almost the same name.', 'Ask staff for the real network name'],
  ['You need to check your bank balance on public Wi-Fi.', 'Use mobile data instead'],
  ['A public network asks you to install a “certificate.”', 'Leave and do not install it'],
  ['You are on hotel Wi-Fi and a login page asks for your card.', 'Do not enter card details'],
  ['A captive portal asks for your email password.', 'Disconnect; never give it your email password'],
  ['Your laptop auto-joins any open network.', 'Turn off auto-join'],
  ['You finish working on a shared computer.', 'Sign out of every account'],
  ['A public network blocks secure sites only.', 'Do not continue on that network'],
  ['You send a file over café Wi-Fi.', 'Use a secure site and check the address'],
  ['A pop-up says the Wi-Fi needs a “security update.”', 'Close it; networks do not update that way'],
  ['You notice the network name changed since yesterday.', 'Reconnect only after asking staff'],
  ['A stranger offers a hotspot to “help you connect.”', 'Decline and use your own connection'],
  ['Your phone shares its hotspot with no password.', 'Set a strong hotspot password'],
  ['You must print a document at a shop.', 'Log in on the shop device only if you can sign out'],
  ['The Wi-Fi asks for your student number to connect.', 'Ask the venue why it needs that'],
  ['You see “Airport_Free” and “Airport Free” listed.', 'Confirm the official name with staff'],
  ['A public network shows no lock icon on the login page.', 'Do not enter a password'],
  ['You finish a video call on public Wi-Fi.', 'Check that no account stayed signed in'],
  ['A network asks you to disable your firewall.', 'Refuse and disconnect'],
  ['You need to update your password on the road.', 'Wait for a trusted connection'],
  ['A hotel site asks for your room number and password.', 'Call the front desk instead'],
  ['A public network sends you to an unfamiliar download page.', 'Close the browser tab'],
  ['You are unsure whether a hotspot is real.', 'Use mobile data'],
  ['A café network asks for your social media login.', 'Do not sign in with social accounts'],
]

const MID_MALWARE: Row[] = [
  ['Your browser opens ads on pages you did not click.', 'Run a scan and remove unknown extensions'],
  ['Your files are renamed with strange endings.', 'Disconnect and tell an adult; that is ransomware'],
  ['A program asks for money to unlock your photos.', 'Do not pay; report it and restore a backup'],
  ['Your computer slows down after a free download.', 'Uninstall the download and scan'],
  ['A toolbar appears that you never installed.', 'Remove it from browser settings'],
  ['A friend receives messages from your account.', 'Change your password and sign out other devices'],
  ['A pop-up says your antivirus has expired.', 'Open your antivirus yourself to check'],
  ['An app keeps opening windows by itself.', 'Uninstall it'],
  ['Your phone battery drains fast after a new app.', 'Remove the app and check permissions'],
  ['A file asks you to “enable macros” to view it.', 'Do not enable them'],
  ['A download page has three different “download” buttons.', 'Close the page'],
  ['Your search engine changed without you choosing it.', 'Reset the browser settings'],
  ['A USB drive shows a folder that will not open.', 'Do not force it; scan the drive'],
  ['A game mod asks you to disable your antivirus.', 'Do not install it'],
  ['A message says your device is infected and offers a number to call.', 'Ignore the number; it is a scam'],
  ['Your screen fills with warnings that will not close.', 'Restart and scan the device'],
  ['A program installs other programs without asking.', 'Uninstall it and check what came with it'],
  ['A file you expected arrives as an .exe instead of a document.', 'Do not open it; ask the sender'],
  ['An extension asks to read and change all your data.', 'Remove the extension'],
  ['Your antivirus finds a threat but you did not scan.', 'Let it finish and follow its guidance'],
  ['A site offers a “cleaner” that requires admin access.', 'Do not install it'],
  ['Your device shows a login screen you did not set.', 'Tell an adult and use a backup'],
  ['A pop-up claims “your Flash is out of date.”', 'Close it; that is a fake update'],
  ['A friend sends a link with no message.', 'Ask them what it is before clicking'],
]

const MID_BACKUP: Row[] = [
  ['Your laptop is stolen before a deadline.', 'Restore from your latest backup'],
  ['You delete a folder by mistake.', 'Restore the folder from a backup copy'],
  ['A backup lives on the same laptop it protects.', 'Keep a second copy somewhere else'],
  ['You back up once a year.', 'Back up on a regular schedule'],
  ['A backup has never been tested.', 'Restore one file to check it works'],
  ['Your phone is lost with all your photos.', 'Restore photos from cloud or a computer'],
  ['You keep only the newest backup.', 'Keep more than one version'],
  ['A backup drive stays plugged in all the time.', 'Unplug it after each backup'],
  ['You need the file you saved over yesterday.', 'Use a versioned backup'],
  ['Your cloud account password is the only protection.', 'Turn on two-factor for the cloud account'],
  ['A backup is stored in a public folder.', 'Move it to a private location'],
  ['Your backup takes so long you skip it.', 'Back up only the important folders'],
  ['You share one backup with the whole family.', 'Give each person their own copy'],
  ['You are setting up an encrypted backup. How should you protect its recovery key?', 'Store the recovery key safely'],
  ['You back up your documents but not your photos.', 'Include photos and school work'],
  ['A ransomware message appears on your screen.', 'Disconnect and restore from an offline backup'],
  ['You change phones and lose your notes.', 'Restore from the account backup'],
  ['You are asked to pay for “premium backup” by a pop-up.', 'Use the backup tool you already trust'],
  ['You copy files to a drive you found.', 'Do not use an unknown drive'],
  ['A backup finishes but shows an error at the end.', 'Re-run it and check the log'],
  ['You keep a backup in an email draft.', 'Use a proper backup tool'],
  ['Your school account stores your work.', 'Download a copy you control'],
  ['You need to restore on a new device.', 'Sign in and restore from your backup service'],
]

const MID_ACCOUNT: Row[] = [
  ['You cannot remember which email you used for an account.', 'Check your password manager for the saved entry'],
  ['You must set a security-question answer for an account.', 'Use a random answer saved in your password manager'],
  ['You must choose a recovery email.', 'Use an address you still control'],
  ['A recovery text goes to a number you changed.', 'Update the number before you need it'],
  ['A site offers to remember your password on a library computer.', 'Decline the offer'],
  ['You are signed in on a friend’s phone.', 'Sign out and clear the saved login'],
  ['A login page asks for your old password to set a new one.', 'Use the site’s official reset page'],
  ['You receive a reset link you did not request.', 'Ignore it and check your account'],
  ['Your password manager is locked and you need a code.', 'Use your saved recovery kit'],
  ['A browser offers to save your card for a site.', 'Decline and enter it when needed'],
  ['A site lets you sign in with a social account.', 'Check what data the site will receive'],
  ['You are asked to create a username.', 'Avoid your full name and birthday'],
  ['A site asks for your phone number to sign in.', 'Ask whether another option exists'],
  ['You have three old accounts you no longer use.', 'Close them and delete the data'],
  ['A shared family account has one password.', 'Give each person their own login'],
  ['A site shows your password strength as “weak”.', 'Choose a longer passphrase'],
  ['You need to sign in on a public computer.', 'Use a private window and sign out'],
  ['A login fails three times.', 'Reset the password instead of guessing'],
  ['A site asks you to confirm your password by email.', 'Do not send it; use the site itself'],
  ['You are offered “remember me for 30 days” on a shared device.', 'Leave it unchecked'],
  ['An old password appears in a breach alert.', 'Change it wherever you reused it'],
  ['A site asks for a second email “for backup”.', 'Use an address you can still open'],
  ['You cannot tell whether a login page is real.', 'Type the address yourself'],
  ['A password manager suggests a long random password.', 'Accept the suggestion'],
  ['You need to share a streaming login with family.', 'Use the service’s family profiles'],
  ['A site asks you to pick a PIN for quick sign-in.', 'Choose a PIN that is not your birthday'],
  ['A login page explicitly warns its connection is unencrypted and asks for a password.', 'Leave the page'],
  ['A site’s reset form asks for your mother’s maiden name.', 'Use a random answer stored in your manager'],
  ['You are signed out of every device after a password change.', 'Sign in again only on devices you trust'],
  ['A friend sends you their password to “hold”.', 'Tell them to change it'],
  ['A site asks for your school email to verify a game account.', 'Use a separate address for games'],
  ['A login page opens in a pop-up from another site.', 'Close it and go to the site directly'],
  ['You need to check whether an account is really yours.', 'Look at the account settings page'],
  ['A site asks to link your contacts when you sign up.', 'Skip the contact linking'],
  ['A password is saved in a shared browser profile.', 'Use a separate profile or manager'],
  ['A site asks you to confirm a login from a new device.', 'Approve it only if you are signing in'],
  ['An account shows a recovery phone you do not recognize.', 'Remove it and change the password'],
  ['A site requires a password change every month.', 'Use a long passphrase you can remember'],
  ['You want to stop using a service.', 'Delete the account, not just the app'],
  ['A login link expires before you click it.', 'Request a new link from the site'],
  ['You are asked to type your password twice.', 'Check both fields before you submit'],
  ['A site asks for a “hint” for your password.', 'Skip the hint'],
  ['A login page misspells the brand name.', 'Close it and check the address'],
  ['You need a password you can type on a TV remote.', 'Use a long unique passphrase'],
  ['A site sends a login code by email.', 'Use it once and delete the message'],
  ['An account asks for your birth date to reset a password.', 'Enter only what is required'],
  ['A browser warns that a password was found in a breach.', 'Change it now'],
  ['You cannot find the reset email.', 'Check the spam folder and the address'],
]

export function middleCyberExtra(): Draft[] {
  const out: Draft[] = []
  const mail = MID_MAIL.map((row) => row[1])
  const twofa = MID_2FA.map((row) => row[1])
  const privacy = MID_PRIVACY.map((row) => row[1])
  const wifi = MID_WIFI.map((row) => row[1])
  const malware = MID_MALWARE.map((row) => row[1])
  const backup = MID_BACKUP.map((row) => row[1])
  const account = MID_ACCOUNT.map((row) => row[1])
  const riskGroups = [/attachment|file.*malware|download/i, /urgenc|rush|deadline|fear/i, /password|credential|log in|login/i,
    /pay|money|card|fee|refund|bank details/i, /sender|address|identity|spoof|layout|greeting|contact/i, /link|QR/i]
  const distinctRiskChoices = (answer: string) => mail.filter((option) => option === answer || !riskGroups.some((group) => group.test(answer) && group.test(option)))

  MID_MAIL.forEach(([prompt, answer], index) =>
    out.push({ ...draft(`mail:${index}`, `${prompt} What is the warning sign?`, answer, distinctRiskChoices(answer), `The feature to check: ${answer.toLowerCase()}. A warning sign calls for independent verification; it is not proof by itself.`), band: '6-8' }),
  )
  MID_2FA.forEach(([prompt, answer], index) =>
    out.push({ ...draft(`twofa:${index}`, prompt, answer, twofa, `The safe choice: ${answer.toLowerCase()}.`), band: '6-8' }),
  )
  MID_PRIVACY.forEach(([prompt, answer], index) =>
    out.push({ ...draft(`priv:${index}`, prompt, answer, privacy, `The safer setting: ${answer.toLowerCase()}.`), band: '6-8' }),
  )
  MID_WIFI.forEach(([prompt, answer], index) =>
    out.push({ ...draft(`wifi:${index}`, prompt, answer, wifi, `The safe choice: ${answer.toLowerCase()}.`), band: '6-8' }),
  )
  MID_MALWARE.forEach(([prompt, answer], index) =>
    out.push({ ...draft(`mal:${index}`, prompt, answer, malware, `The right step: ${answer.toLowerCase()}.`), band: '6-8' }),
  )
  MID_BACKUP.forEach(([prompt, answer], index) =>
    out.push({ ...draft(`bak:${index}`, prompt, answer, backup, `The right step: ${answer.toLowerCase()}.`), band: '6-8' }),
  )
  MID_ACCOUNT.forEach(([prompt, answer], index) =>
    out.push({ ...draft(`acct:${index}`, prompt, answer, account, `The safe choice: ${answer.toLowerCase()}.`), band: '6-8' }),
  )

  return out
}

// ------------------------------------------------------------------- 9-12

const HI_THREAT: Row[] = [
  ['A public figure posts a photo with a visible street sign.', 'Location disclosure'],
  ['A company’s staff page lists every email format.', 'Targeted phishing'],
  ['A small firm keeps one admin account for all staff.', 'Shared privileged access'],
  ['A team shares passwords in a group chat.', 'Credential exposure'],
  ['An app collects contacts without a clear reason.', 'Over-collection of personal data'],
  ['A website accepts uploads and serves them from the same domain.', 'Stored content attacks'],
  ['A vendor sends invoices as editable documents.', 'Invoice tampering'],
  ['A login page allows unlimited attempts.', 'Password guessing'],
  ['A service resets passwords by asking for a birth date.', 'Weak account recovery'],
  ['A company reuses the same API key in every environment.', 'Key leakage across environments'],
  ['A device ships with a default admin password.', 'Default credentials'],
  ['A team tests new features directly in production.', 'Unreviewed changes in production'],
  ['A supplier has access to systems it no longer needs.', 'Stale third-party access'],
  ['A site stores card numbers it never needs again.', 'Unnecessary data retention'],
  ['A staff member installs browser extensions freely.', 'Untrusted software in the browser'],
  ['A company announces a breach before patching the gap.', 'Disclosure without remediation'],
  ['A remote worker uses the same laptop for games and work.', 'Mixed personal and work use'],
  ['A cloud bucket is set to public “for a quick test.”', 'Exposed storage'],
  ['A mobile app keeps session tokens for a year.', 'Long-lived sessions'],
  ['A site lets anyone query whether an email is registered.', 'Account enumeration'],
  ['A team skips logging for a new service.', 'No audit trail'],
  ['A backup key is stored beside the backup drive.', 'Single point of compromise'],
  ['A chat bot accepts instructions from any participant.', 'Unverified instruction source'],
  ['A company uses one password for the Wi-Fi and the admin panel.', 'Credential reuse across trust levels'],
  ['A warehouse scanner runs an unsupported operating system.', 'Unpatched legacy device'],
  ['A site lets staff export all customer data with one click.', 'Bulk data export risk'],
]

const HI_CRYPTO: Row[] = [
  ['You need to prove a message came from you.', 'Sign it with your private key'],
  ['A website shows a padlock but the address is misspelled.', 'The padlock only proves a connection, not identity'],
  ['Two people need a shared secret over an open network.', 'Use a key exchange over the encrypted channel'],
  ['You must store passwords for a login system.', 'Store slow hashes, never the passwords'],
  ['A file must stay private in cloud storage.', 'Encrypt it before upload'],
  ['You need to check a file was not altered.', 'Compare its hash with a trusted copy'],
  ['A colleague sends an encrypted file and the key by email.', 'Send the key by a different channel'],
  ['A certificate has expired.', 'Renew it before users see warnings'],
  ['You want to confirm a public key belongs to a person.', 'Check it against a trusted source'],
  ['A service offers “military-grade encryption” with no detail.', 'Ask which algorithm and key length'],
  ['You are setting up a new drive. How can you protect its stored data from the start?', 'Encrypt the whole drive from the start'],
  ['A message arrives with a valid signature but from a stranger.', 'A signature proves origin, not honesty'],
  ['A team stores secrets in the source code.', 'Move them to a secret manager'],
  ['You need a password for a service account.', 'Generate a long random secret'],
  ['A hash is described as “encryption.”', 'Hashing is one-way; it is not encryption'],
  ['You must share a file with a group for one day.', 'Use an expiring link'],
  ['A site asks you to disable HTTPS warnings.', 'Do not continue past the warning'],
  ['You rotate an encryption key.', 'Re-encrypt data that still uses the old key'],
  ['A backup is encrypted but the key is in the same folder.', 'Store the key separately'],
  ['You need to verify a download’s integrity.', 'Check the published checksum'],
  ['A VPN claims to make you anonymous.', 'It does not guarantee anonymity; accounts and sites can still identify you'],
  ['A colleague asks for your private key to “test something.”', 'Never share a private key'],
  ['You send a one-time code by SMS.', 'Prefer an app-based code where possible'],
  ['A password is “encrypted” in a database column.', 'Use a salted hash instead'],
  ['You need to protect data at rest on a laptop.', 'Turn on full-disk encryption'],
]

const HI_ACCESS: Row[] = [
  ['A new intern needs to publish one report.', 'Grant access to that report only'],
  ['A contractor finishes a project.', 'Remove access the same day'],
  ['A developer needs production logs for an hour.', 'Grant temporary read-only access'],
  ['A manager asks for admin rights “just in case.”', 'Ask what task requires them'],
  ['A team shares one login for a tool.', 'Create named accounts per person'],
  ['An employee changes roles.', 'Review and reset their permissions'],
  ['A service needs to read one bucket.', 'Scope the key to that bucket'],
  ['A staff member leaves the company.', 'Disable the account before they go'],
  ['A build system needs to deploy.', 'Give it deploy rights only'],
  ['A vendor asks for a permanent VPN account.', 'Use time-limited access'],
  ['An analyst needs customer data for a study.', 'Provide aggregated, de-identified data'],
  ['A tester needs to mimic an admin.', 'Use a test environment'],
  ['A team wants everyone to be an owner of the repository.', 'Keep owners to a small group'],
  ['A support agent needs to see a customer’s account.', 'Use a logged, approved support tool'],
  ['A new hire needs email on day one.', 'Provision only the starting set of tools'],
  ['A user asks for access to a folder “like a colleague has.”', 'Check the actual need, not the comparison'],
  ['A server needs a database password.', 'Use a managed identity or scoped secret'],
  ['A shared drive holds payroll files.', 'Restrict it to payroll staff'],
  ['A team lead approves their own access request.', 'Require a second approver'],
  ['A temporary worker needs a laptop.', 'Use a managed device with a standard image'],
  ['An app asks for full drive access to save a file.', 'Use the file picker instead'],
  ['A departing employee keeps a company phone.', 'Wipe company data remotely'],
  ['A project needs a shared mailbox.', 'Give delegated access, not the password'],
  ['A guest needs the office Wi-Fi.', 'Use the guest network'],
  ['An auditor needs read access for a week.', 'Set an expiry date'],
  ['A staff member installs a tool without telling IT.', 'Require approval for new tools'],
]

const HI_BREACH: Row[] = [
  ['You suspect an account is compromised.', 'Reset the password and revoke sessions'],
  ['A laptop with customer data is missing.', 'Report it and start the incident log'],
  ['You find malware on a workstation.', 'Isolate the device from the network'],
  ['A colleague clicked a phishing link.', 'Reset credentials and check for new rules'],
  ['A database shows unexpected admin accounts.', 'Disable them and preserve the logs'],
  ['A backup was deleted before an attack.', 'Restore from an offline copy'],
  ['A breach affects customers in one region.', 'Notify according to the legal deadline'],
  ['You are unsure how far an attacker reached.', 'Scope the incident before you rebuild'],
  ['A vendor reports a breach in their system.', 'Check which of your data they held'],
  ['A public statement is drafted before facts are known.', 'Wait for verified facts'],
  ['Staff are still using the compromised password.', 'Force a reset for every affected account'],
  ['An attacker asks for payment.', 'Do not negotiate alone; involve the right team'],
  ['You find a new firewall rule you did not add.', 'Remove it and find who added it'],
  ['Logs are overwritten after seven days.', 'Extend retention before an incident'],
  ['A breach is contained but the cause is unknown.', 'Find the entry point before closing'],
  ['A customer reports a suspicious email from you.', 'Warn other customers and check your mail rules'],
  ['A device is rebuilt but the same malware returns.', 'Find the persistence mechanism'],
  ['A password manager shows a login from a new country.', 'Revoke the session and rotate the master password'],
  ['A staff member posts about the incident online.', 'Keep the response to the official channel'],
  ['An incident affects a service you depend on.', 'Activate your continuity plan'],
  ['You need to tell users what to do next.', 'Give clear steps and one place to check'],
  ['A forensic copy is needed.', 'Image the drive before changing it'],
  ['A breach notice would alarm users unnecessarily.', 'Report only what is verified and relevant'],
  ['An attacker used a valid account.', 'Treat the account as compromised, not the person'],
  ['You restore service before closing the gap.', 'Patch first, then restore'],
  ['A regulator asks for the incident timeline.', 'Use the incident log, not memory'],
]

const HI_SOCIAL: Row[] = [
  ['A caller says they are from IT and need your password.', 'Pretexting'],
  ['An email copies a manager’s writing style exactly.', 'Impersonation'],
  ['A stranger offers a gift card to “speed up” a delivery.', 'Incentive pressure'],
  ['A message says everyone else already approved it.', 'Social proof pressure'],
  ['A caller keeps you on the line so you cannot check.', 'Urgency and isolation'],
  ['An unverified visitor slips through a secure door directly behind a staff member.', 'Tailgating'],
  ['A message asks for a small favor before a big request.', 'Foot-in-the-door'],
  ['A caller claims authority and threatens a fine.', 'Authority and fear'],
  ['A message flatters you before asking for access.', 'Flattery'],
  ['A link asks you to “confirm” details you already gave.', 'Fake confirmation'],
  ['An offer seems too good and expires today.', 'Scarcity'],
  ['A caller knows your manager’s name from LinkedIn.', 'Public-information grooming'],
  ['A message says “I am in a meeting, just send the file.”', 'Bypassing normal process'],
  ['A stranger asks to borrow your access badge.', 'Badge sharing'],
  ['A message asks you to move the conversation to a private chat.', 'Channel switching'],
  ['A caller reads your email address back to prove identity.', 'Information you already know'],
  ['A message says the request is confidential from your team.', 'Secrecy request'],
  ['A person claims to be a new employee who needs access.', 'False new-starter story'],
  ['A message asks you to sign in to “fix” a shared document.', 'Credential harvesting'],
  ['A caller asks you to read back a code for verification.', 'Code interception'],
  ['A message includes a screenshot of a real internal page.', 'Borrowed credibility'],
  ['A person asks for a tiny exception to policy.', 'Policy erosion'],
  ['A message says “reply before 5 or the deal is lost.”', 'Deadline pressure'],
  ['A caller says your account is fine but offers a “security check.”', 'Unsolicited verification'],
  ['A message comes from a colleague’s real address but reads oddly.', 'Compromised account'],
]

const HI_SUPPLY: Row[] = [
  ['A package update arrives with no changelog.', 'Unreviewed dependency change'],
  ['A small library is maintained by one unknown author.', 'Maintainer risk'],
  ['A build pulls a dependency from a random mirror.', 'Untrusted download source'],
  ['A supplier asks for a personal email for invoices.', 'Off-channel billing'],
  ['A vendor’s software needs full admin rights.', 'Excessive vendor privilege'],
  ['A contractor submits code nobody reviews.', 'Missing code review'],
  ['A tool phones home with usage data nobody approved.', 'Unexpected telemetry'],
  ['A hardware device has no supported update path.', 'Unpatched lifecycle'],
  ['A partner shares a spreadsheet with macros.', 'Macro-enabled documents'],
  ['A service account for a supplier never expires.', 'Permanent third-party credential'],
  ['A dependency was renamed slightly since last release.', 'Typosquatting'],
  ['A vendor goes out of business without notice.', 'Continuity risk'],
  ['A supplier’s staff share one login for your portal.', 'Shared vendor credentials'],
  ['An update is signed with an unknown key.', 'Unverified release signature'],
  ['A contractor keeps a copy of the database at home.', 'Data outside your control'],
  ['A plugin asks for more permissions than it uses.', 'Over-permissioned add-on'],
  ['A firm buys software from a reseller with no support terms.', 'No support path'],
  ['A supplier links to a download page with an expired certificate.', 'Weak transport security'],
  ['A vendor’s subprocessor is in another country.', 'Unknown data location'],
  ['A component’s license changes unexpectedly.', 'License risk'],
  ['A partner wants to connect directly to your database.', 'Direct network access'],
  ['A tool’s default configuration is open.', 'Insecure defaults'],
  ['A supplier asks staff to install a remote-support tool permanently.', 'Persistent remote access'],
  ['A hardware batch arrives without serial checks.', 'Counterfeit hardware'],
  ['A vendor’s status page is the only outage notice.', 'Single notification channel'],
  ['A vendor updates a dependency without pinning the version.', 'Unpinned dependency versions'],
  ['A partner’s API key is committed to a public repository.', 'Credential exposure in public code'],
]

export function advancedCyberExtra(): Draft[] {
  const out: Draft[] = []
  const threat = HI_THREAT.map((row) => row[1])
  const crypto = HI_CRYPTO.map((row) => row[1])
  const access = HI_ACCESS.map((row) => row[1])
  const breach = HI_BREACH.map((row) => row[1])
  const social = HI_SOCIAL.map((row) => row[1])
  const supply = HI_SUPPLY.map((row) => row[1])

  HI_THREAT.forEach(([prompt, answer], index) =>
    out.push({ ...draft(`threat:${index}`, `${prompt} Which risk is this?`, answer, threat, `The risk is ${answer.toLowerCase()}.`), band: '9-12' }),
  )
  HI_CRYPTO.forEach(([prompt, answer], index) =>
    out.push({ ...draft(`crypto:${index}`, prompt, answer, crypto, `The right call: ${answer.toLowerCase()}.`), band: '9-12' }),
  )
  HI_ACCESS.forEach(([prompt, answer], index) =>
    out.push({ ...draft(`access:${index}`, prompt, answer, access, `Least privilege says: ${answer.toLowerCase()}.`), band: '9-12' }),
  )
  HI_BREACH.forEach(([prompt, answer], index) =>
    out.push({ ...draft(`breach:${index}`, prompt, answer, breach, `The next step: ${answer.toLowerCase()}.`), band: '9-12' }),
  )
  HI_SOCIAL.forEach(([prompt, answer], index) =>
    out.push({ ...draft(`social:${index}`, prompt, answer, social, `That tactic is ${answer.toLowerCase()}.`), band: '9-12' }),
  )
  HI_SUPPLY.forEach(([prompt, answer], index) =>
    out.push({ ...draft(`supply:${index}`, prompt, answer, supply, `The supply-chain risk: ${answer.toLowerCase()}.`), band: '9-12' }),
  )

  return out
}
