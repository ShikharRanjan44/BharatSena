const THEME_KEY = 'bharat-sena-theme';

function applyTheme(theme) {
  if (theme === 'dark') {
    document.documentElement.setAttribute('data-theme', 'dark');
  } else {
    document.documentElement.removeAttribute('data-theme');
  }
}

const storedTheme = localStorage.getItem(THEME_KEY);
if (storedTheme === 'dark' || storedTheme === 'light') {
  applyTheme(storedTheme);
}

const navWrap = document.querySelector('.nav-wrap');
if (navWrap) {
  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'theme-toggle';
  toggle.id = 'theme-toggle';

  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  toggle.textContent = isDark ? 'Light' : 'Dark';

  toggle.addEventListener('click', () => {
    const darkNow = document.documentElement.getAttribute('data-theme') === 'dark';
    const next = darkNow ? 'light' : 'dark';
    localStorage.setItem(THEME_KEY, next);
    applyTheme(next);
    toggle.textContent = next === 'dark' ? 'Light' : 'Dark';
  });

  navWrap.appendChild(toggle);
}

const menuToggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('.site-nav');

if (menuToggle && nav) {
  menuToggle.addEventListener('click', () => {
    const isOpen = nav.classList.toggle('open');
    menuToggle.setAttribute('aria-expanded', String(isOpen));
  });

  nav.querySelectorAll('a').forEach((item) => {
    item.addEventListener('click', () => {
      nav.classList.remove('open');
      menuToggle.setAttribute('aria-expanded', 'false');
    });
  });
}

document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener('click', (event) => {
    const targetId = link.getAttribute('href');
    if (!targetId || targetId === '#') {
      return;
    }

    const target = document.querySelector(targetId);
    if (!target) {
      return;
    }

    event.preventDefault();
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });

    if (nav?.classList.contains('open')) {
      nav.classList.remove('open');
      menuToggle?.setAttribute('aria-expanded', 'false');
    }
  });
});

const form = document.getElementById('volunteer-form');
const formStatus = document.getElementById('form-status');

if (form && formStatus) {
  form.addEventListener('submit', (event) => {
    event.preventDefault();

    if (!form.checkValidity()) {
      formStatus.textContent = 'Please complete all fields before submitting.';
      formStatus.style.color = '#b42318';
      return;
    }

    formStatus.textContent = 'Application received. Our coordinator will contact you in 3-5 working days.';
    formStatus.style.color = '#0d7f5f';
    form.reset();
  });
}

const revealItems = document.querySelectorAll('.reveal');

if (revealItems.length > 0) {
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.2 }
  );

  revealItems.forEach((item) => revealObserver.observe(item));
}

const counters = document.querySelectorAll('[data-count]');

if (counters.length > 0) {
  const countObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) {
          return;
        }

        const element = entry.target;
        const target = Number(element.getAttribute('data-count'));
        let current = 0;
        const increment = Math.max(1, Math.round(target / 80));

        const timer = setInterval(() => {
          current += increment;
          if (current >= target) {
            element.textContent = target.toLocaleString('en-IN');
            clearInterval(timer);
            return;
          }
          element.textContent = current.toLocaleString('en-IN');
        }, 20);

        observer.unobserve(element);
      });
    },
    { threshold: 0.4 }
  );

  counters.forEach((counter) => countObserver.observe(counter));
}

const profileForm = document.getElementById('profile-form');
const profileStatus = document.getElementById('profile-status');
const activeProfile = document.getElementById('active-profile');
const signOutBtn = document.getElementById('signout-btn');
const discussionForms = document.querySelectorAll('.discussion-form[data-topic]');

const PROFILE_USERS_KEY = 'bharat-sena-users';
const PROFILE_ACTIVE_KEY = 'bharat-sena-active-user';

