# GymEvolve18

GymEvolve18 includes workout plans, a health calculator and a shopping cart. The website files are under [public](public/). Tests live outside that directory.

## Check a workout plan

Open [the equipment plan](public/workout/equipment.html) or [the bodyweight plan](public/workout/no_equipment.html) from your local checkout in a browser.

1. Check that a beginner full-body workout appears before you touch either menu.
2. Choose Intermediate and Fat Loss. The heading should change and two exercise videos should appear.
3. Switch back to Beginner. The selected workout type should stay on Fat Loss.

Video playback requires an internet connection. Opening HTML files directly only checks the page logic. Sign-in requires a PHP server and database.

## Run cart tests

From the repository root with Node.js 22 installed, run

```sh
node --test tests/cart.test.cjs
```

These tests simulate the browser environment. They do not place orders or exercise a payment service.
