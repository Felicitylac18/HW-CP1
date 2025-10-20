/* cp_1.js
 * Requirements covered:
 * - Real-time character count via delegated 'input' events
 * - Tooltips on mouseover/mouseout using delegation
 * - Validation with messages; prevent submit if invalid
 * - Append valid entries to #feedback-display
 * - Event bubbling & delegation for inputs/textareas
 * - stopPropagation() to prevent background clicks triggering form events
 */

(function () {
  const app = document.getElementById('app');
  const form = document.getElementById('feedback-form');
  const display = document.getElementById('feedback-display');
  const tooltip = document.getElementById('tooltip');

  // --- UTILITIES -------------------------------------------------------------

  const byId = (id) => document.getElementById(id);

  const setCount = (el) => {
    const max = Number(el.getAttribute('maxlength')) || 0;
    const val = el.value || '';
    const countId = `${el.id}-count`;
    const counter = byId(countId);
    if (counter) counter.textContent = `${val.length}/${max || val.length}`;
  };

  const setError = (field, msg) => {
    const err = form.querySelector(`.error[data-error-for="${field.id}"]`);
    if (err) err.textContent = msg || '';
  };

  const isEmailValid = (email) => {
    // Simple, pragmatic email test
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  const nowString = () => {
    const d = new Date();
    // ISO-like but friendly (local)
    return d.toLocaleString(undefined, {
      year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit'
    });
  };

  // --- EVENT DELEGATION: INPUT for char counts ------------------------------

  // One listener handles name/email/comments
  form.addEventListener('input', (event) => {
    const t = event.target;
    if (t.matches('#name, #email, #comments')) {
      setCount(t);
      // live-clear errors while typing
      setError(t, '');
    }
  });

  // Initialize counts on load
  ['name','email','comments'].forEach(id => setCount(byId(id)));

  // --- TOOLTIP via mouseover/mouseout delegation ----------------------------

  // Show tooltip if hovering over elements with data-tooltip
  form.addEventListener('mouseover', (event) => {
    const t = event.target.closest('[data-tooltip]');
    if (!t) return;
    tooltip.textContent = t.getAttribute('data-tooltip');
    tooltip.hidden = false;
    positionTooltip(event);
  });

  form.addEventListener('mousemove', positionTooltip);

  function positionTooltip(event) {
    if (tooltip.hidden) return;
    const pad = 12;
    let x = event.clientX + pad;
    let y = event.clientY + pad;
    // keep within viewport
    const rect = tooltip.getBoundingClientRect();
    const vw = window.innerWidth, vh = window.innerHeight;
    if (x + rect.width > vw - 6) x = vw - rect.width - 6;
    if (y + rect.height > vh - 6) y = vh - rect.height - 6;
    tooltip.style.left = `${x}px`;
    tooltip.style.top = `${y}px`;
  }

  form.addEventListener('mouseout', (event) => {
    // Only hide when leaving an element with the attribute (or the form)
    if (!event.relatedTarget || !form.contains(event.relatedTarget)) {
      tooltip.hidden = true;
    } else if (!event.target.closest('[data-tooltip]')) {
      tooltip.hidden = true;
    }
  });

  // --- VALIDATION & SUBMIT ---------------------------------------------------

  form.addEventListener('submit', (event) => {
    event.preventDefault();

    const name = byId('name');
    const email = byId('email');
    const comments = byId('comments');

    let valid = true;

    if (!name.value.trim()) {
      setError(name, 'Name is required.');
      valid = false;
    } else if (name.value.trim().length > (Number(name.maxLength) || Infinity)) {
      setError(name, 'Name exceeds the maximum length.');
      valid = false;
    } else {
      setError(name, '');
    }

    if (!email.value.trim()) {
      setError(email, 'Email is required.');
      valid = false;
    } else if (!isEmailValid(email.value.trim())) {
      setError(email, 'Please enter a valid email address.');
      valid = false;
    } else {
      setError(email, '');
    }

    if (!comments.value.trim()) {
      setError(comments, 'Comments are required.');
      valid = false;
    } else if (comments.value.trim().length > (Number(comments.maxLength) || Infinity)) {
      setError(comments, 'Comments exceed the maximum length.');
      valid = false;
    } else {
      setError(comments, '');
    }

    if (!valid) {
      return; // halt submission
    }

    // Append to feedback display (successful submission)
    appendFeedback({
      name: name.value.trim(),
      email: email.value.trim(),
      comments: comments.value.trim(),
      time: nowString()
    });

    // Clear fields & counts
    form.reset();
    ['name','email','comments'].forEach(id => setCount(byId(id)));
  });

  function appendFeedback({ name, email, comments, time }) {
    const card = document.createElement('article');
    card.className = 'feedback-card';
    card.innerHTML = `
      <div class="feedback-header">
        <span class="feedback-name">${escapeHtml(name)}</span>
        <span class="feedback-email">&lt;${escapeHtml(email)}&gt;</span>
        <span class="feedback-time">${escapeHtml(time)}</span>
      </div>
      <div class="feedback-body">${escapeHtml(comments)}</div>
    `;
    display.prepend(card);
  }

  function escapeHtml(s) {
    return s.replace(/[&<>"']/g, (ch) =>
      ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch])
    );
  }

  // --- EVENT BUBBLING & DELEGATION MGMT -------------------------------------
  // Requirement Step 4 is already satisfied by attaching listeners to the form
  // (input/mouseover/mouseout/submit) and branching via event.target.matches().

  // --- PREVENT BACKGROUND CLICKS FROM TRIGGERING FORM-RELATED EVENTS ---------
  // Step 5: Use stopPropagation() on form to isolate interactions.
  // (If you attach any click listeners to #app/background, they won't get form clicks.)

  // Example background listener (for demo/logging only):
  app.addEventListener('click', () => {
    // This would run when background is clicked.
    // Form clicks will NOT reach here due to stopPropagation on form.
    // console.log('Background clicked');
  });

  // Block clicks leaving the form
  form.addEventListener('click', (event) => {
    // Prevent form-area clicks from bubbling to #app/background
    event.stopPropagation();
  });

  // Also ensure tooltip interactions don’t leak upward
  tooltip.addEventListener('click', (e) => e.stopPropagation());

})();
