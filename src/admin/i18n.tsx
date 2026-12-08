import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import '@fontsource-variable/noto-sans-sinhala'
import { money } from '../lib/format'

/**
 * Admin panel translations (English / Sinhala).
 * Use the English text as the key: t('Save changes'). Anything missing falls back to English.
 * Placeholders like {n} are filled from the second argument: t('{n} artworks', { n: 5 }).
 */
export type Lang = 'en' | 'si'

const SI: Record<string, string> = {
  // ---------- Navigation & shell ----------
  Dashboard: 'පාලක පුවරුව',
  Artworks: 'කලාකෘති',
  Collections: 'එකතු',
  'Sizes & Prices': 'ප්‍රමාණ සහ මිල',
  'Orders & Enquiries': 'ඇණවුම් සහ විමසීම්',
  Settings: 'සැකසුම්',
  Visitors: 'නරඹන්නන්',
  'Admin panel': 'පරිපාලක පැනලය',

  // ---------- Visitors ----------
  'How many people visit the website, what they look at and where they come from.': 'වෙබ් අඩවියට පැමිණෙන පිරිස, ඔවුන් බලන දේ සහ ඔවුන් පැමිණෙන ස්ථාන.',
  'Live now': 'දැන් සජීවීව',
  'person on the website right now': 'දැන් වෙබ් අඩවියේ සිටින අය',
  'people on the website right now': 'දැන් වෙබ් අඩවියේ සිටින අය',
  'Could not refresh. Retrying…': 'යාවත්කාලීන කළ නොහැකි විය. නැවත උත්සාහ කරමින්…',
  'Updates every 15 seconds.': 'තත්පර 15කට වරක් යාවත්කාලීන වේ.',
  'Visitors today': 'අද නරඹන්නන්',
  'Page views today': 'අද පිටු නැරඹුම්',
  'Visitors, last 7 days': 'පසුගිය දින 7 නරඹන්නන්',
  'Visitors, last 30 days': 'පසුගිය දින 30 නරඹන්නන්',
  'Visitors, last 90 days': 'පසුගිය දින 90 නරඹන්නන්',
  '{n} page views': 'පිටු නැරඹුම් {n}',
  'Visitors per day': 'දිනකට නරඹන්නන්',
  'Time range': 'කාල පරාසය',
  '{n} days': 'දින {n}',
  visitors: 'නරඹන්නන්',
  'page views': 'පිටු නැරඹුම්',
  'Page views': 'පිටු නැරඹුම්',
  Date: 'දිනය',
  'Most viewed pages': 'වැඩියෙන්ම බැලූ පිටු',
  'Where visitors come from': 'නරඹන්නන් පැමිණෙන ස්ථාන',
  'Direct (typed, saved or shared links)': 'සෘජු (ටයිප් කළ, සුරැකි හෝ බෙදාගත් සබැඳි)',
  Countries: 'රටවල්',
  Devices: 'උපාංග',
  Tablet: 'ටැබ්ලට්',
  Computer: 'පරිගණකය',
  Unknown: 'නොදනී',
  'No visits yet.': 'තවම පැමිණීම් නැත.',
  Home: 'මුල් පිටුව',
  Gallery: 'ගැලරිය',
  About: 'අප ගැන',
  Contact: 'සම්බන්ධ වන්න',
  Checkout: 'ඇණවුම් කිරීම',
  'Each visitor is counted once per day. No cookies or personal details are stored, and your own visits are not counted while you are signed in here.':
    'සෑම නරඹන්නෙකුම දිනකට එක් වරක් ගණන් කෙරේ. කුකීස් හෝ පුද්ගලික තොරතුරු ගබඩා නොකෙරෙන අතර, ඔබ මෙහි පිවිසී සිටින විට ඔබේ පැමිණීම් ගණන් නොකෙරේ.',
  Admin: 'පරිපාලක',
  'View website': 'වෙබ් අඩවිය බලන්න',
  'Sign out': 'පිටවෙන්න',
  Language: 'භාෂාව',
  "You're using the default admin password. Please set your own so nobody else can sign in.":
    'ඔබ තවමත් පෙරනිමි මුරපදය භාවිත කරයි. වෙනත් කිසිවෙකුට පිවිසිය නොහැකි වන පරිදි ඔබේම මුරපදයක් සකසන්න.',
  'Change password': 'මුරපදය වෙනස් කරන්න',

  // ---------- Sign in ----------
  'Welcome back': 'නැවත සාදරයෙන් පිළිගනිමු',
  'Manage your gallery, orders and prices in one place.': 'ඔබේ ගැලරිය, ඇණවුම් සහ මිල ගණන් එකම තැනකින් කළමනාකරණය කරන්න.',
  'Admin sign in': 'පරිපාලක පිවිසුම',
  'Sunview Wall Arts Gallery control panel': 'Sunview Wall Arts Gallery පාලන පැනලය',
  Email: 'ඊමේල්',
  Password: 'මුරපදය',
  'Sign in': 'පිවිසෙන්න',
  '← Back to website': '← වෙබ් අඩවියට ආපසු',

  // ---------- Common ----------
  Edit: 'සංස්කරණය',
  Delete: 'මකන්න',
  Save: 'සුරකින්න',
  View: 'බලන්න',
  Close: 'වසන්න',
  Refresh: 'නැවුම් කරන්න',
  'Try again': 'නැවත උත්සාහ කරන්න',
  'Move up': 'ඉහළට',
  'Move down': 'පහළට',
  'View on website': 'වෙබ් අඩවියේ බලන්න',
  'Price on request': 'මිල විමසීමෙන්',
  'On request': 'විමසීමෙන්',
  'from {price}': '{price} සිට',
  'Name *': 'නම *',
  Description: 'විස්තරය',
  Tagline: 'කෙටි හැඳින්වීම',
  'No collection': 'එකතුවක් නැත',
  'All collections': 'සියලු එකතු',
  Hidden: 'සඟවා ඇත',
  Featured: 'විශේෂාංග',
  None: 'කිසිවක් නැත',
  '{n} artworks': 'කලාකෘති {n}',
  'just now': 'දැන්',
  '{n} min ago': 'මිනිත්තු {n}කට පෙර',
  '{n} h ago': 'පැය {n}කට පෙර',
  '{n} d ago': 'දින {n}කට පෙර',

  // Badges
  New: 'නව',
  Bestseller: 'වැඩිපුරම අලෙවි වන',
  Signature: 'විශේෂ නිර්මාණය',
  Limited: 'සීමිත',
  Sale: 'වට්ටම්',

  // Request statuses & types
  new: 'නව',
  contacted: 'සම්බන්ධ කර ගත්',
  confirmed: 'තහවුරු කළ',
  completed: 'නිම කළ',
  cancelled: 'අවලංගු කළ',
  Order: 'ඇණවුම',
  'Custom request': 'විශේෂ ඇණවුම් ඉල්ලීම',
  'Custom art': 'විශේෂ කලාකෘතිය',
  Message: 'පණිවිඩය',

  // ---------- Dashboard ----------
  "Here's what's happening at Sunview today.": 'අද Sunview හි සිදුවන දේ මෙන්න.',
  'Add artwork': 'කලාකෘතියක් එක් කරන්න',
  'New enquiries': 'නව විමසීම්',
  'Orders received': 'ලැබුණු ඇණවුම්',
  'Live artworks': 'වෙබ් අඩවියේ ඇති කලාකෘති',
  '{n} hidden': 'සඟවා ඇති {n}',
  'Latest enquiries': 'නවතම විමසීම්',
  'View all': 'සියල්ල බලන්න',
  "No orders or messages yet. They'll appear here as soon as customers reach out.": 'තවම ඇණවුම් හෝ පණිවිඩ නැත. පාරිභෝගිකයින් සම්බන්ධ වූ විගස ඒවා මෙහි පෙන්වයි.',
  'Finish setting up': 'සැකසීම සම්පූර්ණ කරන්න',
  'Set your own admin password': 'ඔබේම පරිපාලක මුරපදයක් සකසන්න',
  'Add your WhatsApp number (enables order buttons)': 'ඔබේ WhatsApp අංකය එක් කරන්න (ඇණවුම් බොත්තම් සක්‍රිය වේ)',
  'Add a phone number or email': 'දුරකථන අංකයක් හෝ ඊමේල් ලිපිනයක් එක් කරන්න',
  'Link your Facebook or Instagram page': 'ඔබේ Facebook හෝ Instagram පිටුව සම්බන්ධ කරන්න',
  'Quick actions': 'ඉක්මන් ක්‍රියා',
  'Add a new artwork': 'නව කලාකෘතියක් එක් කරන්න',
  'Update sizes & prices': 'ප්‍රමාණ සහ මිල යාවත්කාලීන කරන්න',
  'Edit collections': 'එකතු සංස්කරණය කරන්න',
  'Edit contact details': 'සම්බන්ධතා විස්තර සංස්කරණය කරන්න',

  // ---------- Artworks list ----------
  '{n} artworks · new pieces appear at the top of the gallery': 'කලාකෘති {n} · නව කලාකෘති ගැලරියේ ඉහළින්ම පෙන්වයි',
  'Search by title or code': 'නම හෝ කේතය අනුව සොයන්න',
  'All statuses': 'සියලු තත්ත්වයන්',
  'Live on website': 'වෙබ් අඩවියේ පෙන්වයි',
  'No artworks match.': 'ගැළපෙන කලාකෘති නැත.',
  'No image': 'රූපයක් නැත',
  'Remove from featured': 'විශේෂාංග වලින් ඉවත් කරන්න',
  'Feature on home page': 'මුල් පිටුවේ විශේෂාංගයක් ලෙස පෙන්වන්න',
  'Hide from website': 'වෙබ් අඩවියෙන් සඟවන්න',
  'Show on website': 'වෙබ් අඩවියේ පෙන්වන්න',
  'Delete "{title}"? This cannot be undone.': '"{title}" මකන්නද? මෙය ආපසු හැරවිය නොහැක.',
  'Artwork deleted': 'කලාකෘතිය මකා දමන ලදී',

  // ---------- Artwork editor ----------
  'New artwork': 'නව කලාකෘතිය',
  'Edit artwork': 'කලාකෘතිය සංස්කරණය',
  'All artworks': 'සියලු කලාකෘති',
  'Publish artwork': 'කලාකෘතිය පළ කරන්න',
  'Save changes': 'වෙනස්කම් සුරකින්න',
  Images: 'රූප',
  'Upload the artwork itself first (a straight, cropped photo or the design file). Add room photos and close-ups after it.':
    'පළමුව කලාකෘතියේම රූපය උඩුගත කරන්න (කෙළින් ගත්, කපා සකස් කළ ඡායාරූපයක් හෝ නිර්මාණ ගොනුව). ඉන්පසු කාමරයක එල්ලූ ඡායාරූප සහ සමීප ඡායාරූප එක් කරන්න.',
  Details: 'විස්තර',
  'Title *': 'නම *',
  'e.g. Golden Lotus Serenity': 'උදා: Golden Lotus Serenity',
  Collection: 'එකතුව',
  'Product code': 'නිෂ්පාදන කේතය',
  'e.g. SV-082': 'උදා: SV-082',
  'A sentence or two about the artwork: colours, mood, the room it suits…': 'කලාකෘතිය ගැන වාක්‍ය එකක් හෝ දෙකක්: වර්ණ, හැඟීම, ගැළපෙන කාමරය…',
  'Recommended layout': 'නිර්දේශිත පැනල සැකැස්ම',
  'This is selected first on the artwork page and sets the "from" price. Customers can still choose any other layout.':
    'කලාකෘති පිටුවේ මුලින්ම තෝරා ඇත්තේ මෙයයි. "සිට" මිල ද මෙයින් තීරණය වේ. පාරිභෝගිකයින්ට වෙනත් ඕනෑම සැකැස්මක් තෝරාගත හැක.',
  'Layouts & sizes': 'පැනල සැකැස්ම් සහ ප්‍රමාණ',
  "Tick the sizes printed on this artwork's poster. Customers only see the sizes you tick. The starred layout is shown first.":
    'මෙම කලාකෘතියේ පෝස්ටරයේ ඇති ප්‍රමාණ තෝරන්න. පාරිභෝගිකයින්ට පෙනෙන්නේ ඔබ තෝරන ප්‍රමාණ පමණි. තරුව සලකුණු කළ සැකැස්ම මුලින්ම පෙන්වයි.',
  'Nothing ticked yet, so every layout and size is offered.': 'තවම කිසිවක් තෝරා නැත, එබැවින් සියලුම සැකැස්ම් සහ ප්‍රමාණ පෙන්වයි.',
  'Hidden on the website': 'වෙබ් අඩවියේ සඟවා ඇත',
  'Show this layout first': 'මෙම සැකැස්ම මුලින්ම පෙන්වන්න',
  'Shown first': 'මුලින්ම පෙන්වයි',
  'Show first': 'මුලින්ම පෙන්වන්න',
  'Please tick the sizes this artwork is sold in.': 'කරුණාකර මෙම කලාකෘතිය අලෙවි කරන ප්‍රමාණ තෝරන්න.',
  'No layouts yet.': 'තවම පැනල සැකැස්ම් නැත.',
  'Add sizes & prices': 'ප්‍රමාණ සහ මිල එක් කරන්න',
  'first.': 'පළමුව.',
  Visibility: 'දෘශ්‍යතාව',
  'Turn off to hide it without deleting.': 'මකා නොදමා සැඟවීමට අක්‍රිය කරන්න.',
  'Shown in the Signature pieces section.': 'මුල් පිටුවේ "Signature pieces" කොටසේ පෙන්වයි.',
  Badge: 'ලේබලය',
  Preview: 'පෙරදසුන',
  'Delete this artwork': 'මෙම කලාකෘතිය මකන්න',
  'Please give the artwork a title.': 'කරුණාකර කලාකෘතියට නමක් දෙන්න.',
  'Please upload at least one image.': 'කරුණාකර අවම වශයෙන් එක් රූපයක් උඩුගත කරන්න.',
  'Artwork added to your gallery': 'කලාකෘතිය ඔබේ ගැලරියට එක් කරන ලදී',
  'Changes saved': 'වෙනස්කම් සුරකින ලදී',

  // ---------- Image uploader ----------
  'You can add up to {max} images.': 'ඔබට රූප {max}ක් දක්වා එක් කළ හැක.',
  'Image uploaded': 'රූපය උඩුගත කරන ලදී',
  '{n} images uploaded': 'රූප {n}ක් උඩුගත කරන ලදී',
  Main: 'ප්‍රධාන',
  'Move earlier': 'ඉදිරියට ගෙන යන්න',
  'Move later': 'පසුපසට ගෙන යන්න',
  'Remove image': 'රූපය ඉවත් කරන්න',
  'Uploading…': 'උඩුගත කරමින්…',
  'Click to upload': 'උඩුගත කිරීමට ක්ලික් කරන්න',
  'or drag images here': 'නැතහොත් රූප මෙතැනට ඇද දමන්න',
  'JPG, PNG or WebP. Large photos are resized automatically.': 'JPG, PNG හෝ WebP. විශාල ඡායාරූප ස්වයංක්‍රීයව කුඩා කෙරේ.',
  'The main image is shown in the gallery. Tip: add a room photo as the second image; it appears when customers hover.':
    'ප්‍රධාන රූපය ගැලරියේ පෙන්වයි. ඉඟිය: දෙවන රූපය ලෙස කාමරයක ඡායාරූපයක් එක් කරන්න. පාරිභෝගිකයින් මූසිකය ගෙන ගිය විට එය පෙන්වයි.',

  // ---------- Collections ----------
  'Group your artworks. The order here is the order on the website.': 'ඔබේ කලාකෘති කාණ්ඩ කරන්න. මෙහි ඇති පිළිවෙළම වෙබ් අඩවියේද පෙන්වයි.',
  'New collection': 'නව එකතුවක්',
  'Edit collection': 'එකතුව සංස්කරණය',
  'e.g. Floral Art': 'උදා: Floral Art',
  'e.g. Blooms that never fade': 'උදා: Blooms that never fade',
  'Styles in this collection (one per line)': 'මෙම එකතුවේ ශෛලීන් (පේළියකට එකක් බැගින්)',
  'Cover image': 'ආවරණ රූපය',
  'Save collection': 'එකතුව සුරකින්න',
  'Collection saved': 'එකතුව සුරකින ලදී',
  'Collection created': 'එකතුව සාදන ලදී',
  'Collection deleted': 'එකතුව මකා දමන ලදී',
  'Delete "{name}"? Its {n} artworks will stay on the website but without a collection.': '"{name}" මකන්නද? එහි කලාකෘති {n} වෙබ් අඩවියේ තිබෙනු ඇත, නමුත් එකතුවකින් තොරව.',
  'Delete "{name}"?': '"{name}" මකන්නද?',

  // ---------- Sizes & prices ----------
  'Panel layouts customers can choose for any artwork. Prices update on the website instantly.':
    'ඕනෑම කලාකෘතියක් සඳහා පාරිභෝගිකයින්ට තෝරාගත හැකි පැනල සැකැස්ම්. මිල ගණන් වෙබ් අඩවියේ වහාම යාවත්කාලීන වේ.',
  'New layout': 'නව සැකැස්මක්',
  'Per panel': 'එක් පැනලයකට',
  'Overall size': 'සම්පූර්ණ ප්‍රමාණය',
  hidden: 'සඟවා ඇත',
  'Edit prices': 'මිල සංස්කරණය',
  'Delete layout': 'සැකැස්ම මකන්න',
  'Delete the "{name}" layout? Artworks using it as their recommended layout will fall back to the first layout.':
    '"{name}" සැකැස්ම මකන්නද? එය නිර්දේශිත සැකැස්ම ලෙස භාවිත කරන කලාකෘති පළමු සැකැස්මට මාරු වේ.',
  'Layout deleted': 'සැකැස්ම මකා දමන ලදී',
  'Edit layout & prices': 'සැකැස්ම සහ මිල සංස්කරණය',
  'e.g. Three Panels · Classic': 'උදා: Three Panels · Classic',
  'Panel arrangement': 'පැනල සැකැස්ම',
  'Single panel': 'තනි පැනලය',
  'Two panels': 'පැනල දෙකක්',
  'Three panels': 'පැනල තුනක්',
  'Four panels (2 × 2)': 'පැනල හතරක් (2 × 2)',
  'Five panels (staggered)': 'පැනල පහක් (පඩිපෙළ ආකාරයට)',
  'Three panels (stacked)': 'පැනල තුනක් (එකක් මත එකක්)',
  'Four panels (column)': 'පැනල හතරක් (තීරුවක් ලෙස)',
  'Nine panels (3 × 3)': 'පැනල නවයක් (3 × 3)',
  'Sizes are measured as': 'ප්‍රමාණ මනින ආකාරය',
  'Overall size of the whole set': 'සම්පූර්ණ කට්ටලයේ ප්‍රමාණය',
  'Size of each panel': 'එක් එක් පැනලයේ ප්‍රමාණය',
  'Sizes & prices': 'ප්‍රමාණ සහ මිල',
  'Width (in)': 'පළල (අඟල්)',
  'Height (in)': 'උස (අඟල්)',
  'Price (Rs)': 'මිල (රු.)',
  'Remove size': 'ප්‍රමාණය ඉවත් කරන්න',
  'Add a size': 'ප්‍රමාණයක් එක් කරන්න',
  'Leave the price empty to show "Price on request".': 'මිල හිස්ව තැබුවහොත් "මිල විමසීමෙන්" ලෙස පෙන්වයි.',
  'Offer this layout on the website': 'මෙම සැකැස්ම වෙබ් අඩවියේ පිරිනමන්න',
  'Add at least one size with a width and height.': 'පළල සහ උස සහිත අවම වශයෙන් එක් ප්‍රමාණයක් එක් කරන්න.',
  'Prices saved': 'මිල ගණන් සුරකින ලදී',

  // ---------- Orders & enquiries ----------
  All: 'සියල්ල',
  Orders: 'ඇණවුම්',
  'Custom requests': 'විශේෂ ඉල්ලීම්',
  Messages: 'පණිවිඩ',
  'Everything customers send from the website: cart orders, custom art requests and contact messages.': 'පාරිභෝගිකයින් වෙබ් අඩවියෙන් එවන සියල්ල: ඇණවුම්, විශේෂ කලාකෘති ඉල්ලීම් සහ පණිවිඩ.',
  'Any status': 'ඕනෑම තත්ත්වයක්',
  'Open (not completed)': 'විවෘත (නිම නොකළ)',
  'Nothing here yet.': 'තවම කිසිවක් නැත.',
  '{n} items': 'අයිතම {n}',
  Call: 'අමතන්න',
  Received: 'ලැබුණේ',
  Phone: 'දුරකථනය',
  Address: 'ලිපිනය',
  Items: 'අයිතම',
  'qty {n}': 'ප්‍රමාණය {n}',
  Total: 'එකතුව',
  "Customer's photo": 'පාරිභෝගිකයාගේ ඡායාරූපය',
  Status: 'තත්ත්වය',
  'Private notes': 'පෞද්ගලික සටහන්',
  'Delivery date, payment received, design changes… (saved automatically)': 'බෙදාහැරීමේ දිනය, ලැබුණු ගෙවීම්, නිර්මාණ වෙනස්කම්… (ස්වයංක්‍රීයව සුරැකේ)',
  'Delete permanently': 'ස්ථිරවම මකන්න',
  'Delete {ref} from {name}? This cannot be undone.': '{name} ගෙන් ලැබුණු {ref} මකන්නද? මෙය ආපසු හැරවිය නොහැක.',
  Idea: 'අදහස',
  Room: 'කාමරය',
  Layout: 'සැකැස්ම',
  'Wall width': 'බිත්තියේ පළල',
  'Wall height': 'බිත්තියේ උස',
  Budget: 'අයවැය',
  Payment: 'ගෙවීම',

  // ---------- Settings ----------
  'Your business details, website text and login.': 'ඔබේ ව්‍යාපාර විස්තර, වෙබ් අඩවියේ පෙළ සහ පිවිසුම.',
  'Contact details': 'සම්බන්ධතා විස්තර',
  'Shown in the footer, contact page and used for all WhatsApp buttons.': 'පාදකයේ සහ සම්බන්ධතා පිටුවේ පෙන්වන අතර සියලු WhatsApp බොත්තම් සඳහා භාවිත වේ.',
  'WhatsApp number': 'WhatsApp අංකය',
  'Order and chat buttons appear on the website once this is filled in.': 'මෙය පුරවූ පසු ඇණවුම් සහ චැට් බොත්තම් වෙබ් අඩවියේ පෙන්වයි.',
  'Phone number': 'දුරකථන අංකය',
  'Opening hours': 'විවෘත වේලාවන්',
  'Address / location': 'ලිපිනය / ස්ථානය',
  'Social media': 'සමාජ මාධ්‍ය',
  'Full links to your pages, e.g. https://facebook.com/yourpage': 'ඔබේ පිටුවලට සම්පූර්ණ සබැඳි, උදා: https://facebook.com/yourpage',
  'Facebook page': 'Facebook පිටුව',
  Instagram: 'Instagram',
  TikTok: 'TikTok',
  'Website text': 'වෙබ් අඩවියේ පෙළ',
  'Short messages shown around the site.': 'වෙබ් අඩවිය පුරා පෙන්වන කෙටි පණිවිඩ.',
  'Business name': 'ව්‍යාපාරයේ නම',
  'Introduction (home page & footer)': 'හැඳින්වීම (මුල් පිටුව සහ පාදකය)',
  'Announcement bar (top of every page)': 'නිවේදන තීරුව (සෑම පිටුවකම ඉහළ)',
  'Leave empty to hide the bar.': 'තීරුව සැඟවීමට හිස්ව තබන්න.',
  'Delivery information': 'බෙදාහැරීමේ තොරතුරු',
  'Payment information': 'ගෙවීම් තොරතුරු',
  'Save settings': 'සැකසුම් සුරකින්න',
  'Settings saved. The website is updated.': 'සැකසුම් සුරකින ලදී. වෙබ් අඩවිය යාවත්කාලීන විය.',
  'Your login': 'ඔබේ පිවිසුම',
  'Change the email and password you use to sign in to this panel.': 'මෙම පැනලයට පිවිසීමට භාවිත කරන ඊමේල් සහ මුරපදය වෙනස් කරන්න.',
  'Login email': 'පිවිසුම් ඊමේල්',
  'Current password': 'වත්මන් මුරපදය',
  'New password': 'නව මුරපදය',
  'Repeat new password': 'නව මුරපදය නැවත ඇතුළත් කරන්න',
  'Update login': 'පිවිසුම යාවත්කාලීන කරන්න',
  'The new passwords do not match.': 'නව මුරපද ගැළපෙන්නේ නැත.',
  'Your login details are updated': 'ඔබේ පිවිසුම් විස්තර යාවත්කාලීන කරන ලදී',
  Backup: 'උපස්ථය',
  'Download a copy of all your content (artworks, collections, prices, orders and settings) as one file. Keep it somewhere safe, like Google Drive.':
    'ඔබේ සියලු අන්තර්ගතයේ (කලාකෘති, එකතු, මිල, ඇණවුම් සහ සැකසුම්) පිටපතක් එක් ගොනුවක් ලෙස බාගත කරන්න. එය Google Drive වැනි ආරක්ෂිත තැනක තබා ගන්න.',
  'Download backup': 'උපස්ථය බාගත කරන්න',

  // ---------- Messages from the server ----------
  'Incorrect email or password.': 'ඊමේල් හෝ මුරපදය වැරදියි.',
  'Too many attempts. Please wait a few minutes and try again.': 'උත්සාහයන් වැඩියි. මිනිත්තු කිහිපයක් රැඳී නැවත උත්සාහ කරන්න.',
  'Please sign in.': 'කරුණාකර පිවිසෙන්න.',
  'Your current password is incorrect.': 'ඔබේ වත්මන් මුරපදය වැරදියි.',
  'Use at least 8 characters for the new password.': 'නව මුරපදය සඳහා අවම වශයෙන් අක්ෂර 8ක් භාවිත කරන්න.',
  'Enter a valid email.': 'වලංගු ඊමේල් ලිපිනයක් ඇතුළත් කරන්න.',
  'No images received. Use JPG, PNG or WebP files under 25 MB.': 'රූප ලැබුණේ නැත. 25 MB ට අඩු JPG, PNG හෝ WebP ගොනු භාවිත කරන්න.',
  'That image is too large.': 'එම රූපය ඉතා විශාලයි.',
  'Give the artwork a title.': 'කලාකෘතියට නමක් දෙන්න.',
  'Give the collection a name.': 'එකතුවට නමක් දෙන්න.',
  'Give the layout a name.': 'සැකැස්මට නමක් දෙන්න.',
  'Add at least one size.': 'අවම වශයෙන් එක් ප්‍රමාණයක් එක් කරන්න.',
  'Could not reach the server. Check your connection and try again.': 'සර්වරය සම්බන්ධ කර ගත නොහැකි විය. ඔබේ අන්තර්ජාල සම්බන්ධතාවය පරීක්ෂා කර නැවත උත්සාහ කරන්න.',
  'Something went wrong on our side. Please try again.': 'පද්ධතියේ දෝෂයක් ඇති විය. කරුණාකර නැවත උත්සාහ කරන්න.',
  'Not found': 'හමු නොවීය',
}

