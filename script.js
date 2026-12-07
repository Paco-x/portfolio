(function () {
  var form = document.getElementById('form');
  var status = document.getElementById('status');
  if (!form) return;

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var d = new FormData(form);
    var nom = (d.get('nom') || '').trim();
    var email = (d.get('email') || '').trim();
    var emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

    form.nom.setAttribute('aria-invalid', nom ? 'false' : 'true');
    form.email.setAttribute('aria-invalid', emailOk ? 'false' : 'true');

    if (!nom || !emailOk) {
      status.textContent = 'Indiquez votre nom et une adresse e-mail valide.';
      (nom ? form.email : form.nom).focus();
      return;
    }

    var body = 'Nom : ' + nom + '\nE-mail : ' + email +
      '\nBesoin : ' + d.get('besoin') + '\n\n' + (d.get('message') || '');
    window.location.href = 'mailto:contact@lorano.fr?subject=' +
      encodeURIComponent('Demande de ' + nom) + '&body=' + encodeURIComponent(body);
    status.textContent = 'Votre application e-mail s’ouvre. Envoyez le message pour finaliser votre demande.';
  });
})();
