
----------


const items = $input.all();
const results = [];

for (const item of items) {
  let text = item.json.text || '';
  
  // 1. Clean the JSON formatting
  const match = text.match(/```json\s*([\s\S]*?)\s*```/);
  if (match) {
    text = match[1];
  } else {
    const firstBrace = text.indexOf('{');
    const lastBrace = text.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace !== -1) {
      text = text.substring(firstBrace, lastBrace + 1);
    }
  }
  
  text = text.trim();
  
  // 2. Aggressive cleaning: Remove pipes the AI puts at the start/end of strings
  text = text.replace(/:\s*"\s*\|/g, ': "'); 
  text = text.replace(/\|\s*"\s*([,\n])/g, '"$1');
  
  text = text.replace(/([^"\{,\[])\s*\n\s*"([a-z_]+)":/g, '$1",\n"$2":');
  text = text.replace(/([^"\{,\[])\s*\n\s*\}/g, '$1"\n}');
  text = text.replace(/([a-zA-Z0-9.,?!])\s*"\s*([a-zA-Z0-9][^"]*?)\s*"\s*([a-zA-Z0-9.,?!])/g, "$1 '$2' $3");
  text = text.replace(/,\s*([\]}])/g, '$1');
  text = text.replace(/([\]}])\s*"/g, '$1');
  
  try {
    const parsed = JSON.parse(text);
    
    // 3. Clean up standard text fields
    for (const key of Object.keys(parsed)) {
      if (typeof parsed[key] === 'string') {
        let str = parsed[key].replace(/[\s\u00A0]+/g, ' ');
        str = str.replace(/^\s*\|\s*/, '').replace(/\s*\|\s*$/, '');
        str = str.split('|').map(s => s.trim()).filter(s => s.length > 0).join(' | ');
        parsed[key] = str.trim();
      }
    }

    if (parsed.user_story) {
       parsed.user_story = parsed.user_story.split('|')[0].trim();
    }

    // 4. ENFORCE STRICT RACI MATRIX & REAL STRATEGIES
    if (parsed.raci_rows && Array.isArray(parsed.raci_rows)) {
      const seen = new Set();
      const cleanedRaci = [];

      // The strict business matrix
      const matrix = {
        'A': { quad: 'Keep Satisfied', freq: 'Weekly', strategy: 'Weekly review meetings to approve strategic direction and budget.' },
        'R': { quad: 'Manage Closely', freq: 'Daily', strategy: 'Daily operational syncs to ensure progress and execution.' },
        'C': { quad: 'Monitor', freq: 'Weekly', strategy: 'Weekly feedback sessions to gather expert input and review impact.' },
        'I': { quad: 'Keep Informed', freq: 'Monthly', strategy: 'Monthly email updates to keep them informed of milestones.' }
      };

      for (const row of parsed.raci_rows) {
        let empId = (row.employee_id || '').toString().trim().toUpperCase();
        
        // Map names back to IDs
        if (empId.includes('E001') || empId.includes('OWNER')) row.employee_id = 'E001';
        else if (empId.includes('E002') || empId.includes('STORE MANAGER')) row.employee_id = 'E002';
        else if (empId.includes('E003') || empId.includes('WHATSAPP')) row.employee_id = 'E003';
        else if (empId.includes('E004') || empId.includes('ACCOUNTANT')) row.employee_id = 'E004';
        else if (empId.includes('E005') || empId.includes('CUSTOMER')) row.employee_id = 'E005';
        else row.employee_id = empId;

        if (seen.has(row.employee_id)) continue;
        seen.add(row.employee_id);

        // FORCE THE ROLE BASED ON BUSINESS LOGIC (Overriding AI hallucination)
        let role = 'C'; 
        if (row.employee_id === 'E001') role = 'A'; 
        else if (row.employee_id === 'E002') role = 'R'; 
        else if (row.employee_id === 'E005') role = 'I'; 

        row.raci_role = role;
        row.power_interest_quadrant = matrix[role].quad;
        row.communication_frequency = matrix[role].freq;
        row.engagement_strategy = matrix[role].strategy;

        cleanedRaci.push(row);
      }

      // GUARANTEE E002 (Store Manager) and E001 (Owner) are always there
      if (!seen.has('E002')) {
        cleanedRaci.push({ employee_id: 'E002', raci_role: 'R', power_interest_quadrant: matrix['R'].quad, engagement_strategy: matrix['R'].strategy, communication_frequency: matrix['R'].freq });
      }
      if (!seen.has('E001')) {
        cleanedRaci.push({ employee_id: 'E001', raci_role: 'A', power_interest_quadrant: matrix['A'].quad, engagement_strategy: matrix['A'].strategy, communication_frequency: matrix['A'].freq });
      }

      parsed.raci_rows = cleanedRaci;
    }
    
    results.push({ json: parsed });
  } catch (e) {
    results.push({ json: { error: 'Failed to parse JSON', raw: text } });
  }
}

return [results[0]];
