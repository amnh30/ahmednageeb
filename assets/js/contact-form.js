/**
 * Contact form -> Web3Forms (https://web3forms.com)
 * Posts the form to the Web3Forms API and shows inline success/error messages.
 */
(function () {
  "use strict";

  document.querySelectorAll('.php-email-form').forEach(function (form) {
    form.addEventListener('submit', function (event) {
      event.preventDefault();

      var action = form.getAttribute('action');
      var loading = form.querySelector('.loading');
      var errorBox = form.querySelector('.error-message');
      var sentBox = form.querySelector('.sent-message');

      if (loading) loading.classList.add('d-block');
      if (errorBox) errorBox.classList.remove('d-block');
      if (sentBox) sentBox.classList.remove('d-block');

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
        });
    });
  });
})();
