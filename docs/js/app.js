import { unlock, openPhoto } from './vault.js';

// ---------- small helpers ----------
let words;   // everything private, once the passcode opens it
const find = id => document.getElementById(id);
const wait = seconds => new Promise(done => setTimeout(done, seconds * 1000));
const random = (from, to) => from + Math.random() * (to - from);

// Makes a new piece of the page, like a paragraph with words in it
function make(tag, text = '', className = '') {
  const piece = document.createElement(tag);
  piece.textContent = text;
  piece.className = className;
  return piece;
}
async function showPhoto(img, name) {
  img.src = await openPhoto(name);
}
function addParagraphs(box, text) {
  for (const paragraph of text.split('\n\n')) {
    box.append(make('p', paragraph, paragraph.length < 60 ? 'short' : ''));
  }
}


// ---------- hearts ----------
// Each heart is a tiny shape with a random color, size and direction. style.css makes it move.
const colors = ['#cf2f67', '#f3a6be', '#ffd0de', '#ffffff', '#6b1233'];

function addHeart(x, y, goX, goY, seconds) {
  const heart = make('i', '', 'heart');
  heart.style.left = x + 'px';
  heart.style.top = y + 'px';
  heart.style.width = heart.style.height = random(12, 32) + 'px';
  heart.style.background = colors[Math.floor(random(0, colors.length))];
  heart.style.animationDuration = seconds + 's';
  heart.style.setProperty('--goX', goX + 'px');
  heart.style.setProperty('--goY', goY + 'px');
  heart.style.setProperty('--turn', random(-200, 200) + 'deg');
  document.body.append(heart);
  setTimeout(() => heart.remove(), seconds * 1000);
}

// Hearts fly out from the middle of a button
function explode(button, howMany) {
  const box = button.getBoundingClientRect();
  for (let i = 0; i < howMany; i++) {
    addHeart(box.left + box.width / 2, box.top + box.height / 2, random(-190, 190), random(-230, 190), random(0.7, 1.5));
  }
}

// Hearts fall from the top of the whole screen
async function rainHearts() {
  for (let i = 0; i < 150; i++) {
    addHeart(random(0, innerWidth), -30, random(-60, 60), innerHeight + 80, random(2, 4));
    addHeart(random(0, innerWidth), -30, random(-60, 60), innerHeight + 80, random(2, 4));
    await wait(0.02);
  }
}


// ---------- the envelope ----------
find('form').onsubmit = async event => {
  event.preventDefault();
  find('open').disabled = true;
  find('error').textContent = '';
  find('form').classList.remove('shake');

  try {
    words = await unlock(find('code').value);
    if (words) {
      await fillPages();
      find('code').blur();
      find('envelope').classList.add('opened');
    } else {
      find('error').textContent = 'Wrong key, right girl. Try again, gorgeous.';
      find('form').classList.add('shake');
    }
  } catch {
    find('error').textContent = "Something didn't load. Refresh the page and try again.";
  }
  find('open').disabled = false;
};

find('showCode').onclick = () => {
  const hidden = find('code').type === 'password';
  find('code').type = hidden ? 'text' : 'password';
  find('showCode').textContent = hidden ? 'Hide' : 'Show';
};

find('next').onclick = () => {
  find('envelope').hidden = true;
  location.hash = 'question';
};


// ---------- moving between pages ----------
// Every page is already here but hidden. The word after # in the address says which one to show.
function showPage() {
  if (!words) return;
  const name = location.hash.slice(1) || 'question';
  for (const page of document.querySelectorAll('.page')) page.hidden = page.id !== name;
  scrollTo(0, 0);
  document.querySelector('#' + name + ' h1').focus();
}
window.onhashchange = showPage;
history.replaceState(null, '', location.pathname);   // always start at the envelope


// ---------- yes or no ----------
let noTaps = 0;

find('no').onclick = () => {
  noTaps = noTaps + 1;
  if (noTaps < 7) {
    find('no').style.setProperty('--size', 1 - noTaps * 0.1);
  } else {
    explode(find('no'), 70);
    find('no').style.visibility = 'hidden';
  }
};

find('yes').onclick = async () => {
  find('yes').disabled = true;
  rainHearts();
  await wait(2.5);
  location.hash = 'home';
  find('yes').disabled = false;
};


// ---------- home ----------
find('hiddenHeart').onclick = () => {
  explode(find('hiddenHeart'), 30);
  find('heartNote').showModal();
};
find('closeHeart').onclick = () => find('heartNote').close();
find('seal').onclick = () => location.reload();   // starting over locks everything again


// ---------- photos ----------
let photoNumber = 0;

function viewPhoto(number) {
  photoNumber = (number + words.photos.length) % words.photos.length;   // after the last one, go back to the first
  find('flipCard').classList.remove('flipped');
  find('photoCaption').textContent = words.photos[photoNumber].caption;
  showPhoto(find('bigPhoto'), words.photos[photoNumber].file);
  if (!find('photoViewer').open) find('photoViewer').showModal();
}
find('flipCard').onclick = () => find('flipCard').classList.toggle('flipped');
find('previousPhoto').onclick = () => viewPhoto(photoNumber - 1);
find('nextPhoto').onclick = () => viewPhoto(photoNumber + 1);
find('closePhoto').onclick = () => find('photoViewer').close();


