/**
 * Contact form -> Web3Forms (https://web3forms.com)
 * Posts the form to the Web3Forms API and shows inline success/error messages.
 * The hCaptcha token is added to the form by Web3Forms' own client script; this
 * file refuses to submit until the visitor has completed the captcha.
 */
(function () {
  "use strict";

  function captchaToken(form) {
    var field = form.querySelector('[name="h-captcha-response"]');
    return field && field.value ? field.value : "";
  }

  function resetCaptcha() {
    if (window.hcaptcha && typeof window.hcaptcha.reset === 'function') {
      try { window.hcaptcha.reset(); } catch (e) { /* widget not ready */ }
    }
  }

  document.querySelectorAll('.php-email-form').forEach(function (form) {
    form.addEventListener('submit', function (event) {
      event.preventDefault();

      var action = form.getAttribute('action');
      var loading = form.querySelector('.loading');
      var errorBox = form.querySelector('.error-message');
      var sentBox = form.querySelector('.sent-message');

      if (errorBox) errorBox.classList.remove('d-block');
      if (sentBox) sentBox.classList.remove('d-block');

      // The send button waits for the captcha: no token, no submission.
      if (!captchaToken(form)) {
        if (errorBox) {
          errorBox.textContent = 'Please complete the security check above the Send button, then press Send again.';
          errorBox.classList.add('d-block');
        }
        return;
      }

      if (loading) loading.classList.add('d-block');

      fetch(action, {
        method: 'POST',
        body: new FormData(form),
        headers: { 'Accept': 'application/json' }
      })
        .then(function (response) { return response.json(); })
        .then(function (data) {
          if (loading) loading.classList.remove('d-block');
          if (data.success) {
            if (sentBox) {
              sentBox.textContent = data.message || 'Your message has been sent. Thank you!';
              sentBox.classList.add('d-block');
            }
            form.reset();
            resetCaptcha();
          } else {
            throw new Error(data.message || 'Something went wrong. Please try again.');
          }
        })
        .catch(function (error) {
          if (loading) loading.classList.remove('d-block');
          if (errorBox) {
            errorBox.textContent = error.message || 'Something went wrong. Please try again.';
            errorBox.classList.add('d-block');
          }
          resetCaptcha();
        });
    });
  });
})();
