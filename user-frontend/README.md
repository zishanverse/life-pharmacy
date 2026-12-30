# Life Pharmacy storefront

Run `npm ci` and `npm run dev` to open the Next.js storefront at http://localhost:3000. Run `npm run build` to export static files into `out/`. Use `npm start` to preview the export.

## Storefront changes

- The green storefront uses local Anton and DM Sans fonts, Lucide icons, a CSS bottle illustration and locally hosted WebP photography. See [photo sources](PHOTOS.md). The hero illustration is decorative and does not establish stock availability.
- [Homepage](src/app/page.tsx) links customers to medicine enquiries, delivery, pickup and product categories. [HomeGuide](src/components/home-guide.tsx) adds a three-step medicine list guide and expandable answers about availability, pricing, delivery and collection. The WhatsApp availability question appears while the number is unset.
- [ScrollStory](src/components/scroll-story.tsx) uses GSAP ScrollTrigger to move the bottle from the center of the hero to the right of Pharmacy care and then to the left of Daily essentials and fade the capsules. Lenis smooths wheel scrolling on the homepage. Motion reveals service links. Scrolling up reverses the bottle movement.
- [The route template](src/app/template.tsx) remounts on route changes. [Global CSS](src/app/globals.css) slides new content in from the right and fades it in over 400 ms. The header and footer stay outside the animation. The entrance also runs on initial load. Reduced motion disables the entrance, smooth scrolling and animated bottle journey.
- Customer pages omit design-preview labels and setup instructions. Category links prefill the enquiry field. Search prepares a WhatsApp message and does not check live inventory.

## Shop setup

Edit [shop.ts](shop.ts) and rebuild. It holds the verified business details and Google Maps `mapsUrl` for Life Pharmacy (Sector 143B, Noida), along with hours, delivery area and stock categories. Confirm the phone and WhatsApp number before publishing. Use ten-digit Indian numbers. A blank WhatsApp field falls back to the phone number. If neither is configured, search displays an enquiry for copying and sending is unavailable. Unconfirmed contact details stay hidden.

For teleconsultations, set the shop kind and populate the specialities list. The site has no database or order-processing server.

## Checks

Run `npm run lint`, `npm run typecheck`, `npm test` and `npm run build`. In the exported site, scroll down and back up on desktop and mobile. Open the FAQ with the keyboard, follow the guide to the order page, return home, and test a category link. Repeat navigation with reduced motion enabled.

## How to move the bottle yourself

Run `npm run dev` from `user-frontend`. Open the homepage, save a change and scroll from the top through **Daily essentials**. For a first experiment, change `pose(target, 8)` to `pose(target, -15)` and watch the final tilt change.

### How the effect works

1. **Draw the bottle once.** In [page.tsx](src/app/page.tsx), the stationary `.product` contains the capsules and one `.bottle`. CSS draws its lid and glass. Only the bottle travels between sections.
2. **Reserve space on opposite sides.** The care section contains a green `.care-stop` on the right with four decorative tablets and capsules drawn in CSS and the third section has a `.landing` on the left beside its heading. The grid rules in [globals.css](src/app/globals.css) keep those spaces clear of text. The surrounding `ScrollStory` must include all three sections so the bottle stays visible along the entire path.
3. **Measure the journey.** In [scroll-story.tsx](src/components/scroll-story.tsx), `center()` reads each element’s bounding rectangle. Each destination uses the same calculation for both axes, shown here for horizontal movement.

   ```ts
   x: () => center(target, "x") - center(product, "x")
   ```

   Subtracting the stationary parent’s center gives the distance to move in pixels. Measuring the moving bottle itself would count its previous movement again. The functions run again on ScrollTrigger refresh after a resize.
4. **Connect the timeline to scrolling.** GSAP starts at the top of the hero. The first two tweens run together because `"<"` starts the second tween alongside the first. The faster horizontal easing moves the bottle away from the text. The next three tweens shrink the bottle at the section divider, slide it from right to left through the gap, then enlarge it beside Daily essentials. Their durations of 0.34, 0.32 and 0.34 split the second half of the scroll. ScrollTrigger plays the same timeline backwards when you scroll up.
5. **Keep the other effects independent.** Lenis smooths wheel input. Motion reveals the service links. The GSAP timeline controls the bottle. The reduced-motion preference skips all three effects and leaves the bottle in the hero.

### Settings to try

| What to change | Where to edit | Example |
| --- | --- | --- |
| Final angle | `pose(target, 8)` | Use `0` for upright |
| Final size | Width multiplier in `pose()` | Change `0.68` to `0.55` to shrink both stops when width limits the size |
| Scroll response | `scrub: 0.32` | Try `0.6` for a longer catch-up or `true` for direct tracking |
| Finish earlier | `end: "center 32%"` | Use `"center 45%"` to finish when the destination center reaches 45% of the viewport height |
| Position | Grid columns on `.moving .range-heading` | Widen the first column to shift the left landing closer to the center. Check the mobile rule too |

### Extend the path to another section

Move the next section inside `ScrollStory`. Add an empty `<div className="next-stop" aria-hidden="true" />` beside its content and give it a grid column and a height in CSS. Select it alongside the existing targets, then set `endTrigger: nextStop` and append the following tween after the current final tween.

```ts
// Place this declaration before creating the timeline.
const nextStop = story.querySelector<HTMLElement>(".next-stop")!;

// Append this after the existing journey.to(...) chain.
journey.to(bottle, {
  ...pose(nextStop, 0),
  x: () => center(nextStop, "x") - center(product, "x"),
});
```

Each leg takes an equal share of the scroll distance by default. Adjust the tween durations if the sections have very different heights. Check that the space between stops stays clear of product cards and links. Test a narrow phone screen, resize halfway through, scroll back to the hero and enable reduced motion.

## Mobile checks

The compact menu appears at 1050 CSS pixels and below. Keep the header icon selectors scoped to direct children of `.tools` so they do not shrink or hide the menu links. Each menu row is at least 48 pixels tall. In landscape, scroll the panel to reach Contact. Tap outside or press Escape to dismiss.

When changing the homepage, check the hero at 320, 360, 390 and 430 pixels wide. Check the side-to-side bottle path with the phone rotated. Test category selection, enquiry submission and the FAQ using touch. Confirm that no page scrolls sideways.
