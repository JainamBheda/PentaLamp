# Thought process

## Design direction

In a saree shop you don't browse a grid. You point at a saree and someone opens it for you. The listing starts from that: eight sarees hang from a brass rail, one for each weave, with their own borders, pallu and tassels. Pointing at one makes it sway and spreads its pleats, while the others squeeze up to make room. Choosing it shows every saree in that weave, so the first thing on the page is also the main filter.

It took three versions. The first stacked the sarees as folded, horizontal bars, which looked like progress bars and hid the best part of a saree, its fall. The second hung them vertically, but with drawn patterns. The third uses real cloth, including a 19th century bandhani sari from Gujarat and gold brocade from the Cleveland Museum of Art's public domain collection. A script cuts flat pieces from photographs of fabric, lays them out as body, border and pallu, then folds and lights them. Heavy silk falls in broad, shiny folds and chiffon in fine ones.

Each saree is drawn twice from the same cloth, gathered and opened out. As it widens, one picture fades into the other, so the folds appear to open.

The name gave the second idea. Panch deep means five lamps, the logo has five petals, and the brief has five screens. Each screen lights one more petal, so the logo doubles as a progress marker, and paying lights the last one.

- **Colour.** Black and white from the request, with the logo's flame orange kept for the main action on each screen. Strong colour comes from the sarees.
- **Texture.** Real fabric where it is the subject: the rail, and the length of cloth under each weave's name. Smaller trims, such as card borders and coupon stubs, are drawn in code as SVG, so they stay sharp and cost almost nothing to load.
- **Phones first.** A long saree squeezed onto a phone would look wrong, so phones get their own shorter drapes on two rails, about 110 KB for all eight. The opened-out pictures load only when someone reaches for a saree, and the chosen one spreads over its neighbours because there is no spare width.
- **Type.** Rozha One for headlines, because its heavy strokes look like painted shop signs. Anek Latin for everything else, because prices need to be easy to read.
- **Calm where it matters.** Checkout drops the fabric. It is white, plain and quiet, with one bright button.

## Key decisions

**The variant is the blouse piece.** A saree is one size, and the blouse is what varies. Shoppers choose unstitched cloth or a stitched size from 34 to 42, and some sizes are sold out.

**A coupon is put on hold, not dropped.** If the bag falls below a coupon's minimum, the bag says why and keeps the coupon. Add the saree back and it applies again. Removing it silently would look like a pricing mistake.

**Free delivery is judged before the coupon.** The brief says free above ₹999, so ₹999 exactly still pays ₹49. The test uses the bag value after product discounts but before the coupon. Otherwise applying a coupon could add a delivery fee.

**Cash on delivery looks at the final amount.** It is the amount the delivery person would collect. When cash isn't allowed, it stays visible with the reason.

**Pay always says what is missing.** The button shows the exact amount, and a line below it explains why it is disabled, such as "Choose your bank."

**Double taps are blocked twice.** The screen behind the processing state can't be used, and a flag is set in the same instant as the first tap, before React redraws. A test fires two clicks together and checks for one order.

**Card details are never kept.** They live in the form's memory and are gone when you leave. The mock gateway gets only the last four digits. Browser autofill is turned off for the card fields, so a real card isn't filled in by accident.

## Trade-offs

- **The catalogue is a file.** It is fetched like an API, with a short wait so the loading state can be seen. All 32 sarees load at once, which would need paging in a larger shop.
- **Filtering happens in the browser.** It is instant at this size, and the filters live in the link so they can be shared.
- **Saved addresses live in the browser.** Without accounts, there is nowhere else for them.
- **The sarees on the rail are composites.** Where I couldn't find a free photo of a whole saree in a weave, I combined the closest real cloths. The Kasavu border, for example, is gold from an Aurangabad sari. The [credits](PHOTO-CREDITS.md) list every piece.
- **Photos are stock.** They are free images of real sarees. The weave names are a best reading of each photo, and the names, prices and labels are invented. Panchdeep would replace all of them with its own.
- **Some second photos are close-ups** cropped from the same picture, because a matching second angle wasn't always available.

## What I would improve with more time

1. A page for each saree, with a zoom to see the weave and a drape video.
2. Stock counts, so two people can't buy the last piece.
3. Hindi and Gujarati. Anek, the body typeface, also comes in both scripts.
4. Testing with Panchdeep's customers, especially whether people understand that the hanging sarees can be tapped.
5. Checks on real phones and with a screen reader. So far it has been tested in desktop Chromium at phone sizes and with automated accessibility checks.

## Use of AI

This was built with Claude Code, which wrote most of the code and text from the brief and the direction above. The commits it made are marked with a co-author line.
