// Reads the (unverified) claims of a JWT. The server is what verifies the signature;
// the browser only needs the user id, the username and the expiry time to run the UI.
export function readClaims(token) {
  if (!token) return null
  try {
    const payload = token.split('.')[1]
    const base64 = payload.replace(/-/g, '+').replace(/_/g, '/')
    const json = decodeURIComponent(
      Array.from(atob(base64), (c) => '%' + c.charCodeAt(0).toString(16).padStart(2, '0')).join(''),
    )
    const claims = JSON.parse(json)
    return {
      userId: String(claims.sub),
      username: claims.username || String(claims.sub),
      expiresAt: claims.exp ? claims.exp * 1000 : null,
    }
  } catch {
    return null
  }
}

export function isExpired(claims) {
  return !claims || (claims.expiresAt !== null && claims.expiresAt <= Date.now())
}
