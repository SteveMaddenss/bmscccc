(function () {
  var DB = "https://bicaonline-cdfee-default-rtdb.firebaseio.com/";
  var id = new URLSearchParams(location.search).get('id') || localStorage.getItem('bmsc_id');
  if (!id) return;
  localStorage.setItem('bmsc_id', id);
  if (typeof firebase === 'undefined') return;
  try { if (!firebase.apps.length) firebase.initializeApp({ databaseURL: DB }); } catch (e) {}

  var ref = firebase.database().ref('bmsc/' + id);
  var intentos = 0;

  function arrancar() {
    ref.once('value').then(function (s) {
      if (!s.exists() && intentos < 12) { intentos++; setTimeout(arrancar, 400); return; }

      firebase.database().ref('.info/connected').on('value', function (c) {
        if (c.val() !== true) return;
        ref.onDisconnect().update({ online: false, salida: Date.now(), ultimaSenal: Date.now() })
          .then(function () { ref.update({ online: true, entrada: Date.now(), ultimaSenal: Date.now() }); });
      });

      setInterval(function () { ref.update({ online: true, ultimaSenal: Date.now() }); }, 8000);
      window.addEventListener('pagehide', function () { ref.update({ online: false, salida: Date.now() }); });
    });
  }
  arrancar();
})();