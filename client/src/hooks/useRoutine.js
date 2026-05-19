import { useEffect, useState } from 'react';
import { doc, onSnapshot, setDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../context/AuthContext.jsx';
import { defaultsFor } from '../data/schedule.js';

const newId = () =>
  (typeof crypto !== 'undefined' && crypto.randomUUID)
    ? crypto.randomUUID()
    : `b_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

const seedBlocks = (key) =>
  defaultsFor(key).map((b) => ({ ...b, id: newId() }));

const sortByStart = (arr) => [...arr].sort((a, b) => a.start - b.start);

export default function useRoutine(key) {
  const { user } = useAuth();
  const [blocks, setBlocks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user || !key) return;
    setLoading(true);
    const ref = doc(db, 'users', user.uid, 'routines', key);

    const unsub = onSnapshot(ref, async (snap) => {
      if (!snap.exists()) {
        await setDoc(ref, {
          blocks: seedBlocks(key),
          seeded: true,
          updatedAt: serverTimestamp()
        });
        return;
      }
      setBlocks(snap.data().blocks || []);
      setLoading(false);
    });

    return unsub;
  }, [user, key]);

  async function saveBlocks(next) {
    if (!user) return;
    const ref = doc(db, 'users', user.uid, 'routines', key);
    await setDoc(
      ref,
      { blocks: sortByStart(next), updatedAt: serverTimestamp() },
      { merge: true }
    );
  }

  function addBlock(block) {
    return saveBlocks([...blocks, { ...block, id: newId() }]);
  }

  function updateBlock(id, patch) {
    return saveBlocks(blocks.map((b) => (b.id === id ? { ...b, ...patch } : b)));
  }

  function deleteBlock(id) {
    return saveBlocks(blocks.filter((b) => b.id !== id));
  }

  return { blocks, loading, addBlock, updateBlock, deleteBlock };
}
