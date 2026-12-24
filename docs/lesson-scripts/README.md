# Lesson scripts

One film per practice session. Made from `lib/sessions.ts` by `npm run gen:scripts`, so edit that file, not these.

1. [Find the sweet spot / 找到甜蜜點](01-sweet-spot.md): How does a clean hit feel? (3D and 10-second video)
2. [Hold the racquet / 怎麼握拍](02-hold-the-racquet.md): How do I change grips between shots? (3D and 10-second video)
3. [Ready and split step / 準備與墊步](03-split-step.md): When should I split-step? (3D and 10-second video)
4. [Contact point / 擊球點](04-contact-point.md): Where should the ball meet my strings? (3D and 10-second video)
5. [Forehand / 正拍](05-forehand.md): How do I meet a forehand out front? (3D and 10-second video)
6. [Two-handed backhand / 雙手反拍](06-backhand.md): How do both hands work on a backhand? (3D and 10-second video)
7. [Keep a good rally / 打出好的來回球](07-keep-a-rally.md): How can we keep a rally going? (3D and 10-second video)
8. [Volley / 截擊](08-volley.md): How do I control a volley at the net? (3D and 10-second video)
9. [Serve / 發球](09-serve.md): How do I time my toss and serve? (3D and 10-second video)
10. [Return of serve / 接發球](10-return-serve.md): How do I return a fast serve? (3D and 10-second video)
11. [Overhead smash / 高壓球](11-overhead.md): How do I move for an overhead? (3D and 10-second video)
12. [Topspin forehand / 正拍上旋球](12-topspin.md): How does a forehand create topspin? (3D and 10-second video)
13. [Backhand slice / 反拍切球](13-slice.md): How do I keep a backhand slice low? (3D and 10-second video)

To regenerate the visuals with the dev server running, use `npm run gen:stills` and `npm run gen:movies`. The video uses the same timing as the interactive scene. Both use the bilingual captions on the page.

For an extra close-up, save it as `public/learn/<name>-en.mp4` and `-zh.mp4`, each with a `.jpg` poster, and add `clip` to the session.
