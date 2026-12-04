import assets from './assets.json';
// Device labels come from the actual EXIF metadata. Change 'pending' only after Yahya confirms.
const photo = (file, alt) => ({...assets[file], alt, kind:'photo'});
const collection = (id,title,category,description,files) => ({id,title,category,description,media:files.map(([file,alt])=>photo(file,alt))});
const photographs = [
  collection('wedding-editorial','Wedding Editorial','weddings','Portraits and architectural compositions from wedding photography.',[
    ['IMG_6857.jpg','Wedding couple framed by an arch'],['IMG_6858.jpg','Bride with a flowing veil in an architectural setting'],['IMG_6861.jpg','Full-length bridal portrait'],['IMG_6862.jpg','Wedding couple portrait'],['IMG_6863.JPG','Close portrait of the couple']]),
  collection('bridal-portraits','Bridal Portraits','weddings','A collection of bridal portraits and dress details.',[['2y6a1323-2.JPG','Bridal portrait'],['2y6a0591.JPG','Close-up bridal portrait'],['2y6a0191.JPG','Composite bridal photographs'],['IMG_5066.JPG','Full-length portrait with backlighting']]),
  collection('over-pizza','OVER / American Pizza','food','Food photography featuring pizza, pasta and branded packaging.',[['IMG_9268.PNG','Two pasta dishes'],['IMG_9269.PNG','Food and lifestyle photograph'],['IMG_9270.PNG','Branded food packaging'],['IMG_9271.PNG','Pizza with melted cheese'],['IMG_9272.PNG','Food campaign photograph'],['IMG_9273.PNG','Food campaign detail']]),
  collection('pizza-and-sides','HUMMER American Pizza','food','Pizza and sides photographed for Hummer American Pizza.',Array.from({length:10},(_,i)=>[`Untitled-${i+1}.jpg`,`Food photograph ${i+1}`])),
  collection('oriental-food','Oriental Food & Grills','food','Overhead compositions of grilled dishes and accompanying sides.', ['nnnn.jpg','s.jpg','sss.jpg','vbv.jpg','vv.jpg','vvv.jpg','xx.jpg','zz.jpg'].map((file,i)=>[file,`Oriental food photograph ${i+1}`])),
  collection("el-sharkawy", "El Sharkawy", "food", "Restaurant photography, from plated dishes to the kitchen counter.", [["IMG_9150.JPEG", "Grilled dishes and sides in branded packaging"], ["IMG_9152.JPEG", "Breaded cutlet in front of the El Sharkawy sign"], ["IMG_9159.JPEG", "Breaded dishes and glazed meats with branded packaging"], ["IMG_9157.JPEG", "A gloved hand holds a cutlet beside the restaurant sign"]]),
  collection("eskimo", "Eskimo", "food", "Beverage photography for Eskimo.", [["IMG_9239.JPEG", "Orange drink surrounded by fresh orange slices"], ["IMG_9231.JPEG", "Two iced drinks held by a team member"], ["IMG_9241.JPEG", "Bottled orange drink in a wicker basket"], ["IMG_9230.JPEG", "Green drink outside the Eskimo storefront"], ["IMG_9232.JPEG", "Orange drink outside the Eskimo storefront"], ["IMG_9234.JPEG", "Purple drink outside the Eskimo storefront"], ["IMG_9235.JPEG", "Two drinks with green branded apparel"], ["IMG_9236.JPEG", "Three bottled drinks held together"], ["IMG_9240.JPEG", "Orange drink styled outdoors"]]),
  collection("jewelry", "Jewelry Editorial", "commercial", "Gold jewelry photographed against a draped studio backdrop.", [["IMG_9223.JPEG", "Gold ring on a red display"], ["IMG_9203.JPEG", "Layered gold necklace on a display bust"], ["IMG_9215.JPEG", "Gold bracelets across a cushion"], ["IMG_9194.JPEG", "Pendant necklace on a display bust"], ["IMG_9195.JPEG", "Square gold ring on a white display"], ["IMG_9198.JPEG", "Wide gold ring on a textured display"], ["IMG_9199.JPEG", "Gold ring with a circular motif"], ["IMG_9202.JPEG", "Gold jewelry on a white display"], ["IMG_9206.JPEG", "Textured gold ring on a dark setting"], ["IMG_9207.JPEG", "Gold necklace with round charms"], ["IMG_9210.JPEG", "Long gold necklace on a display bust"], ["IMG_9211.JPEG", "Curved gold necklace with sculpted charms"], ["IMG_9214.JPEG", "Slim gold bracelet on a stand"], ["IMG_9218.JPEG", "Gold ring with openwork details"], ["IMG_9219.JPEG", "Sculptural gold ring on a light display"], ["IMG_9222.JPEG", "Square gold ring on dark fabric"]]),
  collection("fashion", "Elsa Store", "commercial", "Textiles, accessories and garments photographed as styled flat lays.", [["IMG_6209.jpg", "Colorful textiles in a styled flat lay"], ["IMG_8988.JPG", "Patterned garments arranged side by side"], ["IMG_6140.jpg", "Neutral textiles arranged in a tray"], ["IMG_6888.JPG", "Rolled neutral fabrics and roses"], ["IMG_6902.JPG", "Folded scarves with studio styling"], ["IMG_8944.JPG", "Textured scarf arranged with roses"], ["IMG_8990.JPG", "Patterned garments arranged diagonally"], ["IMG_8992.JPG", "Patterned garment photographed with a green stem"], ["IMG_9001.JPG", "Folded brown garment with roses"], ["IMG_9006.JPG", "Patterned garments with dry botanical details"]]),
  collection("clothes-outlet", "Clothes Outlet", "commercial", "Styled apparel flat lays for Clothes Outlet.", [["IMG_8714.JPG", "White trousers and folded apparel on a wooden backdrop"], ["IMG_8720.JPG", "Dark and light trousers arranged side by side"]]),
];
const collectionDetails = {
  'el-sharkawy': { mark: '/media/brands/el-sharkawy.webp', markAlt: 'الشرقاوي', tone: 'rubine' },
  eskimo: { mark: '/media/brands/eskimo.webp', markAlt: 'Eskimo', tone: 'jade' },
  'pizza-and-sides': { mark: '/media/brands/hummer.svg', markAlt: 'HUMMER American Pizza', tone: 'amber' },
  'over-pizza': { mark: '/media/brands/over.svg', markAlt: 'OVER American Pizza', tone: 'amber' },
  'clothes-outlet': { mark: '/media/brands/clothes-outlet.webp', markAlt: 'Clothes Outlet' },
  fashion: { mark: '/media/brands/fashion.webp', markAlt: 'Elsa Store' },
};

