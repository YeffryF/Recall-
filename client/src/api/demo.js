const key = 'recall.demo.v1';

function sampleWorkspace() {
  const folders = [{ id: 1, name: 'Computer Science' }, { id: 2, name: 'Study Skills' }];
  const notes = [
    ['HTTP Fundamentals', 1, 'GET: Retrieves a resource.\nPOST: Submits data to create a resource.\nPATCH: Updates part of a resource.\nDELETE: Removes a resource.'],
    ['Database Design', 1, 'Primary key: Uniquely identifies a row.\nForeign key: References a key in another table.\nIndex: Speeds up lookups at the cost of storage and slower writes.'],
    ['Learning Strategies', 2, 'Active recall: Retrieve information from memory before checking your notes.\nSpaced repetition: Review material at increasing intervals.\nInterleaving: Alternate between related problem types during practice.'],
    ['React Essentials', 1, 'Props: Inputs passed from parent to child.\nState: Data that changes over time and triggers a render.\nEffect: Synchronizes a component with an external system.'],
  ].map(([title, FolderId, text], i) => ({
    id: i + 1, title, FolderId, content: text.replaceAll('\n', '\n\n'),
    description: text.split('\n')[0], isFavorite: i === 0,
  }));
  return { folders, notes, deck: makeCards(notes[0].content), nextId: 5 };
}

function read() {
  return JSON.parse(localStorage.getItem(key)) ?? sampleWorkspace();
}

export function resetDemo() {
  if (window.confirm('Replace all local demo changes with the sample workspace?')) {
    localStorage.removeItem(key);
    location.replace('/notes');
  }
}

export function rememberDeck(deck) {
  localStorage.setItem(key, JSON.stringify({ ...read(), deck }));
}

export function lastDeck() {
  return read().deck;
}

function makeCards(text) {
  return text.split(/\n+/).map(line => line.replace(/^[-#> ]+/, '').trim())
    .filter(Boolean).map(line => {
      const split = line.indexOf(':');
      if (split > 0 && split < line.length - 1) {
        return { question: 'Explain ' + line.slice(0, split), answer: line.slice(split + 1).trim() };
      }
      const words = line.split(/\s+/);
      return { question: 'Complete the thought: ' + words.slice(0, Math.floor(words.length / 2)).join(' ') + ' …', answer: line };
    });
}

export function demoRequest(path, { method = 'GET', body } = {}) {
  const db = read();
  const [, , resource, id, action] = path.split('/');
  const input = body ? JSON.parse(body) : {};
  const save = result => {
    localStorage.setItem(key, JSON.stringify(db));
    if (resource === 'folders') window.dispatchEvent(new Event('foldersChanged'));
    return Response.json(result);
  };

  if (resource === 'ai') {
    const text = input.markdownText.trim();
    if (id === 'flashcards') {
      db.deck = makeCards(text);
      return save({ formattedContent: JSON.stringify(db.deck) });
    }
    const formattedContent = text.split(/\n+/).map(line =>
      /^[-#>*]|^\d+\./.test(line) ? line : '- ' + line.trim()
    ).join('\n');
    return Response.json({ formattedContent });
  }

  const rows = db[resource];
  const row = rows.find(item => item.id === Number(id));
  if (id && !row) return Response.json({ error: 'Item missing' }, { status: 404 });
  if (method === 'GET') {
    if (resource === 'folders' && !id) {
      return Response.json(rows.map(folder => ({
        ...folder, noteCount: db.notes.filter(note => note.FolderId === folder.id).length,
      })));
    }
    return Response.json(row ?? rows);
  }
  if (method === 'POST') {
    const item = resource === 'folders' ? { name: input.name } :
      { title: '', content: '', description: '', FolderId: null, isFavorite: false };
    item.id = db.nextId++;
    rows.unshift(item);
    return save(item);
  }
  if (method === 'DELETE') {
    rows.splice(rows.indexOf(row), 1);
    if (resource === 'folders') {
      for (const note of db.notes) if (note.FolderId === row.id) note.FolderId = null;
    }
    return save(null);
  }
  if (action === 'favorite') row.isFavorite = !row.isFavorite;
  else if (action === 'folder') row.FolderId = Number(input.folderId);
  else if (resource === 'folders') row.name = input.name;
  else Object.assign(row, input, { description: input.content.slice(0, 100) });
  return save(row);
}