function readUsers() {
  try {
    const raw = localStorage.getItem(PROFILE_USERS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function writeUsers(users) {
  localStorage.setItem(PROFILE_USERS_KEY, JSON.stringify(users));
}

function getActiveUser() {
  return localStorage.getItem(PROFILE_ACTIVE_KEY) || '';
}

function setActiveUser(username) {
  if (username) {
    localStorage.setItem(PROFILE_ACTIVE_KEY, username);
  } else {
    localStorage.removeItem(PROFILE_ACTIVE_KEY);
  }
}

function refreshProfileUI() {
  if (!activeProfile) {
    return;
  }
  const username = getActiveUser();
  activeProfile.textContent = username ? `Signed in as @${username}` : 'Not signed in';
}

function getDiscussionKey(topic) {
  return `bharat-sena-discussion-${topic}`;
}

function sanitizeText(value) {
  return String(value || '').replace(/[<>]/g, '').trim();
}

function createCommentId() {
  return `${Date.now()}-${Math.floor(Math.random() * 100000)}`;
}

function normalizeEntries(entries) {
  return entries
    .filter((entry) => entry && typeof entry === 'object')
    .map((entry) => {
      const id = sanitizeText(entry.id) || createCommentId();
      const name = sanitizeText(entry.name);
      const comment = sanitizeText(entry.comment);
      const replies = Array.isArray(entry.replies)
        ? entry.replies
            .filter((reply) => reply && typeof reply === 'object')
            .map((reply) => ({
              name: sanitizeText(reply.name),
              comment: sanitizeText(reply.comment)
            }))
            .filter((reply) => reply.name && reply.comment)
        : [];

      return { id, name, comment, replies };
    })
    .filter((entry) => entry.name && entry.comment);
}

function readDiscussion(topic) {
  try {
    const raw = localStorage.getItem(getDiscussionKey(topic));
    const parsed = raw ? JSON.parse(raw) : [];
    return normalizeEntries(Array.isArray(parsed) ? parsed : []);
  } catch {
    return [];
  }
}

function writeDiscussion(topic, entries) {
  localStorage.setItem(getDiscussionKey(topic), JSON.stringify(entries));
}

function renderDiscussionList(topic, listElement) {
  const entries = readDiscussion(topic);
  listElement.innerHTML = '';

  if (entries.length === 0) {
    const emptyItem = document.createElement('li');
    emptyItem.className = 'discussion-item';
    emptyItem.innerHTML = '<p>No comments yet. Be the first to share your view.</p>';
    listElement.appendChild(emptyItem);
    return;
  }

  entries.forEach((entry) => {
    const item = document.createElement('li');
    item.className = 'discussion-item';
    item.dataset.commentId = entry.id;

    const repliesMarkup = entry.replies.length
      ? `<ul class="sub-discussion-list">${entry.replies
          .map(
            (reply) =>
              `<li class="sub-discussion-item"><strong>${sanitizeText(reply.name)}</strong><p>${sanitizeText(reply.comment)}</p></li>`
          )
          .join('')}</ul>`
      : '<ul class="sub-discussion-list"></ul>';

    item.innerHTML = `
      <strong>${sanitizeText(entry.name)}</strong>
      <p>${sanitizeText(entry.comment)}</p>
      <button type="button" class="reply-toggle btn btn-outline">Reply</button>
      <form class="reply-form" data-topic="${topic}" data-comment-id="${entry.id}" hidden novalidate>
        <label>Reply</label>
        <textarea name="reply" rows="2" maxlength="220" required></textarea>
        <button type="submit" class="btn btn-outline">Post Reply</button>
      </form>
      ${repliesMarkup}
    `;
    listElement.appendChild(item);
  });
}

function addReply(topic, commentId, replyText) {
  const username = getActiveUser();
  if (!username) {
    return { ok: false, message: 'Please sign in from Community Profile first.' };
  }

  const sanitizedReply = sanitizeText(replyText);
  if (!sanitizedReply) {
    return { ok: false, message: 'Please write a reply before posting.' };
  }

  const entries = readDiscussion(topic);
  const index = entries.findIndex((entry) => entry.id === commentId);
  if (index < 0) {
    return { ok: false, message: 'Original comment not found.' };
  }

  const replies = Array.isArray(entries[index].replies) ? entries[index].replies : [];
  const nextReplies = [{ name: username, comment: sanitizedReply }, ...replies].slice(0, 6);
  entries[index].replies = nextReplies;
  writeDiscussion(topic, entries);
  return { ok: true, message: 'Reply posted.' };
}

if (discussionForms.length > 0) {
  refreshProfileUI();

  if (profileForm && profileStatus) {
    profileForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const usernameInput = profileForm.elements.namedItem('username');
      const passwordInput = profileForm.elements.namedItem('password');

      if (!(usernameInput instanceof HTMLInputElement) || !(passwordInput instanceof HTMLInputElement)) {
        return;
      }

      const username = usernameInput.value.trim().toLowerCase();
      const password = passwordInput.value;

      if (username.length < 3 || password.length < 6) {
        profileStatus.textContent = 'Username must be at least 3 chars and password at least 6 chars.';
        return;
      }

      const users = readUsers();
      const exists = Object.prototype.hasOwnProperty.call(users, username);

      if (!exists) {
        users[username] = password;
        writeUsers(users);
        setActiveUser(username);
        profileStatus.textContent = 'Profile created and signed in.';
      } else if (users[username] === password) {
        setActiveUser(username);
        profileStatus.textContent = 'Signed in successfully.';
      } else {
        profileStatus.textContent = 'Wrong password for this username.';
        return;
      }

      profileForm.reset();
      refreshProfileUI();
    });
  }

  if (signOutBtn) {
    signOutBtn.addEventListener('click', () => {
      setActiveUser('');
      refreshProfileUI();
      if (profileStatus) {
        profileStatus.textContent = 'Signed out.';
      }
    });
  }

  discussionForms.forEach((formElement) => {
    const topic = formElement.getAttribute('data-topic');
    if (!topic) {
      return;
    }

    const listElement = document.querySelector(`.discussion-list[data-topic="${topic}"]`);
    const statusElement = formElement.querySelector('.discussion-status');
    if (!listElement || !statusElement) {
      return;
    }

    renderDiscussionList(topic, listElement);

    formElement.addEventListener('submit', (event) => {
      event.preventDefault();

      const commentInput = formElement.elements.namedItem('comment');
      if (!(commentInput instanceof HTMLTextAreaElement)) {
        return;
      }

      const name = getActiveUser();
      const comment = sanitizeText(commentInput.value);

      if (!name) {
        statusElement.textContent = 'Please sign in from Community Profile first.';
        return;
      }

      if (!comment) {
        statusElement.textContent = 'Please write a comment before posting.';
        return;
      }

      const currentEntries = readDiscussion(topic);
      const nextEntries = [{ id: createCommentId(), name, comment, replies: [] }, ...currentEntries].slice(0, 8);
      writeDiscussion(topic, nextEntries);
      renderDiscussionList(topic, listElement);
      formElement.reset();
      statusElement.textContent = 'Comment posted for community review.';
    });

    listElement.addEventListener('click', (event) => {
      const target = event.target;
      if (!(target instanceof HTMLElement)) {
        return;
      }

      if (!target.classList.contains('reply-toggle')) {
        return;
      }

      const commentItem = target.closest('.discussion-item');
      if (!commentItem) {
        return;
      }

      const replyForm = commentItem.querySelector('.reply-form');
      if (!(replyForm instanceof HTMLFormElement)) {
        return;
      }

      const isHidden = replyForm.hasAttribute('hidden');
      if (isHidden) {
        replyForm.removeAttribute('hidden');
      } else {
        replyForm.setAttribute('hidden', '');
      }
    });

    listElement.addEventListener('submit', (event) => {
      const target = event.target;
      if (!(target instanceof HTMLFormElement) || !target.classList.contains('reply-form')) {
        return;
      }

      event.preventDefault();

      const commentId = target.getAttribute('data-comment-id') || '';
      const replyInput = target.elements.namedItem('reply');
      if (!(replyInput instanceof HTMLTextAreaElement)) {
        return;
      }

      const response = addReply(topic, commentId, replyInput.value);
      statusElement.textContent = response.message;

      if (!response.ok) {
        return;
      }

      renderDiscussionList(topic, listElement);
    });
  });
}

const ngoCauseFilter = document.getElementById('ngo-cause');
const ngoItems = document.querySelectorAll('.ngo-item');

if (ngoCauseFilter && ngoItems.length > 0) {
  ngoCauseFilter.addEventListener('change', () => {
    const selected = ngoCauseFilter.value;

    ngoItems.forEach((item) => {
      const cause = item.getAttribute('data-cause') || '';
      const visible = selected === 'all' || selected === cause;
      item.style.display = visible ? '' : 'none';
    });
  });
}

const reelFilterRow = document.getElementById('reel-filter-row');
const reelCards = document.querySelectorAll('#reel-grid .media-card');

if (reelFilterRow && reelCards.length > 0) {
  reelFilterRow.addEventListener('click', (event) => {
    const button = event.target;
    if (!(button instanceof HTMLElement) || !button.classList.contains('chip-btn')) {
      return;
    }

    const topic = button.getAttribute('data-topic') || 'all';

    reelFilterRow.querySelectorAll('.chip-btn').forEach((item) => {
      item.classList.toggle('active', item === button);
    });

    reelCards.forEach((card) => {
      const cardTopic = card.getAttribute('data-topic') || '';
      const visible = topic === 'all' || topic === cardTopic;
      card.style.display = visible ? '' : 'none';
    });
  });
}