export const photoProjects = photographs.map(project => ({...project, ...collectionDetails[project.id]}));
export const getProject = id => photoProjects.find(project => project.id === id);
export const categories = [{id:'all',label:'All Categories'},{id:'weddings',label:'Weddings'},{id:'food',label:'Food & Hospitality'},{id:'corporate',label:'Corporate'},{id:'commercial',label:'Commercial'}];
export const devices = [{id:'all',label:'All Work'},{id:'camera',label:'Camera'},{id:'mobile',label:'Mobile'},{id:'pending',label:'Unclassified'}];
export const categoryLabel = id => categories.find(c=>c.id===id)?.label || id;
export const deviceLabel = id => devices.find(c=>c.id===id)?.label || id;

export const profile = {
  name: 'Yahya Zakaria',
  profession: 'Photographer & Filmmaker',
  experience: 11,
  certificateUrl: '',
  phone: '+201275422920',
  socials: [
    {platform: 'instagram', label: 'Weddings', handle: '@y.wedding__', url: 'https://www.instagram.com/y.wedding__/'},
    {platform: 'instagram', label: 'Media production', handle: '@y_mediaproduction', url: 'https://www.instagram.com/y_mediaproduction/'},
    {platform: 'instagram', label: 'Personal', handle: '@yahiazakria46', url: 'https://www.instagram.com/yahiazakria46/'},
    {platform: 'whatsapp', label: 'WhatsApp', handle: '+20 12 75422920', url: 'https://wa.me/201275422920'},
  ],
};
