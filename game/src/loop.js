// Gobble Dash — the game loop and state machine: title, play,
// paused and end. It owns the canvas, the frame timing and the
// wiring between input, course, sound and paint. Nothing here
// draws or simulates; the modules do, this only drives them.
import { VIEW, COURSE } from './config.js';
import { makeInput } from './input.js';
import { makeAudio } from './audio.js';
import { makeCourse, updateCourse } from './course.js';
import { drawFrame } from './paint.js';
import { parseShot, buildShotCourse } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW.width;
canvas.height = VIEW.height;

const input = makeInput(canvas);
const audio = makeAudio();
const shot = parseShot();

const game = {
  state: 'title', // title | play | paused | end
  course: null,
  best: 0,
  seed: 1,
};

try {
  game.best = Number(window.localStorage.getItem('gobble-dash-best') || 0) || 0;
} catch {
  game.best = 0;
}

function saveBest() {
  try {
    window.localStorage.setItem('gobble-dash-best', String(game.best));
  } catch {
    // Private mode or no storage: the best score just does not persist.
  }
}

function startRun(seed) {
  game.course = makeCourse(seed);
  game.state = 'play';
}

function endRun() {
  game.state = 'end';
  const m = Math.floor(game.course.distanceM);
  if (m > game.best) {
    game.best = m;
    saveBest();
  }
}

function playEvents(events) {
  for (const e of events) {
    if (e === 'pickup') audio.pickup();
    else if (e === 'pie') {
      audio.pickup();
      audio.gobble();
    } else if (e === 'hit') audio.thud();
    else if (e === 'grunt') audio.grunt();
    else if (e === 'stage') audio.gobble();
    else if (e === 'escaped') audio.fanfare();
    else if (e === 'caught') audio.thud();
  }
}

// A screenshot state freezes the frame: no loop, no input.
if (shot) {
  game.course = buildShotCourse(shot.shot, shot.seed);
  game.state = shot.shot === 'start' ? 'title' : shot.shot === 'play' ? 'play' : 'end';
  if (shot.shot === 'play') {
    // The scripted run already advanced the course; freeze it.
    drawFrame(ctx, game);
  } else {
    drawFrame(ctx, game);
  }
  document.title = `Gobble Dash — ${shot.shot}`;
} else {
  game.course = makeCourse(1);
  let last = performance.now();

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;

    if (input.mutePressed) {
      audio.toggleMute();
    }

    if (game.state === 'title') {
      if (input.jumpPressed || input.clicked || input.restartPressed) {
        audio.click();
        startRun((Math.random() * 1e9) | 0);
      }
    } else if (game.state === 'play') {
      if (input.pausePressed) {
        game.state = 'paused';
      } else {
        const outcome = updateCourse(game.course, input, dt);
        playEvents(game.course.events);
        if (outcome) {
          if (outcome === 'escaped') audio.fanfare();
          endRun();
        }
      }
    } else if (game.state === 'paused') {
      if (input.pausePressed) {
        game.state = 'play';
      }
    } else if (game.state === 'end') {
      if (input.restartPressed || input.clicked) {
        audio.click();
        startRun((Math.random() * 1e9) | 0);
      }
    }

    drawFrame(ctx, game);
    input.consumeFrame();
    requestAnimationFrame(frame);
  }

  requestAnimationFrame(frame);
}
