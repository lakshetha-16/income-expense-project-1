# Build Guide (follow in order, commit after each step)

## Day 1 - Setup + HTML
1. Create folder, `git init`, open in VS Code.  Commit: "Initial commit: project files"
2. Read index.html line by line. Ask yourself: why <label for=id>? why novalidate? why role="alert"?
3. Open in browser (Live Server). You should see an unstyled but complete page.
   Commit: "Add semantic HTML structure"

## Day 2-3 - CSS (mobile first)
1. Read style.css. Change one variable (--primary) and watch what changes.
2. Write the TODO media queries yourself (600px, 1024px).
3. Check in DevTools device mode: 375px, 768px, 1280px. No horizontal scrolling allowed.
4. Tab through the page with the keyboard: every control needs a visible focus ring.
   Commit: "Add responsive layout" / "Add hover and focus states"

## Day 3-5 - JavaScript (do the TODOs in this order)
Order matters; each step is testable on its own:
 1. TODO 1-2 storage  -> test: localStorage.setItem in console, reload
 2. TODO 3-4 validation
 3. TODO 5 + 9 add transaction (console.log first, render later)
 4. TODO 7-8 render summary + list  -> now Add works visibly
 5. TODO 6 + 10 delete
 6. TODO 11 filter
 Commit after each one, e.g. "Add form validation".

## Verify before moving on (common mistakes)
- Amount is a STRING from the form. "100" + "50" = "10050". Convert with Number().
- Forgot e.preventDefault() -> page reloads and data seems to vanish.
- Not saving after delete -> deleted item returns on refresh.
- Rendering without clearing the list first -> duplicate rows.
- Adding delete listeners to each button inside the loop -> use event delegation.
- Empty state not shown after deleting the last item.
- Balance shows NaN -> some amount is not a number.
- Floating point: 0.1 + 0.2. Round for display (formatCurrency does this).

## Test checklist
[ ] Empty form shows an error for every field
[ ] Amount 0, -5, "abc" rejected
[ ] Add income then expense: totals + balance correct
[ ] Delete updates the cards immediately
[ ] Refresh keeps data
[ ] Filter works; empty state shows when filter has no results
[ ] Works at 375 / 768 / 1280 px

## Bonus (only after core works, +10 marks max)
Dark mode (toggle a class on <body>, swap CSS variables, save choice to localStorage),
CSV export (Blob + URL.createObjectURL), category totals (reduce into an object),
currency API (fetch + async/await + try/catch).

## GitHub + Deployment
1. github.com -> New repository "expense-tracker" (public, no README)
2. In VS Code terminal:
   git branch -M main
   git remote add origin https://github.com/<your-username>/expense-tracker.git
   git push -u origin main
3. Repo -> Settings -> Pages -> Source: "Deploy from a branch" -> main / (root) -> Save
4. After ~1 minute the link appears: https://<your-username>.github.io/expense-tracker/
5. Put that link in README, take 3 screenshots (mobile/tablet/desktop) into /screenshots, commit, push.

## Viva prep: be able to explain
- Why event delegation? What does e.preventDefault() do?
- Difference between const/let; map vs filter vs reduce
- What does JSON.stringify/parse do and why does localStorage need it?
- Why is calculateTotals a "pure function"?
- Why mobile-first CSS?

---
# STUDY NOTES FOR THE COMPLETE VERSION (read before submitting)
This version is complete, so your job now is to UNDERSTAND it and make it yours.
Suggested method: delete a function, rewrite it from memory, compare, fix.

Be ready to explain in the viva:
1. render(): why do we redraw everything from `transactions` instead of editing single rows?
2. Why Number(data.amount)? What would happen without it?
3. Why createElement + textContent instead of innerHTML? (XSS)
4. Event delegation on the <ul>: how does e.target.closest('[data-id]') find the button?
5. try/catch in loadTransactions: what could go wrong with JSON.parse?
6. PERSIST flag: what changes when it is false? (history disappears on reload)
7. toLocaleDateString('en-CA') vs toISOString(): why does the date default use local time?
8. :root[data-theme="dark"]: how do CSS variables make dark mode cheap?
9. Which array methods are used? (filter, reduce, map, sort, find, forEach, Object.entries)
10. Mobile-first: why are media queries min-width?

Do before submitting:
- Change colours, wording and categories so it is your own design.
- Fill the README "How AI was used" honestly.
- Make 8-10 commits for the features (not one big commit).
