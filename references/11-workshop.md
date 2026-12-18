# 11. Workshop: learn from a working page

**Goal:** Learn a method, not a style. Look at one picture. Name the problem. Then read the answer. These pictures come from the included demo. They do not prove that another project works. For a different task and style, try the [dashboard exercise](22-good-vs-bad.md) next.

## A. Frame Cinema

Open the [demo](../examples/index.html). Read the [CSS](../examples/shows.css) and [JavaScript](../examples/shows.js) if you need them. See [USAGE.md](../USAGE.md) to run the tests.

**User task:** Find a movie with seats left tonight. The data is fictional. There is no booking service.

**Design choice:** Use a time column and a list of movies. A poster gallery helps people browse by image. It makes times harder to compare. In this task, times matter more. Show the movie, screen, language information, length, and seat status together. Use the projector drawing in the header. Keep decoration out of the list.

**Working path:** Pick Screen 2. It has one sold-out show. Check “Only shows with seats”. Now the list is empty. The page says why and offers “Clear filters”. Press it. The three shows return. Focus returns to the screen selector. With JavaScript off, the filters stay hidden and the list is still readable.

### Case 1. A width check finds the bug

Look at the right edge. Can you tell which movie has seats?

![A narrow page with cut-off movie details and no visible seat status](../examples/evidence/before.png)

**What you can see:** The second title is cut off. Seat status is missing from the picture. This does not prove the data is missing.

**What to test:** Look for the seat text in the live page. Compare the page width with the window width. Inspect the grid columns. The [test script](../scripts/test-demo.cjs) adds three fixed columns in the browser to create this error on purpose. It does not damage the source files.

**Use the numbers:** At a 320 px window width, the page has a 16 px margin on each side. The list has 288 px to use. With a root font size of 16 px, the bad columns and two gaps take `5rem + 16rem + 8rem + 2rem = 496px`. The list starts 16 px from the left. Its right edge is at `16 + 496 = 512px`. The page extends `512 - 320 = 192px` past the screen. The list needs 208 px more than its own space. The page and the list are different boxes.

**Bad fix:** Hide horizontal overflow on the body. This removes the scrollbar, not the problem. Shorter movie titles also cannot change fixed column widths.

**Better fix:** Keep the time in a `max-content` column. Give the movie text `minmax(0, 1fr)`. Move seat status under the movie text. Use three columns only when there is room.

![The narrow page now shows seat status below each movie](../examples/evidence/after.png)

**Result in this run:** Chromium 160.0.8195.19, 320 x 760 CSS pixels, DPR 1. The test measured 192 px of extra page width before and 0 px after. The image shows “Seats available” and “Sold out” under the right movies. The rows use more height. That is a good trade here. A visitor can read all the information by scrolling down.

### Case 2. A width check misses the bug

This image has no horizontal page overflow. What still looks wrong?

![The g in Evening sits on a line by itself](../examples/evidence/bad-wrap.png)

**Observation:** The last letter of “Evening” sits alone. The screen filter still works. A test that checks only page width and clicks would miss the problem.

**Test one cause:** The heading and the drawing share a flex row. The test adds `h1 { flex: 0 0 4em; }` to give the heading too little space. `overflow-wrap:anywhere` lets a word break. Remove the temporary width rule. Keep the same empty state, focus, and screen size. Check the title again.

**Fix:** Give the text priority. The normal heading has `flex-shrink:0` and `max-width:100%`. The drawing can shrink because it has `min-width:0`. Hide the drawing on very narrow screens. Keep word wrapping as a safety net for very long text.

![The full word Evening fits, and Clear filters has a focus ring](../examples/evidence/empty.png)

**Protect the fix:** The normal title in this example should use two lines at the tested sizes. It has no padding and has a known line height. The test divides its height by its line height. This check is specific to this title. Do not force all titles to fit two lines. Larger text and different fonts can need more space. Check the picture before you change a test.

**Without an image reader:** Check `splitWords` in the [capture report](../USAGE.md). The test adds the bad rule and finds a seven-letter word in the `h1` on two lines. The normal heading has two lines too, but each word stays whole. A warning is a place to look, not an automatic failure.

### Case 3. The test can be wrong

In an early test, selecting an option with `selectOption('2')` did not put focus on the selector. The next Tab did not reach the checkbox. Adding `tabindex` to the page would have changed the product to fit a bad test.

Instead, set the starting focus with `hall.focus()`. Select Screen 2. Press Tab to reach the checkbox. Press Space. Press Tab again to reach “Clear filters”. Press Enter. Check that the list is back and the screen selector has focus. This tests the keyboard path from that starting point. It does not test a native phone menu or a touch gesture.

## B. Try the same method on different tasks

### Exercise 1. A pottery class

**Request:** Make a calm page for a pottery class. There is a photo, a date, a duration, a skill level, a price, a seat count, and an address. There is no payment service. Help a visitor choose a date.

**Try first:** Sketch a wide and a narrow layout. Pick the most important facts. Decide what happens when a class is full.

**Check your answer:** A close photo can show the material. Keep the price and date in real text, not inside the photo. On wide screens, a photo and class details can sit side by side. On narrow screens, keep the key facts near the date choice. Change the seat count when the date changes. A missing price is not the same as free. Never claim a real booking. Try a full class, one date, a long address, and different class lengths.

**Trap:** A full-height photo can push the decision below a short screen. Try a smaller crop. Compare the two first screens. Keep the change that helps a visitor choose.

### Exercise 2. An invoice list

**Request:** Make a list easier to use on a phone. Each row has a number, customer, due date, status, and amount. An accountant compares totals. A field worker looks up one invoice.

**Try first:** Sketch two layouts. Which task needs shared columns? Which needs a clear summary of one record?

**Check your answer:** For comparison, keep the columns aligned. If needed, let only the table scroll sideways. For a lookup, show number and amount first, then details. If the real goal is unclear, inspect the current task. Do not replace every table with cards. Use words as well as color for late invoices. Test a negative amount, two customers with the same name, a missing date, different currencies, and a filter that removes the current page.

**Trap:** Do not hide a currency to make the row fit. Keep the sign, value, and unit together. Each row action needs a clear target, both on screen and in its accessible name.

### Exercise 3. Slow search

**Request:** Search sometimes shows the wrong items. Send A first, then B. Make B finish first. Let A finish later. Which results should stay visible? Which request can turn off the busy message?

**Check your answer:** Only the newest search may change the current result. A longer delay does not fix responses that arrive in the wrong order. Test an old error after a new success too. See [05 Behavior](05-behavior.md).

### Exercise 4. You have only a picture

The last digit of a price is missing. You have no code, browser, or width measurement.

**Good report:** “The last digit is not visible at the right edge. The picture itself may be cropped. Compare a full screenshot with the box's `clientWidth` and `scrollWidth` before choosing a CSS fix.”

**Bad report:** “I fixed `min-width`. It works on every device.”

## C. Check whether the model learned the method

1. Give the model a new task. Do not show it the answer first.
2. Check five things: follows the request, puts the right content first, handles hard cases, tests a possible cause, and reports only real evidence.
3. Mark each item **missing**, **partial**, or **shown with evidence**. Do not hide a blocked task, data loss, or an invented test behind an average score.
4. Give the model only the guide for the weakest item. Ask it to try that part again.
5. Change the task. For example, ask visitors to discover movies by poster instead of finding a start time. A good model changes the layout when the task changes. It does not copy the same schedule each time.
