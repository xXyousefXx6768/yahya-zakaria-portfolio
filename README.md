# Yahya Zakaria — Portfolio / V5

React, Vite, Tailwind CSS and GSAP. The portfolio runs as a static site and uses HashRouter for pages and deep links.

## Run locally

Requires Node.js 20 or later. From the extracted project folder:

```bash
npm ci
npm run dev
```

Open the local URL printed by Vite. To build for production:

```bash
npm run build
npm run preview
```

Publish the `dist/` folder to a static host serving it at the domain root.

## Add or replace video files

The site loads `/api/videos.json` at runtime. The source file is `public/api/videos.json`, and its six initial entries point to the compressed previews supplied inside V1.

1. Put your MP4 files in `public/media/videos/` and the poster images in `public/media/posters/`. Use H.264/AAC MP4 for broad browser support. An HTTPS URL to a hosted video or poster can also go directly in the catalog.
2. Open `public/api/videos.json`. For an existing film, keep its `id` and change `src` to the new path. For a new film, add an object to the `videos` array. Keep the JSON valid, including commas between entries.
3. Add the film's actual width and height. Optional WebVTT captions go in `captionsUrl`. Local captions can be saved in `public/media/videos/`.
4. Run `npm run dev` to check it. On a deployed static site, update the served catalog and media files or rebuild and redeploy.

Example catalog entry:

```json
{
  "id": "new-restaurant-reel",
  "title": "Restaurant Reel",
  "category": "food",
  "device": "camera",
  "description": "A short film about the restaurant.",
  "src": "/media/videos/new-restaurant-reel.mp4",
  "poster": "/media/posters/new-restaurant-reel.webp",
  "width": 1080,
  "height": 1920,
  "alt": "A chef plating a dish",
  "captionsUrl": "/media/videos/new-restaurant-reel.vtt"
}
```

Categories are `food`, `weddings`, `commercial` and `corporate`. Device values are `camera`, `mobile` and `pending`. Catalog order controls the Home film carousel. The active preview plays muted while in view, and the viewer's player provides sound, seeking, fullscreen and captions when available.

For a future backend or CMS, set `VITE_VIDEO_API_URL` in Vite's environment before building. The endpoint should return the same `{"videos":[...]}` shape. An endpoint on a separate origin needs CORS permission for the portfolio. Use `{"videos":[]}` to show the empty film state.

## Collections and contact

- `src/data/projects.js` groups the photos by campaign. Add or edit project groups there and identify each image in `src/data/assets.json`. Home collection previews use the first three photos. Work shows every photo that matches the active filters.
- New optimized photos and brand marks are in `public/media/collections/` and `public/media/brands/`. The El Sharkawy mark is extracted from the sign in the supplied photograph. OVER is a typographic recreation based on the packaging.
- The additional pizza and wedding archives exceeded the workspace transfer limit. Their V1 images remain in the collections. The four additional accessible archives are integrated.
- Update verified contact links and the certificate URL in `profile` in `src/data/projects.js`.

## V3 media and motion

The default project list is available immediately. The video endpoint is fetched once per page session, beginning as the application loads. Optional `VITE_MEDIA_API_URL` overrides the endpoint and may return both `videos` and `photos`. A photo group has an `id`, `title`, `category`, optional `description`, and a `media` array. Its images use `src`, `alt`, `width`, `height`, and optional `source`, `device`, `sizes` and `placeholder`. Groups with matching IDs override the built-in group. The previous `VITE_VIDEO_API_URL` setting still works.

For responsive images or posters, `sizes` contains variants such as `{"src":"/media/example-480.webp","width":480}`. Use a small data URL as `placeholder` if available. The browser selects an image size for the display width and loads near-viewport media ahead of use. Only the active carousel video's metadata warms up near its section. Viewing a film opens the full player. Use HTTPS and allow CORS for an API on another origin.

GSAP handles the introduction, interactive masks and viewport entry. Lenis smooths wheel scrolling. Page Up and Page Down move between sections when a long section does not have more content to read. Three.js is loaded near its first scene, stops rendering while offscreen, and uses a CSS fallback without WebGL. Reduced-motion preferences suppress the intro, animated reveals, smooth scroll and automatic film playback.

HUMMER American Pizza is identified from its packaging in the supplied frames. Its mark is a vector recreation. The El Sharkawy logo uses a tighter matte from the original sign image.

## V4 Home collection previews

The catalog can optionally supply a `homePreviews` object keyed by project ID. Set
`homePreviews["bridal-portraits"]` to an array of photo objects using the same fields
as `photos[].media` (`src`, `alt`, `width`, `height`, and optional size variants).
This changes only the Home selection. The Work route keeps using the original
project's `media` array.

The Home-only collection models share one WebGL renderer. They load near the
viewport and pause when offscreen. The collection grid and media viewer continue
to work without WebGL, and reduced-motion mode shows static models.

## إضافة صور الـBridal والفيديوهات على ويندوز

1. فك ضغط المشروع وافتح فولدر `yahya-portfolio-v5` في VS Code.
2. افتح **Terminal → New Terminal** من نفس الفولدر. شغّل
   `winget install --id Gyan.FFmpeg --exact` لو FFmpeg مش متثبت. بعد التثبيت
   اقفل الـTerminal وافتحه تاني، واتأكد إن `ffmpeg -version` و`ffprobe -version`
   بيعرضوا أرقام الإصدارات.
3. انسخ صور الـBridal الخمسة في فولدر مستقل. لو عايز ترتيب محدد، سَمّيها
   `01.jpg` لحد `05.jpg`. وفي فولدر فيديوهات مستقل حط الفيديوهات
   `IMG_9085.MP4` و`IMG_9087.MP4` و`IMG_9088.MP4` و`IMG_9089.MP4`.
4. نفّذ الأمر ده، مع تغيير المسارات للمكان اللي حطيت فيه الملفات:

   ```powershell
   npm run media:import -- --bridal "D:\portfolio-media\bridal" --videos "D:\portfolio-media\videos"
   ```

   ينفع تستخدم `--bridal` لوحده أو `--videos` لوحده. البرنامج بيعمل صور WebP
   بالمقاسات المناسبة، ويحوّل الفيديوهات إلى MP4 مناسب للويب ويطلع الغلاف،
   وبعدين يحدّث `public/api/videos.json`. صور الـBridal الجديدة بتظهر في
   الهوم بس، وصور Work القديمة بتفضل متاحة.
5. لو عايز تغيّر عنوان فيلم أو تصنيفه، افتح `public/api/videos.json` وعدّل
   `title` و`category` في العنصر بتاعه. التصنيفات المقبولة هي
   `weddings` و`food` و`commercial` و`corporate`. الاستيراد بيحافظ
   على بيانات الفيلم لو كررته لنفس الملف، وممكن تحدد تصنيف الفيديوهات
   الجديدة بإضافة `--category food` مثلًا.
6. شغّل `npm ci` أول مرة، وبعدها `npm run dev`. راجع مجموعة
   **Bridal Portraits** على الهوم والفيديوهات تحت **Films**. للبناء النهائي
   شغّل `npm run build`.

من المرفقات الجديدة، `IMG_8391.MP4` و`IMG_9090.MP4` متضافين بالفعل.
