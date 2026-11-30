/**
 * Consejo de Barrio Jordan Willows 10 · datos de la página
 * Ward Council Jordan Willows 10th Ward · page data
 *
 * Esta es la parte privada de https://jordan-willows-10.github.io/
 * Guarda los datos en esta hoja de Google y revisa el código de acceso.
 * Los códigos NO van aquí: se ponen en
 *   Configuración del proyecto (engranaje) > Propiedades del script
 *   CLAVE_CONSEJO = código para todo el consejo de barrio
 *   CLAVE_ADMIN   = código solo para Yeison (autorizar al obispo, metas, líderes, respaldos)
 *   HOJA_ID       = (si el script no está dentro de la hoja) el id de la hoja de Google de los datos
 *
 * Implementar > Nueva implementación > Aplicación web
 *   Ejecutar como: Yo
 *   Quién tiene acceso: Cualquier usuario
 */

var HOJA = 'Datos';
var PAPELERA = 'Papelera';
var MAX = 45000; // una celda de Google acepta hasta 50 000 caracteres
var RUTA_OK = /^[A-Za-z0-9_\-.~:@+]+(\/[A-Za-z0-9_\-.~:@+]+)*$/;

function doGet() {
  return ContentService.createTextOutput('Consejo JW10: la conexión funciona. / Ward Council JW10: the connection works.');
}

function doPost(e) {
  var r;
  try {
    var q = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    r = atender_(q);
  } catch (err) {
    r = { ok: false, error: 'error', mensaje: String(err && err.message || err) };
  }
  return ContentService.createTextOutput(JSON.stringify(r)).setMimeType(ContentService.MimeType.JSON);
}

function rolDe_(clave) {
  var p = PropertiesService.getScriptProperties();
  var admin = p.getProperty('CLAVE_ADMIN'), consejo = p.getProperty('CLAVE_CONSEJO');
  clave = String(clave || '').trim();
  if (!clave) return null;
  if (admin && clave === String(admin).trim()) return 'admin';
  if (consejo && clave === String(consejo).trim()) return 'consejo';
  return null;
}

function atender_(q) {
  var rol = rolDe_(q.clave);
  if (!rol) { Utilities.sleep(1500); return { ok: false, error: 'clave' }; }
  var op = q.op;
  if (op === 'entrar') return { ok: true, rol: rol };
  if (op === 'leer') return leer_(rol, q.desde);
  if (op === 'poner') return escribir_(rol, q, false);
  if (op === 'borrar') return escribir_(rol, q, true);
  if (op === 'cargar') return cargar_(rol, q);
  return { ok: false, error: 'op' };
}

function version_() { return Number(PropertiesService.getScriptProperties().getProperty('VERSION') || 0); }
function subirVersion_() { var v = version_() + 1; PropertiesService.getScriptProperties().setProperty('VERSION', String(v)); return v; }

function libro_() {
  var id = PropertiesService.getScriptProperties().getProperty('HOJA_ID');
  return id ? SpreadsheetApp.openById(id) : SpreadsheetApp.getActiveSpreadsheet();
}

function hoja_(nombre) {
  var ss = libro_();
  var h = ss.getSheetByName(nombre);
  if (!h) { h = ss.insertSheet(nombre); h.appendRow(['ruta', 'datos', 'actualizado', 'por']); h.setFrozenRows(1); }
  return h;
}

function filas_() {
  var h = hoja_(HOJA), n = h.getLastRow();
  if (n < 2) return { h: h, vals: [] };
  return { h: h, vals: h.getRange(2, 1, n - 1, 4).getValues() };
}

function leer_(rol, desde) {
  var v = version_();
  if (desde !== undefined && desde !== null && Number(desde) === v) return { ok: true, rol: rol, v: v, igual: true };
  var f = filas_(), docs = {};
  f.vals.forEach(function (x) {
    if (!x[0]) return;
    try { docs[String(x[0])] = { d: JSON.parse(x[1]), a: x[2] ? new Date(x[2]).toISOString() : null, p: String(x[3] || '') }; } catch (err) { }
  });
  return { ok: true, rol: rol, v: v, docs: docs };
}

// Solo el obispo autorizado (en config/aprobadores) escribe sus propias aprobaciones
function esAprobador_(u, uid) {
  if (!u || String(uid || '') !== u) return false;
  var f = filas_();
  for (var k = 0; k < f.vals.length; k++) if (String(f.vals[k][0]) === 'config/aprobadores') {
    try { var x = JSON.parse(f.vals[k][1]); return Array.isArray(x.ids) && x.ids.indexOf(u) >= 0; } catch (err) { return false; }
  }
  return false;
}

function soloAdmin_(ruta) { return /^config\//.test(ruta) || ruta === 'barrio/lideres'; }

function validar_(rol, ruta, datos, borrar, uid) {
  ruta = String(ruta || '');
  if (!RUTA_OK.test(ruta) || ruta.split('/').length % 2 !== 0) return 'ruta';
  if (soloAdmin_(ruta) && rol !== 'admin') return 'permiso';
  if (/^aprobaciones\//.test(ruta) && rol !== 'admin' && !esAprobador_(ruta.split('/')[1], uid)) return 'permiso';
  if (!borrar) {
    if (datos === null || typeof datos !== 'object' || Array.isArray(datos)) return 'datos';
    if (JSON.stringify(datos).length > MAX) return 'grande';
  }
  return null;
}

function escribir_(rol, q, borrar) {
  var err = validar_(rol, q.ruta, q.datos, borrar, q.uid);
  if (err) return { ok: false, error: err };
  var lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    var f = filas_(), i = -1, ahora = new Date(), por = String(q.nombre || '').slice(0, 80);
    for (var k = 0; k < f.vals.length; k++) if (String(f.vals[k][0]) === q.ruta) { i = k; break; }
    if (borrar) {
      if (i >= 0) {
        hoja_(PAPELERA).appendRow([q.ruta, f.vals[i][1], ahora, por]); // se guarda una copia antes de quitarla
        f.h.deleteRow(i + 2);
      }
    } else {
      var fila = [q.ruta, JSON.stringify(q.datos), ahora, por];
      if (i >= 0) f.h.getRange(i + 2, 1, 1, 4).setValues([fila]); else f.h.appendRow(fila);
    }
    return { ok: true, v: subirVersion_() };
  } finally { lock.releaseLock(); }
}

function cargar_(rol, q) {
  if (rol !== 'admin') return { ok: false, error: 'permiso' };
  var docs = q.docs || {}, rutas = Object.keys(docs);
  for (var j = 0; j < rutas.length; j++) { var e = validar_(rol, rutas[j], docs[rutas[j]], false, q.uid); if (e) return { ok: false, error: e, ruta: rutas[j] }; }
  var lock = LockService.getScriptLock(); lock.waitLock(30000);
  try {
    var f = filas_(), pos = {}, ahora = new Date(), por = String(q.nombre || '').slice(0, 80);
    f.vals.forEach(function (x, k) { pos[String(x[0])] = k; });
    rutas.forEach(function (r) {
      var fila = [r, JSON.stringify(docs[r]), ahora, por];
      if (pos.hasOwnProperty(r)) f.h.getRange(pos[r] + 2, 1, 1, 4).setValues([fila]); else f.h.appendRow(fila);
    });
    return { ok: true, v: subirVersion_(), cargados: rutas.length };
  } finally { lock.releaseLock(); }
}