type Vars = Record<string, string | number>
type T = (text: string, vars?: Vars) => string

const I18nContext = createContext<{ lang: Lang; setLang: (l: Lang) => void; t: T } | null>(null)
const STORAGE_KEY = 'sunview-admin-lang'

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => (localStorage.getItem(STORAGE_KEY) === 'si' ? 'si' : 'en'))
  const setLang = useCallback((l: Lang) => {
    setLangState(l)
    localStorage.setItem(STORAGE_KEY, l)
  }, [])

  const t = useCallback<T>(
    (text, vars) => {
      let out = text
      if (lang === 'si') {
        if (SI[text] !== undefined) out = SI[text]
        else if (import.meta.env.DEV) console.warn('[admin i18n] missing Sinhala for:', text)
      }
      if (vars) for (const [k, v] of Object.entries(vars)) out = out.replaceAll(`{${k}}`, String(v))
      return out
    },
    [lang],
  )

  useEffect(() => {
    document.documentElement.lang = lang
    return () => {
      document.documentElement.lang = 'en'
    }
  }, [lang])

  const value = useMemo(() => ({ lang, setLang, t }), [lang, setLang, t])
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

export function useI18n() {
  const ctx = useContext(I18nContext)
  if (!ctx) throw new Error('useI18n must be used inside I18nProvider')
  return ctx
}