// ---------- songs ----------
find('recordPlayer').onclick = () => {
  const playing = find('recordPlayer').classList.toggle('playing');
  find('playing').hidden = !playing;
  find('music').innerHTML = '';
  if (playing) {
    const player = make('iframe');
    player.title = 'Our playlist';
    player.allow = 'autoplay; encrypted-media';
    player.src = words.songs.player;
    find('music').append(player);
  }
};


// ---------- our story ----------
function updateCounter() {
  const now = new Date();
  const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const start = new Date(words.together + 'T00:00');
  const oneDay = 24 * 60 * 60 * 1000;
  find('days').textContent = Math.round((midnight - start) / oneDay);
  find('clock').textContent = `plus ${now.getHours()} hours, ${now.getMinutes()} minutes and ${now.getSeconds()} seconds`;
}


// ---------- the deck of cards ----------
const suits = ['spade', 'heart', 'diamond', 'club'];
const ranks = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
let cardNumber = -1;   // -1 means no card has been drawn yet

// The little number and suit in the corner of a card
function makeCorner(rank, suit) {
  const corner = make('span', rank, 'corner');
  const img = make('img');
  img.src = 'pictures/' + suit + '.svg';
  img.alt = suit;
  corner.append(img);
  return corner;
}

function drawCard(number) {
  cardNumber = (number + 52) % 52;   // after the last card, go back to the first
  const suit = suits[Math.floor(cardNumber / 13)];   // 13 cards in each suit
  const rank = ranks[cardNumber % 13];
  const reason = words.reasons[cardNumber];

  const card = make('span', '', 'card ' + suit);
  const size = reason.length > 250 ? 'small' : reason.length > 120 ? 'medium' : 'large';
  card.append(makeCorner(rank, suit), make('span', reason, 'reason ' + size), makeCorner(rank, suit));
  find('deck').innerHTML = '';
  find('deck').append(card);
  find('cardCount').textContent = `${cardNumber + 1} of 52`;
  find('cardControls').hidden = false;
}
find('deck').onclick = () => drawCard(cardNumber + 1);
find('nextCard').onclick = () => drawCard(cardNumber + 1);
find('previousCard').onclick = () => drawCard(cardNumber - 1);


// ---------- quiz ----------
let questionNumber = 0;
let score = 0;

function showQuestion() {
  const question = words.quiz[questionNumber];
  find('quizCount').textContent = `Question ${questionNumber + 1} of ${words.quiz.length}`;
  find('quizProgress').max = words.quiz.length;
  find('quizProgress').value = questionNumber;
  find('quizQuestion').textContent = question.q;
  find('reaction').textContent = '';
  find('nextQuestion').textContent = 'Next';
  find('nextQuestion').style.visibility = 'hidden';
  find('choices').innerHTML = '';
  question.choices.forEach((choice, number) => {
    const button = make('button', choice);
    button.onclick = () => answer(button, number === question.answer);
    find('choices').append(button);
  });
}

function answer(button, correct) {
  const question = words.quiz[questionNumber];
  for (const choice of find('choices').children) choice.disabled = true;
  find('choices').children[question.answer].classList.add('correct');
  find('reaction').textContent = correct ? question.right : question.wrong;
  find('nextQuestion').style.visibility = 'visible';
  if (correct) {
    score = score + 1;
    explode(button, 20);
  } else {
    button.classList.add('wrong');
  }
}

function showScore() {
  const total = words.quiz.length;
  const results = words.quizResults;
  find('quizCount').textContent = 'Your score';
  find('quizProgress').value = total;
  find('quizQuestion').textContent = `${score} out of ${total}`;
  find('choices').innerHTML = '';
  find('reaction').textContent = score === total ? results.high : score >= total / 2 ? results.mid : results.low;
  find('nextQuestion').textContent = 'Play again';
  if (score === total) rainHearts();
}

find('nextQuestion').onclick = () => {
  questionNumber = questionNumber + 1;
  if (questionNumber < words.quiz.length) {
    showQuestion();
  } else if (questionNumber === words.quiz.length) {
    showScore();
  } else {
    questionNumber = 0;
    score = 0;
    showQuestion();
  }
};


// ---------- putting the unlocked words and photos on the pages ----------
async function fillPages() {
  // data-words="home.title" in index.html means "put words.home.title here"
  for (const spot of document.querySelectorAll('[data-words]')) {
    const [page, name] = spot.dataset.words.split('.');
    spot.textContent = words[page][name];
  }

  addParagraphs(find('letterText'), words.letter);
  addParagraphs(find('heartText'), words.hiddenHeart.text);
  find('playlist').href = words.songs.link;

  words.photos.forEach((photo, number) => {
    const polaroid = make('button', '', 'polaroid');
    const img = make('img');
    img.alt = 'Photo ' + (number + 1);
    polaroid.append(img);
    polaroid.onclick = () => viewPhoto(number);
    find('scrapbook').append(polaroid);
    showPhoto(img, photo.file);
  });

  for (const moment of words.story.moments) {
    const item = make('div', '', 'moment');
    const text = make('div');
    if (moment.when) text.append(make('p', moment.when, 'when'));
    text.append(make('h2', moment.title), make('p', moment.text));
    item.append(text);
    if (moment.photo) {
      const img = make('img');
      img.alt = '';
      item.append(img);
      showPhoto(img, moment.photo);
    }
    find('timeline').append(item);
  }

  updateCounter();
  setInterval(updateCounter, 1000);
  showQuestion();

  await showPhoto(find('insidePhoto'), words.envelope.photo);
  await find('insidePhoto').decode();
}
