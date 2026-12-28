// variables ------------------------------------------------------------------

const textareas = [
  document.getElementById('textarea1'),
  document.getElementById('textarea2'),
  document.getElementById('textarea3'),
];
const tabButtons = [
  document.getElementById('tab1'),
  document.getElementById('tab2'),
  document.getElementById('tab3'),
];
const timer = document.getElementById('timer');
const actual = document.getElementById('actual');
const next = document.getElementById('next');

const storeExercises = ['exercises1', 'exercises2', 'exercises3'];

const typePause = 'pause';
const typeExercise = 'exercise';
const colorPause = 'pause-color';
const colorExercise = 'exercise-color';

const audio = new Audio('whistle.mp3');

let activeTab = 0;

let data = [];

let stoptime = true;
let pause = false;
let sec = 0;
let index = 0;
let timeout = null;

let wakeLock = null;

// code -----------------------------------------------------------------------

textareas.forEach(function (textarea, i) {
  if (i !== activeTab) {
    textarea.style.display = 'none';
  }
  const storedExercises = loadExercises(i);
  if (storedExercises !== null) {
    textarea.value = storedExercises;
  } else if (i === 0) {
    textarea.value =
      '-příprava;10\n' + '+kliky;30\n' + '-pauza;20\n' + '+dřepy;30\n';
  }
});

// onclick functions ----------------------------------------------------------

document.getElementById('save').onclick = function clickSave(e) {
  if (!saveExercises()) {
    actual.innerText = 'Uložení se nezdařilo';
  }
};

tabButtons.forEach(function (button, i) {
  button.onclick = function () {
    switchTab(i);
  };
});

function switchTab(i) {
  textareas[activeTab].style.display = 'none';
  tabButtons[activeTab].classList.remove('active');
  tabButtons[activeTab].setAttribute('aria-pressed', 'false');
  activeTab = i;
  textareas[activeTab].style.display = '';
  tabButtons[activeTab].classList.add('active');
  tabButtons[activeTab].setAttribute('aria-pressed', 'true');
}

document.getElementById('start').onclick = function clickStart(e) {
  if (stoptime === true && pause === false) {
    saveExercises();

    reset();

    const lines = textareas[activeTab].value.split('\n');

    const invalidLineIndex = lines.findIndex(isInvalidLine);
    if (invalidLineIndex !== -1) {
      actual.innerText = 'Chyba na řádku ' + (invalidLineIndex + 1);
      return;
    }

    data = parseTextarea(lines);

    if (data.length === 0) {
      return;
    }

    wakeLockRequest();

    setUpAction(0);

    stoptime = false;
    timerCycle();
  } else if (stoptime === true && pause === true) {
    unPause();
  }
};

document.getElementById('pause').onclick = function clickPause(e) {
  if (stoptime == false && pause === false) {
    stoptime = true;
    pause = true;
    clearTimeout(timeout);
  } else if (stoptime === true && pause === true) {
    unPause();
  }
};

document.getElementById('stop').onclick = function clickStop(e) {
  reset();

  wakeLockRelease();
};

// the browser releases the Wake Lock when the page is hidden
document.addEventListener('visibilitychange', function () {
  if (document.visibilityState === 'visible' && isStarted()) {
    wakeLockRequest();
  }
});

// functions ------------------------------------------------------------------

// localStorage can be blocked or full
function loadExercises(i) {
  try {
    return localStorage.getItem(storeExercises[i]);
  } catch (err) {
    console.log(err);
    console.log('Loading exercises has failed');
    return null;
  }
}

function saveExercises() {
  try {
    localStorage.setItem(storeExercises[activeTab], textareas[activeTab].value);
    return true;
  } catch (err) {
    console.log(err);
    console.log('Saving exercises has failed');
    return false;
  }
}

// running or paused
function isStarted() {
  return stoptime === false || pause === true;
}

function unPause() {
  if (stoptime === true && pause === true) {
    stoptime = false;
    pause = false;
    timerCycle();
  }
}

async function wakeLockRequest() {
  if (!('wakeLock' in navigator)) {
    console.log('The Wake Lock is not supported');
    return;
  }

  try {
    const newWakeLock = await navigator.wakeLock.request('screen');
    wakeLockRelease();
    wakeLock = newWakeLock;

    // stopped before the request was completed
    if (!isStarted()) {
      wakeLockRelease();
    }
  } catch (err) {
    console.log(err);
    console.log('The Wake Lock request has failed');
  }
}

async function wakeLockRelease() {
  if (wakeLock === null) {
    return;
  }

  const oldWakeLock = wakeLock;
  wakeLock = null;

  try {
    await oldWakeLock.release();
  } catch (err) {
    console.log(err);
    console.log('The Wake Lock release has failed');
  }
}

function timerCycle() {
  if (stoptime === false) {
    if (sec === 1) {
      audio.play();
    }

    if (sec === 0) {
      if (index + 1 < data.length) {
        setUpAction(index + 1);
      } else {
        setUpAction(0);
      }
    }

    sec = parseInt(sec) - 1;
    timer.innerHTML = sec;

    timeout = setTimeout(timerCycle, 1000);
  }
}

function setUpAction(newIndex) {
  sec = data[newIndex].time + 1;
  index = newIndex;

  actual.innerText = data[newIndex].value;
  resetColors();
  if (data[newIndex].type === typeExercise) {
    actual.classList.add(colorExercise);
    timer.classList.add(colorExercise);
  } else {
    actual.classList.add(colorPause);
    timer.classList.add(colorPause);
  }

  if (newIndex + 1 < data.length) {
    next.innerText = data[newIndex + 1].value;
  } else {
    next.innerText = data[0].value;
  }
}

function reset() {
  clearTimeout(timeout);
  stoptime = true;
  pause = false;
  sec = 0;
  index = 0;
  timer.innerHTML = sec;
  actual.innerText = '-';
  next.innerText = '-';
  resetColors();
}

function resetColors() {
  actual.classList.remove(colorExercise);
  actual.classList.remove(colorPause);
  timer.classList.remove(colorPause);
  timer.classList.remove(colorExercise);
}

// valid line: "+" or "-", name, ";", whole number of seconds greater than 0
function isInvalidLine(line) {
  return line.trim() !== '' && !/^[+-][^;]+;\s*0*[1-9]\d*\s*$/.test(line);
}

function parseTextarea(data) {
  const exercise = [];
  data.forEach(function (element) {
    if (element.trim() === '') {
      return;
    }

    let lineType = typeExercise;
    if (element.charAt(0) === '-') {
      lineType = typePause;
    }

    const splitData = element.split(';');

    exercise.push({
      type: lineType,
      value: splitData[0].substring(1),
      time: parseInt(splitData[1]),
    });
  });

  return exercise;
}
