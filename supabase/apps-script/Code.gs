// Free email sender that uses YOUR Gmail account. Paste into script.google.com (New project),
// change SECRET, then Deploy > New deployment > type "Web app" > Execute as: Me > Who has access: Anyone.
// Copy the Web app URL. Quota: 100 recipients/day on a normal Gmail, 1,500/day on Google Workspace.
const SECRET = 'PUT_A_LONG_RANDOM_SECRET_HERE';

function doPost(e) {
  try {
    const d = JSON.parse(e.postData.contents);
    if (d.secret !== SECRET) return out({ ok: false, error: 'unauthorized' });
    MailApp.sendEmail({
      to: d.to,
      subject: d.subject,
      htmlBody: d.html,
      name: d.fromName || 'Project Step By Step',
      replyTo: d.replyTo || '',
    });
    return out({ ok: true });
  } catch (err) {
    return out({ ok: false, error: String(err) });
  }
}
function out(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
