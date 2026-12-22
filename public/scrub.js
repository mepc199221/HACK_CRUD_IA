const EMAIL_RE = /[^\s@"'<>,;]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;

export const scrubText = (text) => text.replace(EMAIL_RE, '[EMAIL]');

/** Quita cuerpos de peticion, cookies y usuario, y enmascara correos antes de enviar el evento. */
export function beforeSend(event) {
  if (event.request) { delete event.request.data; delete event.request.cookies; }
  delete event.user;
  if (event.message) event.message = scrubText(event.message);
  for (const ex of event.exception?.values ?? []) if (ex.value) ex.value = scrubText(ex.value);
  for (const crumb of event.breadcrumbs ?? []) if (crumb.message) crumb.message = scrubText(crumb.message);
  return event;
}

export function beforeBreadcrumb(crumb) {
  if (crumb.message) crumb.message = scrubText(crumb.message);
  return crumb;
}
