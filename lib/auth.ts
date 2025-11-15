/**
 * Utilidades de autenticación
 */

import { cookies } from "next/headers";

const SESSION_COOKIE_NAME = "anforama_session";
const SESSION_DURATION = 24 * 60 * 60 * 1000; // 24 horas

export interface AuthCredentials {
  username: string;
  password: string;
}

/**
 * Verifica las credenciales del usuario
 */
export function verifyCredentials(credentials: AuthCredentials): boolean {
  const adminUsername = process.env.ADMIN_USERNAME;
  const adminPassword = process.env.ADMIN_PASSWORD;

  return (
    credentials.username === adminUsername &&
    credentials.password === adminPassword
  );
}

/**
 * Crea una sesión de usuario
 */
export async function createSession() {
  const cookieStore = await cookies();
  const expiresAt = new Date(Date.now() + SESSION_DURATION);

  cookieStore.set(SESSION_COOKIE_NAME, "authenticated", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    expires: expiresAt,
    sameSite: "lax",
    path: "/",
  });
}

/**
 * Verifica si existe una sesión válida
 */
export async function verifySession(): Promise<boolean> {
  const cookieStore = await cookies();
  const session = cookieStore.get(SESSION_COOKIE_NAME);
  return !!session;
}

/**
 * Destruye la sesión actual
 */
export async function destroySession() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}
