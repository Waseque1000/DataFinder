import Fuse from 'fuse.js';

export function validateEmail(email) {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(String(email).toLowerCase());
}

export function levenshteinDistance(a, b) {
  if (a.length === 0) return b.length;
  if (b.length === 0) return a.length;

  const matrix = [];

  for (let i = 0; i <= b.length; i++) {
    matrix[i] = [i];
  }

  for (let j = 0; j <= a.length; j++) {
    matrix[0][j] = j;
  }

  for (let i = 1; i <= b.length; i++) {
    for (let j = 1; j <= a.length; j++) {
      if (b.charAt(i - 1) === a.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1,
          matrix[i][j - 1] + 1,
          matrix[i - 1][j] + 1
        );
      }
    }
  }

  return matrix[b.length][a.length];
}

export function compareDatasets(dataA, dataB, config) {
  const { idColA, idColB, emailColA, emailColB, nameColA, nameColB, fuzzyThreshold = 0.3 } = config;

  const results = {
    matching: [],
    mismatching: [],
    missingInA: [],
    missingInB: [],
    duplicatesA: [],
    duplicatesB: [],
    invalidEmails: [],
  };

  const mapA = new Map();
  const emailsA = new Set();
  
  // Process File A
  dataA.forEach((row, idx) => {
    const id = String(row[idColA] || '').trim();
    const email = String(row[emailColA] || '').trim();
    
    if (id) {
      if (mapA.has(id)) {
        results.duplicatesA.push({ ...row, _reason: 'Duplicate ID' });
      } else {
        mapA.set(id, row);
      }
    }

    if (email) {
      if (!validateEmail(email)) {
        results.invalidEmails.push({ ...row, _source: 'File A', _reason: 'Invalid Format' });
      }
      if (emailsA.has(email)) {
        results.duplicatesA.push({ ...row, _reason: 'Duplicate Email' });
      } else {
        emailsA.add(email);
      }
    }
  });

  const idsB = new Set();
  const emailsB = new Set();

  // Process File B and Compare
  dataB.forEach((row, idx) => {
    const id = String(row[idColB] || '').trim();
    const email = String(row[emailColB] || '').trim();

    if (id) {
      idsB.add(id);
      if (mapA.has(id)) {
        const rowA = mapA.get(id);
        const emailA = String(rowA[emailColA] || '').trim();
        
        if (email === emailA) {
          results.matching.push({ id, fileA: rowA, fileB: row, status: 'Match' });
        } else {
          results.mismatching.push({ 
            id, 
            fileA: rowA, 
            fileB: row, 
            status: 'Email Mismatch',
            diff: { emailA, emailB: email }
          });
        }
      } else {
        results.missingInA.push(row);
      }
    }

    if (email) {
      if (!validateEmail(email)) {
        results.invalidEmails.push({ ...row, _source: 'File B', _reason: 'Invalid Format' });
      }
    }
  });

  // Find missing in B
  mapA.forEach((row, id) => {
    if (!idsB.has(id)) {
      results.missingInB.push(row);
    }
  });

  // Fuzzy matching for names if requested
  if (nameColA && nameColB && results.missingInA.length > 0 && results.missingInB.length > 0) {
    const fuse = new Fuse(results.missingInB, {
      keys: [nameColB],
      threshold: fuzzyThreshold,
      includeScore: true
    });

    results.fuzzySuggestions = results.missingInA.map(rowA => {
      const nameA = rowA[nameColA];
      if (!nameA) return null;
      const fuzzyResults = fuse.search(nameA);
      if (fuzzyResults.length > 0) {
        return {
          rowA,
          suggestion: fuzzyResults[0].item,
          score: (1 - fuzzyResults[0].score).toFixed(2), // Confidence
          field: nameColA
        };
      }
      return null;
    }).filter(Boolean);
  }

  return results;
}
