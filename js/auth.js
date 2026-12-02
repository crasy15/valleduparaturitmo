/*
 * Credenciales genéricas del propietario para el prototipo estático.
 * Modifica estos valores aquí o reemplaza verifyCredentials() por una petición
 * a tu backend/API cuando publiques con autenticación de servidor.
 */
const OWNER_CREDENTIALS = {
  username: "admin",
  password: "Valledupar2026!"
};

const SESSION_KEY = "valledupar_admin_session";

export function isAdminAuthenticated() {
  try {
    return sessionStorage.getItem(SESSION_KEY) === "1";
  } catch {
    return false;
  }
}

export function loginAdmin(username, password) {
  const ok =
    String(username).trim() === OWNER_CREDENTIALS.username &&
    String(password) === OWNER_CREDENTIALS.password;

  if (ok) {
    try {
      sessionStorage.setItem(SESSION_KEY, "1");
    } catch {
      // Ignorar si sessionStorage no está disponible
    }
  }
  return ok;
}

export function logoutAdmin() {
  try {
    sessionStorage.removeItem(SESSION_KEY);
  } catch {
    // Ignorar
  }
}
