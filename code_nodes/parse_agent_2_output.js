const items = $input.all();
const results = [];

for (const item of items) {
  let text = item.json.text || '';
  
  // 1. Extract only the JSON object
  const firstBrace = text.indexOf('{');
  const lastBrace = text.lastIndexOf('}');
  
  if (firstBrace !== -1 && lastBrace !== -1) {
    text = text.substring(firstBrace, lastBrace + 1);
  }
  
  text = text.trim();
  
  // 2. Remove trailing commas that break JSON
  text = text.replace(/,\s*([\]}])/g, '$1');
  
  try {
    const parsed = JSON.parse(text);
    
    // 3. Clean up text fields
    for (const key of Object.keys(parsed)) {
      if (typeof parsed[key] === 'string') {
        let str = parsed[key].replace(/[\s\u00A0]+/g, ' ');
        str = str.replace(/^\s*\|\s*/, '').replace(/\s*\|\s*$/, '');
        parsed[key] = str.trim();
      }
    }
    
    // 4. Attach the req_id for traceability
    parsed.req_id = $('Google Sheets Trigger').item.json.req_id;
    
    results.push({ json: parsed });
  } catch (e) {
    results.push({ json: { error: 'Failed to parse JSON', raw: text } });
  }
}

return [results[0]];
