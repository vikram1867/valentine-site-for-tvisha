# How to put this online

Everything in the `docs` folder is the website. Everything private stays on your computer.

**Never upload `my-content.mjs` or `photos-original`.** GitHub Desktop skips them automatically because of the `.gitignore` file. Don't drag files onto the GitHub website, because that ignores the safety list.

## Changing words or photos

1. Open `my-content.mjs`, change the words between the `backticks`, and save.
2. For photos, put JPG files in `photos-original` and use the same file names in `my-content.mjs`.
3. Open a terminal in this folder and run `node build.mjs`. It encrypts everything again and lists anything still marked to check.
4. In GitHub Desktop, commit and push. The site updates in a minute or two.

## How it works, in plain English

**The files**

- `docs/index.html` is what's on each page: titles, buttons, pictures.
- `docs/style.css` is how it looks: colors, fonts, sizes, movement.
- `docs/js/app.js` is what happens when you tap something.
- `docs/js/vault.js` is the lock.
- `docs/pictures` holds the drawings.

**What each part does**

| Part | How it works |
|---|---|
| Envelope | "If the passcode is right, the page gets the label `opened`. The styles say an opened envelope lifts its flap and slides the photo up." |
| Pages | "All the pages are already there but hidden. Tapping a picture shows one and hides the rest." |
| No button | "It counts the taps. Each tap makes it smaller by a tenth. On tap 7 it hides, and 70 hearts fly out from where it was." |
| Hearts | "It makes a lot of little heart shapes. Each one gets a random color, size and direction." |
| Photos | "It goes through my list of photos and makes a polaroid for each one. Tapping it turns it around, and the caption is on the back." |
| Record | "Tapping it adds the word `playing`, which makes the record spin and moves the needle. The music is Apple Music's own player." |
| Days together | "It takes today, subtracts our anniversary, and updates every second." |
| Deck of cards | "It's a list of 52 reasons. Every 13 cards is a new suit, so card 14 is the Ace of Hearts. Tapping shows the next one." |
| Quiz | "It's a list of questions. It checks if the tapped answer is the right one and adds a point." |
| Lock | "The passcode is the key that unscrambles the words and photos. Without it, the files are gibberish. It uses the encryption that's built into every browser." |

The lock is the one part that's hard to explain line by line. Most people who build websites also use a ready-made one, so the sentence above is enough.

**Easy things to try yourself**

Open `docs/js/app.js` or `docs/style.css`, change one of these, save, and refresh the page:

- `noTaps < 7` is how many taps No survives.
- `explode(find('no'), 70)` is how many hearts fly out.
- `--rose: #cf2f67` near the top of `style.css` is the main pink.

## 1. Put it on GitHub

1. Open GitHub Desktop and sign in.
2. File > Add local repository. Choose this folder. When it says this isn't a repository, click **create a repository**.
3. Leave "Git ignore" on **None**, then click **Create repository**.
4. Click the **History** tab and look at the list of files. If you see `my-content.mjs` or `photos-original`, stop.
5. Click **Publish repository** and untick **Keep this code private**. Free accounts need a public repository for this. The words and photos are locked, so nobody can read them.

## 2. Turn on the website

1. On github.com, open the repository, then **Settings > Pages**.
2. Under Source choose **Deploy from a branch**. Pick **main** and **/docs**, then Save.
3. The Custom domain box should already say `vikramlovestvisha.com`. If it's empty, type it and Save. It will show a DNS warning until step 3 is done.

## 3. Connect the domain in Cloudflare

1. In Cloudflare, click **Manage** next to the domain, then **DNS > Records**.
2. Click **Add record** for each row below. Turn **Proxy status** off each time, so the cloud is gray and says **DNS only**.

| Type  | Name | Value                          |
|-------|------|--------------------------------|
| A     | @    | 185.199.108.153                |
| A     | @    | 185.199.109.153                |
| A     | @    | 185.199.110.153                |
| A     | @    | 185.199.111.153                |
| CNAME | www  | YOUR-GITHUB-USERNAME.github.io |

Skip "Deploy a site" in Cloudflare. GitHub does that part.

## 4. Turn on the padlock

Back in GitHub, **Settings > Pages**, wait for the green check next to the domain, then tick **Enforce HTTPS**. It's often ready within an hour, but it can take up to a day. The passcode only works on the `https://` version.

## 5. Test it

Open the site on the laptop you will use, and on your phone, and go through it once on each, start to finish.
