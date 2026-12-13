/** FALCON MC feedback -> Discord webhook. Keep webhook in Script Properties, never in website JS. */
function doPost(e) {
  try {
    var p = (e && e.parameter) ? e.parameter : {};
    if (p.website) return output_({ok:true}); // honeypot
    var username = String(p.username || '').trim();
    var category = String(p.category || '').trim();
    var rating = Number(p.rating || 0);
    var message = String(p.message || '').trim();
    if (!/^[A-Za-z0-9_]{2,32}$/.test(username) || !category || rating < 1 || rating > 5 || message.length < 10 || message.length > 1200) {
      return output_({ok:false, error:'Invalid feedback'});
    }
    var webhook = PropertiesService.getScriptProperties().getProperty('https://discord.com/api/webhooks/1581525803093467166/MtIU-5Xa1bl8pQEm7IxUR8nSVYy6cRR118-79nneU1tzWrG8IrWBu70QKYCN-pCWJ4u2
');
    if (!webhook || !/^https:\/\/discord(?:app)?\.com\/api\/webhooks\//.test(webhook)) {
      return output_({ok:false, error:'Discord webhook is not configured'});
    }
    var stars = '⭐'.repeat(rating) + '☆'.repeat(5-rating);
    var payload = {
      username: 'FALCON MC FEEDBACK',
      embeds: [{
        title: '📩 NEW WEBSITE FEEDBACK',
        color: 15109416,
        fields: [
          {name:'Minecraft Username', value: username, inline:true},
          {name:'Category', value: category, inline:true},
          {name:'Rating', value: stars + ' (' + rating + '/5)', inline:false},
          {name:'Feedback', value: message.slice(0,1200), inline:false}
        ],
        footer: {text:'FALCON MC • Website Feedback'},
        timestamp: new Date().toISOString()
      }]
    };
    var response = UrlFetchApp.fetch(webhook, {method:'post', contentType:'application/json', payload:JSON.stringify(payload), muteHttpExceptions:true});
    if (response.getResponseCode() < 200 || response.getResponseCode() >= 300) throw new Error('Discord returned ' + response.getResponseCode());
    return output_({ok:true});
  } catch (err) {
    console.error(err);
    return output_({ok:false, error:'Unable to deliver feedback'});
  }
}
function output_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