/** Translation function for the admin panel. */
export const useT = () => useI18n().t

/** Price formatter that says "Price on request" in the current language. */
export function useMoney() {
  const t = useT()
  return useCallback((n: number | null | undefined) => (n == null ? t('Price on request') : money(n)), [t])
}

/** "5 min ago" in the current language. */
export function useTimeAgo() {
  const t = useT()
  return useCallback(
    (iso: string) => {
      const d = new Date(iso.replace(' ', 'T') + (iso.includes('Z') ? '' : 'Z'))
      const s = Math.round((Date.now() - d.getTime()) / 1000)
      if (s < 60) return t('just now')
      if (s < 3600) return t('{n} min ago', { n: Math.floor(s / 60) })
      if (s < 86400) return t('{n} h ago', { n: Math.floor(s / 3600) })
      if (s < 86400 * 7) return t('{n} d ago', { n: Math.floor(s / 86400) })
      return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
    },
    [t],
  )
}

/** English / සිංහල toggle. */
export function LangSwitch({ dark = false, className = '' }: { dark?: boolean; className?: string }) {
  const { lang, setLang } = useI18n()
  const opts: { id: Lang; label: string }[] = [
    { id: 'en', label: 'English' },
    { id: 'si', label: 'සිංහල' },
  ]
  return (
    <div role="radiogroup" aria-label="Language / භාෂාව" className={`inline-flex rounded-full p-1 text-xs ${dark ? 'bg-white/10' : 'border border-ink/10 bg-white'} ${className}`}>
      {opts.map((o) => (
        <button
          key={o.id}
          type="button"
          role="radio"
          aria-checked={lang === o.id}
          onClick={() => setLang(o.id)}
          className={`rounded-full px-3 py-1.5 transition ${lang === o.id ? (dark ? 'bg-gold text-white' : 'bg-ink text-ivory') : dark ? 'text-ivory/70 hover:text-white' : 'text-taupe hover:text-ink'}`}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}
