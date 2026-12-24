import './style.css';
import React, { useState, useEffect } from 'react';

const SUPABASE_URL = 'https://' + 'ettytdashejdcovroidv' + '.supabase.co';
const SUPABASE_KEY = 'sb_publishable_iAqwm1lhAv4Da2_z5QDb4w_tSAtKj3G';

const headers = {
  apikey: SUPABASE_KEY,
  Authorization: `Bearer ${SUPABASE_KEY}`,
  'Content-Type': 'application/json',
  Prefer: 'return=representation',
};

const getAnonName = () => {
  const a = [
    'Titokzatos',
    'Éjjeli',
    'Csendes',
    'Kíváncsi',
    'Bölcs',
    'Rejtőzködő',
    'Nyugodt',
    'Szabad',
  ];
  const b = [
    'Róka',
    'Bagoly',
    'Farkas',
    'Holló',
    'Hiúz',
    'Szarvas',
    'Delfin',
    'Macska',
  ];
  return `${a[Math.floor(Math.random() * a.length)]} ${
    b[Math.floor(Math.random() * b.length)]
  } #${Math.floor(100 + Math.random() * 900)}`;
};

export function App() {
  const [name, setName] = useState('');
  const [editName, setEditName] = useState(false);
  const [nameInput, setNameInput] = useState('');
  const [tab, setTab] = useState('posts');
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [postText, setPostText] = useState('');
  const [replies, setReplies] = useState<Record<number, string>>({});
  const [chats, setChats] = useState<any[]>([]);
  const [chatText, setChatText] = useState('');

  const loadData = async () => {
    try {
      const [pR, rR, cR] = await Promise.all([
        fetch(`${SUPABASE_URL}/rest/v1/posts?select=*&order=created_at.desc`, {
          headers,
        }),
        fetch(`${SUPABASE_URL}/rest/v1/replies?select=*&order=created_at.asc`, {
          headers,
        }),
        fetch(
          `${SUPABASE_URL}/rest/v1/messages?select=*&order=created_at.asc&limit=50`,
          { headers }
        ),
      ]);
      if (pR.ok && rR.ok) {
        const pD = await pR.json();
        const rD = await rR.json();
        setPosts(
          pD.map((p: any) => ({
            ...p,
            replies: rD.filter((r: any) => r.post_id === p.id),
          }))
        );
      }
      if (cR.ok) setChats(await cR.json());
    } catch (e: any) {
      setErrorMsg(`Hálózati hiba: ${e.message}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setName(getAnonName());
    loadData();
    const t = setInterval(loadData, 2500);
    return () => clearInterval(t);
  }, []);

  const saveName = (e: React.FormEvent) => {
    e.preventDefault();
    if (nameInput.trim()) setName(nameInput.trim());
    setEditName(false);
  };

  const addPost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!postText.trim()) return;
    const c = postText.trim();
    setPostText('');
    const res = await fetch(`${SUPABASE_URL}/rest/v1/posts`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ author: name, content: c }),
    });
    if (!res.ok) setErrorMsg(`Poszt hiba (${res.status}): ${await res.text()}`);
    else setErrorMsg('');
    loadData();
  };

  const addReply = async (id: number, e: React.FormEvent) => {
    e.preventDefault();
    const c = replies[id];
    if (!c || !c.trim()) return;
    setReplies({ ...replies, [id]: '' });
    const res = await fetch(`${SUPABASE_URL}/rest/v1/replies`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ post_id: id, author: name, content: c.trim() }),
    });
    if (!res.ok)
      setErrorMsg(`Válasz hiba (${res.status}): ${await res.text()}`);
    else setErrorMsg('');
    loadData();
  };

  const sendChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatText.trim()) return;
    const t = chatText.trim();
    setChatText('');
    const res = await fetch(`${SUPABASE_URL}/rest/v1/messages`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ author: name, text: t }),
    });
    if (!res.ok) setErrorMsg(`Chat hiba (${res.status}): ${await res.text()}`);
    else setErrorMsg('');
    loadData();
  };

  return (
    <div>
      <header>
        <div>
          <div>
            <h1>AnonimTér</h1>
            <p>
              Nincs regisztráció • Felhőalapú adatbázis • Teljes névtelenség
            </p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {editName ? (
              <form
                onSubmit={saveName}
                style={{
                  display: 'flex',
                  gap: '6px',
                  margin: 0,
                  padding: 0,
                  border: 'none',
                  background: 'transparent',
                }}
              >
                <input
                  type="text"
                  maxLength={20}
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  autoFocus
                  style={{ width: '140px', padding: '6px' }}
                />
                <button type="submit">Mentés</button>
                <button type="button" onClick={() => setEditName(false)}>
                  ✕
                </button>
              </form>
            ) : (
              <>
                <span style={{ fontWeight: 600, color: '#34d399' }}>
                  ● {name}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setNameInput(name);
                    setEditName(true);
                  }}
                >
                  ✏️ Saját név
                </button>
                <button type="button" onClick={() => setName(getAnonName())}>
                  ↻ Véletlen név
                </button>
              </>
            )}
          </div>
        </div>
        <div>
          <button
            type="button"
            onClick={() => setTab('posts')}
            style={{ color: tab === 'posts' ? '#34d399' : '#94a3b8' }}
          >
            📝 Gondolatfal
          </button>
          <button
            type="button"
            onClick={() => setTab('chat')}
            style={{ color: tab === 'chat' ? '#34d399' : '#94a3b8' }}
          >
            💬 Élő Csevegő
          </button>
        </div>
      </header>
      <main>
        {errorMsg && (
          <div
            style={{
              backgroundColor: '#7f1d1d',
              color: '#fecaca',
              padding: '12px',
              borderRadius: '8px',
              marginBottom: '16px',
              fontSize: '0.85rem',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <span>
              <strong>Hiba:</strong> {errorMsg}
            </span>
            <button
              type="button"
              onClick={() => setErrorMsg('')}
              style={{
                background: 'transparent',
                color: '#fecaca',
                fontWeight: 'bold',
                padding: '2px 6px',
              }}
            >
              ✕
            </button>
          </div>
        )}
        {tab === 'posts' ? (
          <div>
            <form onSubmit={addPost}>
              <textarea
                rows={3}
                value={postText}
                onChange={(e) => setPostText(e.target.value)}
                placeholder="Írd ki magadból, ami foglalkoztat..."
              />
              <div>
                <span>
                  Név: <strong>{name}</strong>
                </span>
                <button type="submit">Közzététel</button>
              </div>
            </form>
            <div>
              {loading ? (
                <p style={{ textAlign: 'center', color: '#94a3b8' }}>
                  Betöltés...
                </p>
              ) : posts.length === 0 ? (
                <p style={{ textAlign: 'center', color: '#94a3b8' }}>
                  Még nincs poszt. Írd meg te az elsőt!
                </p>
              ) : (
                posts.map((p) => (
                  <div key={p.id}>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        fontSize: '0.8rem',
                        color: '#94a3b8',
                        marginBottom: '8px',
                      }}
                    >
                      <span style={{ fontWeight: 600, color: '#34d399' }}>
                        {p.author}
                      </span>
                      <span>
                        {new Date(p.created_at).toLocaleTimeString('hu-HU', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>
                    <p style={{ marginBottom: '12px' }}>{p.content}</p>
                    {p.replies?.map((r: any) => (
                      <div
                        key={r.id}
                        style={{
                          backgroundColor: '#020617',
                          padding: '8px',
                          borderRadius: '6px',
                          marginBottom: '6px',
                          marginLeft: '12px',
                        }}
                      >
                        <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                          <strong>{r.author}</strong>
                        </div>
                        <p style={{ fontSize: '0.85rem' }}>{r.content}</p>
                      </div>
                    ))}
                    <form onSubmit={(e) => addReply(p.id, e)}>
                      <input
                        type="text"
                        value={replies[p.id] || ''}
                        onChange={(e) =>
                          setReplies({ ...replies, [p.id]: e.target.value })
                        }
                        placeholder="Írj választ..."
                      />
                      <button type="submit">Válasz</button>
                    </form>
                  </div>
                ))
              )}
            </div>
          </div>
        ) : (
          <div
            style={{
              backgroundColor: '#0f172a',
              border: '1px solid #1e293b',
              borderRadius: '12px',
              padding: '16px',
            }}
          >
            <div
              style={{
                height: '350px',
                overflowY: 'auto',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
              }}
            >
              {chats.length === 0 ? (
                <p
                  style={{
                    textAlign: 'center',
                    fontSize: '0.85rem',
                    color: '#64748b',
                  }}
                >
                  Még nincs üzenet a szobában. Írj te először!
                </p>
              ) : (
                chats.map((m) => (
                  <div
                    key={m.id}
                    style={{
                      alignSelf: m.author === name ? 'flex-end' : 'flex-start',
                      backgroundColor:
                        m.author === name ? '#064e3b' : '#1e293b',
                      padding: '8px 12px',
                      borderRadius: '8px',
                    }}
                  >
                    <div style={{ fontSize: '0.75rem', color: '#34d399' }}>
                      {m.author} (
                      {new Date(m.created_at).toLocaleTimeString('hu-HU', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                      )
                    </div>
                    <p>{m.text}</p>
                  </div>
                ))
              )}
            </div>
            <form onSubmit={sendChat} style={{ marginTop: '12px', padding: 0 }}>
              <input
                type="text"
                value={chatText}
                onChange={(e) => setChatText(e.target.value)}
                placeholder="Írj az élő chatbe..."
              />
              <button type="submit">Küldés</button>
            </form>
          </div>
        )}
      </main>
    </div>
  );
}
